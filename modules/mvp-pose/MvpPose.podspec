# iOS side of the mvp-pose Nitro module.
# MediaPipe Tasks Vision 1.2.3 through SwiftPM; needs dynamic frameworks in the app (DESIGN.md 3.2).
Pod::Spec.new do |s|
  s.name         = "MvpPose"
  s.version      = "0.0.1"
  s.summary      = "MediaPipe Pose Landmarker as a Nitro module"
  s.homepage     = "https://github.com/VictorCodexKing/Motion-Vector-Pro"
  s.license      = "UNLICENSED"
  s.authors      = "Victor24"

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://github.com/VictorCodexKing/Motion-Vector-Pro.git", :tag => "#{s.version}" }

  s.source_files = [
    "ios/**/*.{swift}",
    "ios/**/*.{m,mm}",
  ]

  load 'nitrogen/generated/ios/MvpPose+autolinking.rb'
  add_nitrogen_files(s)

  # Pinned by commit: the package uses unsafeFlags (-all_load), which SwiftPM refuses for version requirements
  spm_dependency(s,
    url: 'https://github.com/google-ai-edge/mediapipe.git',
    requirement: { kind: 'revision', revision: '1b9800ed7baddd397b888eaaaf0c841fe0358241' }, # tag v1.2.3
    products: ['MediaPipeTasksVision'])
  # 1.2.3's simulator slice is arm64 only (1.0.x had arm64 + x86_64), so drop Intel simulators. Devices are unaffected.
  # Merge, never assign: add_nitrogen_files already set this pod's C++ interop settings.
  s.user_target_xcconfig = (s.attributes_hash['user_target_xcconfig'] || {}).merge('EXCLUDED_ARCHS[sdk=iphonesimulator*]' => 'x86_64')
  # With dynamic frameworks this pod links on its own, so it must skip x86_64 too
  s.pod_target_xcconfig = (s.attributes_hash['pod_target_xcconfig'] || {}).merge('EXCLUDED_ARCHS[sdk=iphonesimulator*]' => 'x86_64')
  # VisionCamera frames (HybridFrameSpec); both as in the iOS build spike
  s.dependency 'VisionCamera'
  s.dependency 'NitroImage'
  s.dependency 'React-jsi'
  s.dependency 'React-callinvoker'
  install_modules_dependencies(s)
end