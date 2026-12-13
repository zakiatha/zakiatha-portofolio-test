import { ThemeMode } from '../utils/portfolioLogic';

export type CameraPresetId = 'overview' | 'desk' | 'pc' | 'top';
export type RgbMoodId = 'cobalt' | 'synth' | 'matrix' | 'lofi';
export type ScreenMode = 'coding' | 'gaming';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface RgbMoodPalette {
  id: RgbMoodId;
  label: string;
  swatchHex: string;
  primaryHex: number;
  secondaryHex: number;
  accentHex: number;
  glassTintHex: number;
}

export interface SceneThemeAtmosphere {
  backgroundHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  keyIntensity: number;
  wallHex: number;
}

export interface CharacterPose {
  chairYaw: number;
  torsoBreathY: number;
  headYaw: number;
  headPitch: number;
  leftShoulderPitch: number;
  leftElbowPitch: number;
  rightShoulderPitch: number;
  rightShoulderRoll: number;
  rightElbowPitch: number;
  rightForearmWaveZ: number;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Kamar Penuh',
    position: { x: 6.3, y: 4.45, z: 6.5 },
    target: { x: -0.25, y: 1.25, z: -0.2 },
  },
  desk: {
    id: 'desk',
    label: 'Meja & Zakiatha',
    position: { x: 2.3, y: 2.0, z: 1.45 },
    target: { x: -0.08, y: 1.2, z: -1.18 },
  },
  pc: {
    id: 'pc',
    label: 'PC & RGB',
    position: { x: 2.9, y: 1.75, z: 0.75 },
    target: { x: 1.15, y: 1.2, z: -1.55 },
  },
  top: {
    id: 'top',
    label: 'Sudut Atas',
    position: { x: 2.4, y: 7.4, z: 3.6 },
    target: { x: -0.25, y: 0.7, z: -0.25 },
  },
};

export const RGB_MOOD_ORDER: RgbMoodId[] = ['cobalt', 'synth', 'matrix', 'lofi'];

export const RGB_MOOD_PALETTES: Record<RgbMoodId, RgbMoodPalette> = {
  cobalt: {
    id: 'cobalt',
    label: 'Cyber Kobalt',
    swatchHex: '#3B82F6',
    primaryHex: 0x3b82f6,
    secondaryHex: 0x38bdf8,
    accentHex: 0x60a5fa,
    glassTintHex: 0x93c5fd,
  },
  synth: {
    id: 'synth',
    label: 'Neon Synth',
    swatchHex: '#EC4899',
    primaryHex: 0xec4899,
    secondaryHex: 0x8b5cf6,
    accentHex: 0xf472b6,
    glassTintHex: 0xf5d0fe,
  },
  matrix: {
    id: 'matrix',
    label: 'Emerald',
    swatchHex: '#10B981',
    primaryHex: 0x10b981,
    secondaryHex: 0x06b6d4,
    accentHex: 0x34d399,
    glassTintHex: 0xa7f3d0,
  },
  lofi: {
    id: 'lofi',
    label: 'Lo-Fi Hangat',
    swatchHex: '#F59E0B',
    primaryHex: 0xf59e0b,
    secondaryHex: 0xfb7185,
    accentHex: 0xfbbf24,
    glassTintHex: 0xfde68a,
  },
};

export const PROGRAMMER_GREETINGS: readonly string[] = [
  'Halo! Saya Zakiatha dari Yogyakarta, lagi asyik ngoding ditemani lo-fi.',
  'Coba klik monitor utama buat ganti dari Mode Ngoding ke Mode Gaming!',
  'Klik PC Gaming di kanan meja buat nyalain kipas Overclock Turbo!',
  'Mau lihat proyek-proyek saya? Klik 4 modul melayang atau buka menu Proyek ya!',
];

export function cycleRgbMood(current: RgbMoodId): RgbMoodId {
  const idx = RGB_MOOD_ORDER.indexOf(current);
  return RGB_MOOD_ORDER[(idx + 1) % RGB_MOOD_ORDER.length];
}

export function getSceneAtmosphere(theme: ThemeMode): SceneThemeAtmosphere {
  if (theme === 'light') {
    return {
      backgroundHex: 0xeef1f6,
      fogHex: 0xeef1f6,
      fogDensity: 0.022,
      hemiSkyHex: 0xe0ecff,
      hemiGroundHex: 0xcbd5e1,
      hemiIntensity: 1.05,
      keyIntensity: 2.1,
      wallHex: 0x262936,
    };
  }

  return {
    backgroundHex: 0x09090d,
    fogHex: 0x09090d,
    fogDensity: 0.028,
    hemiSkyHex: 0x7aa2f7,
    hemiGroundHex: 0x16161f,
    hemiIntensity: 0.85,
    keyIntensity: 1.95,
    wallHex: 0x161822,
  };
}

