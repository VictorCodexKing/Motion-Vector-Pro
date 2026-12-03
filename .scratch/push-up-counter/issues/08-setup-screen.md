# 08: Setup screen

**What to build:** the Setup screen between Home and Live (DESIGN.md §6). The camera preview with the skeleton, and a checklist driven by the counter's setup readiness:

- whole body in frame
- head visible
- not too far away (inside the Pose Model's 4 m limit)
- a supported Camera Position direction; if ticket 06 marked front unsupported, the screen suggests turning the phone side-on

The screen turns clearly green, readable from 3 m, when everything passes. Counting arms itself when the user then holds a plank, and the app moves to the Live screen. Home starts a push-up Session in one tap.

**Blocked by:** 05, 06

**Status:** ready-for-agent

- [ ] Each checklist item updates live as the user moves, with a plain message for each failure
- [ ] The all-green state is obvious from 3 m
- [ ] Holding a plank with straight arms for about 0.5 s on a green setup starts counting without a tap
- [ ] An unsupported direction blocks green and shows the suggestion
- [ ] Home → Setup is one tap
