// Evaluation harness scorer (spec.md § Evaluation harness): replays each Clip's landmark fixture through a
// fresh rep counter and scores the result per Camera Position against the pass bar in DESIGN.md §5.3.
// Development machine and CI only, never in the app: hence Node's types.
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { PoseFrame } from '../pose/poseFrame';
import type { RepCounterSnapshot } from '../repCounter/repCounter';

/** The scorer reads only the Rep total, so any counter that reports one will do. */
export type CreateCounter = () => { push(frame: PoseFrame): Pick<RepCounterSnapshot, 'repTotal'> };

export type PoseModelStamp = { mediapipe: string; model: string; sha256: string };

type Bar = { exactShare: number; errorRate: number; negativePhantoms: number };

const SIDE_BAR: Bar = { exactShare: 0.95, errorRate: 0.02, negativePhantoms: 0 };
const FRONT_BAR: Bar = { exactShare: 0.85, errorRate: 0.05, negativePhantoms: 0 };

const DIRECTIONS = ['side-left', 'side-right', 'oblique', 'front'];
const HEIGHTS = ['floor', 'raised'];
const DISTANCES = ['near', 'far'];

export type ClipResult = {
  clipId: string;
  position: string;
  groundTruth: number;
  negative: boolean;
  counted: number;
  missed: number;
  phantom: number;
};

export type PositionResult = {
  key: string;
  inScope: boolean;
  status: 'pass' | 'fail' | 'gap' | 'out-of-scope';
  bar: Bar;
  clips: number;
  /** Share of Clips counted exactly; null when there are no Clips. */
  exactShare: number | null;
  /** (Missed + Phantom Reps) / Ground Truth Reps; null when there are no Ground Truth Reps. */
  errorRate: number | null;
  negativePhantoms: number;
};

export type Report = {
  verdict: 'pass' | 'fail';
  poseModel: PoseModelStamp;
  positions: PositionResult[];
  clips: ClipResult[];
  extras: ClipResult[];
};

export type EvaluateInput = {
  manifestCsv: string;
  fixturesDir: string;
  poseModel: PoseModelStamp;
  createRepCounter: CreateCounter;
};

export function evaluate({ manifestCsv, fixturesDir, poseModel, createRepCounter }: EvaluateInput) {
  const rows = parseManifest(manifestCsv).filter((row) => row.ground_truth !== '');
  const results = rows.map((row) => scoreClip(row, fixturesDir, poseModel, createRepCounter));
  const extras = results.filter((r) => r.clipId.startsWith('X'));
  const clips = results.filter((r) => !r.clipId.startsWith('X'));

  const positions = DIRECTIONS.flatMap((direction) =>
    HEIGHTS.flatMap((height) =>
      DISTANCES.map((distance) => {
        const key = `${direction}/${height}/${distance}`;
        return scorePosition(key, direction, clips.filter((c) => c.position === key));
      }),
    ),
  );
  const unknown = clips.find((c) => !positions.some((p) => p.key === c.position));
  if (unknown) {
    throw new Error(`${unknown.clipId}: Camera Position ${unknown.position} is not in the Position Matrix`);
  }

  const verdict: Report['verdict'] = positions.some((p) => p.status === 'fail') ? 'fail' : 'pass';
  const report: Report = { verdict, poseModel, positions, clips, extras };
  return { report, markdown: renderMarkdown(report), exitCode: verdict === 'pass' ? 0 : 1 };
}

function scoreClip(
  row: Record<string, string>,
  fixturesDir: string,
  poseModel: PoseModelStamp,
  createRepCounter: CreateCounter,
): ClipResult {
  const clipId = row.clip_id;
  const groundTruth = Number(row.ground_truth);
  const negative = row.negative === 'yes';
  if (!Number.isInteger(groundTruth) || groundTruth < 0 || (negative && groundTruth !== 0)) {
    throw new Error(`${clipId}: bad Ground Truth "${row.ground_truth}" (negative: ${row.negative})`);
  }

  let text: string;
  try {
    text = readFileSync(join(fixturesDir, `${clipId}.json`), 'utf8');
  } catch {
    throw new Error(`${clipId} has a Ground Truth but no fixture in ${fixturesDir}: run npm run extract`);
  }
  const fixture = JSON.parse(text) as { poseModel: PoseModelStamp; frames: PoseFrame[] };
  const made = fixture.poseModel;
  if (made?.mediapipe !== poseModel.mediapipe || made.model !== poseModel.model || made.sha256 !== poseModel.sha256) {
    throw new Error(
      `Refusing ${clipId}: its fixture was made with a different Pose Model version ` +
        `(${JSON.stringify(made)}, expected ${JSON.stringify(poseModel)}). Re-run npm run extract.`,
    );
  }

  const counter = createRepCounter();
  let counted = 0;
  for (const frame of fixture.frames) counted = counter.push(frame).repTotal;

  return {
    clipId,
    position: `${row.direction}/${row.height}/${row.distance}`,
    groundTruth,
    negative,
    counted,
    missed: Math.max(groundTruth - counted, 0),
    phantom: Math.max(counted - groundTruth, 0),
  };
}

