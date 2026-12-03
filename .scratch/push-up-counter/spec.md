# Spec: Push-up counter (v1)

Status: ready-for-agent
Approval: approved 2026-12-01. No app code starts until the tickets are approved too (AGENTS.md approval gate).

Terms in **bold** are defined in GLOSSARY.md. Architecture and the evaluation method are in DESIGN.md; the decisions behind them are in docs/adr/.

## Problem Statement

When I do push-ups on my own, I lose count, and I cheat without noticing: half-depth reps, sagging hips, rushing the last few. Fitness apps that count with the camera only work when the phone sits in one particular spot, and they count any up-and-down movement as a **Rep**, including getting down to the floor or standing back up. I want to put my phone down wherever it fits in the room, do push-ups and get a count I can trust: real push-ups only, the same count from any reasonable **Camera Position**, with no video leaving my phone.

## Solution

Motion Vector Pro is an Android app (iOS later) that watches me through the phone camera and counts push-ups in real time, entirely on the phone.

1. I prop the phone on the floor or a chair, 1.5–3.5 m away. A setup screen shows a skeleton over the camera preview and a short checklist: whole body in frame, head visible, and a Camera Position the app supports. It turns green when the setup is good.
2. Counting arms itself when I hold a plank. Each push-up counts only when I go deep enough, come back to straight arms and keep my body straight. The count is shown huge on screen and spoken aloud, so I never have to look.
3. A Rep that is too shallow is rejected with "go lower". Sagging or piked hips get "hips".
4. If I move out of view, the counter pauses rather than guessing. When I stand up for 3 s, or tap, the **Session** ends and a summary shows Reps, time, rejected partial Reps and **Form Faults**.

Stability across Camera Positions is proven with numbers. My own recorded **Clips** from all 16 Camera Positions of the **Position Matrix** are replayed through the same rep counter on the PC on every change, and the build fails if any Camera Position drops below the pass bar.

## User Stories

### Setting up

1. As a user, I want to start a push-up Session from the home screen in one tap, so that I can begin quickly with cold hands and workout clothes on.
2. As a user, I want the app to ask for camera permission only once, with a plain reason, so that I understand why it needs the camera.
3. As a user, I want a clear message if I deny camera permission, telling me how to enable it, so that I am not stuck on a black screen.
4. As a user, I want to see myself in the camera preview with a skeleton drawn over my body, so that I can tell the app sees me.
5. As a user, I want a checklist showing whether my whole body is in frame, so that I can move the phone or myself until it is.
6. As a user, I want the checklist to tell me when my head is out of frame, so that I avoid a setup the **Pose Model** cannot handle.
7. As a user, I want to be told when I am too far from the phone, so that I stay inside the distance where counting is reliable.
8. As a user, I want the setup screen to tell me when my Camera Position is one the app counts poorly (for example straight in front, if front counting does not meet its pass bar), with a suggestion to turn the phone side-on or at 45°, so that I don't get a wrong count.
9. As a user, I want the setup screen to turn clearly green when everything is right, so that I can see it from 3 m away.
10. As a user, I want to use the phone in portrait or landscape, so that I can fit my body in the frame from the side view at near distance.
11. As a user, I want the app to use the front (selfie) camera, so that I can see the screen while I exercise.
12. As a user, I want the phone screen to stay on during a Session, so that it does not lock mid-set.

### Counting

13. As a user, I want counting to start only when I hold a plank with straight arms for about half a second, so that getting down to the floor is never counted.
14. As a user, I want a Rep counted when I go down to the Bottom and come back up to straight arms, so that only full push-ups count.
15. As a user, I want the count to update within 200 ms of reaching the Top, so that the feedback feels instant.
16. As a user, I want the Rep number shown huge with tabular numerals, so that I can read it from 3 m without it jittering.
17. As a user, I want each new count spoken aloud, so that I don't need to look at the screen.
18. As a user, I want a ring or indicator showing my current **Phase** (Top, Descending, Bottom, Ascending), so that I can see how the app reads my movement.
19. As a user, I want a Rep where I did not reach the Bottom to be rejected, and to hear "go lower", so that I learn to do full-depth push-ups.
20. As a user, I want a Rep with sagging or piked hips flagged with "hips", so that I fix my form.
21. As a user, I want a Rep done impossibly fast (under 0.4 s) not counted, so that bouncing or twitching does not inflate my count.
22. As a user, I want a very slow Rep (up to 8 s) still counted, so that slow, controlled push-ups and tired last reps count.
23. As a user, I want resting in the plank at the Top between Reps not to add Reps, so that pausing is safe.
24. As a user, I want dropping to my knees or the floor to stop counting rather than count, so that rest breaks are not counted as Reps.
25. As a user, I want to get back into a plank after a rest and continue counting from my total, so that one Session covers sets with short breaks.
26. As a user, I want the count to stay the same whether the phone is to my left, to my right or at 45°, so that I can put the phone wherever it fits.
27. As a user, I want the count to work with the phone on the floor or raised on a chair, so that I can use whatever furniture is nearby.
28. As a user, I want the count to work whether the phone is tilted or upright, so that I don't need a perfectly level phone.
29. As a user, I want the app to judge my arms using the arm it sees best, so that a hidden far-side arm does not break counting in a side view.
30. As a user, I want only me to be tracked, so that someone walking behind me does not add Reps.

