# 11: Release check

**What to build:** everything needed to call v1 done (PLAN.md phase 5), for the side and front Camera Positions:

- **Device parity:** a dev-only Clip replay adapter for the Pose source. A few Clips replayed on the S23+ must give the same count as the offline harness.
- **Android build:** an internal-testing build.
- **iOS in CI:** the EAS iOS simulator build runs in CI.
- **Live smoke test:** the human does real push-ups at 3–4 Camera Positions.

**Blocked by:** 06, 07, 08, 09, 10

**Status:** ready-for-human

- [ ] The device parity check passes on at least 3 Clips: one side, one front and one Negative Clip
- [ ] The harness report has every one of the 12 side and front Camera Positions recorded, and each meets its pass bar (DESIGN.md §5.3). It shows 0 Phantom Reps on Negative Clips
- [ ] An Android internal-testing build installs on the S23+
- [ ] CI runs typecheck, Jest, the harness scorer and the iOS simulator build
- [ ] The human's live smoke test at 3–4 Camera Positions counts correctly
- [ ] The dev overlay and the Clip replay entry are absent from the release build
