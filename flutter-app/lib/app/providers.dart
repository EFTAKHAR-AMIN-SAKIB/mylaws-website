import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/saved_conversation_service.dart';
import '../data/local/bundled_pack_repository.dart';
import '../data/local/local_draft_repository.dart';
import '../data/local/local_settings_repository.dart';
import '../data/remote/answer_regenerator.dart';
import '../data/remote/catalog_source_repository.dart';
import '../data/remote/cloud_history_repository.dart';
import '../data/remote/online_answer_repository.dart';
import '../data/remote/online_api_client.dart';
import '../data/remote/online_auth_repository.dart';
import '../data/remote/online_quota_repository.dart';
import '../data/remote/remote_office_repository.dart';
import '../domain/models/answer_request.dart';
import '../domain/models/answer_response.dart';
import '../domain/models/app_failure.dart';
import '../domain/models/checklist_step.dart';
import '../domain/models/draft_document.dart';
import '../domain/models/fact.dart';
import '../domain/models/pack_state.dart';
import '../domain/models/user_quota.dart';
import '../domain/repositories/answer_repository.dart';
import '../domain/repositories/auth_repository.dart';
import '../domain/repositories/draft_repository.dart';
import '../domain/repositories/office_repository.dart';
import '../domain/repositories/pack_repository.dart';
import '../domain/repositories/quota_repository.dart';
import '../domain/repositories/settings_repository.dart';
import '../domain/repositories/source_repository.dart';

// --- Service Registries ---
// Defaults are the REAL implementations. Demo fixtures exist only in lib/app/dev_overrides.dart,
// which only lib/main_dev.dart imports (enforced by test/release_wiring_test.dart).
final apiClientProvider = Provider<OnlineApiClient>((ref) => OnlineApiClient());

/// "Show in the other language" for an answer, through the website (see AnswerRegenerator).
final answerRegeneratorProvider =
    Provider<AnswerRegenerator>((ref) => AnswerRegenerator(ref.watch(apiClientProvider)));

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return OnlineAuthRepository(ref.watch(apiClientProvider));
});

/// True when a signed-in Firebase session exists (guests and signed-out users: false).
final hasSessionProvider = Provider<Future<bool> Function()>((ref) {
  final auth = ref.watch(authRepositoryProvider);
  return () async {
    if (auth is OnlineAuthRepository) return (await auth.getIdToken()) != null;
    final u = auth.currentUser;
    return u != null && !u.isGuest;
  };
});

final answerRepositoryProvider = Provider<AnswerRepository>((ref) {
  return OnlineAnswerRepository(ref.watch(apiClientProvider), hasSession: ref.watch(hasSessionProvider));
});

final sourceRepositoryProvider = Provider<SourceRepository>((ref) {
  return CatalogSourceRepository(ref.watch(apiClientProvider));
});

final officeRepositoryProvider = Provider<OfficeRepository>((ref) {
  return RemoteOfficeRepository(ref.watch(apiClientProvider));
});

final draftRepositoryProvider = Provider<DraftRepository>((ref) {
  return LocalDraftRepository();
});

final packRepositoryProvider = Provider<PackRepository>((ref) {
  return BundledPackRepository();
});

final quotaRepositoryProvider = Provider<QuotaRepository>((ref) {
  return OnlineQuotaRepository(ref.watch(apiClientProvider), hasSession: ref.watch(hasSessionProvider));
});

final settingsRepositoryProvider = Provider<SettingsRepository>((ref) {
  return LocalSettingsRepository();
});

final cloudHistoryRepositoryProvider = Provider<CloudHistoryRepository>((ref) {
  return CloudHistoryRepository(ref.watch(apiClientProvider));
});

// --- Auth State ---
final authStateProvider = StreamProvider<AuthUser?>((ref) {
  return ref.watch(authRepositoryProvider).authStateChanges();
});

// --- Quota State ---
final quotaStateProvider = StreamProvider<UserQuota>((ref) {
  // Re-read the server quota whenever the citizen signs in or out.
  ref.watch(authStateProvider);
  return ref.watch(quotaRepositoryProvider).watchQuota();
});

// --- Pack State ---
final packStateProvider = StreamProvider<PackState>((ref) {
  return ref.watch(packRepositoryProvider).watchPackState();
});

// --- Settings State ---
class SettingsNotifier extends StateNotifier<UserSettings> {
  final SettingsRepository _repo;

  SettingsNotifier(this._repo) : super(const UserSettings()) {
    _init();
  }

  Future<void> _init() async {
    state = await _repo.getSettings();
  }

  Future<void> update(UserSettings next) async {
    state = next;
    await _repo.updateSettings(next);
  }

  Future<void> setLocale(String lang) async {
    final next = state.copyWith(appLanguage: lang);
    await update(next);
  }

  Future<void> setTheme(AppThemeMode mode) async {
    final next = state.copyWith(themeMode: mode);
    await update(next);
  }
}

