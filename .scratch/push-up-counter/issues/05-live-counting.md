# 05: Live counting on the phone

**What to build:** real push-ups counted live on the S23+. Pose Frames from the Pose source (ticket 03) feed the rep counter (ticket 04). The Live screen shows the Rep total huge, in tabular numerals readable from 3 m, plus a ring showing the current **Phase**. When tracking is paused, it shows "can't see you". The dev overlay adds frame-to-count latency.

**Blocked by:** 03, 04

**Status:** ready-for-agent

- [ ] Doing push-ups in a side Camera Position on the S23+ counts them live. The human confirms the count against their own on a short set
- [ ] The count updates ≤ 200 ms after the user reaches Top, as shown on the dev overlay
- [ ] The Phase ring shows Not Ready, Top, Descending, Bottom and Ascending as the user moves
- [ ] Moving out of frame shows "can't see you" and pauses counting. The total is kept
- [ ] The Live screen uses one high-contrast accent on a dark, camera-first layout (DESIGN.md §6)
