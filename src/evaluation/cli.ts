// `npm run evaluate`: scores the committed fixtures and writes evaluation/report/report.{md,json}.
// Exit code: 0 pass, 1 a recorded Camera Position is below the pass bar, 2 the run was refused (bad manifest or fixture).
/// <reference types="node" />
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { pushUp } from '../repCounter/pushUp.ts';
import { createRepCounter } from '../repCounter/repCounter.ts';
import { evaluate } from './evaluate.ts';

try {
  const { report, markdown, exitCode } = evaluate({
    manifestCsv: readFileSync('evaluation/manifest.csv', 'utf8'),
    fixturesDir: 'evaluation/fixtures',
    poseModel: JSON.parse(readFileSync('evaluation/pose-model.json', 'utf8')),
    createRepCounter: () => createRepCounter(pushUp),
  });
  mkdirSync('evaluation/report', { recursive: true });
  writeFileSync('evaluation/report/report.md', markdown);
  writeFileSync('evaluation/report/report.json', JSON.stringify(report, null, 2) + '\n');
  console.log(markdown);
  process.exitCode = exitCode;
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 2;
}