/**
 * Frame-rate independent exponential damping.
 */
export function expDamp(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  const factor = 1 - Math.exp(-Math.max(0, lambda) * safeDt);
  return current + (target - current) * factor;
}

/**
 * Computes stylized programmer character procedural pose.
 * Note Three.js right-hand rule around +X: positive rotation swings a downward (-Y)
 * arm FORWARD toward -Z (over the keyboard & mouse), never backward into the chair!
 */
export function computeCharacterPose(
  elapsedSec: number,
  waveBlend: number,
  screenMode: ScreenMode
): CharacterPose {
  const w = Math.max(0, Math.min(1, waveBlend));
  const typingFreq = screenMode === 'gaming' ? 11.5 : 8.2;
  const typingAmp = screenMode === 'gaming' ? 0.11 : 0.08;

  // Idle faces -Z (monitors). Waving swivels clockwise (-2.35 rad) to face front-right camera.
  const idleChairYaw = Math.sin(elapsedSec * 0.45) * 0.05;
  const chairYaw = idleChairYaw * (1 - w) + -2.35 * w;

  const torsoBreathY = Math.sin(elapsedSec * 2.1) * 0.008;

  // Glance naturally between left vertical monitor, center monitor, and right monitor
  const idleHeadYaw = Math.sin(elapsedSec * 0.72) * 0.2;
  const headYaw = idleHeadYaw * (1 - w) + Math.sin(elapsedSec * 3.5) * 0.08 * w;
  const headPitch =
    (-0.06 + Math.sin(elapsedSec * 1.4) * 0.03) * (1 - w) +
    (0.06 + Math.sin(elapsedSec * 5.2) * 0.06) * w;

  // Positive +X pitch brings upper arm & forearm cleanly FORWARD (-Z) toward keyboard/mouse!
  const leftShoulderPitch =
    (0.58 + Math.sin(elapsedSec * typingFreq) * 0.04) * (1 - w) + 0.22 * w;
  const leftElbowPitch =
    (1.22 + Math.cos(elapsedSec * typingFreq) * typingAmp) * (1 - w) + 0.35 * w;

  const idleRightShoulder = 0.6 + Math.cos(elapsedSec * typingFreq * 1.1) * 0.04;
  const idleRightElbow = 1.2 + Math.sin(elapsedSec * typingFreq * 1.15) * typingAmp;

  // When waving: raise right upper arm forward & upward (+2.15 rad) and wave forearm side-to-side
  const rightShoulderPitch = idleRightShoulder * (1 - w) + 2.15 * w;
  const rightShoulderRoll = -0.06 * (1 - w) + 0.32 * w;
  const rightElbowPitch = idleRightElbow * (1 - w) + 0.52 * w;
  const rightForearmWaveZ = Math.sin(elapsedSec * 10.5) * 0.36 * w;

  return {
    chairYaw,
    torsoBreathY,
    headYaw,
    headPitch,
    leftShoulderPitch,
    leftElbowPitch,
    rightShoulderPitch,
    rightShoulderRoll,
    rightElbowPitch,
    rightForearmWaveZ,
  };
}

/**
 * Computes floating orbital coordinates for the 4 interactive project holograms above the room.
 */
export function computeTotemOrbitPosition(
  index: number,
  total: number,
  elapsedSec: number
): Vec3Tuple {
  const safeTotal = Math.max(1, total);
  const angle = (index / safeTotal) * Math.PI * 2 + elapsedSec * 0.24;
  const radiusX = 2.05;
  const radiusZ = 1.65;
  const baseHeight = 3.05 + (index % 2 === 0 ? 0.2 : -0.14);
  const bob = Math.sin(elapsedSec * 1.45 + index * 1.57) * 0.08;
  return {
    x: 0.1 + Math.cos(angle) * radiusX,
    y: baseHeight + bob,
    z: -0.25 + Math.sin(angle) * radiusZ,
  };
}

export interface ResponsiveCameraSettings {
  fov: number;
  distanceScale: number;
  targetOffsetX: number;
  targetOffsetY: number;
  isPortrait: boolean;
  isShortLandscape: boolean;
}

/**
 * Pure responsive camera math so the 3D bedroom stays fully framed across
 * desktop (1440x900), portrait mobile (390x844), and rotated landscape mobile (844x390).
 */
