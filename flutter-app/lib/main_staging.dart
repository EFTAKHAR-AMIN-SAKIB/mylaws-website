import 'app/production_bootstrap.dart';

/// Staging entrypoint: real wiring, point it at a Vercel preview with --dart-define=API_BASE_URL=...
void main() => runProductionApp('STAGING');