final settingsProvider =
    StateNotifierProvider<SettingsNotifier, UserSettings>((ref) {
  return SettingsNotifier(ref.watch(settingsRepositoryProvider));
});

// --- Conversation State Model ---
class ChatMessage {
  final String id;
  final String role; // 'user' or 'assistant'
  final String text;
  final AnswerResponse? response;
  final bool isSuperseded;
  final DateTime timestamp;
  final bool shouldAnimate;

  const ChatMessage({
    required this.id,
    required this.role,
    required this.text,
    this.response,
    this.isSuperseded = false,
    required this.timestamp,
    this.shouldAnimate = false,
  });

  ChatMessage copyWith({bool? isSuperseded, bool? shouldAnimate}) {
    return ChatMessage(
      id: id,
      role: role,
      text: text,
      response: response,
      isSuperseded: isSuperseded ?? this.isSuperseded,
      timestamp: timestamp,
      shouldAnimate: shouldAnimate ?? this.shouldAnimate,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'role': role,
        'text': text,
        if (response != null) 'response': response!.toJson(),
        'isSuperseded': isSuperseded,
        // UTC ("...Z"), so the saved time stays right if the phone's time zone changes. Older saves
        // without the Z are read back as local time, as they were written.
        'timestamp': timestamp.toUtc().toIso8601String(),
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) {
    return ChatMessage(
      id: json['id'] as String,
      role: json['role'] as String,
      text: json['text'] as String,
      response: json['response'] != null
          ? AnswerResponse.fromJson(json['response'] as Map<String, dynamic>)
          : null,
      isSuperseded: json['isSuperseded'] as bool? ?? false,
      timestamp: DateTime.tryParse(json['timestamp'] as String? ?? '') ??
          DateTime.now(),
      shouldAnimate: false,
    );
  }
}

class ConversationState {
  final String caseId;
  final List<ChatMessage> messages;
  final List<Fact> facts;
  final List<ChecklistStep> checklist;
  final bool isWorking;
  final String? activeRequestId;
  final String? errorMessage;
  final String preservedInput;

  const ConversationState({
    required this.caseId,
    this.messages = const [],
    this.facts = const [],
    this.checklist = const [],
    this.isWorking = false,
    this.activeRequestId,
    this.errorMessage,
    this.preservedInput = '',
  });

  ConversationState copyWith({
    String? caseId,
    List<ChatMessage>? messages,
    List<Fact>? facts,
    List<ChecklistStep>? checklist,
    bool? isWorking,
    String? activeRequestId,
    String? errorMessage,
    String? preservedInput,
  }) {
    return ConversationState(
      caseId: caseId ?? this.caseId,
      messages: messages ?? this.messages,
      facts: facts ?? this.facts,
      checklist: checklist ?? this.checklist,
      isWorking: isWorking ?? this.isWorking,
      activeRequestId: activeRequestId,
      errorMessage: errorMessage,
      preservedInput: preservedInput ?? this.preservedInput,
    );
  }
}

class ConversationNotifier extends StateNotifier<ConversationState> {
  final AnswerRepository _answerRepo;
  final QuotaRepository _quotaRepo;
  final Ref? _ref;

  ConversationNotifier(this._answerRepo, this._quotaRepo, [this._ref])
      : super(ConversationState(
            caseId: 'case_${DateTime.now().millisecondsSinceEpoch}'));

  void setPreservedInput(String text) {
    state = state.copyWith(preservedInput: text);
  }

  void startNewConversation() {
    state = ConversationState(
      caseId: 'case_${DateTime.now().millisecondsSinceEpoch}',
    );
  }

  void loadSavedConversation({
    required String caseId,
    required List<ChatMessage> messages,
    List<Fact> facts = const [],
    List<ChecklistStep> checklist = const [],
  }) {
    state = ConversationState(
      caseId: caseId,
      messages: messages,
      facts: facts,
      checklist: checklist,
      isWorking: false,
      activeRequestId: null,
      errorMessage: null,
      preservedInput: '',
    );
  }

