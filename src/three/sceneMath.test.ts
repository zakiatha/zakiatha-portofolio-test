import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_PRESETS,
  RGB_MOOD_PALETTES,
  computeCharacterPose,
  computeResponsiveCameraSettings,
  computeTotemOrbitPosition,
  computeZoomTargetPosition,
  cycleRgbMood,
  expDamp,
  getScaledCameraPreset,
  getSceneAtmosphere,
  isDoubleTap,
  isTapGesture,
  shouldStartDockCollapsed,
} from './sceneMath';

test('getSceneAtmosphere keeps fog aligned with background in dark and light mode', () => {
  const dark = getSceneAtmosphere('dark');
  const light = getSceneAtmosphere('light');
  assert.equal(dark.backgroundHex, dark.fogHex);
  assert.equal(light.backgroundHex, light.fogHex);
  assert.notEqual(dark.backgroundHex, light.backgroundHex);
});

test('expDamp approaches target smoothly and clamps extreme delta times', () => {
  const step = expDamp(0, 10, 6, 0.016);
  assert.ok(step > 0 && step < 10);
  const clamped = expDamp(0, 10, 6, 5);
  assert.ok(clamped < 10);
  assert.equal(expDamp(5, 10, 6, 0), 5);
});

test('cycleRgbMood cycles deterministically through all 4 RGB moods', () => {
  assert.equal(cycleRgbMood('cobalt'), 'synth');
  assert.equal(cycleRgbMood('synth'), 'matrix');
  assert.equal(cycleRgbMood('matrix'), 'lofi');
  assert.equal(cycleRgbMood('lofi'), 'cobalt');
  assert.equal(Object.keys(RGB_MOOD_PALETTES).length, 4);
});

test('computeCharacterPose keeps arms reaching forward (+X pitch) toward desk when typing and raises right arm when waving', () => {
  const typingPose = computeCharacterPose(1.0, 0, 'coding');
  const wavingPose = computeCharacterPose(1.0, 1, 'coding');
  assert.ok(Math.abs(typingPose.chairYaw) < 0.15);
  // Positive pitch ensures downward (-Y) arms reach forward (-Z) onto keyboard, never backward into chair
  assert.ok(typingPose.leftShoulderPitch > 0.3);
  assert.ok(typingPose.leftElbowPitch > 0.5);
  assert.ok(typingPose.rightShoulderPitch > 0.3);
  assert.ok(typingPose.rightElbowPitch > 0.5);
  assert.ok(wavingPose.chairYaw < -2.0);
  assert.ok(wavingPose.rightShoulderPitch > 1.8);
});

test('camera presets and floating project holograms stay cleanly positioned above room furniture', () => {
  assert.equal(Object.keys(CAMERA_PRESETS).length, 4);
  const pos = computeTotemOrbitPosition(0, 4, 0);
  assert.ok(pos.y > 2.7);
});

test('computeResponsiveCameraSettings adapts FOV and center-right framing for portrait and rotated landscape phones', () => {
  const desktop = computeResponsiveCameraSettings(1440, 800);
  const portrait = computeResponsiveCameraSettings(390, 758);
  const landscapePhone = computeResponsiveCameraSettings(844, 320);

  assert.equal(desktop.fov, 40);
  assert.equal(desktop.distanceScale, 1.0);
  assert.equal(desktop.isPortrait, false);
  assert.equal(desktop.isShortLandscape, false);

  assert.ok(portrait.isPortrait);
  assert.ok(portrait.fov >= 56 && portrait.fov <= 62);
  assert.ok(portrait.distanceScale > 1.0);

  assert.ok(landscapePhone.isShortLandscape);
  assert.ok(landscapePhone.fov >= 43 && landscapePhone.fov <= 46);
  assert.ok(landscapePhone.targetOffsetX <= -0.7);

  const scaledOverview = getScaledCameraPreset('overview', landscapePhone);
  assert.ok(scaledOverview.target.x < CAMERA_PRESETS.overview.target.x);
});

test('shouldStartDockCollapsed collapses 3D control dock on phones (portrait and rotated landscape) but keeps open on desktop', () => {
  assert.equal(shouldStartDockCollapsed(1440, 900), false);
  assert.equal(shouldStartDockCollapsed(390, 844), true);
  assert.equal(shouldStartDockCollapsed(844, 390), true);
  assert.equal(shouldStartDockCollapsed(667, 375), true);
});

test('isTapGesture tolerates natural touch drift while rejecting drags, long holds, and pinch zooms', () => {
  // Touch tap with 11px finger roll should succeed
  assert.equal(
    isTapGesture({ dx: 8, dy: 7, durationMs: 140, pointerType: 'touch', hadMultiTouch: false }),
    true
  );
  // Mouse drag of 10px should be rejected (>6px)
  assert.equal(
    isTapGesture({ dx: 10, dy: 0, durationMs: 140, pointerType: 'mouse', hadMultiTouch: false }),
    false
  );
  // Pinch-zoom release should never trigger an accidental object tap
  assert.equal(
    isTapGesture({ dx: 2, dy: 1, durationMs: 120, pointerType: 'touch', hadMultiTouch: true }),
    false
  );
  // Long press (>380ms) is not a tap
  assert.equal(
    isTapGesture({ dx: 1, dy: 1, durationMs: 450, pointerType: 'touch', hadMultiTouch: false }),
    false
  );
});

test('isDoubleTap detects quick nearby double taps and ignores slow or distant taps', () => {
  assert.equal(isDoubleTap(1000, 1220, 8, 6), true);
  assert.equal(isDoubleTap(1000, 1500, 2, 2), false);
  assert.equal(isDoubleTap(1000, 1180, 40, 10), false);
  assert.equal(isDoubleTap(0, 200, 0, 0), false);
});

test('computeZoomTargetPosition scales distance along view vector and clamps to bounds', () => {
  const target = { x: 0, y: 1, z: 0 };
  const start = { x: 0, y: 1, z: 10 };
  const zoomedIn = computeZoomTargetPosition(start, target, 0.8, 2.4, 15.5);
  assert.ok(Math.abs(zoomedIn.z - 8) < 1e-6);

  const clampedMin = computeZoomTargetPosition(start, target, 0.05, 2.4, 15.5);
  assert.ok(Math.abs(clampedMin.z - 2.4) < 1e-6);

  const clampedMax = computeZoomTargetPosition(start, target, 3.0, 2.4, 15.5);
  assert.ok(Math.abs(clampedMax.z - 15.5) < 1e-6);
});
