import { ScreenMode, expDamp } from './sceneMath';

export type CharacterActivityId =
  | 'coding'
  | 'bed_sleep'
  | 'bed_phone'
  | 'bed_relax'
  | 'workout'
  | 'repair_pc'
  | 'tidy_desk'
  | 'coffee_fridge'
  | 'care_plant'
  | 'jam_music';

export interface ActivityDefinition {
  id: CharacterActivityId;
  label: string;
  shortLabel: string;
  statusText: string;
  greeting: string;
  station: { x: number; z: number };
  facingYaw: number;
  durationSec: number;
  isBedActivity: boolean;
}

export const CHARACTER_ACTIVITY_ORDER: readonly CharacterActivityId[] = [
  'coding',
  'bed_phone',
  'workout',
  'repair_pc',
  'tidy_desk',
  'bed_relax',
  'coffee_fridge',
  'care_plant',
  'bed_sleep',
  'jam_music',
];

/**
 * Helper to compute Y rotation so character front (-Z) faces from (x0, z0) toward (tx, tz).
 */
export function computeFacingYaw(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number
): number {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  if (Math.hypot(dx, dz) < 1e-5) return 0;
  return Math.atan2(-dx, -dz);
}

/**
 * Shortest signed angular difference in [-PI, PI] for silky yaw damping.
 */
