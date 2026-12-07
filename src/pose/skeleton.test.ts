import { describe, expect, it } from '@jest/globals';
import type { PoseFrame } from './poseFrame';
import { skeleton } from './skeleton';

// MediaPipe Pose indices used below
const NOSE = 0, L_EYE = 2, R_EYE = 5, L_EAR = 7, R_EAR = 8;
const L_SHOULDER = 11, R_SHOULDER = 12, L_ELBOW = 13, R_ELBOW = 14, L_WRIST = 15, R_WRIST = 16;
const L_HIP = 23, R_HIP = 24, L_KNEE = 25, R_KNEE = 26, L_ANKLE = 27, R_ANKLE = 28;

/** A Pose Frame with every Landmark at visibility 0.99, except the ones listed as hidden (0.1). */
function frame(hidden: number[] = []): PoseFrame {
  const landmarks = Array.from({ length: 33 }, (_, i) => ({
    x: 0.5, y: 0.5, wx: 0, wy: 0, wz: 0, visibility: hidden.includes(i) ? 0.1 : 0.99,
  }));
  return { timestampMs: 0, aspectRatio: 0.75, orientation: 'portrait', landmarks };
}

const BODY = [
  [L_SHOULDER, R_SHOULDER],
  [L_SHOULDER, L_ELBOW], [L_ELBOW, L_WRIST],
  [R_SHOULDER, R_ELBOW], [R_ELBOW, R_WRIST],
  [L_SHOULDER, L_HIP], [L_HIP, L_KNEE], [L_KNEE, L_ANKLE],
  [R_SHOULDER, R_HIP], [R_HIP, R_KNEE], [R_KNEE, R_ANKLE],
  [L_HIP, R_HIP],
];

const sorted = (lines: number[][]) => lines.map((l) => [...l].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

describe('skeleton', () => {
  it('draws the stick figure with an eye-nose-eye head when the whole body faces the camera', () => {
    const s = skeleton(frame());
    expect(sorted(s.lines)).toEqual(sorted([...BODY, [L_EYE, NOSE], [NOSE, R_EYE]]));
    expect([...s.dots].sort((a, b) => a - b)).toEqual(
      [NOSE, L_EYE, R_EYE, L_SHOULDER, R_SHOULDER, L_ELBOW, R_ELBOW, L_WRIST, R_WRIST, L_HIP, R_HIP, L_KNEE, R_KNEE, L_ANKLE, R_ANKLE],
    );
  });

  it('drops the hidden far-side arm and joins the ear to the shoulder in a side view', () => {
    // Right side to the camera: left arm and left eye hidden behind the body
    const s = skeleton(frame([L_ELBOW, L_WRIST, L_EYE, L_EAR]));
    expect(sorted(s.lines)).toEqual(
      sorted([...BODY.filter((l) => !l.includes(L_ELBOW)), [R_EAR, R_SHOULDER]]),
    );
    expect(s.dots).not.toContain(L_ELBOW);
    expect(s.dots).not.toContain(L_WRIST);
    expect(s.dots).toContain(R_EAR);
  });

  it('draws nothing when no person was found', () => {
    expect(skeleton({ ...frame(), landmarks: [] })).toEqual({ lines: [], dots: [] });
  });
});
