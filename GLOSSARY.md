# Motion Vector Pro

Recognises and counts exercise repetitions from a phone camera, on the device.

## Language

### Movement

**Exercise**:
A movement pattern the app can recognise and count, such as push-up or pull-up.
_Avoid_: workout type, activity

**Rep**:
One complete cycle of an **Exercise**: from its start position, through its end position, and back.
_Avoid_: repetition, cycle, count

**Phase**:
Where the user is relative to a **Rep**: Not Ready (not yet in the start position), Top, Descending, Bottom or Ascending.
_Avoid_: stage, step

**Form Fault**:
A deviation that disqualifies or flags a **Rep**, such as sagging hips or too shallow a Bottom.
_Avoid_: error, bad rep

**Session**:
One continuous stretch of tracking for one **Exercise** that ends with a **Rep** total.
_Avoid_: workout, run, set

### Vision

**Landmark**:
One estimated body point (for example the left elbow) with its position and visibility.
_Avoid_: keypoint, joint

**Pose Frame**:
All **Landmarks** for one camera frame, plus its timestamp.
_Avoid_: skeleton, detection

**Pose Model**:
The on-device model that turns camera frames into **Pose Frames**.
_Avoid_: AI, detector

### Evaluation

**Camera Position**:
Where the phone sits relative to the user: direction (side, oblique, front), height (floor or raised) and distance.
_Avoid_: camera angle, view (angle is reserved for joint angles such as the elbow angle)

**Position Matrix**:
The fixed set of **Camera Positions** that every change to counting is evaluated against.
_Avoid_: angle matrix, test grid

**Clip**:
A recorded video of one **Session** from one **Camera Position**, labelled with its **Ground Truth**.
_Avoid_: sample, recording

**Ground Truth**:
The number of valid **Reps** in a **Clip**, counted by a human.

**Negative Clip**:
A **Clip** whose **Ground Truth** is zero: a plank hold, standing up, walking past.

**Phantom Rep**:
A **Rep** the app counts that the **Ground Truth** does not contain.
_Avoid_: false positive

**Missed Rep**:
A **Rep** in the **Ground Truth** that the app does not count.
_Avoid_: false negative