export function shortestAngleDelta(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function dampAngle(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  const delta = shortestAngleDelta(current, target);
  return current + expDamp(0, delta, lambda, dt);
}

// Relaxed, long dwell durations (30-48s) so auto-routine feels natural & never rushed
export const CHARACTER_ACTIVITIES: Record<CharacterActivityId, ActivityDefinition> = {
  coding: {
    id: 'coding',
    label: 'Ngoding & Gaming',
    shortLabel: 'Komputer',
    statusText: 'Lagi fokus ngoding & uji fitur di depan triple monitor.',
    greeting: 'Halo! Lagi push commit baru nih, coba klik monitor buat mode gaming!',
    station: { x: -0.08, z: -1.03 },
    facingYaw: 0,
    durationSec: 48,
    isBedActivity: false,
  },
  bed_sleep: {
    id: 'bed_sleep',
    label: 'Tidur di Kasur',
    shortLabel: 'Tidur',
    statusText: 'Lagi power nap sebentar di kasur biar otak tetap segar.',
    greeting: 'Hoamm... eh halo! Baru aja power nap bentar habis deploy proyek.',
    station: { x: -2.02, z: 1.06 },
    facingYaw: -Math.PI / 2,
    durationSec: 46,
    isBedActivity: true,
  },
  bed_phone: {
    id: 'bed_phone',
    label: 'Main HP di Kasur',
    shortLabel: 'Main HP',
    statusText: 'Rebahan di kasur sambil cek notifikasi GitHub & scroll HP.',
    greeting: 'Halo! Lagi santai di kasur sambil baca repo menarik di HP nih.',
    station: { x: -2.02, z: 1.06 },
    facingYaw: -Math.PI / 2,
    durationSec: 40,
    isBedActivity: true,
  },
  bed_relax: {
    id: 'bed_relax',
    label: 'Rebahan Santai',
    shortLabel: 'Rebahan',
    statusText: 'Lagi rebahan santai tanpa layar, cari inspirasi arsitektur baru.',
    greeting: 'Halo! Kadang ide fitur terbaik muncul pas lagi rebahan santai begini.',
    station: { x: -2.02, z: 1.06 },
    facingYaw: -Math.PI / 2,
    durationSec: 40,
    isBedActivity: true,
  },
  workout: {
    id: 'workout',
    label: 'Olahraga Kamar',
    shortLabel: 'Olahraga',
    statusText: 'Lagi olahraga di kamar — push-up & angkat barbel biar tetap bugar!',
    greeting: 'Huff... halo! Programmer juga wajib olahraga biar punggung aman!',
    station: { x: 0.48, z: 0.72 },
    facingYaw: -0.55,
    durationSec: 38,
    isBedActivity: false,
  },
  repair_pc: {
    id: 'repair_pc',
    label: 'Bongkar & Rakit PC',
    shortLabel: 'Servis PC',
    statusText: 'Lagi buka casing kaca & ngecek GPU, RAM, serta kabel PC gaming.',
    greeting: 'Halo! Lagi bersihin debu & cek pasta thermal GPU biar suhu makin adem.',
    station: { x: 0.86, z: -0.96 },
    facingYaw: computeFacingYaw(0.86, -0.96, 1.36, -1.66),
    durationSec: 42,
    isBedActivity: false,
  },
  tidy_desk: {
    id: 'tidy_desk',
    label: 'Rapikan Meja',
    shortLabel: 'Rapikan Meja',
    statusText: 'Lagi merapikan mug kopi, kaleng minuman & setup meja kerja.',
    greeting: 'Halo! Meja rapi bikin pikiran lebih tenang pas lagi debugging.',
    station: { x: 0.46, z: -0.94 },
    facingYaw: 0.08,
    durationSec: 32,
    isBedActivity: false,
  },
  coffee_fridge: {
    id: 'coffee_fridge',
    label: 'Ambil Minuman',
    shortLabel: 'Kulkas',
    statusText: 'Lagi ambil minuman dingin dari kulkas mini sudut kamar.',
    greeting: 'Halo! Mau minuman dingin juga? Recharging dulu biar semangat lagi!',
    station: { x: 2.24, z: -1.18 },
    facingYaw: computeFacingYaw(2.24, -1.18, 2.42, -1.92),
    durationSec: 30,
    isBedActivity: false,
  },
  care_plant: {
    id: 'care_plant',
    label: 'Siram Tanaman',
    shortLabel: 'Tanaman',
    statusText: 'Lagi menyiram tanaman hias sudut kamar biar suasana tetap asri.',
    greeting: 'Halo! Tanaman hijau di kamar bikin mata lebih rileks habis lihat kode.',
    station: { x: 1.72, z: 1.24 },
    facingYaw: computeFacingYaw(1.72, 1.24, 2.42, 1.48),
    durationSec: 32,
    isBedActivity: false,
  },
  jam_music: {
    id: 'jam_music',
    label: 'Stretching & Lo-Fi',
    shortLabel: 'Vibe Lo-Fi',
    statusText: 'Lagi peregangan badan sambil menikmati musik lo-fi di kamar.',
    greeting: 'Halo! Break 5 menit buat peregangan bahu ditemani beat lo-fi Jogja.',
    station: { x: 0.25, z: 0.28 },
    facingYaw: -2.42,
    durationSec: 35,
    isBedActivity: false,
  },
};

/**
 * Picks the next room activity autonomously, guaranteeing variety without
 * repeating the current activity immediately.
 */
export function pickNextActivity(
  current: CharacterActivityId,
  stepIndex: number
): CharacterActivityId {
  const safeIdx = Math.abs(Math.floor(stepIndex)) % CHARACTER_ACTIVITY_ORDER.length;
  const candidate = CHARACTER_ACTIVITY_ORDER[safeIdx];
  if (candidate !== current) return candidate;
  return CHARACTER_ACTIVITY_ORDER[(safeIdx + 1) % CHARACTER_ACTIVITY_ORDER.length];
}

export interface RoomWaypoint {
  x: number;
  z: number;
  kind: 'floor' | 'bed-mount';
}

export interface LocomotionState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  walkBlend: number;
  bedMountBlend: number;
  isMoving: boolean;
}

// Open collision-free room nodes (strictly outside bed x:[-3.03,-1.09], z:[0.44,1.72] and nightstand)
const CENTER_WAYPOINT: RoomWaypoint = { x: 0.24, z: 0.14, kind: 'floor' };
const BED_SIDE_STAND: RoomWaypoint = { x: -1.68, z: 0.14, kind: 'floor' };
const CHAIR_SIDE_ENTRY: RoomWaypoint = { x: 0.42, z: -0.58, kind: 'floor' };

