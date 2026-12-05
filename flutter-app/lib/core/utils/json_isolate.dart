import 'dart:convert';
import 'dart:isolate';

/// Decodes JSON off the UI isolate when it is large (the bundled corpus is ~9 MB), so start-up
/// does not drop frames. The result comes back through Isolate.exit, without a copy. Small
/// strings, and platforms without isolates, decode inline.
Future<dynamic> decodeJsonOffMain(String raw) async {
  if (raw.length < 64 * 1024) return jsonDecode(raw);
  try {
    return await Isolate.run(() => jsonDecode(raw));
  } on UnsupportedError {
    return jsonDecode(raw);
  }
}
