// Rep counter (spec.md § Modules): pure and deterministic. Pose Frames go in one at a time, in timestamp order;
// a snapshot comes out after each. Time comes only from Pose Frame timestamps. State machine: DESIGN.md §4.2.
import type { PoseFrame } from '../pose/poseFrame';

export type Phase = 'NotReady' | 'Top' | 'Descending' | 'Bottom' | 'Ascending';
export type FormFault = 'hips' | 'tooFast' | 'tooSlow';
/** tracking; paused: required Landmarks not visible enough; standing: stood for the standing time after counting started. */
export type TrackingState = 'tracking' | 'paused' | 'standing';
export type RepEvent =
  | { type: 'repCounted'; repTotal: number }
  /** Back to Top without reaching Bottom: "go lower". */
  | { type: 'partialRejected' }
  | { type: 'formFault'; fault: FormFault };

export type RepCounterSnapshot = {
  repTotal: number;
  phase: Phase;
  rejectedPartials: number;
  formFaults: Record<FormFault, number>;
  tracking: TrackingState;
  /** Events since the previous Pose Frame. */
  events: RepEvent[];
};

/** Direction of gravity in the upright world axes (+x right, +y down, +z away from the camera). */
export type Gravity = [number, number, number];

/** What an Exercise's signals say about the body in one Pose Frame, after smoothing. */
export type Reading = {
  /** Range-of-motion angle, degrees: high at Top, low at Bottom. */
  rom: number;
  /** The body holds the form the Exercise requires (for push-ups: a straight body line). */
  formOk: boolean;
  /** start: in the start position's posture (push-up: plank); resting: knees down or similar. */
  posture: 'start' | 'resting' | 'standing';
};

export type Thresholds = {
  topDeg: number;
  bottomDeg: number;
  hysteresisDeg: number;
  armHoldMs: number;
  repMinMs: number;
  repMaxMs: number;
  trackingGraceMs: number;
  standToEndMs: number;
};

/** An Exercise definition: its signals, how to read them, and its thresholds. Push-up is the only one so far. */
export type Exercise<S extends Record<string, number> = Record<string, number>> = {
  name: string;
  thresholds: Thresholds;
  /** One Euro filter settings applied to every signal. */
  smoothing: { minCutoffHz: number; beta: number; dCutoffHz: number };
  /** Raw signals for one Pose Frame, or null when the required Landmarks are not visible enough. */
  signals(frame: PoseFrame, gravity: Gravity): S | null;
  /** Reads the smoothed signals. */
  read(signals: S): Reading;
};

/** Pose Frames go in one at a time, in timestamp order; a snapshot comes out after each (spec.md § Modules). */
export type RepCounter = { push(frame: PoseFrame): RepCounterSnapshot };

const IN_REP: Phase[] = ['Descending', 'Bottom', 'Ascending'];

export function createRepCounter<S extends Record<string, number>>(
  exercise: Exercise<S>,
  gravity: Gravity = [0, 1, 0], // no gravity given: the image's down is gravity
): RepCounter {
  const t = exercise.thresholds;
  let filters: Record<string, OneEuro> = {};
  let repTotal = 0;
  let phase: Phase = 'NotReady';
  let rejectedPartials = 0;
  const formFaults: Record<FormFault, number> = { hips: 0, tooFast: 0, tooSlow: 0 };
  let started = false;
  let paused = false;
  let lostSince: number | null = null;
  let plankSince: number | null = null;
  let standingSince: number | null = null;
  let repStart = 0;
  let repHips = false;

  return {
    push(frame) {
      const now = frame.timestampMs;
      const events: RepEvent[] = [];
      const snapshot = (): RepCounterSnapshot => ({
        repTotal,
        phase,
        rejectedPartials,
        formFaults: { ...formFaults },
        tracking: paused ? 'paused' : standingSince !== null && started && now - standingSince >= t.standToEndMs ? 'standing' : 'tracking',
        events,
      });
      const fault = (kind: FormFault) => {
        formFaults[kind]++;
        events.push({ type: 'formFault', fault: kind });
      };
      const notReady = () => {
        phase = 'NotReady';
        plankSince = null;
      };

      // Tracking: hold everything through short gaps; after the grace period drop the Rep in progress.
      const raw = exercise.signals(frame, gravity);
      if (!raw) {
        lostSince ??= now;
        if (!paused && now - lostSince > t.trackingGraceMs) {
          paused = true;
          filters = {}; // stale values must not complete a Rep after the gap
          standingSince = null;
          notReady();
        }
        return snapshot();
      }
      paused = false;
      lostSince = null;

      const smoothed = {} as Record<string, number>;
      for (const [name, value] of Object.entries(raw)) {
        filters[name] ??= oneEuro(exercise.smoothing);
        smoothed[name] = filters[name](value, now);
      }
      const { rom, formOk, posture } = exercise.read(smoothed as S);

      if (posture === 'standing') {
        standingSince ??= now;
        notReady();
        return snapshot();
      }
      standingSince = null;
      if (posture === 'resting') {
        notReady();
        return snapshot();
      }

      const atTop = rom >= t.topDeg;
      switch (phase) {
        case 'NotReady':
          if (atTop && formOk) {
            plankSince ??= now;
            if (now - plankSince >= t.armHoldMs) {
              phase = 'Top';
              started = true;
            }
          } else plankSince = null;
          break;
        case 'Top':
          if (rom < t.topDeg - t.hysteresisDeg) {
            phase = 'Descending';
            repStart = now;
            repHips = false;
          }
          break;
        case 'Descending':
          if (rom <= t.bottomDeg) phase = 'Bottom';
          else if (atTop) {
            phase = 'Top';
            rejectedPartials++;
            events.push({ type: 'partialRejected' });
          }
          break;
        case 'Bottom':
          if (rom > t.bottomDeg + t.hysteresisDeg) phase = 'Ascending';
          break;
        case 'Ascending':
          if (rom <= t.bottomDeg) phase = 'Bottom';
          else if (atTop) {
            const ms = now - repStart;
            phase = 'Top';
            if (repHips) fault('hips');
            else if (ms < t.repMinMs) fault('tooFast');
            else {
              repTotal++;
              events.push({ type: 'repCounted', repTotal });
            }
          }
          break;
      }
      if (IN_REP.includes(phase)) {
        if (!formOk) repHips = true;
        // Too long in a Rep (a rest at the Bottom, or lying down): reject it; the plank must be held again.
        if (now - repStart > t.repMaxMs) {
          fault('tooSlow');
          notReady();
        }
      }
      return snapshot();
    },
  };
}

type OneEuro = (value: number, ms: number) => number;

/** One Euro filter (Casiez et al., CHI 2012): low lag on fast moves, steady when still. */
function oneEuro(p: Exercise['smoothing']): OneEuro {
  let x: number | null = null;
  let dx = 0;
  let lastMs = 0;
  return (value, ms) => {
    if (x === null) {
      x = value;
      lastMs = ms;
      return value;
    }
    const dt = Math.max(ms - lastMs, 1) / 1000;
    lastMs = ms;
    const alpha = (cutoffHz: number) => 1 / (1 + 1 / (2 * Math.PI * cutoffHz * dt));
    dx += alpha(p.dCutoffHz) * ((value - x) / dt - dx);
    x += alpha(p.minCutoffHz + p.beta * Math.abs(dx)) * (value - x);
    return x;
  };
}