### Losing tracking

31. As a user, I want the counter to pause and show "can't see you" when I move out of frame or am badly hidden, so that it never guesses a Rep.
32. As a user, I want counting to resume when I am visible and back in a plank, without losing my total, so that a brief tracking loss does not ruin the Session.
33. As a user, I want a Rep interrupted by a tracking loss not to be counted, so that a wrong count is never added.

### Ending and summary

34. As a user, I want the Session to end when I tap the screen, so that I can stop deliberately.
35. As a user, I want the Session to end on its own after I stand up for 3 s, so that I don't need to walk back to the phone.
36. As a user, I want a summary showing total Reps, Session time, rejected partial Reps and Form Faults, so that I know how the set went.
37. As a user, I want a Session with zero Reps to show a zero summary rather than an error, so that ending early is fine.
38. As a user, I want to start another Session from the summary in one tap, so that I can do my next set.

### Privacy and device

39. As a user, I want video to be processed in memory and never saved or uploaded, so that footage of me stays private.
40. As a user, I want the app to work with no internet connection, so that I can train anywhere.
41. As a user, I want the app to run smoothly (24 fps or more) on my Samsung S23+, so that counting keeps up with fast push-ups.

### Developer: evaluation and quality

42. As the developer, I want a Clip manifest that lists every Clip with its Camera Position, device, phone tilt, Ground Truth and whether it is a **Negative Clip**, so that the evaluation knows what each Clip should count.
43. As the developer, I want one command that turns new Clips into landmark fixtures with the same Pose Model version as the phone, so that offline results describe the shipped app.
44. As the developer, I want landmark fixtures committed and Clips kept out of git, so that CI can evaluate without my personal video.
45. As the developer, I want one command that replays every fixture through the rep counter and prints a report per Camera Position, so that I can see where counting is weak.
46. As the developer, I want the report to show exact-count rate, Missed plus Phantom Reps as a share of Reps, and Phantom Reps on Negative Clips, each compared against the pass bar, so that pass or fail is a number, not a feeling.
47. As the developer, I want CI to fail when any recorded Camera Position is below its pass bar, so that a change to counting logic cannot quietly break a Camera Position.
48. As the developer, I want Camera Positions with no Clips yet listed as gaps in the report, so that I can record in batches without the build failing on positions I have not recorded.
49. As the developer, I want the harness to refuse fixtures made with a different Pose Model version, so that I never compare results across model versions by mistake.
50. As the developer, I want to replay a Clip through the on-device pose source and get the same count as offline, so that I can trust offline evaluation to match the phone (device parity).
51. As the developer, I want a dev overlay showing fps and the latency from frame to count, so that I can check the S23+ performance targets.
52. As the developer, I want the push-up thresholds in one place in the push-up **Exercise** definition, so that calibration on Clips changes numbers, not logic.
53. As the developer, I want the rep counter to be deterministic for the same Pose Frames, so that tests and evaluation results are repeatable.
54. As the developer, I want an iOS simulator build to compile in CI, so that iOS stays buildable while I test on Android only.
55. As the developer, I want the rep counter to take any Exercise definition, so that pull-ups can be added later without rewriting the counter.

## Implementation Decisions

### Modules

- **Pose source** (native Kotlin module on Android, Swift on iOS, wrapping MediaPipe Pose Landmarker 1.x in LIVE_STREAM mode, versions pinned per ADR 0002). Interface: start, stop, and a stream of Pose Frames. Two adapters behind the same interface: live camera (VisionCamera v5 frame output) and Clip replay (decodes a video file on the device; used only for the device parity check). Full model by default; Lite is a build-time fallback if the Full model misses 24 fps. Detects one person only.
- **Pose Frame shape** (shared by the native modules, the Python extractor and the rep counter): a timestamp in milliseconds, the image aspect ratio and orientation, and 33 Landmarks. Each Landmark has normalised image coordinates, world coordinates (metres up to scale) and a visibility score. One shape means the rep counter cannot tell live frames from fixture frames.
- **Rep counter** (pure TypeScript, no React Native imports). It is created with one Exercise definition and an optional gravity direction for the Session, given in camera coordinates. It takes Pose Frames one at a time, in timestamp order, and after each one it reports a snapshot:
  - Rep total and current Phase (Not Ready, Top, Descending, Bottom, Ascending)
  - rejected partial Rep count, and Form Faults per kind
  - tracking state: tracking, paused (required Landmarks not visible enough), or standing
  - setup readiness: whole body in frame, head visible, distance OK, estimated Camera Position direction
  - events since the last frame (Rep counted, partial Rep rejected, Form Fault), which drive spoken feedback

  It never reads sensors or the clock: time comes only from Pose Frame timestamps, so it is deterministic.
