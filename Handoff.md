# Handoff

Read this first, whichever AI you are.

**Last updated:** 2026-12-25. First version: a copy of IronGate Drive (`therevelator/dashcam`, `fb79fdb`) with only the Offroad mode, for motorcyclists. See [docs/moto.md](docs/moto.md).

Update this file with every push to `main`, in the same push. Never write keys, tokens, Live links or e-mail addresses here.

## Working rules

- **Work on a branch.** Push to `main` only when the owner says so. A push to `main` builds the APK and IPA and publishes a `build-N` release; `[skip ci]` in the last commit message skips it. The repository is private, so Actions minutes count, the macOS ones the most.
- **The owner does the phone testing.** Never report a feature as working on a phone unless the owner confirmed it.
- **Reply in Romanian.** Commit messages and code comments are mostly Romanian; `docs/` is in English.
- The dashcam app stays in its own repository. A fix in shared code is not copied between them by itself.

## Layout

`App.tsx` switches screens with plain state. `src/screens/OffroadScreen.tsx` is home; `CameraScreen.tsx` stays mounted under it and records. Offroad UI is in `src/components/offroad/`, its logic in `src/lib/offroad*.ts` and `src/lib/map/`. Native code is in `modules/dashcam-storage/`. `settings.offroad.enabled` is always true; what starts and ends with an outing follows the open track (`outing` in `CameraScreen.tsx`).

## Traps

- **No Expo Router and no `src/app/`**, although `AGENTS.md` describes them. Navigation is the `screen` state in `App.tsx`.
- **No `android/` or `ios/` folders at the root.** `expo prebuild` generates them; native code goes in `modules/dashcam-storage/`.
- **ESLint is not set up**, so there is no lint baseline. CI runs `npx tsc --noEmit` and the check scripts listed in `build.yml`.
- **New text goes through `t()`** and needs an entry in `src/i18n/en.ts`. The Live page puts translations inside JavaScript strings in `LivePage.kt`: an unescaped apostrophe once broke the whole English page. `node tools/live-page/check_live_page.mjs` catches this.
- **Secrets never go in `settings.json`.** Use `src/lib/secrets.ts` (Keychain / Keystore). Do not add `expo-secure-store`.
- **Every `Modal` uses `ALL_ORIENTATIONS`**, otherwise iOS crashes in locked landscape.
- **`LumaSampler.swift` and `LumaRequest.swift` talk through notifications** (`DashcamLumaWant`, `DashcamLuma`), because the two native modules do not see each other. Rename both sides together.
- **Exposure is in EV on both platforms** only because of `ExposureEv.kt` in the VisionCamera patch. When upgrading VisionCamera, check that Android still converts EV to the CameraX index.
- **After regenerating a patch, compare it with the old one.** Edit `patches/` by hand or check that every older file is still in it: an outdated `node_modules` silently drops fixes (it once lost the iPhone light measurement).
- **Two recorders at once on Android** work only through `LoopRecording.kt` in the VisionCamera patch, which plugs its own muxer into CameraX's `Recorder` (a library-internal interface). When upgrading CameraX or VisionCamera, check that it still compiles and run the `joints` step in `tools/e2e/run.py`.
- **`expo-location` and `expo-sensors` are built from source on Android** (`expo.autolinking.android.buildFromSource` in `package.json`). Without it Expo uses its prebuilt libraries and our two patches, which keep GPS and sensors on in the background, do nothing. No error shows it.
- **Working in the background on Android rests on four things together:** the foreground service, the endless headless task `DashcamKeepAlive` in `index.ts` (without it React Native stops every timer), the `dashcam.keepAlive` property read by the two patches, and drawing turned back on in `KeepAliveService.kt`. When the camera is reconfigured with the window hidden (Parking to driving), the preview gets an off-screen surface from `HybridPreviewView.kt` in the VisionCamera patch, otherwise the camera never opens. Check all of these when upgrading React Native, Expo or VisionCamera; the `bg` emulator suite covers them. Do not use `AppState` alone to stop work: ask `backgroundRuns()` from `src/lib/background.ts`.
- **`metro.config.js` is needed:** it lets the map fonts (`.pbf`) into the app. Text on the map disappears without it.
- **Native classes looked up by name need a keep rule** in `modules/dashcam-storage/android/consumer-rules.pro`. R8 renamed `PreviewView` in release builds and Live had no video; `build.yml` now checks the APK for it.
- **Local HTTP to 127.0.0.1 from Kotlin must use a plain socket:** release builds block HttpURLConnection and OkHttp over `http://`.
- **Translations live in the single `en` object** of `src/i18n/en.ts`. A second object there is never read. `node scripts/check-i18n.js` must say OK after a merge.
- **MapLibre layer properties set from JSX can close the app on Android** when the type is not what the native side expects: `icon-padding` must be a list there. Run the emulator after adding one.
- **Never show a guessed value.** The owner asked for this in the whole app: what isn't measured is "—", *not measured* or missing.
- **The first letters of a clip's name decide its section** in Clips and which limit deletes it: `OffRoad_`, `PARCARE_`, otherwise road (`src/lib/storage.ts`). Do not rename these prefixes.
- **Pitch and roll have one source**, `src/lib/attitude.ts`. Roll is `null` when the phone lies flat.
- **File writes:** in `expo-file-system` 58 `write`, `move` and `copy` return promises. Without `await` the next line reads or shares a file that is not there yet, and TypeScript says nothing. Use `writeSync` / `moveSync` / `copySync` or `await`; `node scripts/check-file-writes.js` checks it in CI.
- **Real runs:** `.github/workflows/emulator.yml` runs the release APK on Android emulators with simulated GPS and sensors (`tools/e2e`), on pushes to `claude/**` that touch `tools/e2e`.
- **The app name** is `APP_NAME` in `src/lib/variant.ts`, plus `app.json`, `locales/ro.json` and the workflow file names.

## Open items

- Final name and app id, chosen by the owner. Settle the id before anyone installs the app: another id is another app, without the old clips.
- First test on a phone and on a motorcycle. To check: lean angle in long bends, false impacts from vibration, the screen in sunlight.
- Take the unreachable driving and Parking code out of the recording engine.
