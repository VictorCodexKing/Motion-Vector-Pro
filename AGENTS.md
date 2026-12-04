# Motion Vector Pro (MVP): agent rules

Cross-platform (Android + iOS) app that uses an on-device **Pose Model** to recognise and count **Reps** from the phone camera. Push-ups first; pull-ups and other **Exercises** later. Vocabulary is in `GLOSSARY.md`; use its terms in code, tests, tickets and commits.

## Approval gate

App code starts only after the human has approved, in order:

1. the decisions in `PLAN.md` § Decision log (approved 2026-12-01; the hard-to-reverse ones are ADRs in `docs/adr/`)
2. the spec at `.scratch/push-up-counter/spec.md`
3. the ticket breakdown in `.scratch/push-up-counter/issues/` (approved 2026-12-03)

Before that, work is limited to docs, research notes and throwaway prototypes (`prototype` skill).

## Spec-driven workflow

| Stage | Skill (typed by the human) | Output |
|---|---|---|
| Decide | `/grill-with-docs` | `GLOSSARY.md`, `docs/adr/` |
| Specify | `/to-spec` | `.scratch/<feature>/spec.md` |
| Slice | `/to-tickets` | `.scratch/<feature>/issues/NN-*.md` |
| Build | `/implement-spec` (each ticket test-first via `tdd`) | code on an integration branch |
| Verify | Position Matrix evaluation (`DESIGN.md` § Camera-position evaluation) | per-position report |

Where each fact lives: `README.md` for humans, `DESIGN.md` for architecture and evaluation, `PLAN.md` for phases and decisions, `docs/research/` for sourced research notes.

## Rules

- The rep counter is a pure module: **Pose Frames** in, **Reps** out. Test it at that seam with recorded landmark fixtures, never through a live camera.
- Every change to counting logic re-runs the Position Matrix evaluation and reports results per **Camera Position**, including **Phantom Reps** on **Negative Clips**.
- Video stays on the device. Clips leave it only when the human exports them for evaluation.
- Android first: the reference device is the human's Samsung S23+. Every change still compiles for iOS (EAS simulator build); iOS is not device-tested yet (ADR 0003).
- Build and test commands:
  - Checks: `npm run typecheck`, `npm run lint`, `npm test`.
  - Position Matrix evaluation: `npm run evaluate` scores the committed fixtures and writes `evaluation/report/` (gitignored); it exits 1 below the pass bar, 2 on a refused fixture.
  - New Clips to fixtures: `npm run extract [-- --clips <dir>]`. One-time setup: `py -3.13 -m venv .venv` and `.venv\Scripts\python.exe -m pip install -r evaluation/requirements.txt`.
  - Android dev build: `npx.cmd eas-cli build --profile development --platform android`.
  - iOS simulator build: `npx.cmd eas-cli build --profile development-simulator --platform ios`.
  - Dev server: `npx.cmd expo start --dev-client`.

## Agent skills

### Issue tracker

Local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
