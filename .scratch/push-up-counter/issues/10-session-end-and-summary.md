# 10: Session end and summary

**What to build:** ending a **Session** and showing what happened. A Session ends when the user taps the Live screen, or when the counter reports standing for 3 s after counting has started. The Summary screen shows:

- total Reps
- Session time
- rejected partial Reps
- **Form Faults**

It is derived from the counter's final snapshot plus the Session duration, and shown once, not stored (D5: no history). One tap starts the next Session.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Tapping the Live screen ends the Session and opens the Summary
- [ ] Standing for 3 s after counting has started ends the Session. Standing before counting starts does not
- [ ] Resting on the knees never ends the Session
- [ ] A Session with zero Reps shows a zero summary, not an error
- [ ] The Summary's "go again" starts a new Session in one tap
