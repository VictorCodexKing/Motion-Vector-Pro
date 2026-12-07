# Motion Vector Pro: Design

> **Status: Decisions approved 2026-12-01** ([PLAN.md decision log](PLAN.md#decision-log), reasons in [docs/adr/](docs/adr/)). Thresholds and hypotheses in §4 are still to be calibrated on recorded Clips. Terms in **bold** are defined in [GLOSSARY.md](GLOSSARY.md).

## 1. Goals and constraints

| # | Constraint | Consequence |
|---|---|---|
| C1 | Android **and** iOS from one codebase | Cross-platform framework; a small native plugin per platform only for the **Pose Model** |
| C2 | Real time, on the device | Pose inference on the phone's GPU/NPU; no server round trip; works offline |
| C3 | Must recognise a real push-up, not just movement | Posture check (plank, full range of motion) before a **Rep** counts |
| C4 | Stable across **Camera Positions** | A fixed **Position Matrix** with a pass bar, run on every change to counting |
| C5 | Push-ups first, pull-ups later | Each **Exercise** is a separate definition behind one rep-counter interface |
| C6 | Windows 11 laptop, Samsung S23+, no Mac, no iPhone | Android first, on the S23+. iOS stays buildable through a cloud simulator build, and device testing waits for an iPhone (ADR 0003) |
| C7 | Camera work needs real hardware | Neither Expo Go nor the iOS simulator can run the camera plus a native Pose Model: test on physical phones via a development build |
| C8 | Privacy | Video is processed in memory and discarded; only counts and session summaries are stored |
| C9 | Platform floor | Android 9 (API 28) and iOS 15, set by the Pose Model |

## 2. Architecture

```
┌──────────────────────── phone ────────────────────────┐
│                                                        │
│  Camera ─► Pose source ─► Pose Frames ─► Rep counter ──┼─► UI: live count, Phase, Form Faults
│            (native        (33 Landmarks,  (pure logic,  │   Session summary
│             plugin)        2D + 3D, vis.)  per Exercise)│
│                                                        │
└────────────────────────────────────────────────────────┘

┌───────────── development machine / CI ─────────────┐
│  Clips + Ground Truth ─► same Pose Model, offline ─► landmark fixtures ─► Rep counter ─► Position Matrix report
└────────────────────────────────────────────────────┘
```

| Module | Interface (what callers know) | Hides |
|---|---|---|
| **Pose source** | start/stop; emits a stream of **Pose Frames**. Two adapters: live camera and clip replay | Camera setup, frame format conversion, model loading, GPU delegate, threading |
| **Rep counter** | created for one **Exercise**; takes **Pose Frames** one at a time; reports **Rep** total, current **Phase**, **Form Faults**, tracking state | Smoothing, side selection, joint-angle maths, thresholds, state machine |
| **Exercise definition** | push-up now, pull-up later; plugged into the rep counter | The signals and thresholds for one **Exercise** |
| **Session store** | save and list **Session** summaries | Local storage |
| **Evaluation harness** (dev only) | one command: **Clips** in, per-**Camera Position** report out | Offline landmark extraction, fixture cache, scoring |

**The one test seam is the rep counter.** **Pose Frames** in, **Reps** out, no camera, no UI. Recorded fixtures from every **Camera Position** are replayed through it in milliseconds, in CI, with no phone attached. The live app and the evaluation harness feed the same rep counter, so a passing evaluation describes the shipped behaviour. A short device parity check (§5.4) confirms the offline and on-device **Pose Model** outputs agree.

## 3. Proposed stack

Sources, versions and the full comparison are in [docs/research/pose-estimation-stack.md](docs/research/pose-estimation-stack.md).

| Layer | Choice (decision) | Why |
|---|---|---|
| **Pose Model** (D2) | MediaPipe Pose Landmarker, Full model; Lite on slow phones | The only option with the same 33 **Landmarks** on Android, iOS and Python. It also gives 3D world Landmarks and per-Landmark visibility, is Apache-2.0, and is actively released |
| App framework (D1) | React Native with Expo, using a development build | One TypeScript codebase. From a Windows PC, the iOS app is built in the cloud once, and after that TypeScript changes reload live on the iPhone |
| Camera | VisionCamera v5 frame output | A maintained, native-speed camera pipeline |
| Pose source | A small Kotlin + Swift module of our own that wraps MediaPipe in VIDEO mode, run synchronously on the camera's frame thread (§3.3) | No maintained VisionCamera v5 MediaPipe plugin exists. A small module we own removes that dependency risk and lets Android use the GPU (measured in the spike, §3.1) |
| Rep counter, UI, storage | TypeScript, tested with Jest (the Expo default) | One language for the app, the rep counter and its tests |
| Offline evaluation | Python `mediapipe` in VIDEO mode (frames decoded with OpenCV) writes landmark fixtures, which are scored by the TypeScript rep counter | Uses the same `.task` model files as the phones |
| iOS builds (D3) | EAS Build (Expo's cloud build), simulator build for now | No Mac needed. A simulator build proves iOS still compiles without an Apple account. Device builds need an iPhone and a paid Apple Developer account later |
| Platform floor | Android 9 (API 28), iOS 15 | MediaPipe minimums |

Caveats that shape the design:

- **Depth is "up to scale".** World Landmarks are not true metres. Joint angles do not depend on scale, so they are safe; distances and speeds in metres are not.
- **Distance and head limits.** The model is not supported beyond 4 m, or when the head is out of frame. The Position Matrix (§5) stays inside 4 m, and setup (§6) checks the head is visible.
- **Pinned versions and version skew.** MediaPipe 1.x is moving fast. Every MediaPipe version is pinned, and the device parity check (§5.4) catches differences between offline and on-device output.
  - iOS uses SwiftPM `MediaPipeTasksVision` 1.2.3, the same version as Android and Python. The CocoaPods pod is deprecated upstream and stops at 1.0.1 (§3.2).

Rejected alternatives and the reasons are in ADR 0001 (framework) and ADR 0002 (Pose Model).

### 3.1 Stack spike results (2026-12-02, Android)

A throwaway Expo development build on the S23+: VisionCamera 5.2.5 frame output, front camera at 640×480, feeding a small Kotlin Nitro module that wraps MediaPipe Tasks Vision 1.2.3. The module ran synchronously in VIDEO mode on the frame thread. The spike code was not kept.

| Measure | Result | Bar (§5.3) |
|---|---|---|
| Pose results per second, Full model, GPU | 30.9 (capped by the camera's 30 fps) | ≥ 24 ✅ |
| Lite model, and the CPU delegate | Also fast enough (no exact figures recorded) | fallback ✅ |
| Frame conversion / inference | 1.2 ms / 18.3 ms per frame | n/a |
| Frame age when the result is ready | 117 ms | count ≤ 200 ms after TOP ✅ |
| Person found / mean visibility, standing at 1.5–2 m | 100% / 0.99 | n/a |

**D1 and D2 hold.** Findings the real **Pose source** must handle:

- **Landmarks come back in the camera sensor's raw orientation.** This is true even when the frame rotation is passed to MediaPipe (`ImageProcessingOptions.setRotationDegrees`), for both 2D and 3D world **Landmarks**. The Pose source rotates them upright by the frame rotation before emitting **Pose Frames**, which matches the offline pipeline that runs on upright video. At 270°, 2D (x, y) → (y, 1 − x), and world (x, y) → (y, −x) with z unchanged. Drawing over the front-camera preview then mirrors x.
- **Orientation source.** VisionCamera's frame orientation follows the phone's physical tilt by default, but the screen only turns when auto-rotate is on. With auto-rotate off and the phone on its side, the two disagree. The spike set `orientationSource="interface"`, so frames follow the screen and the overlay always lines up. For counting, "down" must come from gravity (H3). The real app either locks its screen orientation, or uses the accelerometer to rotate **Pose Frames** to gravity-upright. This is decided in the tickets.
- **Not proven yet:** LIVE_STREAM mode. The spike used synchronous VIDEO mode, which was already fast enough. Ticket 03 kept VIDEO mode (§3.3).

### 3.2 iOS build spike results (2026-12-03, EAS simulator builds)

The same Nitro module with a Swift implementation, built with an EAS iOS simulator build (no Mac, no Apple account). It only proves that iOS compiles and links. The simulator has no camera, so pose results, speed and Landmark orientation on iOS are still untested.

| Route | Result |
|---|---|
| CocoaPods `MediaPipeTasksVision` 1.0.1 (deprecated; it ships the 1.0.0 binaries) | Builds ✅ |
| SwiftPM 1.2.3 with static pods (the Expo default) | Compiles, but the link fails: the package is never linked into the app (undefined `MPPImage`, `MPPPoseLandmarker`) ❌ |
| SwiftPM 1.2.3 with dynamic frameworks | Builds ✅ **Chosen**: same MediaPipe version as Android and Python |

What the chosen route needs:

- **SwiftPM through React Native's `spm_dependency`** in the module's podspec, pinned to the v1.2.3 commit (`1b9800ed7baddd397b888eaaaf0c841fe0358241`). It can't use a version range, because the package declares `unsafeFlags` (`-all_load`).
- **Dynamic frameworks** for the iOS app (`USE_FRAMEWORKS=dynamic`).
- **No x86_64 simulators.** The 1.2.3 simulator binaries are arm64 only, so simulator builds exclude x86_64 on the app and on the module. Devices are unaffected.
- **Merge podspec settings, never assign them.** Nitro's `add_nitrogen_files` already sets the module's C++ interop build settings.
- **MediaPipe's CPU/GPU enum doesn't compile by Swift case name.** Its raw values changed in 1.2.3 (`Default` = 0, CPU = 1, GPU = 2; 1.0.x had CPU = 0, GPU = 1).

Still to check on a real iPhone (the "iOS on device" phase): pose results and speed, whether Landmarks also come back in the sensor's raw orientation as on Android, and whether dynamic frameworks behave on a device build.

### 3.3 Pose source: VIDEO mode, not LIVE_STREAM (ticket 03)

**Choice: VIDEO mode, called synchronously on VisionCamera's frame thread.** The spec named LIVE_STREAM. VIDEO wins for these reasons:

- **Proven fast enough.** The spike reached 30.9 pose/s with VIDEO mode, which is the camera's own cap (§3.1).
- **Back-pressure comes free.** VisionCamera drops frames while the frame worklet is busy, so a slow phone runs the Pose Model at its own speed instead of queueing frames.
- **Simpler threading.** The result comes back in the same call, for the frame that produced it. LIVE_STREAM delivers results on a MediaPipe callback thread, which adds threading and a frame-to-result matching step.
- **Matches the offline extractor.** The Python extractor runs VIDEO mode too, so device and offline use the same tracking mode (§5.4).

**How the module works:**

- **Rotation in one place.** The module returns Landmarks in the sensor's raw orientation, together with the clockwise rotation that makes the frame upright:
  - Android: CameraX `rotationDegrees`;
  - iOS: the frame orientation, read as a UIImage orientation.

  `src/pose/toPoseFrame.ts` rotates the 2D and world Landmarks upright for 0, 90, 180 and 270 degrees, and is unit tested. Pose Frames are never mirrored; the overlay mirrors the front preview.
- **One person.** `numPoses = 1`.
- **GPU first.** If creating the GPU landmarker fails, the module uses the CPU delegate and reports `CPU (GPU failed: …)`. The dev overlay shows which delegate is in use.
- **Memory only.** Frames are converted in memory and are never written to disk.
- **The Full model is bundled once,** from `assets/models/`, shared with the extractor. Android adds that folder as an asset directory in the module's `build.gradle`. CocoaPods can't take files from outside the pod, so on iOS `plugins/withPoseModel.js` copies the model into the app bundle at prebuild.

| Measure on the S23+ (Full model, front camera, 640×480) | Result | Bar |
|---|---|---|
| Pose Model fps (dev overlay) | 30.8 pose/s (2026-12-07) | ≥ 24 |
| Frame age when the result is ready (dev overlay) | 112 ms | count ≤ 200 ms after TOP |
| Delegate in use | GPU | GPU, with CPU as the fallback |

## 4. Push-up recognition

### 4.1 Signals, computed per Pose Frame

| Signal | From | Why |
|---|---|---|
| Elbow angle (shoulder, elbow, wrist) | 3D world **Landmarks** | Main range-of-motion signal. 3D keeps it roughly the same whatever the **Camera Position** (angles are unaffected by the "up to scale" depth); 2D angles shrink when the arm points at the camera |
| Body-line angle (shoulder, hip, ankle) | 3D world **Landmarks** | Straight body = plank. Sagging or piked hips = **Form Fault** |
| Body orientation vs gravity | Landmarks + phone accelerometer | A push-up body is near horizontal. The phone's gravity vector says which way is down at any phone tilt |
| Shoulder drop | 2D **Landmarks**, normalised by a body length that does not shrink in that view | Backup depth signal for the front view, where elbow bend points at the camera |
| Visibility | **Pose Model** per-**Landmark** score | Picks the better-seen side; pauses counting when tracking is poor |

All signals pass through a low-latency smoothing filter (One Euro filter) before the state machine.

### 4.2 State machine

```
            plank held ≥ 0.5 s, arms straight
  NOT READY ─────────────────────────────────► TOP ◄─────────────────────┐
      ▲                                         │ elbow < top − hysteresis │ elbow ≥ top threshold
      │ plank lost / stood up / tracking lost   ▼                         │ → Rep counted
      └───────────────────────────────── DESCENDING ──► BOTTOM ──► ASCENDING
                                                │ back to TOP without BOTTOM
                                                └──► partial: not counted, "go lower"
```

- A **Rep** counts on the return to TOP, only if BOTTOM was reached, the body line held, and the Rep took between 0.4 s and 8 s.
- Starting thresholds (to be calibrated on recorded **Clips**, not guessed): TOP at elbow ≥ 155°, BOTTOM at elbow ≤ 95°, body line ≥ 150°.
- Knee push-ups are out of scope for v1 (the body-line check uses the ankle).

### 4.3 Hypotheses the evaluation must confirm

- **H1:** 3D elbow angle plus body line alone meets the pass bar for side and oblique **Camera Positions**.
- **H2:** the front **Camera Position** needs the shoulder-drop signal fused in to meet its pass bar.
- **H3:** gravity from the accelerometer makes the plank check independent of phone tilt.

If H2 fails, the app steers the user away from the front position during setup (§6) rather than counting unreliably.

## 5. Camera-position evaluation

This is how "stable across different camera angles" becomes a number.

### 5.1 Position Matrix

| Factor | Values |
|---|---|
| Direction | side (user's left), side (user's right), oblique 45°, front (camera at the head) |
| Height | floor (0–20 cm), raised (70–100 cm, chair or table) |
| Distance | near (body just fits, ~1.5–2 m), far (~3–3.5 m; the Pose Model is unsupported beyond 4 m) |

4 × 2 × 2 = 16 **Camera Positions**. v1 is judged on the 12 side and front ones; the 4 oblique ones come after v1 (PLAN.md D4). Secondary factors (lighting, clothing, phone portrait vs landscape) appear across some **Clips** but are not crossed with the full matrix.

### 5.2 Clips and Ground Truth

- Per **Camera Position**: at least 2 **Clips** of 8–15 push-ups at mixed speeds, including some deliberate partial reps.
- **Negative Clips**: plank hold, getting down and standing up, walking past the phone, sitting. Ground Truth 0.
- Shortcut: record each set with the S23+ and the laptop webcam at two different **Camera Positions** at the same time. One human count labels both.
- A manifest lists every Clip with its Camera Position and Ground Truth. Clips stay out of git (large, personal video); the manifest and landmark fixtures are committed.

### 5.3 Metrics and proposed pass bar

| Metric | Side and oblique | Front |
|---|---|---|
| Clips with exactly the right count | ≥ 95 % | ≥ 85 %, or the setup screen steers the user away from front |
| **Missed Reps** + **Phantom Reps**, as a share of all Reps | ≤ 2 % | ≤ 5 % |
| **Phantom Reps** on **Negative Clips** | 0 | 0 |

On the reference phone (Samsung S23+): Pose Model at ≥ 24 fps, and the count updates ≤ 200 ms after the user reaches TOP.

### 5.4 How it runs

1. **Offline (every change, in CI):** Clips → the same **Pose Model** in Python, VIDEO mode → landmark fixtures (committed, regenerated only when the Pose Model version changes) → rep counter → report per Camera Position. The build fails below the pass bar.
2. **Device parity (per release):** replay a few Clips through the on-device pose source; the count must equal the offline count.
3. **Live smoke test (per release):** do real push-ups at 3–4 Camera Positions.

## 6. User experience

Built for someone on the floor, 2–3 m from the phone, hands busy.

| Screen | Purpose |
|---|---|
| Home | Pick an **Exercise** (push-up only in v1), start |
| Setup | Camera preview with skeleton overlay and a checklist: whole body visible, Camera Position supported. Turns green when ready; counting arms itself when you hold a plank |
| Live | Huge rep number readable from 3 m, **Phase** ring, short **Form Fault** cues ("go lower", "hips"), spoken count. Pauses when tracking is lost. Ends on tap or standing for 3 s |
| Summary | Reps, time, partial reps rejected, Form Faults |

Visual language: dark camera-first screens, one high-contrast accent colour (orange), tabular numerals for the counter, everything also spoken so the screen is optional. The skeleton is a simplified stick figure: white joint dots joined by thick orange lines (shoulders, arms, torso sides, hips, legs, and a short head line). Landmarks that aren't visible enough are left out; ticket 03 has the exact connections. Large tap targets; spoken feedback doubles as the accessible path.

## 7. Adding an Exercise (pull-ups)

A new **Exercise** is a new definition plus new **Clips**; the pose source, rep counter shell, UI and evaluation harness are reused. Pull-up sketch: TOP when the chin rises above the wrists and elbows are bent, BOTTOM when elbows are straight with wrists above the head; a separate Position Matrix (the bar limits where the phone can go).

## 8. Out of scope for v1

Workout history list, cloud processing, accounts and sync, multi-person tracking, knee push-ups, coaching beyond the basic Form Faults, wearables, Android TV / tablets as targets.
