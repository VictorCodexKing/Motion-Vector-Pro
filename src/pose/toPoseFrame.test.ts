import { describe, expect, it } from '@jest/globals';
import { toPoseFrame, type RawPose } from './toPoseFrame';

// One Landmark at raw image (0.2, 0.1), raw world (0.3, -0.5, 0.7), visibility 0.9; the other 32 at zero.
function raw(rotation: number): RawPose {
  const landmarks = new Array<number>(33 * 6).fill(0);
  landmarks.splice(0, 6, 0.2, 0.1, 0.3, -0.5, 0.7, 0.9);
  return { timestampMs: 1234, rotation, width: 640, height: 480, frameAgeMs: 50, landmarks };
}

describe('toPoseFrame', () => {
  it('rotates a 270° frame upright (the S23+ front camera in portrait, DESIGN.md §3.1)', () => {
    const frame = toPoseFrame(raw(270));
    expect(frame.landmarks[0]).toEqual({ x: 0.1, y: 0.8, wx: -0.5, wy: -0.3, wz: 0.7, visibility: 0.9 });
    expect(frame.aspectRatio).toBeCloseTo(0.75);
    expect(frame.orientation).toBe('portrait');
    expect(frame.timestampMs).toBe(1234);
    expect(frame.landmarks).toHaveLength(33);
  });

  it.each([
    [0, { x: 0.2, y: 0.1, wx: 0.3, wy: -0.5 }, 'landscape'],
    [90, { x: 0.9, y: 0.2, wx: 0.5, wy: 0.3 }, 'portrait'],
    [180, { x: 0.8, y: 0.9, wx: -0.3, wy: 0.5 }, 'landscape'],
    [270, { x: 0.1, y: 0.8, wx: -0.5, wy: -0.3 }, 'portrait'],
  ])('rotates 2D and world Landmarks of a %i° frame clockwise to upright', (rotation, expected, orientation) => {
    const frame = toPoseFrame(raw(rotation));
    expect(frame.landmarks[0]).toEqual({ ...expected, wz: 0.7, visibility: 0.9 });
    expect(frame.orientation).toBe(orientation);
    expect(frame.aspectRatio).toBeCloseTo(orientation === 'portrait' ? 480 / 640 : 640 / 480);
  });

  it('emits no Landmarks when no person was found', () => {
    expect(toPoseFrame({ ...raw(270), landmarks: [] }).landmarks).toEqual([]);
  });
});
