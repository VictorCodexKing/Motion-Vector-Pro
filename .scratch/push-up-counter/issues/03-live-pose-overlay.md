# 03: Live pose overlay

**What to build:** the real **Pose source**. A small native module (Kotlin on Android, Swift on iOS) wraps MediaPipe Pose Landmarker 1.2.3 behind the start / stop / stream-of-**Pose-Frames** interface from the spec, fed by VisionCamera v5 frames. The app draws the 33 **Landmarks** as a skeleton over the user's body on the live preview, in portrait and in landscape. A dev-only overlay shows Pose Model fps and frame age.

**Skeleton style** (from the human's reference screenshots, 2026-12-03): a simplified stick figure, not all 33 points.

- White round dots on the joints, joined by thick lines in the app's accent colour (orange), readable from 3 m.
- Lines: shoulder to shoulder; shoulder → elbow → wrist on each side; shoulder → hip → knee → ankle on each side; hip to hip.
- Head: the eyes and nose joined by a short line, seen from the front. From the side, the ear is joined to the shoulder.
- No fingers, toes or mouth points.
- A Landmark that isn't visible enough is not drawn, and neither are its lines. So the hidden far-side arm disappears in a side view, and legs hidden behind the body disappear in a front view.

The spike (DESIGN.md §3.1) found two things this module must handle:

- MediaPipe returns 2D and world Landmarks in the camera sensor's raw orientation, even when it is given the frame rotation. The module rotates them upright before emitting Pose Frames.
- VisionCamera's frame orientation follows the phone's physical tilt by default, but the screen only turns when auto-rotate is on. The overlay must line up either way. Gravity-correct counting is ticket 07.

The spike ran MediaPipe synchronously in VIDEO mode, which was fast enough; the spec says LIVE_STREAM. Choose one, and record the choice and the measured numbers in DESIGN.md.

**Blocked by:** 01

**Status:** done

- [x] Pose Frames leave the module in the shared shape from ticket 02, upright for every frame rotation (0, 90, 180, 270), for both 2D and world Landmarks
- [x] The skeleton lines up with the body on the S23+ in portrait, in landscape with auto-rotate on, and in landscape with auto-rotate off. The human confirms this on the phone
- [x] The skeleton follows the style above: white joint dots, thick orange lines, only the listed connections, and nothing drawn for Landmarks that aren't visible enough. The human confirms the look from a front and a side view
- [x] Only one person is tracked
- [x] The dev overlay shows ≥ 24 Pose Model fps on the S23+ with the Full model. It does not appear in release builds
- [x] If the GPU delegate is unavailable, the module falls back to CPU and reports which delegate is in use
- [x] Frames are processed in memory only, never written to disk
- [x] The iOS simulator build still succeeds with the Swift implementation

## Comments

2026-12-07, results:

- Android development build `730f4bcd` on the S23+: the human confirmed the skeleton style from a front and a side view, alignment in portrait and in landscape both ways with auto-rotate on and off, and alignment near the frame edges.
- Dev overlay: 30.8 pose/s, frame age 112 ms, GPU delegate (DESIGN.md §3.3).
- iOS simulator build `654277df` succeeded with the Swift Pose source.
- Checked in code only, not on a device: the dev overlay sits behind `__DEV__` (a release build is checked in ticket 11), and the CPU fallback covers a failure when the landmarker is created, not one at the first `detect`.
