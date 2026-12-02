# Motion Vector Pro: Implementation plan

> **Status: Phase 0 done (decisions approved 2026-12-01). Phase 1 done (spec approved 2026-12-01, `.scratch/push-up-counter/spec.md`). Phase 2 in progress: the state machine is validated, and the Android stack spike passed (30.9 pose/s on the S23+, [DESIGN.md §3.1](DESIGN.md#31-stack-spike-results-2026-12-02-android)), and the iOS simulator build compiles with MediaPipe 1.2.3 ([§3.2](DESIGN.md#32-ios-build-spike-results-2026-12-03-eas-simulator-builds)). Next: record the Clips.** No app code is written until the spec and the tickets are approved (see [AGENTS.md](AGENTS.md#approval-gate)). Terms in **bold** are defined in [GLOSSARY.md](GLOSSARY.md); architecture is in [DESIGN.md](DESIGN.md); the reasons behind the big decisions are in [docs/adr/](docs/adr/).

## Phases

Spec-driven: each phase ends at a gate you approve, and its output is the input of the next.

| Phase | What happens | Driven by | Gate: you approve |
|---|---|---|---|
| 0. Decide ✅ | Settle the decision log below; hard-to-reverse decisions become ADRs | `/grill-with-docs` | Every decision Approved |
| 1. Specify ✅ | Problem, user stories, implementation and testing decisions for push-up counting | `/to-spec` → `.scratch/push-up-counter/spec.md` | The spec and its test seams |
| 2. Collect and prototype | Record the **Position Matrix** **Clips** with Ground Truth on your S23+ and laptop webcam, in batches (no code). Throwaway stack spike: live pose overlay on the S23+, with fps measured. Throwaway state-machine prototype to sanity-check **Phases** and partial-rep handling | you + `prototype` | Clips recorded; spike ≥ 24 fps (otherwise D1/D2 reopen) ✅ 30.9 on Android; the state machine feels right ✅ |
| 3. Slice | Break the spec into tracer-bullet tickets with blocking edges | `/to-tickets` → `.scratch/push-up-counter/issues/` | The ticket breakdown |
| 4. Build | Each ticket test-first on an integration branch | `/implement-spec` + `tdd` | Every ticket done, CI green |
| 5. Verify and release | Position Matrix pass bar, device parity, live smoke test; Android internal-testing release | evaluation harness | Pass bar met on your S23+ |
| 6. Pull-ups | Repeat phases 1–5 for the next **Exercise** in `.scratch/pull-up-counter/` | same | same |
| Later: iOS on device | When an iPhone and a paid Apple Developer account exist: device build, parity check, TestFlight | EAS Build | Pass bar met on the iPhone |

## Draft ticket breakdown

A preview so you can judge the scope. The real tickets are written and approved in phase 3.

| # | Ticket | Delivers | Blocked by |
|---|---|---|---|
| 01 | Walking skeleton | The app installs on your S23+ and shows the camera preview; an EAS iOS simulator build compiles | none |
| 02 | Evaluation harness end to end | One command turns the Clip manifest into landmark fixtures and a per-**Camera Position** report (counter stubbed at 0) | none |
| 03 | Live pose overlay | **Landmarks** drawn over the preview at ≥ 24 fps on the S23+ | 01 |
| 04 | Push-up counting, side view | Rep counter + push-up definition meet the pass bar for side Camera Positions; live count on screen | 02, 03 |
| 05 | Every Camera Position | 3D angles, gravity and shoulder-drop fusion meet the full Position Matrix pass bar | 04 |
| 06 | Setup screen | Placement checklist; counting arms itself when you hold a plank; steers away from unsupported Camera Positions | 05 |
| 07 | Form Fault cues and spoken count | "Go lower" / "hips" cues, spoken rep numbers | 04 |
| 08 | Session summary | Reps, time and rejected partial reps after each **Session** | 04 |
| 09 | Release check | Device parity on replayed Clips; Android internal-testing build; iOS simulator build still compiles | 05, 06, 07, 08 |

01 and 02 can run in parallel. 07 and 08 can run in parallel with 05.

## Decision log

All decided 2026-12-01 by you. ADR links hold the reasoning for the hard-to-reverse ones.

| ID | Decision | Outcome | Status |
|---|---|---|---|
| D1 | Cross-platform framework | React Native + Expo development build, VisionCamera v5, our own small Kotlin/Swift MediaPipe module, TypeScript everywhere else. [ADR 0001](docs/adr/0001-react-native-expo-over-flutter.md) | Approved |
| D2 | **Pose Model** | MediaPipe Pose Landmarker, Full model, Lite on slow phones, versions pinned. [ADR 0002](docs/adr/0002-mediapipe-pose-landmarker.md) | Approved |
| D3 | iOS path (no Mac, no iPhone) | Android first on your Samsung S23+. iOS stays buildable through an EAS simulator build; device testing waits for an iPhone and an Apple Developer account. [ADR 0003](docs/adr/0003-android-first.md) | Approved |
| D4 | Position Matrix and pass bar | All 16 Camera Positions and the pass bar in [DESIGN.md §5](DESIGN.md#5-camera-position-evaluation), recorded in batches. [ADR 0004](docs/adr/0004-own-clips-offline-position-matrix.md) | Approved |
| D5 | v1 scope | Push-up counting with posture check and partial-rep rejection, plus Form Fault cues, spoken count and Session summary. No history list | Approved |
| D6 | Who records the Clips | You, with the S23+ and laptop webcam; public datasets only as an extra check. [ADR 0004](docs/adr/0004-own-clips-offline-position-matrix.md) | Approved |
| D7 | Agent rules file name | `AGENTS.md` (loaded automatically by most agent tools); `CLAUDE.md` imports it | Approved |
| D8 | Version control | Git, branch `main`, remote `VictorCodexKing/Motion-Vector-Pro` on GitHub; commits only as you, nothing committed or pushed until you ask | Approved |
| D9 | Issue tracker | Local markdown in `.scratch/` | Approved |
| D10 | Spec-driven development framework | The installed mattpocock chain: grill → spec → tickets → test-first build | Approved |

## Risks

| Risk | Mitigation |
|---|---|
| Front Camera Position stays unreliable (H2 in DESIGN.md) | Setup screen steers the user to side or oblique; front gets its own lower bar |
| The S23+ is a fast phone, so slower Android phones are unmeasured | Lite model fallback; test on a borrowed mid-range or older phone before any public release |
| iOS untested on real hardware | Simulator build in CI keeps it compiling; on-device iOS is its own later phase with a parity check |
| Far-side arm hidden in side view | Side selection by **Landmark** visibility |
| Community camera / pose plugins go unmaintained | Keep the native pose plugin small and owned by us |
| MediaPipe 1.x churn; iOS needs SwiftPM with dynamic frameworks to stay on the same version as Android and Python (CocoaPods stops at 1.0.1) | Pin every version, iOS by commit; device parity check on replayed Clips before each release |
| Thresholds tuned to one person | Phase 2 Clips include varied speed, clothing and lighting; more people later |
| Recording 16 positions with one phone takes time | Laptop webcam as a second simultaneous camera; record in batches alongside phase 1 |
