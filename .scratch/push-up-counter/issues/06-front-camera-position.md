# 06: Front Camera Position

**What to build:** counting from the front **Camera Position**, where the elbow bends towards the camera, plus the counter's estimate of which direction it is being viewed from.

- **Shoulder drop:** add the 2D shoulder-drop signal, normalised by a body length that does not shrink in that view. Fuse it into the push-up Exercise definition's depth decision.
- **Direction estimate:** the counter estimates side or front from the world Landmarks (the shoulder line's angle to the camera axis) and reports it in the snapshot's setup readiness.
- **Hypothesis H2:** answer it with the harness report for the front Camera Positions.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] Jest tests with hand-built front-view sequences: a full Rep, a partial Rep and a plank hold
- [ ] The direction estimate matches the manifest's direction on every recorded side and front Clip
- [ ] The harness report covers the recorded front Camera Positions against the front pass bar (DESIGN.md §5.3). Side positions do not get worse
- [ ] H2's answer is recorded in DESIGN.md §4.3. If front fails its pass bar, the push-up Exercise definition marks front as unsupported, for the setup screen (ticket 08) to act on
- [ ] Needs from the human: about 2 front Clips, counted and in the manifest (S13-phone already exists)
