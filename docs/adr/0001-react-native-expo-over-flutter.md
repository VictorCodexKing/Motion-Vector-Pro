# React Native + Expo over Flutter

The app is React Native with an Expo development build, VisionCamera v5 for frames, and a small Kotlin + Swift module of our own that wraps MediaPipe Pose Landmarker. Everything else is TypeScript. We chose this over Flutter, which the research note leaned towards, because development happens on a Windows laptop with no Mac. With an Expo development build, TypeScript changes reload live on a phone without rebuilding, whereas Flutter cannot run on an iPhone at all without a Mac.

## Considered Options

- **Flutter + Google's `mediapipe_vision`**: least native code, but it was 3 weeks old (0.5.0) at decision time, runs pose on the CPU only on Android, and gives no live iOS development loop without a Mac. Revisit if the stack spike misses 24 fps on the S23+.
- **Fully native (Kotlin + Swift)**: best performance, but two codebases, and Swift cannot be built on Windows.

## Consequences

No VisionCamera v5 MediaPipe plugin was maintained at decision time, so we own the native pose module. It stays small: frames in, **Pose Frames** out.
