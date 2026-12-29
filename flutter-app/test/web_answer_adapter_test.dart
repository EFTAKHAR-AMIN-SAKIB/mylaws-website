import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart' hide Intent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/features/conversation/assistant_message.dart';
import 'package:mylaws/l10n/app_localizations.dart';
import 'package:mylaws/app/providers.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/data/remote/online_answer_repository.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/data/remote/web_answer_adapter.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/app_failure.dart';
import 'package:mylaws/domain/models/fact.dart';

/// The fixtures are written by the website's tests (tests/app_contract.test.ts) from the real
/// /api/answer route, so these tests fail if the web response shape drifts from what the app reads.
Map<String, dynamic> _fixture(String name) =>
    jsonDecode(File('test/fixtures/web_contract/$name.json').readAsStringSync()) as Map<String, dynamic>;

Map<String, dynamic> _body(String name) => _fixture(name)['body'] as Map<String, dynamic>;

http.Response _asResponse(String name) {
  final f = _fixture(name);
  return http.Response.bytes(utf8.encode(jsonEncode(f['body'])), f['status'] as int,
      headers: {'content-type': 'application/json; charset=utf-8'});
}

const _okFixtures = ['greeting_bn', 'clarifying_bn', 'legal_bn', 'legal_en', 'follow_up_bn', 'out_of_scope_en'];

