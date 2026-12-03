# 04: Rep counter, side view

**What to build:** the pure TypeScript **rep counter** and the push-up **Exercise** definition. Pose Frames go in, and a snapshot comes out after each frame: Rep total, **Phase**, rejected partial Reps, **Form Faults**, tracking state and events. The counter never reads sensors or the clock. The harness from ticket 02 now uses the real counter instead of the stub, and the report shows how the side **Camera Positions** score against the pass bar.

The state machine follows DESIGN.md §4.2 and the validated prototype (spec, Further Notes):

- A Rep counts on the return to Top only if Bottom was reached, the body line held throughout, and it took 0.4–8 s.
- A return to Top without reaching Bottom is a rejected partial Rep, with a "go lower" event.
- Sagging or piked hips reject the Rep, with a "hips" event.
- Losing tracking for more than 0.5 s mid-Rep drops that Rep. The plank must be held again to resume.
- Kneeling or lying down returns to Not Ready and keeps the total.
- Standing for 3 s reports "standing", only after counting has started.

Signals for this ticket: 3D elbow angle on the side chosen by Landmark visibility, and 3D body-line angle, each smoothed with a One Euro filter. If no gravity is given, the image's down is gravity. All thresholds live in the push-up Exercise definition, with the spec's starting values. Calibrate them on the side Clips; don't tune them by hand.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Jest tests use hand-built Pose Frame sequences from a small skeleton generator. They cover: a full Rep and several in a row, a partial Rep, too fast and very slow Reps, sagging and piked hips, a plank hold with no Reps, getting down and standing up, tracking lost mid-Rep and recovered, kneeling rest then continuing, and the far-side arm hidden
- [ ] Tests check only the public snapshot and events. The same frames always give the same snapshots
- [ ] The counter takes any Exercise definition. Push-up is the only one
- [ ] The harness report covers the recorded side Camera Positions with the real counter, including Phantom Reps on Negative Clips. Each recorded side position meets the pass bar, or the report says which do not and why
- [ ] Needs from the human before the pass-bar check is meaningful: about 4 side Clips (left and right, near and far) and 1 Negative Clip, counted and in the manifest
