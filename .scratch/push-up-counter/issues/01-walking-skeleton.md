# 01: Walking skeleton

**What to build:** the real Motion Vector Pro app, replacing the throwaway spike. It installs on the S23+ as an Expo development build and opens on the front-camera preview. The first launch asks for camera permission with a plain reason. If permission is denied, the app explains how to turn it on instead of showing a black screen. The screen stays on while the preview is open. The iOS side compiles through an EAS iOS simulator build, using the route proven in DESIGN.md §3.2. The repository gets its TypeScript, lint and Jest setup, and AGENTS.md gets the build and test commands.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] An EAS Android development build installs on the S23+ over Wi-Fi (no Android Studio, no USB debugging) and shows the front-camera preview
- [ ] Camera permission is asked once with a plain reason. Denying it shows how to enable it in settings
- [ ] The screen does not lock while the preview is showing
- [ ] An EAS iOS simulator build succeeds. It uses MediaPipe Tasks Vision 1.2.3 through SwiftPM, pinned by commit, with dynamic frameworks and arm64-only simulator builds (DESIGN.md §3.2)
- [ ] Only the camera permission is requested: no microphone, no network permission for counting
- [ ] Typecheck, lint and Jest run from one command each, with one trivial passing test
- [ ] AGENTS.md § Rules lists the build and test commands
