import type { PoseFrame } from './poseFrame';

/** A Landmark below this visibility is not drawn, and neither are its lines. */
export const MIN_VISIBILITY = 0.5;

// MediaPipe Pose indices: shoulders, arms, torso sides, legs, hips (ticket 03 § Skeleton style)
const BODY: [number, number][] = [
  [11, 12],
  [11, 13], [13, 15],
  [12, 14], [14, 16],
  [11, 23], [23, 25], [25, 27],
  [12, 24], [24, 26], [26, 28],
  [23, 24],
];
const FACE: [number, number][] = [[2, 0], [0, 5]]; // left eye, nose, right eye
const EAR_TO_SHOULDER: [number, number][] = [[7, 11], [8, 12]];

/**
 * The simplified stick figure to draw for one Pose Frame: lines as Landmark index pairs, and dots on their ends.
 * Head: eye-nose-eye when both eyes are visible (a front view), otherwise ear to shoulder (a side view).
 */
export function skeleton(frame: PoseFrame): { lines: [number, number][]; dots: number[] } {
  const lm = frame.landmarks;
  const visible = (i: number) => lm.length > i && lm[i].visibility >= MIN_VISIBILITY;
  const head = visible(2) && visible(5) ? FACE : EAR_TO_SHOULDER;
  const lines = [...BODY, ...head].filter(([a, b]) => visible(a) && visible(b));
  const dots = [...new Set(lines.flat())];
  return { lines, dots };
}
