# 02: Evaluation harness, end to end

**What to build:** one command takes the Clip manifest and the Clips on the development machine and produces a per-**Camera Position** report. The rep counter is still a stub that always reports 0 Reps.

- **Extractor** (Python, `mediapipe` 1.2.3, VIDEO mode, the Full model file): writes one landmark fixture per Clip in the shared **Pose Frame** shape, stamped with the model and extractor versions. Pose Frames are upright, matching the on-device Pose source (DESIGN.md §3.1). It only reprocesses Clips whose fixture is missing or stale.
- **Scorer** (TypeScript): runs each fixture through a fresh counter and applies the spec's scoring rules. It writes the report as Markdown and JSON, and exits non-zero if any recorded Camera Position is below the pass bar.

This ticket also defines the shared Pose Frame shape that tickets 03 and 04 use.

**Blocked by:** 01 (shares the TypeScript and Jest setup)

**Status:** ready-for-agent

- [ ] The Pose Frame shape is defined once: timestamp in ms, image aspect ratio and orientation, 33 Landmarks each with normalised image coordinates, world coordinates and visibility
- [ ] One command extracts fixtures for every manifest Clip present in `evaluation/clips/`. Fixtures are committed; Clips stay out of git
- [ ] The report lists, per Camera Position: share of Clips counted exactly, (Missed + Phantom Reps) / Ground Truth Reps, and Phantom Reps on Negative Clips, each against the pass bar in DESIGN.md §5.3
- [ ] Camera Positions with no Clips are listed as gaps and do not fail the run. Extra Clips (`X…`) are reported separately and never fail the run
- [ ] The scorer refuses fixtures made with a different Pose Model version
- [ ] Jest tests drive the scorer end to end with a tiny committed set of 3–4 short fixtures and a manifest: a Negative Clip, an unrecorded Camera Position and one fixture with the wrong model version. They check the report numbers, the gap listing, the verdict, the exit code and the refusal
- [ ] The v1 Position Matrix is the 12 side and front Camera Positions. Oblique rows are reported as out of scope, not as gaps (PLAN.md decision D4)
