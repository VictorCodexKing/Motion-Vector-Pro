import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import { Camera, useCameraPermission } from 'react-native-vision-camera';
import { cameraScreen } from './src/cameraPermission';
import type { PoseFrame } from './src/pose/poseFrame';
import { SkeletonOverlay } from './src/pose/SkeletonOverlay';
import { usePoseSource } from './src/pose/usePoseSource';

export default function App() {
  const { status, requestPermission } = useCameraPermission();
  const [asked, setAsked] = useState(false);
  const screen = cameraScreen(status, asked);

  useEffect(() => {
    if (screen === 'ask') requestPermission().finally(() => setAsked(true));
  }, [screen, requestPermission]);

  return (
    <View style={styles.fill}>
      {screen === 'preview' ? <Preview /> : null}
      {screen === 'denied' ? (
        <View style={styles.center}>
          <Text style={styles.text}>
            Motion Vector Pro needs the camera to count your push-ups. Video never leaves the phone.
          </Text>
          <Text style={styles.text}>Turn on Camera in the app&apos;s settings, then come back.</Text>
          <Pressable style={styles.button} accessibilityRole="button" onPress={() => Linking.openSettings()}>
            <Text style={styles.buttonText}>Open settings</Text>
          </Pressable>
        </View>
      ) : null}
      <StatusBar style="light" />
    </View>
  );
}

function Preview() {
  useKeepAwake();
  const [frame, setFrame] = useState<PoseFrame | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { frameOutput, error, stats } = usePoseSource(setFrame);
  const outputs = useMemo(() => [frameOutput], [frameOutput]);
  return (
    <View style={styles.fill} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {/* "interface": frames follow the screen, so the overlay lines up with auto-rotate on or off (DESIGN.md §3.1) */}
      <Camera style={StyleSheet.absoluteFill} device="front" isActive outputs={outputs} orientationSource="interface" />
      <SkeletonOverlay frame={frame} width={size.width} height={size.height} mirrored />
      {__DEV__ ? (
        <View style={styles.dev} pointerEvents="none">
          <Text style={styles.devText}>
            {stats ? `${stats.poseFps.toFixed(1)} pose/s · frame age ${stats.frameAgeMs.toFixed(0)} ms` : '… pose/s'}
          </Text>
          <Text style={styles.devText}>{stats?.delegate || 'not started'}</Text>
          {error ? <Text style={styles.devError}>{error}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  text: { color: '#fff', fontSize: 16, textAlign: 'center' },
  button: { backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '600' },
  dev: { position: 'absolute', top: 40, left: 12, backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 6 },
  devText: { color: '#fff', fontSize: 13, fontVariant: ['tabular-nums'] },
  devError: { color: '#ff6b6b', fontSize: 12, marginTop: 4 },
});