/**
 * Checks whether a floor point (x, z) intrudes inside the daybed's solid wooden frame footprint.
 */
export function isInsideBedFootprint(x: number, z: number): boolean {
  return x < -1.05 && z > 0.4;
}

/**
 * Builds a collision-free multi-segment room walking path between any two stations.
 * Approaches/leaves the bed strictly via BED_SIDE_STAND (-1.68, 0.14) outside the
 * bed frame, then mounts/dismounts cleanly above mattress height without clipping.
 */
export function buildRoomWalkWaypoints(
  fromId: CharacterActivityId,
  toId: CharacterActivityId
): RoomWaypoint[] {
  const from = CHARACTER_ACTIVITIES[fromId];
  const to = CHARACTER_ACTIVITIES[toId];

  // Switching between two bed activities stays right on top of the mattress
  if (from.isBedActivity && to.isBedActivity) {
    return [{ ...to.station, kind: 'bed-mount' }];
  }

  const points: RoomWaypoint[] = [
    { ...from.station, kind: from.isBedActivity ? 'bed-mount' : 'floor' },
  ];

  // Step cleanly OFF the top of the bed onto the open floor beside it first
  if (from.isBedActivity) {
    points.push({ ...BED_SIDE_STAND });
  } else if (fromId === 'coding') {
    // Step cleanly out the front-right side of the gaming chair
    points.push({ ...CHAIR_SIDE_ENTRY });
  }

  const dist = Math.hypot(to.station.x - from.station.x, to.station.z - from.station.z);
  if (dist > 1.15 || from.isBedActivity || to.isBedActivity || fromId === 'coding' || toId === 'coding') {
    points.push({ ...CENTER_WAYPOINT });
  }

  // Approach the open side of the bed (outside frame) BEFORE climbing smoothly onto mattress
  if (to.isBedActivity) {
    points.push({ ...BED_SIDE_STAND });
  } else if (toId === 'coding') {
    points.push({ ...CHAIR_SIDE_ENTRY });
  }

  points.push({ ...to.station, kind: to.isBedActivity ? 'bed-mount' : 'floor' });
  return points;
}

/**
 * Computes a calm, normal indoor stroll duration (~0.95 m/s on floor + 1.35s bed climb/exit).
 */
export function computeWalkDurationSec(waypoints: readonly RoomWaypoint[]): number {
  if (waypoints.length <= 1) return 0;
  let totalSec = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const segDist = Math.hypot(b.x - a.x, b.z - a.z);
    if (a.kind === 'bed-mount' || b.kind === 'bed-mount') {
      // Gentle, unhurried climb onto or off the bed mattress
      totalSec += 1.35;
    } else {
      // Relaxed normal indoor walk speed (~0.95 m/s)
      totalSec += segDist / 0.95;
    }
  }
  return Math.max(1.3, Math.min(5.4, totalSec));
}

/**
 * Samples a piecewise-linear room path with smooth ease-in-out progress u in [0, 1].
 * Elevates the character smoothly over the mattress edge during bed-mount segments
 * so legs never clip through the bed frame.
 */