- **Push-up Exercise definition**. It computes the signals from DESIGN.md §4.1:
  - 3D elbow angle, measured on the side chosen by Landmark visibility
  - 3D body-line angle (shoulder, hip, ankle)
  - body orientation against gravity
  - 2D shoulder drop, normalised by a body length that does not shrink in the current view

  Each signal is smoothed with a One Euro filter. The definition also holds the thresholds, all calibrated on Clips in phase 2, not tuned by hand:

  | Threshold | Starting value |
  |---|---|
  | Top | elbow ≥ 155° |
  | Bottom | elbow ≤ 95° |
  | Body line | ≥ 150° |
  | Plank hold to arm counting | 0.5 s |
  | Rep duration | 0.4–8 s |
  | Standing time to end a Session | 3 s |
  | Hysteresis | small margin; value set during calibration |
- **State machine**, as in DESIGN.md §4.2. A Rep counts on the return to Top only if Bottom was reached, the body line held throughout, and the duration is within bounds. A return to Top without reaching Bottom is a rejected partial Rep with a "go lower" event. Tracking loss mid-Rep drops that Rep and returns to Not Ready once tracking is lost for longer than a short grace period (value set during calibration). Losing the plank (knees down, lying on the floor) returns to Not Ready; the Rep total is kept.
- **Gravity**. Live, the app samples the accelerometer when the Session starts and passes the gravity direction to the rep counter. Offline, the phone does not move during a Clip, so the Clip manifest records the phone's tilt and the harness converts it to a gravity direction. If no gravity is given, the counter assumes the image's down is gravity. Hypothesis H3 is tested by comparing results with and without gravity.
- **Camera Position direction estimate**. The rep counter estimates side, oblique or front from the world Landmarks: the shoulder line's angle to the camera axis. Setup uses it to warn about unsupported Camera Positions. Which directions are unsupported comes from the Position Matrix results; if H2 fails, front is unsupported.
- **Session flow** (app layer). Screens: Home → Setup → Live → Summary, as in DESIGN.md §6. A Session starts when setup is ready and the counter arms on a plank. It ends on a tap, or when the counter reports standing for 3 s. The Summary is derived from the counter's final snapshot plus Session duration. It is shown once and not stored, because v1 has no history list (D5).
- **Spoken feedback**. The platform's text-to-speech says each Rep number, "go lower" and "hips", driven by counter events. Cues are rate-limited so they never talk over the count.
- **Evaluation harness** (development machine and CI only):
  - *Extractor* (Python, `mediapipe` pinned to the same model version, VIDEO mode, Full model file): for each Clip in the manifest it writes one landmark fixture of Pose Frames in the shared shape, stamped with the model and extractor versions. It only reprocesses Clips whose fixture is missing or stale.
  - *Scorer* (TypeScript, reusing the rep counter): it loads the manifest and fixtures, runs each fixture through a fresh rep counter with that Clip's gravity, and writes a report per Camera Position as Markdown for people and JSON for CI. It exits non-zero if any recorded Camera Position is below the pass bar.
- **Clip manifest** (committed). One entry per Clip with:
  - Clip id and video file name
  - Camera Position (direction, height, distance) and device (S23+ or laptop webcam)
  - phone orientation and tilt
  - Ground Truth Rep count, and whether it is a Negative Clip
  - secondary factors: lighting, clothing, speed
  - free-text notes

  Clips themselves stay out of git (ADR 0004).
- **Scoring rules**, per Clip: Missed Reps = max(Ground Truth − counted, 0), Phantom Reps = max(counted − Ground Truth, 0). Per Camera Position: share of Clips counted exactly, (Missed + Phantom) / total Ground Truth Reps, and Phantom Reps on Negative Clips. The pass bar is DESIGN.md §5.3. Camera Positions with no Clips are reported as gaps and do not fail the build; the release check (phase 5) requires all 16.
- **Developer tools in the app**: a dev-only overlay for fps and frame-to-count latency, and a dev-only Clip replay entry for the device parity check. Neither appears in release builds.
- **Platforms**: Android 9 (API 28) and later; the S23+ is the reference device. iOS 15 and later, kept compiling through an EAS iOS simulator build in CI (ADR 0003).
- **Privacy**: camera permission only, with no microphone and no network permission needed for counting. Frames are never written to disk, and there are no analytics.

