import { expect, test } from '@jest/globals';
import { cameraScreen } from './cameraPermission';

test('shows the preview once camera permission is authorized', () => {
  expect(cameraScreen('authorized', false)).toBe('preview');
});

test('asks when permission was never requested', () => {
  expect(cameraScreen('not-determined', false)).toBe('ask');
});

test('explains how to enable the camera after a denial', () => {
  expect(cameraScreen('denied', true)).toBe('denied');
  expect(cameraScreen('restricted', false)).toBe('denied');
});

test('does not ask again in the same launch', () => {
  expect(cameraScreen('not-determined', true)).toBe('denied');
});
