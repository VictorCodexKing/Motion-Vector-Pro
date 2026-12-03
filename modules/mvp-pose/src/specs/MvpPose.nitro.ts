import type { HybridObject } from 'react-native-nitro-modules'

/** Walking-skeleton stub: proves the module autolinks and MediaPipe links. Ticket 03 adds the Pose Model. */
export interface MvpPose extends HybridObject<{ ios: 'swift', android: 'kotlin' }> {
  /** Builds MediaPipe Pose Landmarker options natively and describes them. */
  mediaPipeCheck(): string
}