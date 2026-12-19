import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../core/logging/app_logger.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/fact.dart';
import '../../domain/repositories/draft_repository.dart';

/// Production draft repository.
///
/// Before this existed, release builds still resolved [DraftRepository] to the demo fixture adapter:
/// GD / DIFE / DNCRP drafts opened pre-filled with "[SYNTHETIC SAMPLE]" text instead of the user's
/// facts, and "saved" drafts lived only in memory and vanished when the app was closed.
///
/// This implementation builds every draft from the user's own conversation facts with the verified
/// templates in [DraftDocument.createDefault], and persists saved drafts on the device only
/// (SharedPreferences, never uploaded).
class LocalDraftRepository implements DraftRepository {
  static const String _storageKey = 'saved_drafts_v1';

  List<DraftDocument>? _cache;

  @override
  Future<DraftDocument> prepareDraft({
    required DocumentType type,
    required List<Fact> facts,
    String? id,
  }) async {
    if (id != null && id.isNotEmpty) {
      final saved = await getSavedDrafts();
      for (final d in saved) {
        if (d.id == id) return d;
      }
    }
    return DraftDocument.createDefault(type: type, facts: facts, id: id);
  }

  @override
  Future<void> saveDraft(DraftDocument draft) async {
    final list = List<DraftDocument>.from(await getSavedDrafts());
    list.removeWhere((d) => d.id == draft.id);
    list.insert(0, draft);
    _cache = list;
    await _persist();
  }

  @override
  Future<List<DraftDocument>> getSavedDrafts() async {
    final cached = _cache;
    if (cached != null) return List.unmodifiable(cached);
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_storageKey);
      if (raw != null && raw.isNotEmpty) {
        final decoded = jsonDecode(raw) as List<dynamic>;
        _cache = decoded
            .map((e) => DraftDocument.fromJson(e as Map<String, dynamic>))
            .toList();
      } else {
        _cache = <DraftDocument>[];
      }
    } catch (e) {
      AppLogger.w('Could not read saved drafts: $e');
      _cache = <DraftDocument>[];
    }
    return List.unmodifiable(_cache!);
  }

  @override
  Future<void> deleteDraft(String id) async {
    final list = List<DraftDocument>.from(await getSavedDrafts());
    list.removeWhere((d) => d.id == id);
    _cache = list;
    await _persist();
  }

  @override
  Future<void> deleteAllDrafts() async {
    final prefs = await SharedPreferences.getInstance();
    if (!await prefs.remove(_storageKey)) {
      throw StateError('Saved drafts could not be removed');
    }
    _cache = <DraftDocument>[];
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final encoded =
          jsonEncode((_cache ?? const <DraftDocument>[]).map((d) => d.toJson()).toList());
      await prefs.setString(_storageKey, encoded);
    } catch (e) {
      AppLogger.w('Could not persist saved drafts: $e');
    }
  }
}
