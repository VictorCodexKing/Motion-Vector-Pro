# Pose Estimation Stack Research: Motion Vector Pro

Researched 2026-12-01 from primary sources (official docs, GitHub, npm/pub.dev/PyPI/CocoaPods registries, dataset papers and pages). Every claim has its source URL in brackets.

**Summary.** Google MediaPipe Pose Landmarker is the only actively maintained, Apache-2.0, cross-platform option that gives the same 33-landmark model on Android, iOS, Python and Web. It also provides "world" landmarks with a hip-centred origin, plus per-landmark visibility and presence. Its latest release is 1.2.3, published 11 Nov 2026. ML Kit Pose Detection still works but has been in beta for years; its Android artifact was last updated in Aug 2024. Apple Vision is iOS-only and uses a different joint set: 19 joints in 2D, 17 in 3D. For React Native, VisionCamera v5 (5.2.5, Nov 2026, Nitro-based) is healthy, but no VisionCamera-v5 MediaPipe pose plugin turned up in the npm searches, so we would write our own native plugin in Swift and Kotlin. For Flutter, Google now publishes an official `mediapipe_vision` package that includes Pose Landmarker. It is very new (0.5.0; first release 5 Nov 2026) and, per its README, runs Pose on CPU only on Android. MediaPipe's Python package runs the same `.task` model bundles in VIDEO mode on recorded clips, so offline evaluation is straightforward. No verified public dataset offers controlled multi-angle push-up footage with per-rep labels and a clear commercial licence, so we should plan to record our own.

---

## Q1. On-device pose estimation options (Android + iOS)

