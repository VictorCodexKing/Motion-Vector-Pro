// Seam 1 (spec.md § Testing decisions): the rep counter, driven by hand-built Pose Frames, checked only through its
// public snapshots and events.
import { describe, expect, test } from '@jest/globals';

import type { PoseFrame } from '../pose/poseFrame';
import { pushUp } from './pushUp';
import { createRepCounter, type Exercise, type RepCounterSnapshot } from './repCounter';
import { KNEELING, moves, PLANK, STANDING } from './testSkeleton';

/** Replays frames through a fresh push-up counter; returns every snapshot. */
function run<S extends Record<string, number>>(frames: PoseFrame[], exercise: Exercise<S> = pushUp as unknown as Exercise<S>) {
  const counter = createRepCounter(exercise);
  return frames.map((f) => counter.push(f));
}
const last = (snapshots: RepCounterSnapshot[]) => snapshots[snapshots.length - 1];
const events = (snapshots: RepCounterSnapshot[]) => snapshots.flatMap((s) => s.events);
const noFaults = { hips: 0, tooFast: 0, tooSlow: 0 };

describe('counting', () => {
  test('counts a full push-up on the return to Top', () => {
    const snaps = run(moves().plank().pushUp().hold(300).frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, phase: 'Top', tracking: 'tracking', rejectedPartials: 0 });
    expect(events(snaps)).toEqual([{ type: 'repCounted', repTotal: 1 }]);
  });

  test('counts several push-ups in a row', () => {
    const snaps = run(moves().plank().pushUp().pushUp().pushUp().frames());
    expect(last(snaps).repTotal).toBe(3);
    expect(events(snaps).map((e) => e.type === 'repCounted' && e.repTotal)).toEqual([1, 2, 3]);
  });

  test('passes through Descending, Bottom and Ascending', () => {
    const phases = run(moves().plank().pushUp().frames()).map((s) => s.phase);
    expect(phases.filter((p, i) => p !== phases[i - 1])).toEqual(['NotReady', 'Top', 'Descending', 'Bottom', 'Ascending', 'Top']);
  });

  test('rejects a partial Rep that never reaches the Bottom, with "go lower"', () => {
    const snaps = run(moves().plank().pushUp(120).pushUp().frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, rejectedPartials: 1, formFaults: noFaults });
    expect(events(snaps)).toEqual([{ type: 'partialRejected' }, { type: 'repCounted', repTotal: 1 }]);
  });

  test('rejects a push-up faster than 0.4 s', () => {
    const snaps = run(moves().plank().pushUp(80, 120).hold(300).frames());
    expect(last(snaps)).toMatchObject({ repTotal: 0, rejectedPartials: 0, formFaults: { ...noFaults, tooFast: 1 } });
    expect(events(snaps)).toEqual([{ type: 'formFault', fault: 'tooFast' }]);
  });

  test('counts a slow, controlled push-up of 6 s', () => {
    expect(last(run(moves().plank().pushUp(80, 3000).frames())).repTotal).toBe(1);
  });

  test('rejects a push-up longer than 8 s; counting resumes after the plank is held again', () => {
    const tooSlow = moves().plank().to({ elbow: 80 }, 1000).hold(8000).to({ elbow: 170 }, 1000);
    const snaps = run(tooSlow.pushUp().hold(1000).pushUp().frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, formFaults: { ...noFaults, tooSlow: 1 } });
    expect(events(snaps)).toEqual([
      { type: 'formFault', fault: 'tooSlow' },
      { type: 'repCounted', repTotal: 1 },
    ]);
  });

  test.each([
    ['sagging', 130],
    ['piked', 230],
  ])('rejects a push-up with %s hips, with "hips"', (_, line) => {
    const hips = moves().plank().to({ elbow: 80 }, 600).to({ line }, 300).to({ elbow: 170 }, 600);
    const snaps = run(hips.to({ line: 175 }, 300).hold(1000).pushUp().frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, formFaults: { ...noFaults, hips: 1 } });
    expect(events(snaps)).toEqual([
      { type: 'formFault', fault: 'hips' },
      { type: 'repCounted', repTotal: 1 },
    ]);
  });

  test('a long plank hold adds no Reps', () => {
    const snaps = run(moves().plank().hold(20000).frames());
    expect(last(snaps)).toMatchObject({ repTotal: 0, phase: 'Top', tracking: 'tracking' });
    expect(events(snaps)).toEqual([]);
  });

  test('a push-up straight after getting down, before the plank is held 0.5 s, is not counted', () => {
    const snaps = run(moves().to(PLANK, 600).pushUp().hold(1000).pushUp().frames());
    expect(last(snaps).repTotal).toBe(1);
  });
});

