import { StyleSheet, View } from 'react-native';
import type { PoseFrame } from './poseFrame';
import { skeleton } from './skeleton';

const ACCENT = '#FF8A00'; // the app's one accent colour (DESIGN.md §6)
const LINE = 8;
const DOT = 14;

/**
 * Draws the stick figure over a full-screen camera preview of size width x height. The preview fills the
 * screen with "cover" cropping, and the front-camera preview is mirrored, so mirrored flips x for display only.
 */
export function SkeletonOverlay({ frame, width, height, mirrored }: { frame: PoseFrame | null; width: number; height: number; mirrored: boolean }) {
  if (frame === null || width === 0) return null;
  const { lines, dots } = skeleton(frame);
  // Upright image is aspectRatio x 1; scale it to cover the view, centred
  const scale = Math.max(width / frame.aspectRatio, height);
  const offX = (width - frame.aspectRatio * scale) / 2;
  const offY = (height - scale) / 2;
  const at = (i: number) => {
    const { x, y } = frame.landmarks[i];
    return { px: offX + (mirrored ? 1 - x : x) * frame.aspectRatio * scale, py: offY + y * scale };
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {lines.map(([a, b]) => {
        const p = at(a);
        const q = at(b);
        const length = Math.hypot(q.px - p.px, q.py - p.py);
        const angle = Math.atan2(q.py - p.py, q.px - p.px);
        return (
          <View
            key={`${a}-${b}`}
            style={[styles.line, {
              left: (p.px + q.px) / 2 - length / 2,
              top: (p.py + q.py) / 2 - LINE / 2,
              width: length,
              transform: [{ rotate: `${angle}rad` }],
            }]}
          />
        );
      })}
      {dots.map((i) => {
        const { px, py } = at(i);
        return <View key={i} style={[styles.dot, { left: px - DOT / 2, top: py - DOT / 2 }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', height: LINE, borderRadius: LINE / 2, backgroundColor: ACCENT },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: '#fff' },
});
