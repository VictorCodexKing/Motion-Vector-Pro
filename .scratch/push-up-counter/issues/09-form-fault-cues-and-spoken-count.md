# 09: Form Fault cues and spoken count

**What to build:** spoken feedback driven by the counter's events, through the platform's text-to-speech:

- each new Rep number
- "go lower" for a rejected partial Rep
- "hips" for a hips **Form Fault**

The Live screen also shows the cue briefly. Cues are rate-limited so they never talk over the count.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Each counted Rep is spoken once, with its number
- [ ] A partial Rep says "go lower" and a hips fault says "hips". Neither is counted
- [ ] During fast Reps, the count always wins: no cue overlaps or delays a Rep number
- [ ] Speech works with no internet connection