describe('getting down, resting and standing up', () => {
  test('getting down to the floor and standing up again counts nothing', () => {
    const frames = moves().hold(4000).to(KNEELING, 1500).to(PLANK, 1000).hold(2000).to(KNEELING, 1000).to(STANDING, 1500);
    const snaps = run(frames.hold(4000).frames());
    expect(last(snaps)).toMatchObject({ repTotal: 0, rejectedPartials: 0, formFaults: noFaults });
    expect(events(snaps)).toEqual([]);
  });

  test('standing before counting starts never reports standing', () => {
    expect(run(moves().hold(10000).frames()).map((s) => s.tracking)).not.toContain('standing');
  });

  test('standing for 3 s after counting reports standing, keeping the total', () => {
    const snaps = run(moves().plank().pushUp().to(KNEELING, 800).to(STANDING, 1000).hold(3500).frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, phase: 'NotReady', tracking: 'standing' });
    const standingAt = snaps.findIndex((s) => s.tracking === 'standing');
    expect(snaps[standingAt - 30].tracking).toBe('tracking'); // a second earlier: not yet 3 s
  });

  test('a kneeling rest returns to Not Ready, keeps the total, and counting continues after the plank', () => {
    const rest = moves().plank().pushUp().pushUp().to(KNEELING, 800).hold(3000);
    const resting = run(rest.frames());
    expect(last(resting)).toMatchObject({ repTotal: 2, phase: 'NotReady', tracking: 'tracking' });

    const snaps = run(rest.plank().pushUp().frames());
    expect(last(snaps)).toMatchObject({ repTotal: 3, tracking: 'tracking' });
  });

  test('lying down mid-Rep drops that Rep, keeps the total, and the plank must be held again', () => {
    const lie = moves().plank().pushUp().to({ elbow: 80 }, 600).to({ lying: true }, 1000);
    expect(last(run(lie.frames()))).toMatchObject({ repTotal: 1, phase: 'NotReady' });

    // Pushing straight back up from the floor is no Rep: counting needs the plank held first.
    const up = lie.to({ lying: false }, 33).to({ elbow: 170 }, 600).pushUp();
    const snaps = run(up.frames());
    expect(last(snaps)).toMatchObject({ repTotal: 1, rejectedPartials: 0, formFaults: noFaults });
    expect(events(snaps)).toEqual([{ type: 'repCounted', repTotal: 1 }]);

    expect(last(run(up.hold(1000).pushUp().frames())).repTotal).toBe(2);
  });
});

describe('tracking', () => {
  test('a short gap mid-Rep is held through and the Rep counts', () => {
    const blip = moves().plank().to({ elbow: 80 }, 600).to({ inView: false }, 300).to({ inView: true }, 33);
    const snaps = run(blip.to({ elbow: 170 }, 600).frames());
    expect(snaps.map((s) => s.tracking)).not.toContain('paused');
    expect(last(snaps).repTotal).toBe(1);
  });

  test('tracking lost for over 0.5 s mid-Rep drops that Rep and pauses; the plank must be held again', () => {
    const lost = moves().plank().to({ elbow: 80 }, 600).to({ inView: false }, 1000);
    expect(last(run(lost.frames()))).toMatchObject({ phase: 'NotReady', tracking: 'paused' });

    const back = lost.to({ inView: true }, 33).to({ elbow: 170 }, 600);
    expect(last(run(back.frames()))).toMatchObject({ repTotal: 0, phase: 'NotReady', tracking: 'tracking' });

    expect(last(run(back.hold(1000).pushUp().frames())).repTotal).toBe(1);
  });

  test('a poorly seen body pauses counting like no person at all', () => {
    const snaps = run(moves().plank().to({ leftVis: 0.2, rightVis: 0.2 }, 1000).frames());
    expect(last(snaps)).toMatchObject({ phase: 'NotReady', tracking: 'paused' });
  });

  test.each([
    ['left', { leftVis: 0.1 }],
    ['right', { rightVis: 0.1 }],
  ])('counts with the %s arm hidden, using the arm it sees best', (_, hidden) => {
    const snaps = run(moves({ ...STANDING, ...hidden }).plank().to(hidden, 33).pushUp().pushUp().frames());
    expect(last(snaps)).toMatchObject({ repTotal: 2, rejectedPartials: 0 });
  });
});

test('the same Pose Frames always give the same snapshots', () => {
  const frames = moves().plank().pushUp().pushUp(120).to({ inView: false }, 1000).frames();
  expect(run(frames)).toEqual(run(frames));
});

test('takes any Exercise definition: its thresholds decide the count', () => {
  const frames = moves().plank().pushUp(80).frames();
  const deeper = { ...pushUp, thresholds: { ...pushUp.thresholds, bottomDeg: 70 } };
  expect(last(run(frames, deeper))).toMatchObject({ repTotal: 0, rejectedPartials: 1 });
  expect(last(run(frames)).repTotal).toBe(1);
});

test('takes any Exercise definition: its own signals drive the count', () => {
  // A made-up Exercise counted on the knee (a squat-like movement), ignoring the elbows.
  const kneeBends: Exercise<{ knee: number }> = {
    ...(pushUp as unknown as Exercise<{ knee: number }>),
    signals: (frame, gravity) => {
      const s = pushUp.signals(frame, gravity);
      return s && { knee: s.knee };
    },
    read: ({ knee }) => ({ rom: knee, formOk: true, posture: 'start' }),
  };
  const frames = moves(PLANK).hold(1000).pushUp().to({ knee: 80 }, 600).to({ knee: 170 }, 600).frames();
  expect(last(run(frames, kneeBends))).toMatchObject({ repTotal: 1 });
});
