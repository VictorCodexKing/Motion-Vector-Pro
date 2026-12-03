import type { PermissionStatus } from 'react-native-vision-camera';

export type CameraScreen = 'preview' | 'ask' | 'denied';

/** Which screen to show for a camera permission status, given whether this launch already asked. */
export function cameraScreen(status: PermissionStatus, asked: boolean): CameraScreen {
  if (status === 'authorized') return 'preview';
  // Android may still report not-determined after "don't ask again", so ask at most once per launch
  if (status === 'not-determined' && !asked) return 'ask';
  return 'denied';
}