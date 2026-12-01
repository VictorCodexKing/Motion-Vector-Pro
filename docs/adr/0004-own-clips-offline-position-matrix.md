# Prove camera-position stability offline, on our own Clips

Counting stability is proven by replaying recorded **Clips** from all 16 **Camera Positions** of the **Position Matrix** through the rep counter on the PC. It is not proven by live testing alone. The Clips are recorded by the developer, on a Samsung S23+ and a laptop webcam, with a human-counted **Ground Truth**. Live testing cannot be repeated on every change. No public dataset has controlled camera angles for push-ups, per-rep labels and a clear licence, and none matches this phone or room.

## Considered Options

- **Public datasets only** (Countix, RepCount, MM-Fit): no recording effort, but uncontrolled angles and unclear licences. Kept as an extra check only.
- **Fewer positions** (12 without the front view, or 6): cheaper to record, but a weaker proof of the stability the app promises.

## Consequences

Clips stay out of git as personal video; the manifest and landmark fixtures are committed. When the Pose Model version changes, the fixtures must be regenerated.
