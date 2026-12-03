package com.margelo.nitro.mvppose

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.poselandmarker.PoseLandmarker

// Stub (ticket 01): references MediaPipe so the Android build links tasks-vision 1.2.3. Ticket 03 adds the Pose Model.
@DoNotStrip
@Keep
class HybridMvpPose : HybridMvpPoseSpec() {
  @DoNotStrip
  @Keep
  // Builder only: build() would throw without a model file, which ticket 03 adds.
  override fun mediaPipeCheck(): String {
    PoseLandmarker.PoseLandmarkerOptions.builder().setRunningMode(RunningMode.VIDEO).setNumPoses(1)
    return "${PoseLandmarker::class.java.simpleName} ${RunningMode.VIDEO}"
  }
}