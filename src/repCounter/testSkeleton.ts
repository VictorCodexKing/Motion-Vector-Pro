// Test-only skeleton generator: builds side-view Pose Frames from joint angles over time (spec.md § Testing decisions, Seam 1).
import type { Landmark, PoseFrame } from '../pose/poseFrame';

export type Body = {
  /** Elbow angle, degrees. */
  elbow: number;
  /** Shoulder-hip-ankle angle, degrees; 180 is a straight body, below 180 sags, above 180 bends the other way (piked). */
  line: number;
  /** Hip-knee-ankle angle, degrees. */
  knee: number;
  /** Shoulder-to-ankle direction against gravity (image down): 0 standing, 90 horizontal. */
  tilt: number;
  /** Visibility of the user's left side (near the camera) and right side. */
  leftVis: number;
  rightVis: number;
  /** False: no person found in the frame. */
  inView: boolean;
  /** Lying face down on the floor: a fixed prone pose that ignores the angles above. */
  lying?: boolean;
};

export const PLANK: Body = { elbow: 170, line: 175, knee: 170, tilt: 80, leftVis: 0.95, rightVis: 0.95, inView: true };
export const STANDING: Body = { ...PLANK, tilt: 5, elbow: 170 };
export const KNEELING: Body = { ...PLANK, knee: 80, line: 130, tilt: 60 };

const FRAME_MS = 1000 / 30;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** Rotates a 2D vector counter-clockwise (in a y-down frame: clockwise on screen) by deg. */
const rot = ([x, y]: number[], deg: number) => [
  x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)),
  x * Math.sin(rad(deg)) + y * Math.cos(rad(deg)),
];
const add = (p: number[], v: number[], k: number) => [p[0] + v[0] * k, p[1] + v[1] * k];

function landmarks(b: Body): Landmark[] {
  const d = [-Math.sin(rad(b.tilt)), Math.cos(rad(b.tilt))]; // shoulder towards feet; y down
  const shoulder = [0, 0];
  const hip = add(shoulder, d, 0.5);
  const thigh = rot(d, 180 - b.line);
  const knee = add(hip, thigh, 0.45);
  const ankle = add(knee, rot(thigh, 180 - b.knee), 0.45);
  const upperArm = rot(d, -90); // towards the floor
  const elbow = add(shoulder, upperArm, 0.3);
  const wrist = add(elbow, rot(upperArm, 180 - b.elbow), 0.28);
  // A hidden arm is reported wrongly, as always straight, so choosing it would break counting.
  const straightWrist = add(elbow, upperArm, 0.28);

  const point = ([x, y]: number[], z: number, visibility: number): Landmark => ({
    x: 0.5 + x * 0.3,
    y: 0.5 + y * 0.3,
    wx: x,
    wy: y,
    wz: z,
    visibility,
  });
  if (b.lying) return prone(b, point);
  const out = Array.from({ length: 33 }, () => point(shoulder, 0, 0.9));
  const side = (ids: number[], z: number, vis: number, w: number[]) =>
    [shoulder, elbow, w, hip, knee, ankle].forEach((p, i) => (out[ids[i]] = point(p, z, vis)));
  side([11, 13, 15, 23, 25, 27], -0.1, b.leftVis, b.leftVis < 0.5 ? straightWrist : wrist);
  side([12, 14, 16, 24, 26, 28], 0.1, b.rightVis, b.rightVis < 0.5 ? straightWrist : wrist);
  out[0] = point(add(shoulder, d, -0.25), 0, 0.95); // nose
  return out;
}

/** Lying face down, floor at y = 0.14: hip joint 10 cm up, wrists 4 cm up beside the chest, elbows raised. */
function prone(b: Body, point: (p: number[], z: number, vis: number) => Landmark): Landmark[] {
  const [shoulder, elbow, wrist, hip, knee, ankle] = [[0, 0], [-0.12, -0.1], [0.08, 0.1], [-0.5, 0.04], [-0.95, 0.07], [-1.4, 0.06]];
  const out = Array.from({ length: 33 }, () => point(shoulder, 0, 0.9));
  const side = (ids: number[], z: number, vis: number) =>
    [shoulder, elbow, wrist, hip, knee, ankle].forEach((p, i) => (out[ids[i]] = point(p, z, vis)));
  side([11, 13, 15, 23, 25, 27], -0.1, b.leftVis);
  side([12, 14, 16, 24, 26, 28], 0.1, b.rightVis);
  return out;
}

/** Builds a Pose Frame sequence at 30 fps from body moves. */
export function moves(start: Body = STANDING) {
  const frames: PoseFrame[] = [];
  let body = start;
  let t = 0;
  const emit = (b: Body) => {
    t += FRAME_MS;
    frames.push({
      timestampMs: Math.round(t),
      aspectRatio: 16 / 9,
      orientation: 'landscape',
      landmarks: b.inView ? landmarks(b) : [],
    });
  };
  const api = {
    /** Moves joint angles linearly to the target over ms; non-numeric fields switch at once. */
    to(target: Partial<Body>, ms: number) {
      const from = body;
      const n = Math.max(1, Math.round(ms / FRAME_MS));
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const b = { ...from, ...target } as Body;
        for (const key of ['elbow', 'line', 'knee', 'tilt'] as const) b[key] = from[key] + (b[key] - from[key]) * k;
        emit(b);
      }
      body = { ...from, ...target };
      return api;
    },
    hold: (ms: number) => api.to({}, ms),
    /** One push-up: down to the elbow angle, then back to straight arms, each half taking ms. */
    pushUp: (bottom = 80, ms = 600) => api.to({ elbow: bottom }, ms).to({ elbow: 170 }, ms),
    /** Gets into a plank and holds it long enough to arm counting. */
    plank: () => api.to(PLANK, 600).hold(1000),
    frames: () => frames,
  };
  return api;
}
