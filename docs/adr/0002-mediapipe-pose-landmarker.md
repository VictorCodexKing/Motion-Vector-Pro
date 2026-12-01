# MediaPipe Pose Landmarker as the only Pose Model

Every platform uses MediaPipe Pose Landmarker: the Full model by default, Lite on slow phones, with versions pinned. It is the only option that gives the same 33 **Landmarks** on Android, iOS and the Python evaluation harness. It also provides 3D world Landmarks, which we need for counting that holds up across **Camera Positions**, and it is Apache-2.0 and actively released.

## Considered Options

- **Google ML Kit Pose**: still beta, the Android artifact has not been updated since Aug 2024, it has no true 3D, and it sends usage metrics to Google.
- **Apple Vision on iOS + ML Kit on Android**: different joint sets on each platform (19 vs 33), so the rep counter would need two sets of rules.
- **YOLO-pose**: 2D only, and the AGPL-3.0 licence would require a paid licence for a closed app.

## Consequences

World Landmark depth is "up to scale", so the rep counter relies on joint angles, which do not depend on scale, never on distances in metres. The model is unsupported beyond 4 m or with the head out of frame.
