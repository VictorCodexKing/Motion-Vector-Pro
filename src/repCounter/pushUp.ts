// Push-up Exercise definition (spec.md § Push-up Exercise definition, DESIGN.md §4.1): signals and thresholds.
// Thresholds start from the spec's values; changes from calibration on Clips are noted beside each value.
import type { Landmark, PoseFrame } from '../pose/poseFrame';
import type { Exercise, Gravity } from './repCounter';

type Signals = {
  /** 3D elbow angle on the better-seen side. */
  elbow: number;
  /** 3D shoulder-hip-ankle angle. */
  line: number;
  /** 3D hip-knee-ankle angle: bent knees mean kneeling. */
  knee: number;
  /** Shoulder-to-ankle direction against gravity: 0 upright, 90 horizontal. */
  tilt: number;
  /** Height of the hips above the wrists along gravity, in body lengths (shoulder to ankle). */
  hips: number;
};

// MediaPipe Pose Landmark indices: shoulder, elbow, wrist, hip, knee, ankle.
const LEFT = [11, 13, 15, 23, 25, 27];
const RIGHT = [12, 14, 16, 24, 26, 28];

/** Set in ticket 04 (no spec starting value). */
const MIN_VISIBILITY = 0.5;
/** Set in ticket 04: below this tilt the body is upright (standing). Planks in X01/X02 are 68–89°. */
const STANDING_MAX_TILT_DEG = 45;
/** Set in ticket 04: knees bent below this is a kneeling rest. Planks in X01/X02 are 150–170°; kneeling 50–125°. */
const KNEELING_KNEE_DEG = 135;
const BODY_LINE_DEG = 150;
const BOTTOM_DEG = 95;
/**
 * Set in ticket 04: lying face down is elbows bent past Bottom with the hips at or near the wrists' height. At the
 * Bottom of side-view push-ups the hips are 0.11–0.12 body lengths above the wrists (X01, X02), and 0.07–0.09 while
 * X01 starts at the Bottom. No Clip with a counted lie-down exists yet, so this value is uncalibrated.
 */
const LYING_MAX_HIPS = 0.05;

export const pushUp: Exercise<Signals> = {
  name: 'push-up',
  thresholds: {
    /**
     * Spec start 155; calibrated to 145 in ticket 04. X02 (P1, side view) locks out at 151–161° raw, so its
     * 13 push-ups returned to Top only 5 times at 155 (the rest merged), 12 at 150 and 13 at 145.
     * X01 (P2) peaks at 164–168° raw and counts 14/14 either way. No Clip's count changed.
     */
    topDeg: 145,
    bottomDeg: BOTTOM_DEG,
    /** Set in ticket 04 (spec: "small margin"); the prototype's value. */
    hysteresisDeg: 10,
    armHoldMs: 500,
    repMinMs: 400,
    repMaxMs: 8000,
    /** Spec: "short grace period"; 0.5 s confirmed with the prototype (spec, Further Notes 3). */
    trackingGraceMs: 500,
    standToEndMs: 3000,
  },
  /** Set in ticket 04. */
  smoothing: { minCutoffHz: 1, beta: 0.05, dCutoffHz: 1 },

  signals(frame: PoseFrame, gravity: Gravity) {
    const L = frame.landmarks;
    if (!L.length) return null;
    const armVis = (ids: number[]) => L[ids[0]].visibility + L[ids[1]].visibility + L[ids[2]].visibility;
    const [shoulder, elbow, wrist, hip, knee, ankle] = (armVis(LEFT) >= armVis(RIGHT) ? LEFT : RIGHT).map((i) => L[i]);
    if ([shoulder, elbow, wrist, hip, knee, ankle].some((p) => p.visibility < MIN_VISIBILITY)) return null;

    const body = sub(ankle, shoulder);
    const cos = Math.abs(dot(body, gravity)) / (norm(body) * norm(gravity));
    return {
      elbow: angle(shoulder, elbow, wrist),
      line: angle(shoulder, hip, ankle),
      knee: angle(hip, knee, ankle),
      tilt: deg(Math.acos(Math.min(1, cos))),
      hips: dot(sub(wrist, hip), gravity) / norm(gravity) / norm(body),
    };
  },

  read: ({ elbow, line, knee, tilt, hips }) => ({
    rom: elbow,
    formOk: line >= BODY_LINE_DEG,
    posture:
      tilt < STANDING_MAX_TILT_DEG
        ? 'standing'
        : knee < KNEELING_KNEE_DEG || (elbow <= BOTTOM_DEG && hips < LYING_MAX_HIPS)
          ? 'resting' // kneeling or lying down
          : 'start',
  }),
};

type Vec = [number, number, number];
const sub = (a: Landmark, b: Landmark): Vec => [a.wx - b.wx, a.wy - b.wy, a.wz - b.wz];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
const deg = (r: number) => (r * 180) / Math.PI;
const angle = (a: Landmark, b: Landmark, c: Landmark) => {
  const u = sub(a, b);
  const v = sub(c, b);
  return deg(Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (norm(u) * norm(v))))));
};