### 1a. MediaPipe Tasks: Pose Landmarker
- **Latest release:** v1.2.3, published to PyPI on 11 Nov 2026. Earlier releases: 1.2.2 (3 Nov), 1.2.0 (27 Oct), 1.1.x (Oct), 1.0.0 (27 Jul 2026), 0.10.35 (Apr 2026). PyPI licence: Apache 2.0. Python 3.9–3.14. [https://pypi.org/project/mediapipe/#history]
- **npm:** `@mediapipe/tasks-vision` latest is 1.2.3, Apache-2.0. [https://registry.npmjs.org/@mediapipe/tasks-vision/latest]
- **1.2.3 release notes:** iOS "Migrate PoseLandmarker to MediaPipe Tasks C API". Option, method and result names are unified across Python, Web, Android and iOS, with deprecated aliases kept. Legacy iOS C++ task runners were removed. [https://github.com/google-ai-edge/mediapipe/releases/tag/v1.2.3]
- **Platforms on the official page:** Web, Android (`com.google.mediapipe:tasks-vision`), iOS (SwiftPM `MediaPipeTasksVision`), Python (`pip install mediapipe`), and Flutter (`mediapipe_vision`). [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker]
- **Minimum OS:** Android `minSdk = 28` [https://developers.google.com/edge/mediapipe/solutions/setup_android]. iOS 15.0, Xcode 14.3+. The iOS setup page documents SwiftPM only. [https://developers.google.com/edge/mediapipe/solutions/setup_ios]
- **CocoaPods lags behind:** the CocoaPods trunk's latest `MediaPipeTasksVision` is 1.0.1 (11 Nov 2026), while SwiftPM, PyPI and npm are at 1.2.3. [https://trunk.cocoapods.org/api/v1/pods/MediaPipeTasksVision]
- **Running modes:**
  - Android, iOS and Python: IMAGE, VIDEO and LIVE_STREAM. LIVE_STREAM is async and "drops incoming frames when busy"; VIDEO "never drops frames".
  - Web: IMAGE and VIDEO (VIDEO plus `requestAnimationFrame` for live use).
  - Source: [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/android]
- **Options:** `numPoses` (default 1), `minPoseDetectionConfidence`, `minPosePresenceConfidence`, `minTrackingConfidence` (each default 0.5), `outputSegmentationMasks`. [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker]
- **Outputs:** [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker]
  - 33 landmarks per pose: x and y normalised to [0, 1], z as depth relative to the hip midpoint.
  - 33 world landmarks "in meters", with the hip midpoint as origin.
  - Visibility and presence per landmark, each in [0, 1].
  - Optional segmentation mask.
- **Caveat on metric depth:** the model card says Z is "up to scale", so it is not metric-accurate. Treat world coordinates as approximate. [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Full]
- **Model variants:** Lite, Full and Heavy. All are float16, with a 224×224 detector input and a 256×256 landmarker input. [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker]

  | Variant | `.task` size | Pixel 3 throughput | PCK@0.2 (avg of 14 regions) | Source |
  |---|---|---|---|---|
  | Lite | 5.78 MB | ≈44 FPS CPU / ≈49 FPS GPU | 87.0% | [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite] |
  | Full | 9.40 MB | ≈18 FPS CPU / ≈40 FPS GPU | 91.8% | [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Full] |
  | Heavy | 30.66 MB | ≈4 FPS CPU / ≈19 FPS GPU | 94.2% | [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Heavy] |

  The current docs page has no latency table; the figures above come from the bundled model cards.
- **Licence:** Apache-2.0 for the models [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Full] and for the package [https://pypi.org/project/mediapipe/#history].
- **Model-card limits:**
  - Single person.
  - Not supported beyond 4 m from the camera, or when the head is not visible.
  - Not for life-critical use.
  - Source: [https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Full]

### 1b. Google ML Kit Pose Detection
- **Status:** still beta. "This API is offered in beta, and is not subject to any SLA or deprecation policy." No deprecation notice. [https://developers.google.com/ml-kit/vision/pose-detection]
- **Latest versions:** [https://developers.google.com/ml-kit/release-notes]
  - Android `pose-detection` / `pose-detection-accurate`: 18.0.0-beta5. Last updated 7 Aug 2024; every Android release since then, through 26 Oct 2026, is marked "NO" for pose.
  - iOS `MLKitPoseDetection*`: 1.0.0-beta16, 27 Jun 2025.
  - The iOS guide uses `pod 'GoogleMLKit/PoseDetection', '8.0.0'` [https://developers.google.com/ml-kit/vision/pose-detection/ios]. That is a different numbering scheme for the umbrella pod; both are reported here as found.
- **Outputs:** [https://developers.google.com/ml-kit/vision/pose-detection]
  - 33 landmarks with x and y in image pixels, plus `InFrameLikelihood`.
  - Z is "experimental", in image-pixel scale, with the hip-centre origin. It is "not a true 3D value".
  - One person per image; the face must be present.
- **Base vs Accurate:**
  - Base: about 30 FPS on Pixel 4 and about 45 FPS on iPhone X [https://developers.google.com/ml-kit/vision/pose-detection].
  - Accurate: slower; about 29 FPS on iPhone X [https://developers.google.com/ml-kit/vision/pose-detection/ios].
- **Android guide:** minSdk 23. STREAM_MODE tracks the person between frames. Use input of at least 480×360, with the subject at least 256×256. Drop frames while the detector is busy. [https://developers.google.com/ml-kit/vision/pose-detection/android]
- **Terms:** governed by the Google APIs Terms of Service. Image processing is on-device, but ML Kit sends usage and performance metrics to Google, and "You are responsible for informing users" of this. [https://developers.google.com/ml-kit/terms]

### 1c. Apple Vision (iOS only)
- **`VNDetectHumanBodyPoseRequest` (2D):** iOS 14+ [https://developer.apple.com/tutorials/data/documentation/vision/vndetecthumanbodyposerequest.json]. Up to 19 joints, normalised coordinates with a bottom-left origin, a per-point confidence, and one observation per person. Apple's guidance: the subject should ideally be at least one third of the image height, and flowing clothing reduces accuracy. [https://developer.apple.com/tutorials/data/documentation/vision/detecting-human-body-poses-in-images.json]
- **`DetectHumanBodyPoseRequest` (Swift-native API):** iOS 18+, with a `detectsHands` option. [https://developer.apple.com/tutorials/data/documentation/vision/detecthumanbodyposerequest.json]
- **`VNDetectHumanBodyPose3DRequest` (3D):** iOS 17+. [https://developer.apple.com/tutorials/data/documentation/vision/vndetecthumanbodypose3drequest.json] [https://developer.apple.com/tutorials/data/documentation/vision/identifying-3d-human-body-poses-in-images.json]
  - 17 joints in metres, relative to a root joint between the hips.
  - Most prominent person only, and all 17 joints or none.
  - Depth data is optional but improves accuracy.
  - Without depth, `bodyHeight` falls back to a 1.8 m reference; measured height needs LiDAR capture.

### 1d. Alternatives (brief)
- **MoveNet (Lightning/Thunder):** 17 keypoints, 192 or 256 px input, TF Hub / TFLite, described as suited to "live fitness" use. The tutorial still references the v4 models. No newer release was found. [https://www.tensorflow.org/hub/tutorials/movenet]
- **Ultralytics YOLO26-pose:** 17 COCO keypoints. YOLO26n-pose scores 57.2 mAP50-95. It exports to LiteRT/TFLite, CoreML and NCNN, and a YOLO27 preview is mentioned. [https://docs.ultralytics.com/tasks/pose/] Licence: AGPL-3.0, or a paid Enterprise licence for commercial use. [https://github.com/ultralytics/ultralytics]
- **RTMPose / RTMO / RTMW (MMPose):** the last MMPose release is v1.3.2 (12 Jul 2024, which added RTMW3D). It is research-oriented, with no maintained mobile SDK. [https://github.com/open-mmlab/mmpose/releases]

## Q2. Cross-platform integration paths

### 2a. React Native
- **VisionCamera release:** latest 5.2.5 (25 Nov 2026); 8 v5.x releases between Jul and Nov 2026. [https://github.com/mrousavy/react-native-vision-camera/releases]
- **V5 rewrite:** announced 16 Apr 2026 and rewritten on Nitro Modules. It uses `react-native-worklets` instead of `react-native-worklets-core`, and frames arrive via `useFrameOutput({ onFrame })`. Every native frame-processor plugin "is now just a Nitro Module", so V4 plugins need porting. [https://margelo.com/blog/whats-new-in-visioncamera-v5]
- **Frame Output:** [https://visioncamera.margelo.com/docs/guides/frame-processors]
  - Needs `react-native-vision-camera-worklets` and `react-native-worklets`.
  - `onFrame` runs synchronously on a parallel worklet runtime.
  - You must call `frame.dispose()`; if the buffer pool fills, the pipeline stalls and drops frames.
  - Pixel format `'rgb'` needs an extra conversion and about 2.6× the bandwidth of `'yuv'`.
- **Native plugins:** [https://visioncamera.margelo.com/docs/native-frame-processor-plugins]
  - Written as a Nitro HybridObject, with code generated by nitrogen, in Swift, Kotlin or C++.
  - iOS receives a `CMSampleBuffer`; Android receives an `ImageProxy`; C++ gets `AHardwareBuffer*` or `CVPixelBufferRef`.
  - MediaPipe's Android guide shows only Bitmap→MPImage [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/android]. Expect a YUV conversion on Android (researcher inference).
- **GPU resizer:** `react-native-vision-camera-resizer` 5.2.5 does Metal/Vulkan resizing [https://registry.npmjs.org/-/v1/search?text=vision-camera%20pose&size=20]. Margelo reports about a 5× speedup over a CPU/SIMD plugin. [https://margelo.com/blog/whats-new-in-visioncamera-v5]
- **Expo:** the install guide uses `npx expo prebuild` and `npx expo run:ios|android` [https://visioncamera.margelo.com/docs/guides]. Expo Go ships "a fixed set of native libraries", so a development build is required. [https://docs.expo.dev/develop/development-builds/faq/]
- **react-native-fast-tflite:** 3.0.1 (21 Apr 2026), MIT, Nitro-based, with only `react-native-nitro-modules` as a native peer dependency. [https://registry.npmjs.org/react-native-fast-tflite] It supports CoreML, GPU and NNAPI delegates (NNAPI is "deprecated on Android 15"), ships a VisionCamera v5 example and an Expo config plugin. [https://github.com/mrousavy/react-native-fast-tflite]
- **Community pose packages** (from the top 20 results of two npm searches; this is not a full census):

  | Package | Last publish | Backend | Camera | Notes |
  |---|---|---|---|---|
  | `react-native-mediapipe` (cdiddy77) | 0.6.0, 12 Dec 2024 | MediaPipe | VisionCamera | Peer dependency is `react-native-worklets-core`, so V4-era (inference). Docs list only object detection and face landmarks, although `src/poseDetection` exists. 37 open issues. [https://registry.npmjs.org/react-native-mediapipe] [https://cdiddy77.github.io/react-native-mediapipe/] [https://github.com/cdiddy77/react-native-mediapipe] |
  | `react-native-mediapipe-posedetection` | 0.4.0, 20 Jan 2026 | MediaPipe (world landmarks, GPU default) | VisionCamera ^4 + worklets-core | Expo config plugin. 31 stars. [https://github.com/EndLess728/react-native-mediapipe-posedetection] |
  | `react-native-mediapipe-pose-plugin` | 0.1.0, 8 Apr 2026 | MediaPipe Full | VisionCamera 4.7+ | 4 commits, 0 stars. [https://github.com/munishbp/react-native-mediapipe-pose-plugin] |
  | `react-native-pose-detection` | 0.2.2, 28 Sep 2026 | MediaPipe Lite/Full/Heavy | Own `<PoseCamera/>` | Expo SDK 56+ dev build, RN 0.85+, iOS 16.4+. 11 stars. [https://github.com/khalid999devs/react-native-pose-detection] |
  | `react-native-nitro-pose-exercises` | 1.1.19, 14 Jul 2026 | Apple Vision (iOS) / ML Kit (Android) | VisionCamera v5 | Has a push-up config (side view) and rep counting. 11 stars. [https://github.com/Gautham495/react-native-nitro-pose-exercises] |
  | `react-native-vision-camera-mlkit` | 2.0.1, 20 Aug 2026 | ML Kit | VisionCamera v5 | Pose is roadmap only, "not implemented". [https://github.com/pedrol2b/react-native-vision-camera-mlkit] |

  Publish dates and versions come from the npm registry search. [https://registry.npmjs.org/-/v1/search?text=mediapipe%20react-native%20pose&size=20]

  No VisionCamera-v5 MediaPipe pose plugin was found.

### 2b. Flutter
- **`mediapipe_vision` (Google's official MediaPipe package):** [https://pub.dev/api/packages/mediapipe_vision] [https://pub.dev/packages/mediapipe_vision] [https://github.com/google/flutter-mediapipe]
  - 0.5.0, published 26 Nov 2026. The first release (0.1.0) was 5 Nov 2026, with 9 releases in 3 weeks.
  - Verified publisher google.dev. Apache-2.0. Repo `google/flutter-mediapipe` (308 stars).
  - Platforms: Android, iOS, macOS, Linux, Windows and web.
  - Pose Landmarker returns 33 landmarks plus world coordinates in metres.
  - Needs Flutter 3.44+.
- **`mediapipe_vision` camera path** (from the package README):
  - The package "does not open a camera"; the app supplies frames.
  - Accepts RGBA, RGB or BGRA only, so YUV buffers must be converted first.
  - `VisionImage.deferred(...)` avoids converting frames that will be dropped.
  - In liveStream mode a newer frame replaces a waiting one, and a `droppedFrames` counter is exposed.
  - Pose runs CPU-only on Android and Linux. On iOS it runs on GPU (Metal), tested on one iPhone 15 Pro.
- **`google_mlkit_pose_detection`:** 1.0.3, published 13 Nov 2026 [https://pub.dev/api/packages/google_mlkit_pose_detection]. [https://pub.dev/packages/google_mlkit_pose_detection]
  - Publisher flutter-ml.dev. MIT. Android and iOS only.
  - Requires iOS 15.0 and minSdk 21.
  - "This plugin is not sponsored or maintained by Google"; the feature "is still in Beta".
  - Inference requires a physical iOS device.
- **Feeding ML Kit from the Flutter camera:** use `ImageFormatGroup.nv21` on Android and `bgra8888` on iOS. [https://pub.dev/packages/google_mlkit_commons]
  - Conflict: `google_mlkit_commons` says the CameraX implementation doesn't support nv21 streaming and to use `camera_android` instead.
  - `camera_android_camerax` 0.7.6+2 says nv21 works, with images still reported as yuv420. [https://pub.dev/packages/camera_android_camerax]
- **`camera` plugin:** 0.12.2, published 27 Oct 2026. Android SDK 24+, iOS 13+, endorsed CameraX implementation on Android. [https://pub.dev/api/packages/camera] [https://pub.dev/packages/camera]
- **Other Flutter MediaPipe pose plugins:** none researched further, since the official package now covers Pose.

### 2c. Documented performance caveats
- **VisionCamera:** `'rgb'` frames cost about 2.6× the bandwidth of `'yuv'`; frames not disposed stall the pipeline. [https://visioncamera.margelo.com/docs/guides/frame-processors]
- **mediapipe_vision:** YUV→RGBA conversion is a per-frame cost; Pose is CPU-only on Android. [https://pub.dev/packages/mediapipe_vision]
- **MediaPipe LIVE_STREAM:** drops frames while busy. [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/android]
- **ML Kit:** throttle calls and drop frames; on iOS use `alwaysDiscardsLateVideoFrames`. [https://developers.google.com/ml-kit/vision/pose-detection/android] [https://developers.google.com/ml-kit/vision/pose-detection/ios]

## Q3. Offline evaluation on recorded clips
- **Yes, in Python.** Use `running_mode=VIDEO` and call `landmarker.detect_for_video(mp_image, timestamp_ms)` per decoded frame. Processing is "Synchronous ... (no frame drops)". [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python]
  - Outputs: `pose_landmarks`, `pose_world_landmarks` (metres) and `segmentation_masks`.
  - The page doesn't decode video; you supply `mp.Image` frames yourself (e.g. via OpenCV).
- **Same model files.** The Python docs link the same Lite/Full/Heavy `.task` bundles (`huggingface.co/litert-community/MediaPipe-PoseLandmarker-*`) that the Android and iOS guides load by file name. [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python] The docs don't state that outputs are numerically identical across platforms.
  - Expect small differences from the delegate (CPU XNNPACK vs GPU), image conversion and rotation, and LIVE_STREAM frame drops vs VIDEO-mode every-frame processing (researcher note).
- **Web:** the VIDEO mode is documented for the browser (`@mediapipe/tasks-vision` 1.2.3). [https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker] A Node.js runtime is not documented.

## Q4. Public datasets for rep counting / push-ups / camera angle

| Dataset | Contents | Push-ups? | Angle variation | Licence / terms |
|---|---|---|---|---|
| RepCount (TransRAC, CVPR 2022 oral) | 1,451 videos, ~20k annotations, start and end of every cycle. Part-A: 1,041 YouTube clips. Part-B: "simulated physical examinations by junior school students and teachers", originals not released. [https://arxiv.org/html/2204.01018v1] [https://github.com/SvipRepetitionCounting/TransRAC] | Not in the Section 3 category list (squat, pull-up, front raise, rowing, pommel horse, soccer juggling); appears only in figures | Part-A clips "cover a variety of perspectives" (uncontrolled) | No dataset licence stated. Code README says Apache-2.0. [https://svip-lab.github.io/dataset/RepCount_dataset.html] |
| Countix (RepNet) | Subset of Kinetics: 4,588 / 1,450 / 2,719 videos (train/val/test). Repeating-segment extents plus a count per clip, not per-rep timestamps. [https://arxiv.org/html/2006.15418] | Yes: "push up" and "pull ups" are among ~44 classes (Table 14) | "camera and object motion"; in-the-wild YouTube footage | Not stated on primary pages. Download: deepmind-media tarball. [https://sites.google.com/view/repnet] |
| MM-Fit (IMWUT 2020) | 10 exercises; 800+ min of RGB-D (Orbbec Astra Pro) plus inertial data from 5 devices; 2D/3D pose estimates. [https://mmfit.github.io/] | Yes | Described as "multi-viewpoint", but only one camera is listed | Video on Zenodo under CC BY 4.0. [https://zenodo.org/records/7672767] |
| Fit3D | 611 multi-view sequences, 37+ repeated exercises, at least 5 annotated reps per sequence, 3D mocap ground truth. [https://fit3d.imar.ro/] | Not named on the page | Yes (multi-view) | Licence page returns 404 [https://fit3d.imar.ro/license] |
| InfiniteRep (synthetic) | Official GitHub repo returns 404 [https://github.com/toinfinityai/InfiniteRep], and the official page redirects to the infinity.ai homepage [https://toinfinity.ai/infiniterep] (both checked 2026-12-01) | See Unverified | See Unverified | See Unverified |

---

## Comparison table
The effort columns are researcher estimates.

| Option | Platforms | Landmarks / 3D | Maintenance status (Dec 2026) | RN integration effort | Flutter integration effort |
|---|---|---|---|---|---|
| MediaPipe Pose Landmarker | Android (minSdk 28), iOS 15+, Python, Web | 33 normalised 2D + 33 world (metres, hip origin; Z "up to scale"), visibility and presence | Active: 1.2.3 on 11 Nov 2026; API names in flux | **Medium–High.** No V5 plugin found; write a Swift + Kotlin Nitro plugin (V4-era community plugins exist) | **Low–Medium.** Official `mediapipe_vision` 0.5.0; convert YUV→RGBA; CPU-only on Android |
| ML Kit Pose (base/accurate) | Android (API 23+), iOS | 33 2D + experimental pixel-scale Z, InFrameLikelihood | Beta; Android last updated Aug 2024 | Medium. No V5 pose plugin; `nitro-pose-exercises` uses it internally | **Low.** `google_mlkit_pose_detection` 1.0.3 (community) |
| Apple Vision 2D / 3D | iOS 14+ / iOS 17+ only | 19 2D joints / 17 3D joints in metres (1.8 m reference height without depth) | OS API, current | iOS-only native plugin; Android still needs another model | Platform channel, iOS only; same split problem |
| MoveNet | Any TFLite runtime | 17 2D | No new release found | Medium via fast-tflite (own pre/post-processing) | Medium (TFLite plugin not researched) |
| YOLO26-pose | TFLite / CoreML / NCNN export | 17 2D | Active; **AGPL-3.0** | Medium via fast-tflite plus decoding | Medium |
| RTMPose (MMPose) | ONNX / ncnn (research) | 17+ 2D (RTMW3D) | Last release Jul 2024 | High | High |

## Recommendation and risks (researcher's opinion)
- **Use one model on both platforms: MediaPipe Pose Landmarker**, Full by default and Lite on weak devices.
  - It is the only option with identical landmarks on Android, iOS and Python, an Apache-2.0 licence, active releases, and world landmarks with visibility for angle-robust features.
  - Don't pair Apple Vision (19 joints) on iOS with ML Kit (33) on Android. `nitro-pose-exercises` shows that split.
- **Build rep logic on joint angles** (elbow, shoulder–hip–ankle line) from world landmarks, gated by visibility and presence. Don't trust world Z as metric: the docs say metres, the model card says "up to scale".
- **Evaluate offline first.** Run Python `mediapipe` 1.2.3 in VIDEO mode over recorded clips, write landmark CSVs, and tune the counter. Then spot-check device parity, since delegate, rotation and frame drops all differ.
- **Record our own multi-angle push-up set** with per-rep timestamps: side, 45°, front, floor-level and elevated, several subjects and lighting conditions. No verified public dataset covers controlled angles for push-ups with a clear commercial licence. Use Countix, RepCount and MM-Fit (CC BY 4.0) only as secondary checks.
- **Expect front-on and floor-level angles to be the hardest.** The model card requires the head visible and the subject within 4 m. `nitro-pose-exercises` recommends side view for push-ups and warns against front-facing and ground-level setups. Add setup guidance in the UX and gate on landmark visibility.
- **Framework trade-off:**
  - Flutter with the official `mediapipe_vision` needs the least code, since no native plugin is required. But it is three weeks old, at version 0.x, and CPU-only for Pose on Android.
  - React Native with VisionCamera v5 gives a mature camera, but we would write and maintain our own Swift and Kotlin Nitro plugin, and Expo needs a dev build.
- **Lean, if the team has no strong preference: Flutter plus `mediapipe_vision`, gated by a one-week spike.**
  - Measure the whole pipeline (camera stream, YUV→RGBA conversion, CPU inference) under sustained load, with FPS and thermals for the Full model, on a low-end Android 9+ device. On Android, conversion and inference share the CPU. iOS can stream BGRA directly.
  - Fallback: our own platform channel to the native MediaPipe SDK (GPU delegate), or move to RN.
- **Pin MediaPipe versions.** 1.x is churning: names were unified in 1.2.3 with aliases, iOS Pose moved to the C API, and CocoaPods is at 1.0.1 while SwiftPM is at 1.2.3. The CocoaPods lag matters for RN iOS builds.
- **Avoid ML Kit as primary.** It has been in beta for years, Android has had no update since Aug 2024, and its usage metrics to Google need disclosure in privacy labels. Avoid YOLO26-pose unless we buy an Enterprise licence (AGPL-3.0).
- **Platform floor:** MediaPipe requires Android 9 (API 28) and iOS 15. Confirm this is acceptable for the target market.

## Unverified
- **InfiniteRep:** contents (1k synthetic videos, ~10 exercises including push-ups, per-frame rep counts, keypoints), camera-angle variation, CC BY 4.0 licence and current downloadability. These come only from secondary listings; the official repo returns 404 and the official URL redirects.
- **Countix licence and availability:** the primary pages state no licence. The claim that only 1,692 of 2,719 test videos remain downloadable comes from a secondary search snippet.
- **RepCount:** whether push-ups are a labelled class in the released data, and whether "LLSP" is an alias for RepCount.
- **Fit3D:** exercise list (push-ups or pull-ups), number of cameras, and licence (licence page returns 404).
- **QEVD (Qualcomm, NeurIPS 2024):** the dataset page didn't render, so contents, viewpoint and licence are unknown. Same for the Mendeley "Multi-View Raw Video Dataset of Seven Fitness Exercises" (kgbb3yn47p).
- **MediaPipe GPU on Android:** whether Pose Landmarker GPU on Android is limited upstream. Only the `mediapipe_vision` README says Android Pose is CPU-only due to "upstream limits", while the model card reports Pixel 3 GPU FPS.
- **Modern-device latency:** no current official latency table for Pose Landmarker on recent phones; only Pixel 3 figures were found.
- **Minimum versions:** iOS minimum for ML Kit Pose (only the Flutter plugin's iOS 15.0 was found) and Android minSdk for `mediapipe_vision`. The minimum React Native version for VisionCamera v5 was not stated.
- **VisionCamera v5 New Architecture:** whether v5 requires the New Architecture (likely, since it is Nitro-based, but not stated).
- **Ultralytics release:** latest release version and date (not shown); the AGPL-3.0 licence is verified.
- **MoveNet:** maintenance status and current hosting after TF Hub moved to Kaggle.
- **Node.js support** for `@mediapipe/tasks-vision`.
- **Flutter TFLite plugins** for MoveNet or YOLO; not researched.
- **Countix venue:** the publication venue was not confirmed from a fetched source.
- **Android floor of community RN packages:** these packages state Android API 24+, but MediaPipe's current setup page says minSdk 28. They may pin MediaPipe 0.10.x; not checked.
