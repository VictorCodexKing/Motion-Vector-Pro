import CoreMedia
import Foundation
import MediaPipeTasksVision
import NitroModules
import UIKit
import VisionCamera

// Live-camera Pose source (ticket 03), the twin of HybridMvpPose.kt: synchronous VIDEO mode on the frame thread.
// Landmarks are returned as MediaPipe gives them; src/pose/toPoseFrame.ts rotates them upright.
// Not yet run on an iPhone (DESIGN.md 3.2): the raw orientation and the rotation mapping below are unverified.
class HybridMvpPose: HybridMvpPoseSpec {
  // stop() must never close the model while detect() is running on the frame thread
  private let lock = NSLock()
  private var landmarker: PoseLandmarker? = nil
  private var delegateName = ""
  private var lastTimestampMs = -1

  var delegate: String {
    lock.lock()
    defer { lock.unlock() }
    return delegateName
  }

  func start() throws {
    lock.lock()
    defer { lock.unlock() }
    if landmarker != nil { return }
    // Copied into the app bundle from assets/models/ by plugins/withPoseModel.js
    guard let path = Bundle.main.path(forResource: "pose_landmarker_full", ofType: "task") else {
      throw RuntimeError.error(withMessage: "pose_landmarker_full.task is not in the app bundle")
    }
    // The Swift case names don't compile, so pick by raw value. 1.2.3: Default = 0, CPU = 1, GPU = 2.
    func build(_ raw: UInt) throws -> PoseLandmarker {
      guard let delegate = MediaPipeTasksVision.Delegate(rawValue: raw) else {
        throw RuntimeError.error(withMessage: "Unknown MediaPipe delegate \(raw)")
      }
      let options = PoseLandmarkerOptions()
      options.baseOptions.modelAssetPath = path
      options.baseOptions.delegate = delegate
      options.runningMode = .video
      options.numPoses = 1
      return try PoseLandmarker(options: options)
    }
    do {
      landmarker = try build(2)
      delegateName = "GPU"
    } catch {
      landmarker = try build(1)
      delegateName = "CPU (GPU failed: \(error.localizedDescription))"
    }
    lastTimestampMs = -1
  }

  func stop() throws {
    lock.lock()
    defer { lock.unlock() }
    landmarker = nil
    delegateName = ""
  }

  func detect(frame: (any HybridFrameSpec)) throws -> RawPose {
    lock.lock()
    defer { lock.unlock() }
    guard let nativeFrame = frame as? any NativeFrame, let sampleBuffer = nativeFrame.sampleBuffer else {
      throw RuntimeError.error(withMessage: "Frame has no CMSampleBuffer")
    }
    // detect(videoFrame:) needs strictly increasing timestamps
    let pts = CMSampleBufferGetPresentationTimeStamp(sampleBuffer)
    var ts = Int(CMTimeGetSeconds(pts) * 1000)
    if ts <= lastTimestampMs { ts = lastTimestampMs + 1 }
    lastTimestampMs = ts

    var landmarks: [Double] = []
    if let landmarker {
      // In memory only. The orientation lets MediaPipe run the model on the upright image.
      let image = try MPImage(sampleBuffer: sampleBuffer, orientation: uiOrientation(frame.orientation, frame.isMirrored))
      let result = try landmarker.detect(videoFrame: image, timestampInMilliseconds: ts)
      if let pose = result.landmarks.first, let world = result.worldLandmarks.first {
        for (i, p) in pose.enumerated() {
          landmarks.append(contentsOf: [
            Double(p.x), Double(p.y),
            Double(world[i].x), Double(world[i].y), Double(world[i].z),
            p.visibility?.doubleValue ?? 0,
          ])
        }
      }
    }
    // Capture timestamps are on the host clock
    let ageMs = (CMTimeGetSeconds(CMClockGetTime(CMClockGetHostTimeClock())) - CMTimeGetSeconds(pts)) * 1000
    var width = 0.0
    var height = 0.0
    if let pixels = CMSampleBufferGetImageBuffer(sampleBuffer) {
      width = Double(CVPixelBufferGetWidth(pixels))
      height = Double(CVPixelBufferGetHeight(pixels))
    }
    return RawPose(
      timestampMs: Double(ts), rotation: degrees(frame.orientation), width: width, height: height,
      frameAgeMs: ageMs, landmarks: landmarks)
  }

  // Clockwise degrees to upright, matching the UIImage orientation handed to MediaPipe (EXIF: .right turns 90° clockwise)
  private func degrees(_ o: CameraOrientation) -> Double {
    switch o {
    case .up: return 0
    case .right: return 90
    case .down: return 180
    case .left: return 270
    }
  }

  private func uiOrientation(_ o: CameraOrientation, _ mirrored: Bool) -> UIImage.Orientation {
    switch o {
    case .up: return mirrored ? .upMirrored : .up
    case .down: return mirrored ? .downMirrored : .down
    case .left: return mirrored ? .leftMirrored : .left
    case .right: return mirrored ? .rightMirrored : .right
    }
  }
}
