import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

import '../../app/providers.dart';
import '../../domain/models/checklist_step.dart';
import '../../domain/models/fact.dart';

/// Representation of a persistent saved legal consultation session
class SavedConversation {
  final String id;
  final String title;
  final String snippet;
  final DateTime createdAt;
  final DateTime updatedAt;
  final int turnCount;
  final List<ChatMessage> messages;
  final List<Fact> facts;
  final List<ChecklistStep> checklist;

  const SavedConversation({
    required this.id,
    required this.title,
    required this.snippet,
    required this.createdAt,
    required this.updatedAt,
    required this.turnCount,
    required this.messages,
    this.facts = const [],
    this.checklist = const [],
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'snippet': snippet,
        'createdAt': createdAt.toIso8601String(),
        'updatedAt': updatedAt.toIso8601String(),
        'turnCount': turnCount,
        'messages': messages.map((m) => m.toJson()).toList(),
        'facts': facts.map((f) => f.toJson()).toList(),
        'checklist': checklist.map((c) => c.toJson()).toList(),
      };

  factory SavedConversation.fromJson(Map<String, dynamic> json) {
    final msgList = (json['messages'] as List<dynamic>? ?? [])
        .map((m) => ChatMessage.fromJson(m as Map<String, dynamic>))
        .toList();

    final factsList = (json['facts'] as List<dynamic>? ?? [])
        .map((f) => Fact.fromJson(f as Map<String, dynamic>))
        .toList();

    final checklistList = (json['checklist'] as List<dynamic>? ?? [])
        .map((c) => ChecklistStep.fromJson(c as Map<String, dynamic>))
        .toList();

    return SavedConversation(
      id: json['id'] as String,
      title: json['title'] as String,
      snippet: json['snippet'] as String,
      createdAt: DateTime.tryParse(json['createdAt'] as String? ?? '') ??
          DateTime.now(),
      updatedAt: DateTime.tryParse(json['updatedAt'] as String? ?? '') ??
          DateTime.now(),
      turnCount: json['turnCount'] as int? ?? msgList.length,
      messages: msgList,
      facts: factsList,
      checklist: checklistList,
    );
  }
}

/// Persistent service that manages citizen conversation history
class SavedConversationService {
  static const String _storageKey = 'saved_conversations_v1';

  static List<SavedConversation>? _memoryCache;

  /// Retrieves all saved conversations, populating default realistic legal cases if empty
  static Future<List<SavedConversation>> getConversations() async {
    if (_memoryCache != null) return _memoryCache!;

    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_storageKey);
      if (raw != null && raw.isNotEmpty) {
        final decoded = jsonDecode(raw) as List<dynamic>;
        _memoryCache = decoded
            .map((item) =>
                SavedConversation.fromJson(item as Map<String, dynamic>))
            .toList();
        return _memoryCache!;
      }
    } catch (_) {}

    // A real user's history starts empty. (Previously two invented sample cases were seeded here,
    // so citizens saw conversations they had never had.) Demo content belongs to the dev flavor only.
    _memoryCache = <SavedConversation>[];
    return _memoryCache!;
  }

  /// Cut at a space, so a word (or a Bangla conjunct) is never split. The screen limits the lines shown.
  static String _shorten(String text, int max) {
    if (text.length <= max) return text;
    final space = text.lastIndexOf(RegExp(r'\s'), max);
    return '${text.substring(0, space > 0 ? space : max).trimRight()}...';
  }

  /// Automatically saves or updates the active conversation state
  static Future<void> saveConversation(ConversationState state) async {
    if (state.messages.isEmpty) return;

    final list = await getConversations();

    // Derive readable title from the first citizen question
    final firstUserMsg =
        state.messages.where((m) => m.role == 'user').firstOrNull?.text ?? '';
    final title = firstUserMsg.isNotEmpty
        ? _shorten(firstUserMsg, 120)
        : 'আইনি পরামর্শ অধিবেশন';

    // Derive snippet from the latest assistant response meaning
    final lastAssistant =
        state.messages.where((m) => m.role == 'assistant').lastOrNull;
    final snippet = lastAssistant?.text.isNotEmpty == true
        ? _shorten(lastAssistant!.text, 160)
        : firstUserMsg;

    final existingIndex = list.indexWhere((c) => c.id == state.caseId);
    final now = DateTime.now();

    final item = SavedConversation(
      id: state.caseId,
      title: title,
      snippet: snippet,
      createdAt: existingIndex >= 0 ? list[existingIndex].createdAt : now,
      updatedAt: now,
      turnCount: state.messages.length,
      messages: state.messages,
      facts: state.facts,
      checklist: state.checklist,
    );

    if (existingIndex >= 0) {
      list[existingIndex] = item;
    } else {
      list.insert(0, item);
    }

    _memoryCache = list;
    await _persist();
  }

  /// Deletes a saved conversation by ID
  static Future<void> deleteConversation(String id) async {
    final list = await getConversations();
    list.removeWhere((c) => c.id == id);
    _memoryCache = list;
    await _persist();
  }

  /// Deletes every saved conversation from this phone. Throws when storage refuses.
  static Future<void> deleteAll() async {
    final prefs = await SharedPreferences.getInstance();
    if (!await prefs.remove(_storageKey)) {
      throw StateError('Saved conversations could not be removed');
    }
    _memoryCache = <SavedConversation>[];
  }

  static Future<void> _persist() async {
    if (_memoryCache == null) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      final jsonStr = jsonEncode(_memoryCache!.map((c) => c.toJson()).toList());
      await prefs.setString(_storageKey, jsonStr);
    } catch (_) {}
  }

  /// Clears the in-memory cache so the next read comes from storage (tests, and after erasing data).
  static void resetCacheForTest() => _memoryCache = null;
}