export function sampleWalkPath(
  waypoints: readonly RoomWaypoint[],
  u: number,
  fallbackYaw: number
): LocomotionState {
  if (waypoints.length <= 1) {
    const p = waypoints[0] ?? { x: 0, z: 0, kind: 'floor' as const };
    return {
      x: p.x,
      y: 0,
      z: p.z,
      yaw: fallbackYaw,
      walkBlend: 0,
      bedMountBlend: 0,
      isMoving: false,
    };
  }

  const clamped = Math.max(0, Math.min(1, u));
  // Smoothstep easing for natural acceleration & deceleration
  const eased = clamped * clamped * (3 - 2 * clamped);

  let totalWeight = 0;
  const segWeights: number[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const weight = a.kind === 'bed-mount' || b.kind === 'bed-mount' ? Math.max(d, 1.15) : d;
    segWeights.push(weight);
    totalWeight += weight;
  }

  if (totalWeight < 1e-4) {
    const end = waypoints[waypoints.length - 1];
    return {
      x: end.x,
      y: 0,
      z: end.z,
      yaw: fallbackYaw,
      walkBlend: 0,
      bedMountBlend: 0,
      isMoving: false,
    };
  }

  const targetDist = eased * totalWeight;
  let accum = 0;
  for (let i = 0; i < segWeights.length; i++) {
    const segW = segWeights[i];
    if (accum + segW >= targetDist || i === segWeights.length - 1) {
      const localT = segW > 1e-5 ? Math.max(0, Math.min(1, (targetDist - accum) / segW)) : 1;
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const isBedTransition = a.kind === 'bed-mount' || b.kind === 'bed-mount';
      const smoothLocal = localT * localT * (3 - 2 * localT);

      const x = a.x + (b.x - a.x) * smoothLocal;
      const z = a.z + (b.z - a.z) * smoothLocal;

      const isMoving = clamped < 0.995;

      if (isBedTransition) {
        // Lift cleanly above mattress top (0.44m) so body & legs arc OVER the bed edge without clipping!
        const arcSine = isMoving ? Math.max(0, Math.sin(smoothLocal * Math.PI)) : 0;
        const liftArc = arcSine * 0.38;
        const climbingOntoBed = b.kind === 'bed-mount';
        // Smoothly orient onto pillow direction as he settles onto the bed
        const mountYaw = climbingOntoBed
          ? fallbackYaw
          : computeFacingYaw(a.x, a.z, b.x, b.z);
        return {
          x,
          y: liftArc,
          z,
          yaw: mountYaw,
          walkBlend: 0,
          bedMountBlend: isMoving ? Math.max(0.25, arcSine) : 0,
          isMoving,
        };
      }

      const yaw = computeFacingYaw(a.x, a.z, b.x, b.z);
      // Keep walkBlend solidly active throughout floor locomotion so character stands upright immediately when leaving chair/bed
      const walkBlend = isMoving
        ? Math.max(0.35, Math.min(1, Math.sin(clamped * Math.PI) * 1.6))
        : 0;
      return {
        x,
        y: 0,
        z,
        yaw,
        walkBlend,
        bedMountBlend: 0,
        isMoving,
      };
    }
    accum += segW;
  }

  const end = waypoints[waypoints.length - 1];
  return {
    x: end.x,
    y: 0,
    z: end.z,
    yaw: fallbackYaw,
    walkBlend: 0,
    bedMountBlend: 0,
    isMoving: false,
  };
}

export interface FullCharacterPose {
  hipsY: number;
  hipsPitch: number;
  hipsRoll: number;
  torsoPitch: number;
  torsoYaw: number;
  torsoBreathY: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  leftShoulderPitch: number;
  leftShoulderRoll: number;
  leftElbowPitch: number;
  rightShoulderPitch: number;
  rightShoulderRoll: number;
  rightElbowPitch: number;
  rightForearmWaveZ: number;
  leftHipPitch: number;
  leftHipRoll: number;
  leftKneePitch: number;
  rightHipPitch: number;
  rightHipRoll: number;
  rightKneePitch: number;
  chairSwivelYaw: number;
  // Prop visibility & room-interactive state
  showPhone: boolean;
  showScrewdriver: boolean;
  showDumbbells: boolean;
  showWorkoutMat: boolean;
  showDrinkCan: boolean;
  showWateringCan: boolean;
  showSleepZzz: boolean;
  pcPanelOpen: number;
  fridgeDoorOpen: number;
  deskTidyPhase: number;
  workoutSubmode: 'pushup' | 'dumbbell';
}

