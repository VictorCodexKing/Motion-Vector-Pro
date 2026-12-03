import MediaPipeTasksVision
import NitroModules

// Stub (ticket 01): references real MediaPipe symbols so the iOS build proves MediaPipeTasksVision 1.2.3 links.
class HybridMvpPose: HybridMvpPoseSpec {
  func mediaPipeCheck() throws -> String {
    let options = PoseLandmarkerOptions()
    options.runningMode = .video
    options.numPoses = 1
    // 1.2.3 raw values: Default = 0, CPU = 1, GPU = 2 (the Swift case names don't compile)
    if let cpu = MediaPipeTasksVision.Delegate(rawValue: 1) {
      options.baseOptions.delegate = cpu
    }
    return "\(String(describing: PoseLandmarker.self)) options: numPoses \(options.numPoses)"
  }
}