# UI notes (1.2.3)

The look follows `handoff/UI_UX_DESIGN_SPEC.md`: ivory page, white cards, navy ink, bronze accent, no gradients or
numbering as decoration. Shared pieces, so every screen behaves the same:

- `core/theme/app_theme.dart`: one builder for light and dark; bundled fonts only (`google_fonts` removed, it could
  fetch fonts at run time).
- `core/widgets/grouped_list.dart`: grouped rows, switches, search field, filter bar, status tag, empty state.
- `core/data/helplines.dart`: the only place in the UI with helpline numbers, each with its official source and the date checked.
- `core/utils/dialer.dart`: opens the phone app with the number filled in; it never places the call.

Website pages open on `AppConfig.websiteUrl` (www.mylaws.app) with `?lang=`, never on the API address.

About, Offline and Laws read version, section count, Act count and date from the app and the installed law pack.
Never type these numbers into a screen.

Removed from Settings because nothing read them: "Wi-Fi only" and "Auto-update law packs".

Check every screen (Bangla/English, light/dark, text at 100/130/200 %, 360 dp wide):

    flutter test test/screens_layout_test.dart

Save the same renders as PNG (test renders, not phone screenshots):

    flutter test test/screens_layout_test.dart --dart-define=SHOTS=build/screens
