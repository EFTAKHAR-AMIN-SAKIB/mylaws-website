import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// No fixture or demo data may be reachable from a release entry point. This follows every
/// relative and package:mylaws import from each production main and fails if any of them reaches
/// the demo fixture adapter or the fixtures folder. Only main_dev.dart may use them.
const _releaseEntries = ['lib/main.dart', 'lib/main_live.dart', 'lib/main_staging.dart'];
const _forbidden = ['lib/data/fixtures/'];

final _importRe = RegExp(r'''^\s*(?:import|export)\s+['"]([^'"]+)['"]''', multiLine: true);

String _norm(String p) => p.replaceAll('\\', '/');

Set<String> _closure(String entry) {
  final seen = <String>{};
  final queue = [_norm(entry)];
  while (queue.isNotEmpty) {
    final file = queue.removeLast();
    if (!seen.add(file)) continue;
    final f = File(file);
    if (!f.existsSync()) continue;
    for (final m in _importRe.allMatches(f.readAsStringSync())) {
      final uri = m.group(1)!;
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

  test('release entries use the production bootstrap', () {
    for (final entry in _releaseEntries) {
      expect(File(entry).readAsStringSync(), contains('runProductionApp('), reason: entry);
    }
  });
}
