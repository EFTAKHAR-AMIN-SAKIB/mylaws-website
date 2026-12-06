# Real phone test: offline answers with the on-device model

This test runs the offline system on a real Android phone over USB. Run it yourself and record what you see. No emulator result counts as device performance (AGENTS.md).

It checks four things:
- Answers come from the verified offline bank.
- The on-device model (Gemma 4 E2B) only adapts those answers, and every adapted answer passes the checks.
- A failed check falls back to the bank answer.
- The labels are honest, and the phone's speed and memory are acceptable.

## 1. What you need

| Item | Requirement |
|---|---|
| Phone | Android 11 or newer, arm64 (almost every phone from 2019 on), **6 GB RAM or more** |
| Free storage | 3.1 GB: the model is 2.59 GB, plus 0.5 GB for the runtime's caches |
| Network | Wi-Fi for the model download. Afterwards the test runs in **airplane mode** |
| PC | `adb` (Android platform-tools; scrcpy also installs one), a USB cable, and this repository |
| Phone setting | Developer options → **USB debugging** on. Accept the "Allow USB debugging?" prompt on the phone |

A phone below these limits never shows the model download; it answers from the bank only. That is the intended behaviour, not a failure. Note what the Downloads screen says and stop at step 4.

## 2. Build and install

Run from `flutter-app/`.

```powershell
flutter build apk --flavor prod --profile --android-skip-build-dependency-validation
```

```powershell
adb devices -l
```

```powershell
adb install -r build/app/outputs/flutter-apk/app-prod-profile.apk
```

Why `--profile`: speed is close to release, and it prints the `[perf]` timing lines used below. Release builds print nothing. The app id is `bd.mylaws.frontend`.

## 3. Download the model

1. Open MyLaws, then the menu (☰), then **Downloads & Offline Center** (ডাউনলোড ও অফলাইন সেন্টার).
2. Under **On-phone AI assistant (Gemma 4 E2B)**, note the size shown, then tap **Download**. It waits for Wi-Fi unless you allow mobile data.
3. Test resume: turn Wi-Fi off for about 10 seconds partway through, then back on, and tap **Resume**. It should continue from where it stopped, not restart.
4. When it finishes, the app checks the SHA-256. The card should say **Downloaded and verified**. Record how long the download took.

If the card says **Coming soon**, this build does not offer the model, because the layered benchmark gate in `docs/PROGRESS.md` did not pass. Skip the "model" columns below and test the bank answers only.

## 4. Before the questions

```powershell
adb shell dumpsys meminfo bd.mylaws.frontend | findstr /C:"TOTAL PSS"
```

```powershell
adb shell cat /proc/meminfo | findstr MemAvailable
```

Then turn on **airplane mode** and Wi-Fi off. Keep the timing log open in a second terminal:

```powershell
adb logcat -s flutter | findstr perf
```

Each answer prints one line, for example `[perf] offline_bank_answer intent=wages_unpaid followUp=- model=passed ms=8400`. `model=` shows what happened to the model's text:
- `passed`: shown as **On-device AI · checked**.
- `ungrounded_number`, `new_law`, `meaning_*`, `wrong_language`, `timeout`, `too_short`, `runtime_error`: rejected, so the bank answer is shown as **Offline checked answer**.
- `no_model`: no model is loaded.

## 5. The 15 questions

Type each question as written; a "tap" row means tapping that chip under the previous answer. Start a new conversation where the table says **new**, and continue the same one where it says **same**.

| # | Conv. | Question or tap | Expected problem / label options |
|---|---|---|---|
| 1 | new | চার মাস হলো মজুরি পাই না, মালিক শুধু ঘোরাচ্ছে | unpaid wages; a "Where do you work?" question with chips |
| 2 | same | tap **কী কী কাগজ লাগবে?** | papers follow-up for unpaid wages |
| 3 | new | কোনো কারণ ছাড়াই হঠাৎ চাকরি থেকে বের করে দিয়েছে | termination without notice |
| 4 | new | যৌতুকের জন্য শ্বশুরবাড়ির লোকজন নির্যাতন করছে | dowry violence; "Are you safe right now?" |
| 5 | same | tap **নিরাপদ, সুরক্ষা আদেশ চাই** | protection order answer |
| 6 | new | দোকানদার মেয়াদ পেরোনো ওষুধ বিক্রি করেছে | expired product |
| 7 | new | আমার ফেসবুক আইডি হ্যাক হয়ে গেছে, পাসওয়ার্ড বদলে দিয়েছে | hacked account |
| 8 | new | ব্যাংকে চেক দিলাম, টাকা নেই বলে ফেরত দিয়েছে | cheque bounce |
| 9 | new | পুলিশ রাতে ভাইকে ওয়ারেন্ট ছাড়া ধরে নিয়ে গেছে | arrest without warrant |
| 10 | same | tap **উকিল লাগবে কি?** | lawyer follow-up for arrest/bail |
| 11 | new | the factory hasn't given us wages since march | unpaid wages (English) |
| 12 | same | tap **How long will it take?** | how-long follow-up |
| 13 | new | the house owner is evicting me without notice | eviction |
| 14 | new | ex is blackmailing me with my private videos | cyber blackmail |
| 15 | new | what is the weather in Dhaka today | no bank answer: **Offline guide**, no model line in the log |

For each answer, check:
- **Right problem:** the heading names your problem.
- **Meaning:** any penalty is for the wrongdoer, never for you; duties go to the right party; you are never treated as the offender; there is no repeated or looping text; the answer is in the language you asked in.
- **Label:** tap the small label on the answer; it must match the log (`passed` means On-device AI · checked).
- **Sources:** the law shown at the end is about your problem.

## 6. After the questions

Run the two memory commands from step 4 again, while the app is still open. Then:
1. Turn airplane mode off.
2. Go to **Downloads & Offline Center** → **Delete and free space**.
3. Check in Android Settings → Storage that about 2.6 GB is freed.
4. Ask question 1 again. It should still answer, now as **Offline checked answer** with `model=no_model`.

## 7. Results to record

Phone model, Android version, RAM, chipset: ...............................

Download: size shown ........ MB, time ........ min, resume worked yes / no, "Downloaded and verified" yes / no

Memory: TOTAL PSS before ........ MB / after ........ MB; MemAvailable before ........ / after ........

| # | Label shown | `model=` | `ms=` | Right problem? | Meaning error? (describe) |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
| 7 | | | | | |
| 8 | | | | | |
| 9 | | | | | |
| 10 | | | | | |
| 11 | | | | | |
| 12 | | | | | |
| 13 | | | | | |
| 14 | | | | | |
| 15 | | | | | |

Any crash, freeze longer than 30 s, or answer with a meaning error is a stop: note the question number and send the `adb logcat` output. It holds ids and timings only, never your typed words.
