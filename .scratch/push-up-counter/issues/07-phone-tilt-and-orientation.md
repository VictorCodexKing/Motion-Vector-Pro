# 07: Phone tilt and orientation

**What to build:** the count stays correct whatever the phone's tilt and orientation: upright or leaning, portrait or landscape, auto-rotate on or off.

- **Live:** the app samples the accelerometer when the Session starts and passes the gravity direction to the rep counter.
- **Offline:** the harness converts the manifest's phone tilt and orientation into the same gravity direction.
- **Orientation:** this ticket settles the open question from the spike (DESIGN.md §3.1). Either the app locks its screen orientation, or Pose Frames are corrected to gravity-upright. Record the choice in DESIGN.md.
- **H3:** answer it by comparing harness results with and without gravity.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Body orientation against gravity is a counter signal: a plank is near horizontal relative to gravity, not to the image
- [ ] Jest tests: the same push-up sequence, seen by a phone tilted 0°, 30° and 60°, gives the same count with gravity given
- [ ] On the S23+, counting works in portrait and in landscape with auto-rotate off. The human confirms this
- [ ] The harness passes each Clip's gravity from the manifest. The report states H3's answer, and DESIGN.md §4.3 records it
