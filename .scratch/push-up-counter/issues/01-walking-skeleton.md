# 01: Walking skeleton

**What to build:** the real Motion Vector Pro app, replacing the throwaway spike. It installs on the S23+ as an Expo development build and opens on the front-camera preview. The first launch asks for camera permission with a plain reason. If permission is denied, the app explains how to turn it on instead of showing a black screen. The screen stays on while the preview is open. The iOS side compiles through an EAS iOS simulator build, using the route proven in DESIGN.md §3.2. The repository gets its TypeScript, lint and Jest setup, and AGENTS.md gets the build and test commands.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] An EAS Android development build installs on the S23+ over Wi-Fi (no Android Studio, no USB debugging) and shows the front-camera preview
- [x] Camera permission is asked once with a plain reason. Denying it shows how to enable it in settings
- [x] The screen does not lock while the preview is showing
- [x] An EAS iOS simulator build succeeds. It uses MediaPipe Tasks Vision 1.2.3 through SwiftPM, pinned by commit, with dynamic frameworks and arm64-only simulator builds (DESIGN.md §3.2)
- [x] Only the camera permission is requested: no microphone, no network permission for counting
- [x] Typecheck, lint and Jest run from one command each, with one trivial passing test
- [x] AGENTS.md § Rules lists the build and test commands

## Comments

2026-12-03, results:

- Android development build `fce04a8c` installed on the S23+ over Wi-Fi. The human confirmed the front-camera preview, the permission prompt and deny path with Open settings, the screen staying on, and only Camera on the app's permissions page.
- iOS simulator build `0cda20e9` succeeded. `MvpPose.framework` links MediaPipeTasksVision 1.2.3 through SwiftPM as a dynamic framework.
- The first iOS build (`818915b0`) failed: `expo-build-properties` turns on Expo's precompiled modules by default, which links NitroImage statically while NitroModules stays dynamic. Fixed with `ios.usePrecompiledModules: false`.
- The development build also asks for "Nearby devices" (Android 17 `ACCESS_LOCAL_NETWORK`, from React Native's debug-only manifest) so it can reach the dev server over Wi-Fi. Release builds don't include it; ticket 11 checks the release permission list.