AnswerRequest _req(String text, {List<Map<String, String>> history = const []}) => AnswerRequest(
      requestId: 'req_${text.hashCode}',
      originalMessage: text,
      language: 'bn',
      conversationHistory: history,
      requestedMode: 'online',
    );

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  group('web /api/answer fixtures -> AnswerResponse', () {
    for (final name in _okFixtures) {
      test('$name parses, and every cited provision exists in the bundled corpus', () {
        final res = WebAnswerAdapter.fromWebJson(_body(name));
        final cited = <String>{
          ...res.relevantSourceIds,
          for (final c in res.explanation) ...c.sourceIds,
          for (final s in res.checklist) ...s.sourceIds,
        };
        for (final id in cited) {
          expect(LegalProvisionsCatalog.getById(id), isNotNull, reason: '$name cites $id, missing from app corpus');
        }
        expect(res.userQuota?.isKnown, isTrue, reason: 'quota comes from the server');
      });
    }

    test('legal_bn (expired medicine) is an answer grounded in consumer-60', () {
      final res = WebAnswerAdapter.fromWebJson(_body('legal_bn'));
      expect(res.outcome, Outcome.answered);
      expect(res.intent, Intent.newIssue);
      expect(res.relevantSourceIds, contains('consumer-60'));
      expect(res.checklist, isNotEmpty);
      expect(res.engineProvenance, isNot(ProcessingEngine.demoFixture));
    });

    test('clarifying_bn asks before answering', () {
      final res = WebAnswerAdapter.fromWebJson(_body('clarifying_bn'));
      expect(res.outcome, Outcome.clarificationNeeded);
      expect(res.questions.isNotEmpty || res.clarificationQuestions.isNotEmpty, isTrue);
    });

    test('greeting shows the conversational reply and no checklist', () {
      final body = _body('greeting_bn');
      final res = WebAnswerAdapter.fromWebJson(body);
      expect(res.plainLanguageExplanation?.meaning, (body['followUpResponse'] as Map)['directAnswer'].toString().trim());
      expect(res.checklist, isEmpty);
      expect(res.intent, Intent.other);
    });

    test('out-of-scope is unsupported and cites nothing', () {
      final res = WebAnswerAdapter.fromWebJson(_body('out_of_scope_en'));
      expect(res.outcome, Outcome.unsupportedScope);
      expect(res.explanation.expand((c) => c.sourceIds), isEmpty);
      expect(res.checklist, isEmpty);
    });

    testWidgets('the question the server asks back is shown with its choices, and one tap answers it', (tester) async {
      SharedPreferences.setMockInitialValues({});
      final res = WebAnswerAdapter.fromWebJson(_body('clarifying_bn'));
      (String, Fact)? sent;
      await tester.pumpWidget(ProviderScope(
        child: MaterialApp(
          theme: AppTheme.lightTheme,
          locale: const Locale('bn'),
          supportedLocales: AppLocalizations.supportedLocales,
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          home: Scaffold(
            body: SingleChildScrollView(
              child: AssistantMessage(
                message: ChatMessage(id: 'a', role: 'assistant', text: '', response: res, timestamp: DateTime(2026)),
                isBangla: true,
                onClarify: (text, fact) => sent = (text, fact),
              ),
            ),
          ),
        ),
      ));
      await tester.pump(const Duration(seconds: 2));
      expect(find.textContaining('নাকি সরকারি অফিসে'), findsWidgets);
      final epz = find.widgetWithText(ActionChip, 'ইপিজেড (EPZ) এলাকার কারখানা');
      await tester.ensureVisible(epz);
      await tester.tap(epz);
      expect(sent!.$1, 'ইপিজেড (EPZ) এলাকার কারখানা');
      expect((sent!.$2.fieldId, sent!.$2.value, sent!.$2.status), ('employment', 'epz', FactStatus.userConfirmed));
      expect(tester.takeException(), isNull);
    });

    test('follow-up shows the follow-up answer for this turn', () {
      final body = _body('follow_up_bn');
      final res = WebAnswerAdapter.fromWebJson(body);
      expect(res.plainLanguageExplanation?.meaning, (body['followUpResponse'] as Map)['directAnswer'].toString().trim());
      expect(res.intent, Intent.followUpExplain);
      expect([for (final s in res.checklist) s.text], (body['followUpResponse'] as Map)['keyPoints'] ?? const [],
          reason: 'only the points of this reply, not the whole case again');
    });
  });

  group('web error fixtures -> AppFailure', () {
    test('401 is an auth failure', () {
      expect(() => OnlineApiClient.handleResponse(_asResponse('error_401')), throwsA(isA<AuthFailure>()));
    });

    test('429 quota_exceeded is a quota failure with a bilingual message', () {
      expect(
        () => OnlineApiClient.handleResponse(_asResponse('error_429_quota')),
        throwsA(isA<QuotaFailure>()
            .having((f) => f.messageBn, 'bn', isNotEmpty)
            .having((f) => f.messageEn, 'en', isNotEmpty)),
      );
    });

    test('other 429 is a rate limit, 5xx is a server failure', () {
      expect(() => OnlineApiClient.handleResponse(http.Response('{"error":"rate_limited"}', 429)),
          throwsA(isA<RateLimitFailure>()));
      expect(() => OnlineApiClient.handleResponse(http.Response('{}', 503)), throwsA(isA<AppFailure>()));
    });
  });

  group('AnswerRequest -> web request', () {
    test('history uses role/content, drops the duplicated current message, keeps 10 turns', () {
      final history = [
        for (var i = 0; i < 14; i++) {'role': i.isEven ? 'user' : 'assistant', 'text': 'turn $i'},
        {'role': 'user', 'content': 'আমার বেতন দিচ্ছে না'},
      ];
      final web = WebAnswerAdapter.toWebRequest(_req('আমার বেতন দিচ্ছে না', history: history));
      final h = (web['conversationHistory'] as List).cast<Map<String, String>>();
      expect(h, hasLength(10));
      expect(h.every((m) => m.keys.toSet().containsAll({'role', 'content'})), isTrue);
      expect(h.last['content'], isNot('আমার বেতন দিচ্ছে না'));
      expect(web['originalMessage'], 'আমার বেতন দিচ্ছে না');
      expect(web['language'], 'bn');
    });

    test('facts map to the web statuses', () {
      const r = AnswerRequest(
        requestId: 'r1',
        originalMessage: 'x',
        language: 'en',
        requestedMode: 'online',
        facts: [
          Fact(fieldId: 'district', value: 'Dhaka', status: FactStatus.userStated),
          Fact(fieldId: 'empty', value: '  ', status: FactStatus.userStated),
        ],
      );
      final facts = (WebAnswerAdapter.toWebRequest(r)['facts'] as List).cast<Map<String, dynamic>>();
      expect(facts, hasLength(1));
      expect(facts.single['status'], 'user_reported');
    });
  });

  group('OnlineAnswerRepository falls back to the offline pack with a notice', () {
    const wage = 'মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?';

    Future<AnswerResponse> send(MockClient mock, {bool signedIn = true}) {
      final client = OnlineApiClient(baseUrl: 'https://api.test', client: mock);
      final repo = OnlineAnswerRepository(client, hasSession: () async => signedIn);
      return repo.sendTurn(_req(wage));
    }

    test('success returns the server answer with no notice', () async {
      final res = await send(MockClient((_) async => _asResponse('legal_bn')));
      expect(res.serviceNotice, isNull);
      expect(res.relevantSourceIds, contains('consumer-60'));
    });

    test('429 quota -> offline answer + quota notice', () async {
      final res = await send(MockClient((_) async => _asResponse('error_429_quota')));
      expect(res.serviceNotice?.kind, 'quota');
      expect(res.outcome, Outcome.answered);
      expect(res.explanation.expand((c) => c.sourceIds), contains('labour-123'));
    });

    test('no network -> offline answer + offline notice', () async {
      final res = await send(MockClient((_) async => throw const SocketException('down')));
      expect(res.serviceNotice?.kind, 'offline');
      expect(res.serviceNotice?.messageBn, isNotEmpty);
      expect(res.serviceNotice?.messageEn, isNotEmpty);
    });

    test('401 that survives refresh -> sign-in notice', () async {
      final res = await send(MockClient((_) async => _asResponse('error_401')));
      expect(res.serviceNotice?.kind, 'signin_required');
    });

    test('guests never call the server', () async {
      var calls = 0;
      final res = await send(MockClient((_) async {
        calls++;
        return _asResponse('legal_bn');
      }), signedIn: false);
      expect(calls, 0);
      expect(res.serviceNotice?.kind, 'signin_required');
    });
  });
}
