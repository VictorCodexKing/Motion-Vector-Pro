import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import { Camera, useCameraPermission } from 'react-native-vision-camera';
import { createMvpPose } from './modules/mvp-pose/src';
import { cameraScreen } from './src/cameraPermission';

export default function App() {
  const { status, requestPermission } = useCameraPermission();
  const [asked, setAsked] = useState(false);
  const screen = cameraScreen(status, asked);

  useEffect(() => {
    if (screen === 'ask') requestPermission().finally(() => setAsked(true));
  }, [screen, requestPermission]);

  // Walking skeleton: proves the native module registers and MediaPipe is linked (dev-client log)
  useEffect(() => {
    try {
      console.log(`[mvp-pose] ${createMvpPose().mediaPipeCheck()}`);
    } catch (e) {
      console.warn(`[mvp-pose] ${String(e)}`);
    }
  }, []);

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
  return <Camera style={StyleSheet.absoluteFill} device="front" isActive />;
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  text: { color: '#fff', fontSize: 16, textAlign: 'center' },
  button: { backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '600' },
});