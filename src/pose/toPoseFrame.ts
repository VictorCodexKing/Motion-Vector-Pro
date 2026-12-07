import type { RawPose } from '../../modules/mvp-pose/src/specs/MvpPose.nitro';
import type { Landmark, PoseFrame } from './poseFrame';

export type { RawPose };

/**
 * The one place raw Pose Model output becomes an upright Pose Frame (DESIGN.md §3.1): MediaPipe returns
 * 2D and world Landmarks in the sensor's raw orientation, so both are rotated by the frame rotation here.
 */
export function toPoseFrame(raw: RawPose): PoseFrame {
  'worklet';
  const r = raw.landmarks;
  const rot = raw.rotation;
  const landmarks: Landmark[] = [];
  for (let i = 0; i + 5 < r.length; i += 6) {
    const [x, y, wx, wy, wz, visibility] = [r[i], r[i + 1], r[i + 2], r[i + 3], r[i + 4], r[i + 5]];
    // Image y points down, so a clockwise turn by 90° maps (x, y) to (1 - y, x), and world (x, y) to (-y, x)
    if (rot === 90) landmarks.push({ x: 1 - y, y: x, wx: -wy, wy: wx, wz, visibility });
    else if (rot === 180) landmarks.push({ x: 1 - x, y: 1 - y, wx: -wx, wy: -wy, wz, visibility });
    else if (rot === 270) landmarks.push({ x: y, y: 1 - x, wx: wy, wy: -wx, wz, visibility });
    else landmarks.push({ x, y, wx, wy, wz, visibility });
  }
  const sideways = rot === 90 || rot === 270;
  const aspectRatio = sideways ? raw.height / raw.width : raw.width / raw.height;
  return {
    timestampMs: raw.timestampMs,
    aspectRatio,
    orientation: aspectRatio < 1 ? 'portrait' : 'landscape',
    landmarks,
  };
}
