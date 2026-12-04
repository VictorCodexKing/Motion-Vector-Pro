# 02: Evaluation harness, end to end

**What to build:** one command takes the Clip manifest and the Clips on the development machine and produces a per-**Camera Position** report. The rep counter is still a stub that always reports 0 Reps.

- **Extractor** (Python, `mediapipe` 1.2.3, VIDEO mode, the Full model file): writes one landmark fixture per Clip in the shared **Pose Frame** shape, stamped with the model and extractor versions. Pose Frames are upright, matching the on-device Pose source (DESIGN.md §3.1). It only reprocesses Clips whose fixture is missing or stale.
- **Scorer** (TypeScript): runs each fixture through a fresh counter and applies the spec's scoring rules. It writes the report as Markdown and JSON, and exits non-zero if any recorded Camera Position is below the pass bar.

This ticket also defines the shared Pose Frame shape that tickets 03 and 04 use.

**Blocked by:** 01 (shares the TypeScript and Jest setup)

**Status:** done

- [x] The Pose Frame shape is defined once: timestamp in ms, image aspect ratio and orientation, 33 Landmarks each with normalised image coordinates, world coordinates and visibility
- [x] One command extracts fixtures for every manifest Clip present in `evaluation/clips/`. Fixtures are committed; Clips stay out of git
- [x] The report lists, per Camera Position: share of Clips counted exactly, (Missed + Phantom Reps) / Ground Truth Reps, and Phantom Reps on Negative Clips, each against the pass bar in DESIGN.md §5.3
- [x] Camera Positions with no Clips are listed as gaps and do not fail the run. Extra Clips (`X…`) are reported separately and never fail the run
- [x] The scorer refuses fixtures made with a different Pose Model version
- [x] Jest tests drive the scorer end to end with a tiny committed set of 3–4 short fixtures and a manifest: a Negative Clip, an unrecorded Camera Position and one fixture with the wrong model version. They check the report numbers, the gap listing, the verdict, the exit code and the refusal
- [x] The v1 Position Matrix is the 12 side and front Camera Positions. Oblique rows are reported as out of scope, not as gaps (PLAN.md decision D4)

## Comments

2026-12-04, results:

- `npm run extract -- --clips <dir>` wrote fixtures for the 5 Clips present (S13-phone, X01–X04): 688–922 Pose Frames each, about 2 MB each at 4 decimals. A second run skipped all 5 as up to date.
- `npm run evaluate` with the stub counter: FAIL (exit 1). 1 of 12 v1 Camera Positions recorded (front/floor/near: 0% exact, 100% Missed + Phantom, 0 Phantom Reps on Negative Clips); 11 gaps; 4 Extra Clips listed, not failing.
- The report goes to `evaluation/report/` (gitignored): it is regenerated from the committed fixtures.
- The expected Pose Model stamp (MediaPipe 1.2.3, model sha256) lives in `evaluation/pose-model.json`. The extractor checks the installed mediapipe and the model file against it; the scorer refuses fixtures stamped differently.
- The test set has 5 fixtures, not 3–4: the extra one (X01) covers the Extra Clips criterion.