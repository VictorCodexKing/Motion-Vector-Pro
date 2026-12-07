# Motion Vector Pro (MVP)

A mobile app for Android and iOS that watches you exercise through the phone camera and counts your reps in real time. Pose detection runs on the phone, so video never leaves it.

- **First exercise:** push-ups. The app checks that you are really doing a push-up (plank position, full range of motion) before it counts a rep.
- **Next:** pull-ups and other exercises, added one at a time.
- **Built to be robust:** counting is tested against a fixed set of camera positions (side and front first, 45° after v1; phone on the floor or raised; near or far).

## Status

**Building.** Decisions approved on 2026-12-01 ([PLAN.md](PLAN.md#decision-log)): React Native + Expo, MediaPipe Pose, Android first on a Samsung S23+ with iOS kept buildable. The push-up spec is approved (`.scratch/push-up-counter/spec.md`); the Android and iOS stack spikes passed, and the 11 build tickets are approved (`.scratch/push-up-counter/issues/`). Tickets 01–03 are done: the app shows a live skeleton over your body on the S23+ (30.8 pose/s), and the evaluation harness scores recorded Clips. Next: ticket 04, the rep counter.

## How it works

```
camera ─► Pose Model (on device) ─► Pose Frames ─► rep counter ─► live count, feedback, session summary
```

The rep counter is plain logic with no camera access, which is what lets us test it on recorded clips from every camera position without holding a phone. Details are in [DESIGN.md](DESIGN.md).

## Documents

| File | What it is for |
|---|---|
| [PLAN.md](PLAN.md) | Phases, milestones and the decision log you approve |
| [DESIGN.md](DESIGN.md) | Architecture, push-up detection, camera-position evaluation, UI |
| [GLOSSARY.md](GLOSSARY.md) | The words this project uses, and the ones it avoids |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents (any tool) |
| [CLAUDE.md](CLAUDE.md) | Claude Code entry point; imports `AGENTS.md` |
| [docs/research/](docs/research/) | Sourced research notes (pose models, frameworks, datasets) |
| `.scratch/` | The spec and tickets, created after approval |

## How we build it: spec-driven development

Each stage needs your approval before the next one starts:

1. **Decide:** answer the open decisions (`/grill-with-docs`).
2. **Specify:** write the spec: problem, user stories, testing decisions (`/to-spec`).
3. **Slice:** break the spec into small end-to-end tickets (`/to-tickets`).
4. **Build:** implement ticket by ticket, test first (`/implement-spec`, `tdd`).
5. **Verify:** run the camera-position evaluation and check it meets the agreed pass bar.

The slash commands come from [mattpocock/skills](https://github.com/mattpocock/skills), installed in `.claude/skills/`. Restart Claude Code once so they show up.

## Getting started

The app is an Expo development build, built in the cloud with EAS (no Android Studio). The commands are in [AGENTS.md](AGENTS.md#rules): checks, Android and iOS builds, and the dev server.
