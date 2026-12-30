import '../../core/logging/app_logger.dart';
import '../../core/services/offline_legal_inference_engine.dart';
import '../../domain/models/answer_request.dart';
import '../../domain/models/answer_response.dart';
import '../../domain/models/app_failure.dart';
import '../../domain/repositories/answer_repository.dart';
import 'online_api_client.dart';
import 'web_answer_adapter.dart';

/// Answers come from the website's /api/answer (same grounding, same corpus, real quota).
/// When that is not possible the citizen still gets the verified offline-pack answer, with a calm
/// bilingual notice saying why (no internet, slow server, sign-in needed, daily quota used...).
class OnlineAnswerRepository implements AnswerRepository {
  final OnlineApiClient _client;

  /// True when a signed-in session exists. Guests go straight to the offline pack.
  final Future<bool> Function()? _hasSession;
  final Set<String> _cancelled = {};

  OnlineAnswerRepository(this._client, {Future<bool> Function()? hasSession})
      : _hasSession = hasSession;

  static const answerPath = '/api/answer';

  /// Pause before the single second try after a dropped connection or a server error; tests set zero.
  static Duration retryDelay = const Duration(milliseconds: 1200);

  @override
  Future<AnswerResponse> sendTurn(AnswerRequest request) async {
    _cancelled.remove(request.requestId);

    if (request.requestedMode == 'offline') {
      return OfflineLegalInferenceEngine.generateOfflineAnswer(request);
    }

    final signedIn = _hasSession == null ? true : await _hasSession();
    if (!signedIn) {
      return _offline(
        request,
        const ServiceNotice(
          kind: 'signin_required',
          messageBn: 'অনলাইন উত্তরের জন্য সাইন ইন করুন। এখন অফলাইন আইন ভাণ্ডার থেকে উত্তর দেখানো হচ্ছে।',
          messageEn: 'Sign in for online answers. This answer comes from the offline law pack.',
        ),
      );
    }

    try {
      final json = await _postWithRetry(request);
      _throwIfCancelled(request.requestId);
      return WebAnswerAdapter.fromWebJson(json);
    } on _Cancelled {
      rethrow;
    } on AppFailure catch (f) {
      _throwIfCancelled(request.requestId);
      AppLogger.w('Online answer unavailable (${f.runtimeType}/${f.code}); using offline pack.');
      return _offline(request, noticeFor(f));
    } catch (e) {
      _throwIfCancelled(request.requestId);
      AppLogger.w('Online answer failed (${e.runtimeType}); using offline pack.');
      return _offline(request, noticeFor(null));
    }
  }

  /// A phone moving between Wi-Fi and mobile data drops a request while it is still online, so one dropped
  /// connection or server error is tried once more before the offline pack answers. Not after a timeout (the
  /// citizen has waited long enough), a quota or rate limit, or a sign-in problem.
  Future<Map<String, dynamic>> _postWithRetry(AnswerRequest request) async {
    final body = WebAnswerAdapter.toWebRequest(request);
    try {
      return await _client.post(answerPath, body);
    } on AppFailure catch (f) {
      final again = switch (f) {
        NetworkFailure(:final code) => code != 'timeout',
        ServiceUnavailableFailure(:final code) => code != 'invalid_request',
        _ => false,
      };
      if (!again) rethrow;
      await Future<void>.delayed(retryDelay);
      _throwIfCancelled(request.requestId);
      return _client.post(answerPath, body);
    }
  }

  void _throwIfCancelled(String id) {
    if (_cancelled.remove(id)) throw const _Cancelled();
  }

  Future<AnswerResponse> _offline(AnswerRequest request, ServiceNotice notice) async {
    final res = await OfflineLegalInferenceEngine.generateOfflineAnswer(request);
    return res.withNotice(res.engineProvenance == ProcessingEngine.offlineModel ? modelNotice(notice) : notice);
  }

  static const _offlineSuffixBn = ' এখন অফলাইন আইন ভাণ্ডার থেকে উত্তর দেখানো হচ্ছে।';
  static const _offlineSuffixEn = ' This answer comes from the offline law pack.';

  /// The same notice, saying that the AI on the phone wrote this answer from the offline law pack.
  static ServiceNotice modelNotice(ServiceNotice n) => ServiceNotice(
        kind: n.kind,
        messageBn: n.messageBn.replaceAll(_offlineSuffixBn,
            ' এই উত্তরটি আপনার ফোনের এআই অফলাইন আইন ভাণ্ডার থেকে লিখেছে; প্রতিটি সংখ্যা যাচাই করা হয়েছে।'),
        messageEn: n.messageEn.replaceAll(_offlineSuffixEn,
            ' The AI on your phone wrote this answer from the offline law pack; every number was checked.'),
      );

  /// The notice shown above an offline answer, from the failure that caused the fallback.
  static ServiceNotice noticeFor(AppFailure? f) {
    String bn(String fallback) => (f?.messageBn?.isNotEmpty ?? false) ? f!.messageBn! : fallback;
    String en(String fallback) => (f?.messageEn?.isNotEmpty ?? false) ? f!.messageEn! : fallback;
    const offlineSuffixBn = _offlineSuffixBn;
    const offlineSuffixEn = _offlineSuffixEn;
    switch (f) {
      case QuotaFailure():
        return ServiceNotice(
          kind: 'quota',
          messageBn: bn('আজকের অনলাইন প্রশ্নের সীমা শেষ হয়েছে।') + offlineSuffixBn,
          messageEn: en('You have used today\'s online questions.') + offlineSuffixEn,
        );
      case RateLimitFailure():
        return const ServiceNotice(
          kind: 'rate_limited',
          messageBn: 'অল্প সময়ে অনেক প্রশ্ন পাঠানো হয়েছে, এক মিনিট পর আবার চেষ্টা করুন।$offlineSuffixBn',
          messageEn: 'Too many questions in a short time; please try again in a minute.$offlineSuffixEn',
        );
      case AuthFailure():
        return const ServiceNotice(
          kind: 'signin_required',
          messageBn: 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে, অনলাইন উত্তরের জন্য আবার সাইন ইন করুন।$offlineSuffixBn',
          messageEn: 'Your session has expired; sign in again for online answers.$offlineSuffixEn',
        );
      case NetworkFailure(code: 'timeout'):
        return const ServiceNotice(
          kind: 'timeout',
          messageBn: 'সার্ভার থেকে উত্তর আসতে দেরি হচ্ছে।$offlineSuffixBn',
          messageEn: 'The server is taking too long.$offlineSuffixEn',
        );
      case NetworkFailure():
        return const ServiceNotice(
          kind: 'offline',
          messageBn: 'সার্ভারে পৌঁছানো যাচ্ছে না।$offlineSuffixBn',
          messageEn: 'Could not reach the server.$offlineSuffixEn',
        );
      default:
        return const ServiceNotice(
          kind: 'server',
          messageBn: 'এই মুহূর্তে অনলাইন সহায়তা পাওয়া যাচ্ছে না।$offlineSuffixBn',
          messageEn: 'Online help is unavailable right now.$offlineSuffixEn',
        );
    }
  }

  @override
  void cancel(String requestId) {
    _cancelled.add(requestId);
  }
}

class _Cancelled implements Exception {
  const _Cancelled();
  @override
  String toString() => 'Request cancelled by user';
}
