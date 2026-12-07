package com.margelo.nitro.mvppose

import android.content.Context
import android.os.SystemClock
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.core.Delegate
import com.google.mediapipe.tasks.vision.core.ImageProcessingOptions
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.poselandmarker.PoseLandmarker
import com.margelo.nitro.NitroModules
import com.margelo.nitro.camera.HybridFrameSpec
import com.margelo.nitro.camera.public.NativeFrame
import java.nio.ByteBuffer
import java.nio.ByteOrder

// Live-camera Pose source (ticket 03), from the stack spike (DESIGN.md 3.1): synchronous VIDEO mode on the
// frame thread. Landmarks are returned in the raw sensor orientation; src/pose/toPoseFrame.ts rotates them.
// Synchronized: stop() must never close the model while detect() is running on the frame thread.
@DoNotStrip
@Keep
class HybridMvpPose : HybridMvpPoseSpec() {
  private var landmarker: PoseLandmarker? = null
  private var delegateName = ""
  private var lastTimestampMs = -1L

  override val delegate: String
    @Synchronized get() = delegateName

  @Synchronized
  override fun start() {
    if (landmarker != null) return
    val context = NitroModules.applicationContext ?: throw Error("Nitro has no application context yet")
    // Read the model into a direct buffer: .task assets may be compressed in the APK, which breaks asset paths.
    val bytes = context.assets.open(MODEL).use { it.readBytes() }
    val modelBuffer = ByteBuffer.allocateDirect(bytes.size).order(ByteOrder.nativeOrder())
    modelBuffer.put(bytes)
    modelBuffer.rewind()

    var created: PoseLandmarker? = null
    val name = try {
      created = build(context, modelBuffer, Delegate.GPU)
      "GPU"
    } catch (e: Throwable) {
      modelBuffer.rewind()
      "CPU (GPU failed: ${e.message})"
    }
    landmarker = created ?: build(context, modelBuffer, Delegate.CPU)
    delegateName = name
    lastTimestampMs = -1L
  }

  private fun build(context: Context, model: ByteBuffer, delegate: Delegate): PoseLandmarker {
    val base = BaseOptions.builder().setModelAssetBuffer(model).setDelegate(delegate).build()
    val options = PoseLandmarker.PoseLandmarkerOptions.builder()
      .setBaseOptions(base)
      .setRunningMode(RunningMode.VIDEO)
      .setNumPoses(1)
      .build()
    return PoseLandmarker.createFromOptions(context, options)
  }

  @Synchronized
  override fun stop() {
    landmarker?.close()
    landmarker = null
    delegateName = ""
  }

  @Synchronized
  override fun detect(frame: HybridFrameSpec): RawPose {
    val image = (frame as? NativeFrame)?.image ?: throw Error("Frame is not a NativeFrame")
    val rotation = image.imageInfo.rotationDegrees
    // detectForVideo needs strictly increasing timestamps
    var ts = image.imageInfo.timestamp / 1_000_000
    if (ts <= lastTimestampMs) ts = lastTimestampMs + 1
    lastTimestampMs = ts

    val lm = landmarker
    var landmarks = DoubleArray(0)
    if (lm != null) {
      // In memory only: the frame becomes a Bitmap for MediaPipe and is never written anywhere.
      val mpImage = BitmapImageBuilder(image.toBitmap()).build()
      // MediaPipe runs the model on the upright image, but still returns raw-orientation coordinates
      val processing = ImageProcessingOptions.builder().setRotationDegrees(rotation).build()
      val result = lm.detectForVideo(mpImage, processing, ts)
      mpImage.close()
      val pose = result.landmarks().firstOrNull()
      val world = result.worldLandmarks().firstOrNull()
      if (pose != null && world != null) {
        landmarks = DoubleArray(pose.size * 6)
        pose.forEachIndexed { i, p ->
          landmarks[i * 6] = p.x().toDouble()
          landmarks[i * 6 + 1] = p.y().toDouble()
          landmarks[i * 6 + 2] = world[i].x().toDouble()
          landmarks[i * 6 + 3] = world[i].y().toDouble()
          landmarks[i * 6 + 4] = world[i].z().toDouble()
          landmarks[i * 6 + 5] = p.visibility().orElse(0f).toDouble()
        }
      }
    }
    // CameraX timestamps are elapsedRealtime-based
    val ageMs = (SystemClock.elapsedRealtimeNanos() - image.imageInfo.timestamp) / 1e6
    return RawPose(
      ts.toDouble(), rotation.toDouble(), image.width.toDouble(), image.height.toDouble(), ageMs, landmarks,
    )
  }

  override fun dispose() {
    stop()
    super.dispose()
  }

  private companion object {
    // Bundled from assets/models/ by build.gradle (shared with the Python extractor)
    const val MODEL = "pose_landmarker_full.task"
  }
}
