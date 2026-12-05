import 'app/production_bootstrap.dart';

/// Live entrypoint (same wiring as release; useful with --dart-define=API_BASE_URL=<preview URL>).
void main() => runProductionApp('LIVE');