function scorePosition(key: string, direction: string, clips: ClipResult[]): PositionResult {
  const inScope = direction !== 'oblique'; // PLAN.md D4: v1 is judged on the side and front Camera Positions
  const bar = direction === 'front' ? FRONT_BAR : SIDE_BAR;
  const groundTruth = sum(clips.map((c) => c.groundTruth));
  const exactShare = clips.length ? clips.filter((c) => c.counted === c.groundTruth).length / clips.length : null;
  const errorRate = groundTruth ? sum(clips.map((c) => c.missed + c.phantom)) / groundTruth : null;
  const negativePhantoms = sum(clips.filter((c) => c.negative).map((c) => c.phantom));

  const meetsBar =
    exactShare !== null &&
    exactShare >= bar.exactShare &&
    (errorRate === null || errorRate <= bar.errorRate) &&
    negativePhantoms <= bar.negativePhantoms;
  const status = !inScope ? 'out-of-scope' : !clips.length ? 'gap' : meetsBar ? 'pass' : 'fail';
  return { key, inScope, status, bar, clips: clips.length, exactShare, errorRate, negativePhantoms };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Parses the Clip manifest: RFC 4180 quoting, one object per row keyed by the header. */
function parseManifest(csv: string): Record<string, string>[] {
  const lines: string[][] = [];
  let line: string[] = [];
  let field = '';
  let quoted = false;
  const text = csv.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') field += text[++i];
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      line.push(field);
      field = '';
    } else if (c === '\n') {
      lines.push([...line, field]);
      line = [];
      field = '';
    } else if (c !== '\r') field += c;
  }
  if (field || line.length) lines.push([...line, field]);

  const [header, ...rows] = lines;
  return rows.map((cells, i) => {
    if (cells.length !== header.length) {
      throw new Error(`manifest row ${i + 2} has ${cells.length} fields, expected ${header.length}`);
    }
    return Object.fromEntries(header.map((name, j) => [name, cells[j].trim()]));
  });
}

const pct = (x: number | null) => (x === null ? 'n/a' : `${Math.round(x * 1000) / 10}%`);

function renderMarkdown({ verdict, poseModel, positions, clips, extras }: Report): string {
  const v1 = positions.filter((p) => p.inScope);
  const recorded = positions.filter((p) => p.clips > 0);
  const failed = v1.filter((p) => p.status === 'fail');
  const keys = (ps: PositionResult[]) => ps.map((p) => p.key).join(', ') || 'none';
  const clipTable = (rows: ClipResult[]) => [
    '| Clip | Camera Position | Ground Truth | Counted | Missed | Phantom |',
    '|---|---|---|---|---|---|',
    ...rows.map(
      (c) =>
        `| ${c.clipId}${c.negative ? ' (Negative)' : ''} | ${c.position} | ${c.groundTruth} | ${c.counted} | ${c.missed} | ${c.phantom} |`,
    ),
  ];

  return [
    '# Position Matrix report',
    '',
    `**Verdict: ${verdict.toUpperCase()}**. ${v1.length - v1.filter((p) => p.status === 'gap').length} of ${v1.length} v1 Camera Positions recorded; below the pass bar: ${keys(failed)}.`,
    '',
    `Pose Model: MediaPipe ${poseModel.mediapipe}, ${poseModel.model} (sha256 ${poseModel.sha256.slice(0, 12)}…).`,
    '',
    '| Camera Position | Clips | Exact count (bar) | (Missed + Phantom) / Reps (bar) | Phantom Reps on Negative Clips (bar) | Result |',
    '|---|---|---|---|---|---|',
    ...recorded.map(
      (p) =>
        `| ${p.key} | ${p.clips} | ${pct(p.exactShare)} (≥ ${pct(p.bar.exactShare)}) | ${pct(p.errorRate)} (≤ ${pct(p.bar.errorRate)}) | ${p.negativePhantoms} (${p.bar.negativePhantoms}) | ${p.status.toUpperCase()} |`,
    ),
    '',
    `Gaps (v1 Camera Positions with no Clips yet; they don't fail the run): ${keys(positions.filter((p) => p.status === 'gap'))}.`,
    '',
    'Oblique Camera Positions are out of scope for v1 (PLAN.md D4): they are scored above when recorded but never fail the run.',
    '',
    '## Clips',
    '',
    ...clipTable(clips),
    '',
    "## Extra Clips (outside the Position Matrix; they don't fail the run)",
    '',
    ...clipTable(extras),
    '',
  ].join('\n');
}