## Testing Decisions

- **What makes a good test**: it drives a module only through its public interface and checks only what a caller can observe (Rep total, Phase, events, report numbers, exit code). It never checks filter internals, private state or intermediate angles. Tests use Pose Frame timestamps, never real time, so they are fast and repeatable.
- **Seam 1: rep counter (main seam).** Tested in Jest with two kinds of input:
  - Hand-built Pose Frame sequences from a small skeleton generator driven by joint angles over time. These cover the edge cases:
    - a full Rep, and several Reps in a row
    - a partial Rep (no Bottom)
    - Reps that are too fast or very slow
    - sagging and piked hips
    - a plank hold with no Reps
    - getting down to the floor and standing up
    - tracking lost mid-Rep and recovered
    - kneeling rest, then continuing
    - the far-side arm hidden, so side selection must pick the visible arm
    - phone tilted, with and without gravity
    - setup readiness: body cut off, head out of frame
  - Recorded landmark fixtures from Clips, as regression tests: the expected count for each Clip is its Ground Truth, and the Camera Position in the manifest checks the direction estimate.
- **Seam 2: evaluation harness scorer.** Tested end to end with a tiny committed set of 3–4 short fixtures and a manifest, which includes a Negative Clip, an unrecorded Camera Position and one fixture with the wrong model version. The tests check the report numbers, the gap listing, the pass/fail verdict, the exit code and the refusal of a mismatched model version.
- **Not unit tested**:
  - the native pose source and the Python extractor, which are covered by the device parity check (same count on device and offline) and the fps/latency measurement on the S23+
  - the screens and spoken feedback, covered by the live smoke test at 3–4 Camera Positions per release
- **Every change to counting logic** re-runs the Position Matrix evaluation and reports results per Camera Position, including Phantom Reps on Negative Clips (AGENTS.md).
- **Prior art**: there is no code in the repository yet. The throwaway state-machine prototype from phase 2 supplies reference sequences for the hand-built frame tests.

## Out of Scope

- Pull-ups and any other Exercise. The rep counter takes an Exercise definition so they can be added in phase 6.
- Knee push-ups and push-up variations, such as incline, decline and wide.
- A workout history list, persistent storage of Sessions, accounts, sync and cloud processing.
- iOS device testing, TestFlight and App Store release.
- Recording Clips inside the app: Clips are recorded with the stock camera apps.
- Public datasets in the CI gate: they are only an extra, manual check.
- Multi-person tracking, coaching beyond "go lower" and "hips", wearables, tablets and TV as targets.
- Measuring slower Android phones: that happens before any public release, not in v1.

## Further Notes

- **Phase 2 comes before tickets.** The phase 2 stack spike must reach 24 fps or more on the S23+, otherwise D1/D2 reopen. The thresholds above are starting values that phase 2 calibrates on recorded Clips.
- **State machine validated (2026-12-02)** with the throwaway logic prototype (branch `prototype/push-up-state-machine`). You confirmed all 5 open points:
  1. A Rep with sagging or piked hips is rejected ("hips").
  2. A Rep longer than 8 s is rejected.
  3. Losing tracking for more than 0.5 s mid-Rep drops that Rep, and the plank must be held again to resume.
  4. Standing for 3 s ends the Session only after counting has started.
  5. Resting on the knees pauses counting and never ends the Session.

  The prototype's pure state-machine module is the reference for these behaviours and for the hand-built test sequences.
- **Known limit of count-based scoring**: a Missed Rep and a Phantom Rep in the same Clip cancel out. Negative Clips measure Phantom Reps cleanly. If cancellation is suspected, Ground Truth can later gain per-Rep timestamps.
- **The hypotheses** H1–H3 (DESIGN.md §4.3) are answered by the first full Position Matrix report. If H2 fails, the setup screen steers users away from the front Camera Position rather than counting unreliably.
- **Version skew**: resolved by the phase 2 spike. iOS uses SwiftPM MediaPipe 1.2.3 with dynamic frameworks, the same version as Android and Python (DESIGN.md §3.2). The device parity check still catches output differences.
- **Scope narrowed (2026-12-03)**: v1 is judged on the 12 side and front Camera Positions. The oblique (45°) positions in stories 8 and 26, and the "all 16" release check, move to after v1 (PLAN.md D4). Tickets: `issues/01`–`11`.
