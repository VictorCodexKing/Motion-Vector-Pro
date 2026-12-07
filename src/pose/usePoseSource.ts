import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFrameOutput, type Frame } from 'react-native-vision-camera';
import { scheduleOnRN } from 'react-native-worklets';
import { createMvpPose } from '../../modules/mvp-pose/src';
import type { PoseFrame } from './poseFrame';
import { toPoseFrame } from './toPoseFrame';

export type PoseStats = { poseFps: number; frameAgeMs: number; delegate: string };

/**
 * The live-camera Pose source. It starts with the component and stops when it unmounts; while the returned
 * frameOutput is attached to an active Camera, every Pose Frame goes to onPoseFrame (keep it stable, e.g. a setState).
 * Frames are processed in memory only. stats (Pose Model fps, frame age, delegate in use) is only measured in development builds.
 */
export function usePoseSource(onPoseFrame: (frame: PoseFrame) => void) {
  const pose = useMemo(() => createMvpPose(), []);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<PoseStats | null>(null);

  useEffect(() => {
    try {
      pose.start();
    } catch (e) {
      console.error(`Pose Model failed to start: ${String(e)}`); // delegate stays '' and no person is ever found
    }
    return () => pose.stop();
  }, [pose]);

  const dev = __DEV__;
  const onFrame = useCallback(
    (frame: Frame) => {
      'worklet';
      try {
        const raw = pose.detect(frame);
        scheduleOnRN(onPoseFrame, toPoseFrame(raw));
        if (dev) {
          // Worklet closures are copied per call, so the running totals live on the worklet runtime's global.
          // delegate is read here, between detect() calls, because it shares detect()'s lock.
          const g = globalThis as { __mvpPoseStats?: { start: number; results: number; age: number } };
          const now = Date.now();
          if (g.__mvpPoseStats === undefined) g.__mvpPoseStats = { start: now, results: 0, age: 0 };
          const s = g.__mvpPoseStats;
          s.results++;
          s.age += raw.frameAgeMs;
          if (now - s.start >= 1000) {
            scheduleOnRN(setStats, { poseFps: (1000 * s.results) / (now - s.start), frameAgeMs: s.age / s.results, delegate: pose.delegate });
            g.__mvpPoseStats = undefined;
          }
        }
      } catch (e) {
        scheduleOnRN(setError, `Pose Model failed: ${String(e)}`);
      } finally {
        frame.dispose();
      }
    },
    [pose, onPoseFrame, dev],
  );

  const frameOutput = useFrameOutput({ pixelFormat: 'yuv', targetResolution: { width: 640, height: 480 }, onFrame });
  return { frameOutput, error, stats };
}
