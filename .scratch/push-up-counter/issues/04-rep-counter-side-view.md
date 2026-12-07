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

**Status:** ready-for-human (the counter is built; waiting for side Clips and a Negative Clip)

- [x] Jest tests use hand-built Pose Frame sequences from a small skeleton generator. They cover: a full Rep and several in a row, a partial Rep, too fast and very slow Reps, sagging and piked hips, a plank hold with no Reps, getting down and standing up, tracking lost mid-Rep and recovered, kneeling rest then continuing, and the far-side arm hidden
- [x] Tests check only the public snapshot and events. The same frames always give the same snapshots
- [x] The counter takes any Exercise definition. Push-up is the only one
- [ ] The harness report covers the recorded side Camera Positions with the real counter, including Phantom Reps on Negative Clips. Each recorded side position meets the pass bar, or the report says which do not and why
- [ ] Needs from the human before the pass-bar check is meaningful: about 4 side Clips (left and right, near and far) and 1 Negative Clip, counted and in the manifest

## Comments

**2026-12-07, calibration (agent).** Only two side Clips have Ground Truth: X01-phone (P2, 14 good Reps) and X02-phone (P1, 6 good + 7 bad). Both are side-left/floor/near Extra Clips, so they never reach the pass bar.

- **Top, changed from 155° to 145°.**
  - X02 locks out at 151–161° raw. Its 13 push-ups returned to Top 5 times at 155° (the rest merged into the next push-up), 12 times at 150° and 13 times at 145°.
  - X01 peaks at 164–168° raw.
  - No count changed: X01 counts 14 and X02 counts 1 at both values. The change fixes how push-ups are split and the partial count, not the score.
  - The human should confirm that 145° still counts as "straight arms" (story 14). It is also the bar for arming.
- **Unchanged from the spec:** Bottom 95°, body line 150°, plank hold 0.5 s, Rep duration 0.4–8 s, standing 3 s.
- **X02 counts 1 of 6.**
  - Its raw elbow minima are 100, 100, 97, 92, 98, 102, 99, 101, 106, 101, 101, 101 and 105°. Its body-line minima are 155–164°.
  - Neither signal separates the 6 good push-ups from the 7 bad ones. A Bottom of about 100° would land on 6 by luck, matching a count rather than the right Reps, so Bottom stays at 95°.
  - The counter rejects 12 as partial ("go lower"), against 7 bad in the manifest. The hips check flags none.
  - Needed from the human: which of X02's 13 push-ups were good, in order.
- **Lying down (added after review).**
  - Lying is detected as elbows bent past Bottom with the hips less than 0.05 body lengths above the wrists, measured along gravity. It returns to Not Ready and keeps the total, and the plank must then be held again.
  - Side-view push-up Bottoms sit at 0.11–0.12, and 0.07–0.09 while X01 starts at the Bottom.
  - No counted lie-down Clip exists, so 0.05 is uncalibrated.
  - Front and rear-oblique fixtures read negative hip heights, so this check may misfire there (tickets 06 and 07).
  - No fixture count changed.
- **New values the spec doesn't give**, set in ticket 04 and kept in `src/repCounter/pushUp.ts`:
  - hysteresis 10° (the prototype's value)
  - tracking grace 0.5 s (spec Further Notes 3)
  - Landmark visibility floor 0.5
  - standing: body tilt under 45° from gravity
  - kneeling: knee angle under 135°. Planks are 150–170° and the kneeling at the ends of X01 and X02 is 50–125°.
  - One Euro filter: min cutoff 1 Hz, beta 0.05, derivative cutoff 1 Hz
- **Not tuned for:**
  - S13-phone and X03-phone (front, ticket 06) count 0. A required side-view Landmark is below the visibility floor in most frames: only 116 of 745 frames in S13 and 151 of 922 in X03 are usable.
  - X04-phone (rear-oblique) counts 0.
