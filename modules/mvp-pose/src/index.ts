import { NitroModules } from 'react-native-nitro-modules'
import type { MvpPose } from './specs/MvpPose.nitro'

export type { MvpPose, RawPose } from './specs/MvpPose.nitro'

export function createMvpPose(): MvpPose {
  return NitroModules.createHybridObject<MvpPose>('MvpPose')
}
