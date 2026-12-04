// Pose Frame: the one shape shared by the native Pose source, the Python extractor and the rep counter
// (spec.md § Pose Frame shape). Landmarks are upright (already rotated by the frame rotation,
// DESIGN.md §3.1) and never mirrored: mirroring the front-camera preview is a display concern.

export const LANDMARK_COUNT = 33;

export type Landmark = {
  /** Normalised image coordinates, 0..1, origin at the top-left of the upright image. */
  x: number;
  y: number;
  /** World coordinates in metres (up to scale), hip-centred, upright axes: +x right, +y down, +z away from the camera. */
  wx: number;
  wy: number;
  wz: number;
  /** 0..1 */
  visibility: number;
};

export type PoseFrame = {
  timestampMs: number;
  /** Upright image width / height. */
  aspectRatio: number;
  orientation: 'portrait' | 'landscape';
  /** 33 Landmarks in MediaPipe Pose order, or empty when no person was found. */
  landmarks: Landmark[];
};
