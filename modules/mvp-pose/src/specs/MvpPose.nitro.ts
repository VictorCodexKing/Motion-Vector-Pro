import type { HybridObject } from 'react-native-nitro-modules'
import type { Frame } from 'react-native-vision-camera'

/** One Pose Model result in the camera sensor's raw orientation. src/pose/toPoseFrame.ts turns it into a Pose Frame. */
export interface RawPose {
  /** Frame capture time, strictly increasing. */
  timestampMs: number
  /** Clockwise degrees (0, 90, 180, 270) that turn the raw image upright. */
  rotation: number
  /** Raw image size in pixels. */
  width: number
  height: number
  /** Time from frame capture to result, for the dev overlay. */
  frameAgeMs: number
  /** 33 Landmarks x 6: x, y (normalised), wx, wy, wz (world metres), visibility. Empty when no person was found. */
  landmarks: number[]
}

/** The live-camera Pose source: MediaPipe Pose Landmarker (Full model, VIDEO mode, one person) on VisionCamera frames. */
export interface MvpPose extends HybridObject<{ ios: 'swift', android: 'kotlin' }> {
  /** Loads the model, GPU delegate first with a CPU fallback. Safe to call again. */
  start(): void
  /** Releases the model. detect() returns no person until the next start(). */
  stop(): void
  /** 'GPU', 'CPU (GPU failed: ...)', or '' before start(). */
  readonly delegate: string
  /** Runs the Pose Model on one frame, in memory only. Called from the frame worklet. */
  detect(frame: Frame): RawPose
}
