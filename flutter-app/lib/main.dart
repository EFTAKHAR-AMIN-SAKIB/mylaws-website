import 'app/production_bootstrap.dart';

/// Production release entrypoint. Fixture adapters are never reachable from here.
/// Build: flutter build apk --flavor prod --release --dart-define=FIREBASE_WEB_API_KEY=...
void main() => runProductionApp('RELEASE');
