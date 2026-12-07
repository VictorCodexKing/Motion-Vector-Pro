// Bundles the Pose Model (assets/models/, shared with the Python extractor) into the iOS app, so the Swift
// Pose source finds it with Bundle.main. CocoaPods can't take files from outside the pod, so the module can't.
// Android bundles the same file from modules/mvp-pose/android/build.gradle. Same pattern as Expo's GoogleService-Info.plist.
const fs = require('fs');
const path = require('path');
const { IOSConfig, withXcodeProject } = require('expo/config-plugins');

const MODEL = 'assets/models/pose_landmarker_full.task';

module.exports = function withPoseModel(config) {
  return withXcodeProject(config, (c) => {
    const { projectRoot, projectName } = c.modRequest;
    const name = path.basename(MODEL);
    fs.copyFileSync(path.join(projectRoot, MODEL), path.join(IOSConfig.Paths.getSourceRoot(projectRoot), name));
    if (!c.modResults.hasFile(`${projectName}/${name}`)) {
      IOSConfig.XcodeUtils.addResourceFileToGroup({
        filepath: `${projectName}/${name}`,
        groupName: projectName,
        project: c.modResults,
        isBuildFile: true,
      });
    }
    return c;
  });
};
