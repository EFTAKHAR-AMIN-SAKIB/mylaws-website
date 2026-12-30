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

## Chat answer and Agent mode (December 2026)

**Chat answer** (`features/answer/answer_card.dart`, `answer_lead.dart`): one text. The server's summary (what to do,
the right, the consequence) opens it in stronger ink, and the law follows in the same column without a heading or a box.
Follow-ups, small talk and one-sentence summaries saved by older versions do not lead. A follow-up shows only its own points,
not the whole case's steps again. When the server needs one more detail (`clarificationQuestions`), its first question is
shown with its choices; a tap sends the choice back as a confirmed fact.

**Agent mode** (`features/agent/`, `domain/agent/`, `data/remote/agent_service.dart`) uses the website's
`/api/agent/session`, `/api/agent/law` and `/api/agent/write`. The checks, the case file and the application tools run on the phone.

- A line of live work is added only when that work starts and is ticked only when it ends (`WorkStep`). Never add a
  step that is not a real event.
- The domain code is a port of `src/lib/agent/*` and `src/lib/claimNumbers.ts`. `test/fixtures/agent_parity.json` holds both
  to the same results: `tests/agent_parity.test.ts` (website) and `test/agent_parity_test.dart` (app).
- The talk is in memory only and is forgotten when the app closes or another person signs in. Values typed into the
  application are never sent; the agent hears only which detail was filled in.
- **Speaking** (`voice_stage.dart`, `live_client.dart`, `core/services/agent_audio.dart`, `AgentAudio.kt`): the same live line as
  the website, over a WebSocket from the phone to Google with a one-talk token from our server. No package was added. The
  microphone is asked for only at the first "Talk" and comes before the token, so a refusal uses up no talk. Sound is never
  stored. The phone's voice-call path removes the agent's own voice from the microphone, so the person can cut in.
- The call screen shows one ring, the last words of both, and three buttons. The ring moves only with real sound or real work.
  "Write" keeps the call open and shows the written talk. The call ends when the app goes to the background, another page
  opens, a phone call comes in, or nobody speaks for three minutes.
- The words of a call (`live_caption.dart`) fade in one by one, start at the left and never move once shown; the sentences
  already said step back while the agent speaks, and all are in full ink when it is done. A new question lifts the old
  exchange away. With system animations off the words are simply there.
- When a request fails without an answer the app says the server could not be reached, not "no internet": it cannot tell
  the two apart.
- "Show me the application" opens the case file by itself (`showFile`, `asksToSeeApplication`), whether or not the model does
  its part; the button stays on the call screen as long as there is an application.
- Checked on a phone (Android, 29 December 2026): permission, a Bangla talk from the greeting to a filled-in GD application.
- The rules of the call are a port of `src/components/agent/useAgentCall.ts`: change both.
- **A photographed paper** (`paper_reader.dart`, `domain/agent/letter.dart`, `core/services/paper_camera.dart`, `PaperPhoto.kt`):
  the website's `/api/agent/photo` and the steps of `PhotoReader.tsx`. Choose or take, look and read where it goes, send,
  compare the dates and amounts, then explain. Nothing is sent before "Send it to be read", and the agent gets only the words
  the person has checked. Photos only, no PDF, as on the website.
- The photo comes from the phone's own camera app or photo picker, so there is no camera or storage permission and no new
  package. The phone makes a new, smaller JPEG (no location, no camera details); the camera's file is deleted once read.
- During a call the line stays open while the camera is up, with the microphone and the voice resting. If the phone closes the
  app behind its camera, the talk is gone, as it is in memory only.
- A time limit written in the paper may be repeated as the paper's, never in a sentence that names the law (`papers` in
  `unsureClaims`, website and app).
- Checked on an emulator (Android 14, 30 December 2026) with the local server and the real models: camera, photo picker, reading
  a made-up notice, correcting it, the explanation. Not yet checked with a real paper and a phone's camera, nor on Android 8-12.
- It needs a sign-in and internet. The PDF for a lawyer and calendar reminders are on the website only.

One real talk with a running server and its language models (uses the server's model quota):

    flutter test test/agent_live_test.dart --dart-define=AGENT_SERVER=http://localhost:3200

Add `--dart-define=AGENT_PAPER=<file.jpg>` to have a real photo of a paper read and explained.

Add `--dart-define=AGENT_SPOKEN=<file.wav>` (an English question about unpaid wages, 16 kHz, 16-bit, mono) to hold a spoken
talk too. It uses one of the day's talks.

## Voice typing in Chat

- The microphone in the Chat box (`features/voice_typing/`) writes what is said into the box. It never sends: the person reads the
  words first, because a wrong amount, date or section number can change the answer.
- It runs on the phone (TinyASR through `dart:ffi`, in its own isolate), online and offline alike. Source and build:
  `native/tinyasr/UPSTREAM.md`. Agent Mode is separate and unchanged.
- First use opens a sheet that downloads Bangla, English and the file that hears where speech starts (`core/config/voice_packs.dart`).
  The files are pinned and hash-checked, and a stopped download goes on. The sheet does not show the size, by the owner's decision;
  on mobile data it says that Wi-Fi is better.
- It ends by itself after 12 quiet seconds or 3 minutes, and when the app goes to the background, another page opens, Agent Mode
  is chosen or a phone call comes in. The model is let go from memory after 2 minutes without use.
- The website uses Google's transcription instead (`src/lib/dictation/`): live words over a one-time pass from `/api/dictate/live`,
  and the whole recording through `/api/dictate` when that line fails.
