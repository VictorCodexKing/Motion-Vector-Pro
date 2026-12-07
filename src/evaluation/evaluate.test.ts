/// <reference types="node" />
import { describe, expect, test } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { PoseFrame } from '../pose/poseFrame';
import { createStubRepCounter, type RepCounter } from '../repCounter/repCounter';
import { evaluate } from './evaluate';

const here = join(__dirname, '__fixtures__');
const fixturesDir = join(here, 'fixtures');
const manifestCsv = readFileSync(join(here, 'manifest.csv'), 'utf8');
const [header, ...rows] = manifestCsv.trim().split('\n');
const poseModel = {
  mediapipe: '1.2.3',
  model: 'pose_landmarker_full.task',
  sha256: '4eaa5eb7a98365221087693fcc286334cf0858e2eb6e15b506aa4a7ecdcec4ad',
};

/** Test counter: one Rep per Pose Frame, so each fixture's frame count is its counted Reps. */
function createFrameCounter(): RepCounter {
  let repTotal = 0;
  return {
    push: (_frame: PoseFrame) => ({ repTotal: ++repTotal }),
  };
}

const manifestWith = (...ids: string[]) =>
  [header, ...rows.filter((r) => ids.some((id) => r.startsWith(id + ',')))].join('\n');

const position = (report: ReturnType<typeof evaluate>['report'], key: string) =>
  report.positions.find((p) => p.key === key)!;

test('a recorded Camera Position at the pass bar passes and exits 0', () => {
  const { report, exitCode } = evaluate({
    manifestCsv: manifestWith('T03-phone'),
    fixturesDir,
    poseModel,
    createRepCounter: createFrameCounter,
  });

  expect(position(report, 'front/floor/far')).toMatchObject({
    status: 'pass',
    clips: 1,
    exactShare: 1,
    errorRate: 0,
    negativePhantoms: 0,
  });
  expect(report.verdict).toBe('pass');
  expect(exitCode).toBe(0);
});

describe('the whole test manifest', () => {
  const { report, markdown, exitCode } = evaluate({
    manifestCsv,
    fixturesDir,
    poseModel,
    createRepCounter: createFrameCounter,
  });

  test('scores a Camera Position with a Phantom Rep on its Negative Clip', () => {
    // T01: Ground Truth 3, counted 3. T02 (Negative Clip): Ground Truth 0, counted 2.
    const sideLeft = position(report, 'side-left/floor/near');
    expect(sideLeft).toMatchObject({ status: 'fail', clips: 2, exactShare: 0.5, negativePhantoms: 2 });
    expect(sideLeft.errorRate).toBeCloseTo(2 / 3);
  });

  test('lists unrecorded v1 Camera Positions as gaps that do not fail the run', () => {
    const gaps = report.positions.filter((p) => p.status === 'gap').map((p) => p.key);
    expect(gaps).toHaveLength(10);
    expect(gaps).toContain('side-right/raised/far'); // T04 has no Ground Truth yet
    expect(markdown).toMatch(/Gaps.*side-right\/raised\/far/);
  });

  test('reports the oblique Camera Positions as out of scope, not as gaps', () => {
    const outOfScope = report.positions.filter((p) => p.status === 'out-of-scope').map((p) => p.key);
    expect(outOfScope).toEqual(['oblique/floor/near', 'oblique/floor/far', 'oblique/raised/near', 'oblique/raised/far']);
  });

  test('reports Extra Clips separately', () => {
    expect(report.extras).toEqual([
      expect.objectContaining({ clipId: 'X01-phone', groundTruth: 5, counted: 1, missed: 4, phantom: 0 }),
    ]);
    expect(report.clips.map((c) => c.clipId)).not.toContain('X01-phone');
    expect(markdown).toContain('X01-phone');
  });

  test('fails the run when a recorded Camera Position is below the pass bar', () => {
    expect(report.verdict).toBe('fail');
    expect(exitCode).toBe(1);
    expect(markdown).toContain('FAIL');
  });
});

test('Extra Clips never fail the run', () => {
  const { report, exitCode } = evaluate({
    manifestCsv: manifestWith('T03-phone', 'X01-phone'),
    fixturesDir,
    poseModel,
    createRepCounter: createFrameCounter,
  });
  expect(report.extras[0].missed).toBe(4);
  expect(exitCode).toBe(0);
});

test('a Camera Position with only Negative Clips has no error rate', () => {
  const { report } = evaluate({
    manifestCsv: manifestWith('T02-webcam'),
    fixturesDir,
    poseModel,
    createRepCounter: createFrameCounter,
  });
  expect(position(report, 'side-left/floor/near')).toMatchObject({ errorRate: null, negativePhantoms: 2, status: 'fail' });
});

test('the stub counter fails the pass bar', () => {
  const { report, exitCode } = evaluate({
    manifestCsv: manifestWith('T03-phone'),
    fixturesDir,
    poseModel,
    createRepCounter: createStubRepCounter,
  });
  expect(position(report, 'front/floor/far')).toMatchObject({ status: 'fail', exactShare: 0, errorRate: 1 });
  expect(exitCode).toBe(1);
});

test('refuses a fixture made with a different Pose Model version', () => {
  const withWrongModel = `${manifestCsv.trim()}\nW01-phone,W01-phone.mp4,front,floor,far,phone,portrait,0,1,0,no,,,,,P1\n`;
  expect(() =>
    evaluate({ manifestCsv: withWrongModel, fixturesDir, poseModel, createRepCounter: createFrameCounter }),
  ).toThrow(/Refusing W01-phone.*different Pose Model version.*1\.2\.2/);
});

test('fails loudly when a counted Clip has no fixture', () => {
  const missing = `${header}\nS99-phone,S99-phone.mp4,front,floor,far,phone,portrait,0,4,0,no,,,,,P1\n`;
  expect(() =>
    evaluate({ manifestCsv: missing, fixturesDir, poseModel, createRepCounter: createFrameCounter }),
  ).toThrow(/S99-phone has a Ground Truth but no fixture/);
});
