import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// No fixture or demo data may be reachable from a release entry point. This follows every
/// relative and package:mylaws import from each production main and fails if any of them reaches
/// the demo fixture adapter or the fixtures folder. Only main_dev.dart may use them.
const _releaseEntries = ['lib/main.dart', 'lib/main_live.dart', 'lib/main_staging.dart'];
const _forbidden = ['lib/data/fixtures/'];

// A whole import/export statement, so conditional imports (`import 'a.dart' if (dart.library.io) 'b.dart';`)
// contribute every target, not only the first (audit M13).
final _importRe = RegExp(r'''^\s*(?:import|export)\s+([^;]+);''', multiLine: true);
final _quotedRe = RegExp(r'''['"]([^'"]+)['"]''');

String _norm(String p) => p.replaceAll('\\', '/');

Set<String> _closure(String entry) {
  final seen = <String>{};
  final queue = [_norm(entry)];
  while (queue.isNotEmpty) {
    final file = queue.removeLast();
    if (!seen.add(file)) continue;
    final f = File(file);
    if (!f.existsSync()) continue;
    final uris = [
      for (final m in _importRe.allMatches(f.readAsStringSync()))
        for (final q in _quotedRe.allMatches(m.group(1)!)) q.group(1)!,
    ];
    for (final uri in uris) {
      String? target;
      if (uri.startsWith('package:mylaws/')) {
        target = 'lib/${uri.substring('package:mylaws/'.length)}';
      } else if (!uri.contains(':')) {
        target = Uri.file('${File(file).parent.path}/').resolve(uri).toFilePath(windows: false);
        target = _norm(target);
        final libIdx = target.lastIndexOf('/lib/');
        target = libIdx >= 0 ? target.substring(libIdx + 1) : target;
      }
      if (target != null && target.endsWith('.dart')) queue.add(target);
    }
  }
  return seen;
}

void main() {
  for (final entry in _releaseEntries) {
    test('$entry does not reach demo fixtures', () {
      final files = _closure(entry);
      expect(files.length, greaterThan(20), reason: 'import walk should cover the app');
      final bad = files.where((f) => _forbidden.any(f.startsWith)).toList();
      expect(bad, isEmpty, reason: '$entry reaches fixture code: $bad');
    });
  }

  test('the walk does find fixtures from main_dev.dart (the check is not vacuous)', () {
    final files = _closure('lib/main_dev.dart');
    expect(files.any((f) => f.startsWith('lib/data/fixtures/')), isTrue);
  });

  test('conditional imports are followed (both targets of model_file_storage.dart)', () {
    final files = _closure('lib/core/services/model_file_storage/model_file_storage.dart');
    expect(files, contains('lib/core/services/model_file_storage/model_file_storage_stub.dart'));
    expect(files, contains('lib/core/services/model_file_storage/model_file_storage_io.dart'));
  });

  test('demo fixtures are bundled for the dev flavour only, never for staging or prod (M13)', () {
    final lines = File('pubspec.yaml').readAsLinesSync();
    final assetLines = <int>[
      for (var i = 0; i < lines.length; i++)
        if (lines[i].contains('contract/fixtures')) i,
    ];
    expect(assetLines, hasLength(1), reason: 'contract/fixtures must be listed once, as a flavour-limited asset');
    final i = assetLines.single;
    expect(lines[i].trim(), '- path: contract/fixtures/');
    expect(lines[i + 1].trim(), 'flavors:');
    expect(lines[i + 2].trim(), '- dev');
    final next = i + 3 < lines.length ? lines[i + 3].trim() : '';
    expect(next.startsWith('- ') && !next.startsWith('- path') && !next.contains('/'), isFalse,
        reason: 'only the dev flavour may bundle the fixtures');
  });

  test('release entries use the production bootstrap', () {
    for (final entry in _releaseEntries) {
      expect(File(entry).readAsStringSync(), contains('runProductionApp('), reason: entry);
    }
  });
}