  Future<void> sendNarrative(String userText,
      {required String language, List<Fact> facts = const []}) async {
    if (userText.trim().isEmpty) return;

    // No local quota gate: the server owns the daily quota. If it is used up, the server answers 429
    // and the citizen still gets the offline-pack answer with a calm notice saying why.

    final userMsg = ChatMessage(
      id: 'turn_${DateTime.now().millisecondsSinceEpoch}',
      role: 'user',
      text: userText.trim(),
      timestamp: DateTime.now(),
    );

    final reqId = 'req_${DateTime.now().millisecondsSinceEpoch}';
    state = state.copyWith(
      messages: [...state.messages, userMsg],
      // A detail the person just settled replaces what was thought before.
      facts: [
        for (final f in state.facts)
          if (!facts.any((n) => n.fieldId == f.fieldId)) f,
        ...facts,
      ],
      isWorking: true,
      activeRequestId: reqId,
      errorMessage: null,
      preservedInput: '',
    );

    try {
      final history = state.messages
          .where((m) => m.text.trim().isNotEmpty)
          // With a prefix on originalMessage the adapter cannot tell that this turn is already in it.
          .where((m) => facts.isEmpty || !identical(m, userMsg))
          .map((m) => {
                'role': m.role,
                'content': m.text.trim(),
              })
          .toList();

      final preferOffline = _ref?.read(settingsProvider).preferOffline ?? false;
      final req = AnswerRequest(
        requestId: reqId,
        caseId: state.caseId,
        // The server knows an answer to its own question by these words (src/lib/answerRetrieval.ts).
        originalMessage: facts.isEmpty
            ? userText.trim()
            : '${language == 'en' ? 'Additional confirmed details:' : 'অতিরিক্ত নিশ্চিত তথ্য:'} ${userText.trim()}',
        language: language,
        facts: state.facts,
        conversationHistory: history,
        requestedMode: preferOffline ? 'offline' : 'online',
      );

      final started = DateTime.now();
      final res = await _answerRepo.sendTurn(req);
      // Stopped, edited or a new conversation meanwhile: this reply belongs to nothing on screen.
      if (state.activeRequestId != reqId) return;
      // An instant offline answer still shows the working card briefly, so the reply does not flash in.
      final took = DateTime.now().difference(started);
      if (took < minWorkingTime) await Future<void>.delayed(minWorkingTime - took);
      if (state.activeRequestId != reqId) return;

      // Check if response supersedes previous
      List<ChatMessage> updatedMessages = state.messages;
      if (res.supersedesAnswerId != null) {
        updatedMessages = updatedMessages.map((m) {
          if (m.role == 'assistant' &&
              m.response?.answerId == res.supersedesAnswerId) {
            return m.copyWith(isSuperseded: true);
          }
          return m;
        }).toList();
      }

      final assistantMsg = ChatMessage(
        id: 'turn_res_${DateTime.now().millisecondsSinceEpoch}',
        role: 'assistant',
        text: res.plainLanguageExplanation?.meaning ??
            res.explanation.firstOrNull?.text ??
            '',
        response: res,
        timestamp: DateTime.now(),
        shouldAnimate: true,
      );

      // The server counted this question (or not, for greetings); show what it reports.
      if (res.userQuota != null) {
        _quotaRepo.updateQuota(res.userQuota!);
      }

      state = state.copyWith(
        messages: [...updatedMessages, assistantMsg],
        facts: [...state.facts, ...res.userFacts],
        checklist: res.checklist.isNotEmpty ? res.checklist : state.checklist,
        isWorking: false,
        activeRequestId: null,
      );
      SavedConversationService.saveConversation(state);
    } catch (e) {
      if (state.activeRequestId != reqId) return;
      final errorMsg =
          e is AppFailure ? (e.messageBn ?? e.message) : e.toString();
      state = state.copyWith(
        isWorking: false,
        activeRequestId: null,
        errorMessage: errorMsg,
        preservedInput: userText,
      );
    }
  }

  /// Shortest time the working card stays up; tests set zero.
  static Duration minWorkingTime = const Duration(milliseconds: 900);

  /// Edit-and-resend: replaces the user message [messageId] with [newText], drops every message after it, and
  /// asks again. Facts and the checklist are rebuilt from the answers that remain.
  Future<void> editAndResend(String messageId, String newText, {required String language}) async {
    final text = newText.trim();
    if (text.isEmpty) return;
    final index = state.messages.indexWhere((m) => m.id == messageId && m.role == 'user');
    if (index < 0) return;
    if (state.activeRequestId != null) _answerRepo.cancel(state.activeRequestId!);
    final kept = state.messages.sublist(0, index);
    final answers = kept.where((m) => m.role == 'assistant' && m.response != null).toList();
    state = ConversationState(
      caseId: state.caseId,
      messages: kept,
      facts: [for (final m in answers) ...m.response!.userFacts],
      checklist: answers.isEmpty ? const [] : answers.last.response!.checklist,
    );
    await sendNarrative(text, language: language);
  }

  void stop() {
    if (state.activeRequestId != null) {
      _answerRepo.cancel(state.activeRequestId!);
      state = state.copyWith(isWorking: false, activeRequestId: null);
    }
  }

  void toggleChecklistStep(String stepId) {
    final next = state.checklist.map((c) {
      if (c.id == stepId) {
        return c.copyWith(completed: !c.completed);
      }
      return c;
    }).toList();
    state = state.copyWith(checklist: next);
  }
}

final conversationProvider =
    StateNotifierProvider<ConversationNotifier, ConversationState>((ref) {
  return ConversationNotifier(
    ref.watch(answerRepositoryProvider),
    ref.watch(quotaRepositoryProvider),
    ref,
  );
});

// --- Drafts State ---
final savedDraftsProvider = FutureProvider<List<DraftDocument>>((ref) {
  return ref.watch(draftRepositoryProvider).getSavedDrafts();
});
