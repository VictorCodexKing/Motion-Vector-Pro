# Recording the Position Matrix Clips

Phase 2 job for you, no code needed. You record **Clips** from all 16 **Camera Positions** (DESIGN.md §5.1) and count the **Ground Truth** for each. Every set is recorded by two cameras at once: the S23+ and the laptop webcam, at two different Camera Positions. One human count labels both Clips.

Plan: 16 push-up sets (32 Clips) plus 3 negative sets (6 **Negative Clips**). Each set is listed as rows in [manifest.csv](manifest.csv), so the manifest is also your checklist. Record in batches: sets S01–S08 (side) first, because the first counting ticket needs them, then S09–S16 (oblique and front), then N01–N03.

## 1. One-time setup

**S23+ camera app** (use the **front / selfie camera**: the app will use it, so the Clips must match its lens):

- Camera settings → Advanced video options: turn **High efficiency video** off (HEVC decodes badly on Windows) and **HDR10+ video** off.
- Video size: **FHD (1080p) 30 fps**.
- **Mirroring check**: record 3 s of yourself holding up a page with writing on it. If the writing reads correctly when you play the video in Gallery, the video is not mirrored, which is what we want. If it reads backwards, turn off the camera's mirror / "save as previewed" setting and test again. A mirrored video swaps left and right and breaks the side-left / side-right labels.
- **Cloud backup**: if Google Photos or OneDrive backs up your camera folder, these Clips will be uploaded. Pause backup while recording, or accept that.

**Laptop webcam** (Windows Camera app, Video mode): do the same mirroring check with the page of writing. Record at the highest resolution offered.

## 2. What counts as a Rep (count it the same way every time)

Count from **playback**, not live. A **Rep** counts only if all of these hold:

1. It starts from straight arms in a plank, with the knees off the floor.
2. You go down until your upper arms are at least parallel to the floor (elbows bent to about 90° or deeper).
3. You come back up to straight arms.
4. Your body stays in a straight line throughout, with no sagging or piked hips.

Any push-up that misses step 2 is a **partial**: it is not in the Ground Truth, and you write the number of partials in the `partials` column instead.

## 3. How to record one set

1. Place both cameras at the set's two Camera Positions (see below), and start both recordings.
2. Walk into view, get down into a plank, and hold it for about 2 s.
3. Do 8–15 push-ups at **mixed speeds**: some slow, some normal, a few fast. In odd-numbered sets (S01, S03, …), also do **2 deliberate half-depth push-ups** somewhere in the middle.
4. Stand up, stay standing for about 3 s, then stop both recordings.

The getting down and standing up are deliberate: the counter must not count them.

**Negative sets** have a Ground Truth of 0:

- **N01**: hold a plank for 30 s, with no push-ups.
- **N02**: five times, get down into a plank and stand straight back up, with no push-ups.
- **N03**: walk past the camera, sit on a chair in view, kneel and stretch on the floor.

## 4. Camera Positions

| Factor | Values |
|---|---|
| Direction | `side-left`: the camera is on your left side and sees your left arm. `side-right`: the mirror image. `oblique`: 45° between side and head (note which side in `notes`). `front`: the camera faces you at your head. Extra Clips only: `rear-oblique`, 45° between side and feet |
| Height | `floor`: camera 0–20 cm off the floor. `raised`: 70–100 cm, on a chair or table |
| Distance | `near`: about 1.5–2 m, your whole body just fits. `far`: about 3–3.5 m, never beyond 4 m. Measure from the camera to the middle of your body |

Keep your **whole body and head** in frame for the whole set. The camera must not move during a Clip.

**Tilt** (`tilt_deg`): how far the camera leans back from upright, in degrees. 0 means upright, and 90 means lying flat facing the ceiling. Use a level / clinometer app if you have one; otherwise estimate it to the nearest 15°. For the laptop, it is how far the screen leans back from upright.

## 5. After a set

1. Copy the videos to `evaluation/clips/` on the laptop. For the phone, use a USB cable and look in `DCIM/Camera`. Rename them to the `file` name in the manifest, such as `S01-phone.mp4`. That folder never goes into git.
2. Watch one of the two videos and count the Reps and partials using the rules in §2.
3. Fill in that row's blank columns in [manifest.csv](manifest.csv) for both devices:
   - `ground_truth`: the Rep count, which is the same for both devices
   - `partials`
   - `orientation`: `portrait` or `landscape`
   - `tilt_deg`
   - `lighting`: for example daylight, lamp or dim
   - `clothing`: for example tight, loose or dark
   - `speed`: slow, normal, fast or mixed
   - `notes`
   - `person`: `P1` (you), `P2` (the second person), and so on

   A row with an empty `ground_truth` means that Clip isn't recorded yet, or isn't counted yet.

**Extra Clips** (`X01`, `X02`, …) are single-camera recordings outside the Position Matrix, such as bad-form sets or extra angles. They are kept as additional checks and are not part of the pass bar.

Never edit a Clip: no flipping, trimming, cropping or filters. Copy it straight off the device.

Vary the lighting and clothing across sets; one set does not need every variation.