/**
 * Pure full-body procedural pose solver for all 10 room life activities,
 * calm normal-pace walking, bed climb/exit tuck, and interactive greeting waves.
 */
export function computeFullCharacterPose(
  activity: CharacterActivityId,
  elapsedSec: number,
  activityElapsedSec: number,
  walkBlend: number,
  waveBlend: number,
  screenMode: ScreenMode,
  bedMountBlend = 0
): FullCharacterPose {
  const wb = Math.max(0, Math.min(1, walkBlend));
  const wv = Math.max(0, Math.min(1, waveBlend));
  const bm = Math.max(0, Math.min(1, bedMountBlend));

  // Default standing neutral pose
  let hipsY = 0.72;
  let hipsPitch = 0;
  let hipsRoll = 0;
  let torsoPitch = 0;
  let torsoYaw = 0;
  let torsoBreathY = Math.sin(elapsedSec * 1.45) * 0.007;
  let headYaw = 0;
  let headPitch = 0;
  let headRoll = 0;

  let leftShoulderPitch = 0.08;
  let leftShoulderRoll = -0.06;
  let leftElbowPitch = 0.16;
  let rightShoulderPitch = 0.08;
  let rightShoulderRoll = 0.06;
  let rightElbowPitch = 0.16;
  let rightForearmWaveZ = 0;

  let leftHipPitch = 0;
  let leftHipRoll = 0;
  let leftKneePitch = 0;
  let rightHipPitch = 0;
  let rightHipRoll = 0;
  let rightKneePitch = 0;

  let chairSwivelYaw = 0.24;
  let showPhone = false;
  let showScrewdriver = false;
  let showDumbbells = false;
  let showWorkoutMat = false;
  let showDrinkCan = false;
  let showWateringCan = false;
  let showSleepZzz = false;
  let pcPanelOpen = 0;
  let fridgeDoorOpen = 0;
  let deskTidyPhase = 0;
  let workoutSubmode: 'pushup' | 'dumbbell' = 'pushup';

  if (bm > 0.12) {
    // Graceful seated/tucked bed-mount & dismount pose so knees lift cleanly ABOVE the mattress edge
    hipsY = 0.64;
    hipsPitch = 0.38 * bm;
    torsoPitch = -0.14 * bm;
    leftHipPitch = 1.25;
    leftKneePitch = -1.35;
    rightHipPitch = 1.25;
    rightKneePitch = -1.35;
    leftShoulderPitch = 0.45;
    leftElbowPitch = 0.45;
    rightShoulderPitch = 0.45;
    rightElbowPitch = 0.45;
  } else if (wb > 0.18) {
    // Calm, normal indoor walking stride (unhurried tempo, never sprinting)
    const stride = elapsedSec * 4.4;
    const swing = Math.sin(stride);
    hipsY = 0.72 + Math.abs(swing) * 0.022;
    torsoPitch = -0.035;
    headYaw = Math.sin(stride * 0.5) * 0.05;

    leftHipPitch = swing * 0.38;
    rightHipPitch = -swing * 0.38;
    leftKneePitch = -Math.max(0, -swing) * 0.46 - 0.05;
    rightKneePitch = -Math.max(0, swing) * 0.46 - 0.05;

    leftShoulderPitch = -swing * 0.28;
    rightShoulderPitch = swing * 0.28;
    leftElbowPitch = 0.22 + Math.max(0, -swing) * 0.14;
    rightElbowPitch = 0.22 + Math.max(0, swing) * 0.14;
  } else {
    switch (activity) {
      case 'coding': {
        const typingFreq = screenMode === 'gaming' ? 6.2 : 4.8;
        const typingAmp = screenMode === 'gaming' ? 0.08 : 0.06;
        hipsY = 0.53;
        leftHipPitch = 1.48;
        leftKneePitch = -1.46;
        rightHipPitch = 1.48;
        rightKneePitch = -1.46;

        chairSwivelYaw = Math.sin(elapsedSec * 0.3) * 0.04;
        headYaw = Math.sin(elapsedSec * 0.42) * 0.18;
        headPitch = -0.05 + Math.sin(elapsedSec * 0.85) * 0.025;

        leftShoulderPitch = 0.58 + Math.sin(elapsedSec * typingFreq) * 0.03;
        leftElbowPitch = 1.22 + Math.cos(elapsedSec * typingFreq) * typingAmp;
        rightShoulderPitch = 0.6 + Math.cos(elapsedSec * typingFreq * 1.08) * 0.03;
        rightElbowPitch = 1.2 + Math.sin(elapsedSec * typingFreq * 1.12) * typingAmp;
        break;
      }

      case 'bed_sleep': {
        // Comfortably asleep on back on the daybed, slow deep breathing + floating Zzz
        hipsY = 0.55;
        hipsPitch = Math.PI / 2;
        hipsRoll = 0.05;
        torsoBreathY = Math.sin(elapsedSec * 0.95) * 0.014;
        headYaw = 0.34;
        headRoll = 0.12;
        headPitch = 0.05;

        leftShoulderPitch = 0.24;
        leftShoulderRoll = -0.18;
        leftElbowPitch = 0.55;
        rightShoulderPitch = 0.12;
        rightShoulderRoll = 0.14;
        rightElbowPitch = 0.25;

        leftHipPitch = 0.08;
        leftKneePitch = -0.14;
        rightHipPitch = 0.16;
        rightKneePitch = -0.26;
        showSleepZzz = true;
        break;
      }

      case 'bed_phone': {
        // Lying on back on the daybed calmly scrolling glowing smartphone
        hipsY = 0.56;
        hipsPitch = Math.PI / 2;
        headPitch = -0.34 + Math.sin(elapsedSec * 0.85) * 0.022;
        headYaw = Math.sin(elapsedSec * 0.5) * 0.05;

        const thumbScroll = Math.sin(elapsedSec * 2.2) * 0.035;
        leftShoulderPitch = 1.05;
        leftShoulderRoll = 0.22;
        leftElbowPitch = 0.78;
        rightShoulderPitch = 1.08 + thumbScroll * 0.35;
        rightShoulderRoll = -0.22;
        rightElbowPitch = 0.8 + thumbScroll;

        leftHipPitch = 0.52;
        leftKneePitch = -0.96;
        rightHipPitch = 0.18;
        rightKneePitch = -0.32;
        showPhone = true;
        break;
      }

      case 'bed_relax': {
        // Relaxed lying down WITHOUT phone — hands behind head, slow casual knee sway
        hipsY = 0.55;
        hipsPitch = Math.PI / 2;
        torsoBreathY = Math.sin(elapsedSec * 1.1) * 0.011;
        headYaw = Math.sin(elapsedSec * 0.35) * 0.14;
        headPitch = 0.04;

        leftShoulderPitch = 2.52;
        leftShoulderRoll = -0.42;
        leftElbowPitch = 1.32;
        rightShoulderPitch = 2.52;
        rightShoulderRoll = 0.42;
        rightElbowPitch = 1.32;

        rightHipPitch = 0.92;
        rightHipRoll = Math.sin(elapsedSec * 0.75) * 0.06;
        rightKneePitch = -1.62;
        leftHipPitch = 0.1;
        leftKneePitch = -0.18;
        break;
      }

      case 'workout': {
        showWorkoutMat = true;
        // Calm, controlled workout tempo: 18s push-ups, then 18s alternating dumbbell curls
        const cycleSec = activityElapsedSec % 36;
        if (cycleSec < 18) {
          workoutSubmode = 'pushup';
          const push = (Math.sin(elapsedSec * 1.9) + 1) * 0.5;
          hipsY = 0.25 + push * 0.17;
          hipsPitch = -1.48 + push * 0.24;
          headPitch = 0.35;

          leftShoulderPitch = 0.88 + push * 0.58;
          rightShoulderPitch = 0.88 + push * 0.58;
          leftShoulderRoll = -(0.46 - push * 0.34);
          rightShoulderRoll = 0.46 - push * 0.34;
          leftElbowPitch = 1.42 - push * 1.24;
          rightElbowPitch = 1.42 - push * 1.24;

          leftHipPitch = -0.08;
          rightHipPitch = -0.08;
          leftKneePitch = -0.05;
          rightKneePitch = -0.05;
        } else {
          workoutSubmode = 'dumbbell';
          showDumbbells = true;
          const curlL = (Math.sin(elapsedSec * 2.1) + 1) * 0.5;
          const curlR = (Math.sin(elapsedSec * 2.1 + Math.PI) + 1) * 0.5;
          hipsY = 0.7 + Math.abs(Math.sin(elapsedSec * 2.1)) * 0.015;
          torsoPitch = -0.04;
          torsoYaw = Math.sin(elapsedSec * 1.05) * 0.045;

          leftHipPitch = 0.14;
          rightHipPitch = 0.14;
          leftHipRoll = -0.08;
          rightHipRoll = 0.08;
          leftKneePitch = -0.24;
          rightKneePitch = -0.24;

          leftShoulderPitch = 0.18 + curlL * 0.22;
          leftShoulderRoll = -0.14;
          leftElbowPitch = 0.28 + curlL * 1.45;

          rightShoulderPitch = 0.18 + curlR * 0.22;
          rightShoulderRoll = 0.14;
          rightElbowPitch = 0.28 + curlR * 1.45;
        }
        break;
      }

      case 'repair_pc': {
        // Methodical, careful PC maintenance with open glass panel & screwdriver
        pcPanelOpen = 1;
        showScrewdriver = true;
        hipsY = 0.71;
        torsoPitch = -0.24;
        torsoYaw = -0.1;
        headPitch = -0.16;
        headYaw = Math.sin(elapsedSec * 0.85) * 0.1;

        leftHipPitch = 0.1;
        rightHipPitch = -0.08;
        leftKneePitch = -0.16;
        rightKneePitch = -0.1;

        leftShoulderPitch = 0.85;
        leftShoulderRoll = -0.12;
        leftElbowPitch = 0.55;

        const twist = Math.sin(elapsedSec * 3.2);
        rightShoulderPitch = 0.96 + Math.sin(elapsedSec * 0.9) * 0.09;
        rightShoulderRoll = 0.08;
        rightElbowPitch = 0.72 + Math.cos(elapsedSec * 1.1) * 0.1;
        rightForearmWaveZ = twist * 0.28;
        break;
      }

      case 'tidy_desk': {
        // Calm, unhurried desk tidying & aligning mug/can
        deskTidyPhase = Math.sin(elapsedSec * 1.2);
        hipsY = 0.71;
        torsoPitch = -0.2;
        torsoYaw = Math.sin(elapsedSec * 0.85) * 0.2;
        headPitch = -0.22;
        headYaw = Math.sin(elapsedSec * 0.85) * 0.18;

        leftShoulderPitch = 0.82 + Math.sin(elapsedSec * 1.3) * 0.16;
        leftShoulderRoll = -0.12 + Math.cos(elapsedSec * 1.1) * 0.12;
        leftElbowPitch = 0.62;

        rightShoulderPitch = 0.88 + Math.cos(elapsedSec * 1.3) * 0.16;
        rightShoulderRoll = 0.15 + Math.sin(elapsedSec * 1.2) * 0.15;
        rightElbowPitch = 0.58;
        break;
      }

      case 'coffee_fridge': {
        // Relaxed sip from chilled drink can beside mini fridge
        const sipCycle = (Math.sin(elapsedSec * 0.75) + 1) * 0.5;
        fridgeDoorOpen = 1;
        showDrinkCan = true;
        hipsY = 0.72;
        torsoPitch = -0.06;
        headPitch = sipCycle * 0.16;
        headYaw = -0.15;

        leftShoulderPitch = 0.58;
        leftElbowPitch = 0.42;

        rightShoulderPitch = 0.55 + sipCycle * 0.72;
        rightShoulderRoll = -0.12;
        rightElbowPitch = 0.65 + sipCycle * 0.82;
        break;
      }

      case 'care_plant': {
        // Calm, steady watering of corner monstera plant
        showWateringCan = true;
        hipsY = 0.71;
        torsoPitch = -0.14;
        headPitch = -0.18;
        headYaw = Math.sin(elapsedSec * 0.75) * 0.08;

        leftShoulderPitch = 0.22;
        leftElbowPitch = 0.35;

        const pour = Math.sin(elapsedSec * 1.2) * 0.1;
        rightShoulderPitch = 0.85 + pour;
        rightShoulderRoll = 0.1;
        rightElbowPitch = 0.48 + pour * 0.5;
        rightForearmWaveZ = -0.25 + pour;
        break;
      }

      case 'jam_music': {
        // Chill, laid-back stretching & nodding to lo-fi beat
        const groove = Math.sin(elapsedSec * 2.2);
        hipsY = 0.71 + Math.abs(groove) * 0.016;
        torsoYaw = groove * 0.11;
        headPitch = Math.sin(elapsedSec * 4.4) * 0.07;
        headRoll = groove * 0.09;

        const stretch = (Math.sin(elapsedSec * 0.65) + 1) * 0.5;
        leftShoulderPitch = 0.45 + stretch * 1.85;
        leftShoulderRoll = -0.22 - stretch * 0.22;
        leftElbowPitch = 0.75 - stretch * 0.42;

        rightShoulderPitch = 0.45 + stretch * 1.85;
        rightShoulderRoll = 0.22 + stretch * 0.22;
        rightElbowPitch = 0.75 - stretch * 0.42;

        leftHipPitch = 0.08;
        rightHipPitch = 0.08;
        leftKneePitch = -0.14;
        rightKneePitch = -0.14;
        break;
      }
    }
  }

  // Blend warm, natural-speed greeting wave on top of any state
  if (wv > 0.001) {
    if (activity === 'coding' && wb < 0.18) {
      chairSwivelYaw = chairSwivelYaw * (1 - wv) + -2.35 * wv;
    }
    const waveShoulderPitch = 2.15;
    const waveShoulderRoll = 0.34;
    const waveElbowPitch = 0.52;
    const waveZ = Math.sin(elapsedSec * 5.6) * 0.32;

    rightShoulderPitch = rightShoulderPitch * (1 - wv) + waveShoulderPitch * wv;
    rightShoulderRoll = rightShoulderRoll * (1 - wv) + waveShoulderRoll * wv;
    rightElbowPitch = rightElbowPitch * (1 - wv) + waveElbowPitch * wv;
    rightForearmWaveZ = rightForearmWaveZ * (1 - wv) + waveZ * wv;
    headYaw = headYaw * (1 - wv) + Math.sin(elapsedSec * 2.2) * 0.08 * wv;
  }

  return {
    hipsY,
    hipsPitch,
    hipsRoll,
    torsoPitch,
    torsoYaw,
    torsoBreathY,
    headYaw,
    headPitch,
    headRoll,
    leftShoulderPitch,
    leftShoulderRoll,
    leftElbowPitch,
    rightShoulderPitch,
    rightShoulderRoll,
    rightElbowPitch,
    rightForearmWaveZ,
    leftHipPitch,
    leftHipRoll,
    leftKneePitch,
    rightHipPitch,
    rightHipRoll,
    rightKneePitch,
    chairSwivelYaw,
    showPhone,
    showScrewdriver,
    showDumbbells,
    showWorkoutMat,
    showDrinkCan,
    showWateringCan,
    showSleepZzz,
    pcPanelOpen,
    fridgeDoorOpen,
    deskTidyPhase,
    workoutSubmode,
  };
}