export function computeResponsiveCameraSettings(
  width: number,
  height: number
): ResponsiveCameraSettings {
  const safeW = Math.max(width, 280);
  const safeH = Math.max(height, 220);
  const aspect = safeW / safeH;

  // Portrait phone (tall & narrow)
  if (aspect < 0.85) {
    return {
      fov: aspect < 0.56 ? 60 : 56,
      distanceScale: 1.07,
      targetOffsetX: 0,
      targetOffsetY: 0.28,
      isPortrait: true,
      isShortLandscape: false,
    };
  }

  // Rotated mobile landscape (wide but short vertical height — frame room larger on center-right)
  if (safeH <= 460 && aspect >= 1.55) {
    return {
      fov: aspect > 2.2 ? 45 : 43,
      distanceScale: 1.02,
      targetOffsetX: -0.78,
      targetOffsetY: 0.08,
      isPortrait: false,
      isShortLandscape: true,
    };
  }

  // Compact tablet / square window
  if (safeW < 900) {
    return {
      fov: 46,
      distanceScale: 1.04,
      targetOffsetX: 0,
      targetOffsetY: 0.05,
      isPortrait: false,
      isShortLandscape: false,
    };
  }

  // Standard desktop monitor
  return {
    fov: 40,
    distanceScale: 1.0,
    targetOffsetX: 0,
    targetOffsetY: 0,
    isPortrait: false,
    isShortLandscape: false,
  };
}

/**
 * Scales a camera preset cleanly relative to its target so portrait and rotated
 * landscape phones never clip the desk, bed, or floating project holograms.
 */
export function getScaledCameraPreset(
  presetId: CameraPresetId,
  settings: ResponsiveCameraSettings
): { position: Vec3Tuple; target: Vec3Tuple } {
  const base = CAMERA_PRESETS[presetId];
  const targetOffsetX = presetId === 'overview' ? settings.targetOffsetX : settings.targetOffsetX * 0.45;
  const target: Vec3Tuple = {
    x: base.target.x + targetOffsetX,
    y: base.target.y + settings.targetOffsetY,
    z: base.target.z,
  };
  const scale = presetId === 'overview' ? settings.distanceScale : 1 + (settings.distanceScale - 1) * 0.55;
  const dx = base.position.x - base.target.x;
  const dy = base.position.y - base.target.y;
  const dz = base.position.z - base.target.z;

  return {
    position: {
      x: target.x + dx * scale,
      y: target.y + dy * scale,
      z: target.z + dz * scale,
    },
    target,
  };
}

/**
 * Collapses the 3D bottom control dock by default on phones (both portrait and rotated landscape)
 * so the 3D bedroom stays unobstructed on first view.
 */
export function shouldStartDockCollapsed(
  viewportWidth: number,
  viewportHeight: number
): boolean {
  return viewportWidth < 768 || viewportHeight <= 520;
}

export interface TapGestureInput {
  dx: number;
  dy: number;
  durationMs: number;
  pointerType: string;
  hadMultiTouch: boolean;
}

/**
 * Distinguishes an intentional tap/click from a 1-finger orbit drag or 2-finger pinch zoom.
 * Uses a wider pixel tolerance (14px) for touch/pen so smartphone taps feel effortless.
 */
export function isTapGesture(input: TapGestureInput): boolean {
  if (input.hadMultiTouch) return false;
  if (input.durationMs < 0 || input.durationMs > 380) return false;
  const maxDrift = input.pointerType === 'touch' || input.pointerType === 'pen' ? 14 : 6;
  return Math.hypot(input.dx, input.dy) <= maxDrift;
}

/**
 * Detects a quick double-tap within 320ms and 28px to smoothly reframe the 3D camera.
 */
export function isDoubleTap(
  prevTapTimeMs: number,
  nowMs: number,
  dx: number,
  dy: number
): boolean {
  if (prevTapTimeMs <= 0) return false;
  const delta = nowMs - prevTapTimeMs;
  if (delta <= 0 || delta > 320) return false;
  return Math.hypot(dx, dy) <= 28;
}

/**
 * Computes a smoothly zoomed camera position along the current view ray, clamped
 * strictly inside [minDistance, maxDistance]. factor < 1 zooms in, factor > 1 zooms out.
 */
export function computeZoomTargetPosition(
  position: Vec3Tuple,
  target: Vec3Tuple,
  factor: number,
  minDistance: number,
  maxDistance: number
): Vec3Tuple {
  const vx = position.x - target.x;
  const vy = position.y - target.y;
  const vz = position.z - target.z;
  const currentDist = Math.hypot(vx, vy, vz);
  if (currentDist < 1e-4) return { ...position };
  const nextDist = Math.max(minDistance, Math.min(maxDistance, currentDist * factor));
  const ratio = nextDist / currentDist;
  return {
    x: target.x + vx * ratio,
    y: target.y + vy * ratio,
    z: target.z + vz * ratio,
  };
}
