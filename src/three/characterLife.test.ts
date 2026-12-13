import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTER_ACTIVITIES,
  CHARACTER_ACTIVITY_ORDER,
  buildRoomWalkWaypoints,
  computeFacingYaw,
  computeFullCharacterPose,
  computeWalkDurationSec,
  isInsideBedFootprint,
  pickNextActivity,
  sampleWalkPath,
  shortestAngleDelta,
} from './characterLife';

test('CHARACTER_ACTIVITIES covers all 10 distinct routines with relaxed long auto durations (>= 30s)', () => {
  assert.equal(CHARACTER_ACTIVITY_ORDER.length, 10);
  for (const id of CHARACTER_ACTIVITY_ORDER) {
    const def = CHARACTER_ACTIVITIES[id];
    assert.ok(def.label.length > 0);
    assert.ok(def.statusText.length > 0);
    assert.ok(def.durationSec >= 30, `Expected long calm auto duration for ${id}`);
    assert.ok(def.station.x >= -2.5 && def.station.x <= 2.5);
    assert.ok(def.station.z >= -1.8 && def.station.z <= 1.8);
  }
});

test('pickNextActivity never immediately repeats the current activity', () => {
  for (const id of CHARACTER_ACTIVITY_ORDER) {
    for (let step = 0; step < CHARACTER_ACTIVITY_ORDER.length; step++) {
      const next = pickNextActivity(id, step);
      assert.notEqual(next, id);
    }
  }
});

test('computeFacingYaw aligns local -Z cleanly toward target direction', () => {
  assert.ok(Math.abs(computeFacingYaw(0, 0, 0, -1)) < 1e-6);
  assert.ok(Math.abs(computeFacingYaw(0, 0, 1, 0) - -Math.PI / 2) < 1e-6);
  assert.ok(Math.abs(shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1) - 0.2) < 1e-5);
});

test('bed entry and exit paths never walk horizontally through the bed frame and lift smoothly over mattress', () => {
  const bedToBed = buildRoomWalkWaypoints('bed_sleep', 'bed_phone');
  assert.equal(bedToBed.length, 1);

  const deskToBed = buildRoomWalkWaypoints('coding', 'bed_relax');
  assert.ok(deskToBed.length >= 4);

  // Verify every floor waypoint stays strictly outside the bed frame footprint
  for (const wp of deskToBed) {
    if (wp.kind === 'floor') {
      assert.equal(
        isInsideBedFootprint(wp.x, wp.z),
        false,
        `Floor waypoint (${wp.x}, ${wp.z}) must stay outside bed frame`
      );
    }
  }

  // Sample 40 steps across desk -> bed: whenever inside bed footprint while moving, character must be lifted over mattress (bedMountBlend > 0)
  let sawBedLift = false;
  for (let i = 1; i < 40; i++) {
    const sample = sampleWalkPath(deskToBed, i / 40, -Math.PI / 2);
    if (isInsideBedFootprint(sample.x, sample.z)) {
      assert.ok(
        sample.bedMountBlend > 0 && sample.y > 0,
        'Character entering bed footprint must arc cleanly above mattress height'
      );
      sawBedLift = true;
    }
  }
  assert.equal(sawBedLift, true);

  // Starting walk from chair toward bed must immediately stand upright (never lie flat in chair!)
  for (const earlyU of [0.01, 0.05]) {
    const startSample = sampleWalkPath(deskToBed, earlyU, -Math.PI / 2);
    assert.equal(startSample.isMoving, true);
    assert.ok(startSample.walkBlend > 0.18);
    const startPose = computeFullCharacterPose(
      'bed_sleep',
      1.0,
      0,
      startSample.walkBlend,
      0,
      'coding',
      startSample.bedMountBlend
    );
    assert.equal(startPose.hipsPitch, 0);
  }

  // Calm normal walk duration should take several seconds, not a quick sprint
  const walkSec = computeWalkDurationSec(deskToBed);
  assert.ok(walkSec >= 3.0 && walkSec <= 5.5);

  const arrived = sampleWalkPath(deskToBed, 1.0, -Math.PI / 2);
  assert.equal(arrived.isMoving, false);
  assert.equal(arrived.y, 0);
  assert.ok(Math.abs(arrived.x - CHARACTER_ACTIVITIES.bed_relax.station.x) < 1e-6);
});

test('computeFullCharacterPose produces distinct anatomical poses and prop visibility per activity', () => {
  const coding = computeFullCharacterPose('coding', 1.2, 1.2, 0, 0, 'coding');
  assert.ok(coding.leftHipPitch > 1.2 && coding.leftKneePitch < -1.2);
  assert.ok(coding.leftShoulderPitch > 0.4 && coding.rightShoulderPitch > 0.4);
  assert.equal(coding.showPhone, false);

  const sleeping = computeFullCharacterPose('bed_sleep', 2.0, 2.0, 0, 0, 'coding');
  assert.ok(Math.abs(sleeping.hipsPitch - Math.PI / 2) < 0.05);
  assert.equal(sleeping.showSleepZzz, true);
  assert.equal(sleeping.showPhone, false);

  const phoneBed = computeFullCharacterPose('bed_phone', 2.0, 2.0, 0, 0, 'coding');
  assert.ok(Math.abs(phoneBed.hipsPitch - Math.PI / 2) < 0.05);
  assert.equal(phoneBed.showPhone, true);
  assert.ok(phoneBed.rightShoulderPitch > 0.9);

  const relaxBed = computeFullCharacterPose('bed_relax', 2.0, 2.0, 0, 0, 'coding');
  assert.equal(relaxBed.showPhone, false);
  assert.ok(relaxBed.leftShoulderPitch > 2.2);
  assert.ok(relaxBed.rightHipPitch > 0.7 && relaxBed.rightKneePitch < -1.2);

  const pushup = computeFullCharacterPose('workout', 1.0, 5.0, 0, 0, 'coding');
  assert.equal(pushup.showWorkoutMat, true);
  assert.equal(pushup.workoutSubmode, 'pushup');
  assert.ok(pushup.hipsPitch < -1.1);

  const dumbbell = computeFullCharacterPose('workout', 22.0, 22.0, 0, 0, 'coding');
  assert.equal(dumbbell.workoutSubmode, 'dumbbell');
  assert.equal(dumbbell.showDumbbells, true);

  const pcRepair = computeFullCharacterPose('repair_pc', 2.0, 2.0, 0, 0, 'coding');
  assert.equal(pcRepair.showScrewdriver, true);
  assert.equal(pcRepair.pcPanelOpen, 1);

  const fridge = computeFullCharacterPose('coffee_fridge', 2.0, 2.0, 0, 0, 'coding');
  assert.equal(fridge.showDrinkCan, true);
  assert.equal(fridge.fridgeDoorOpen, 1);

  const plant = computeFullCharacterPose('care_plant', 2.0, 2.0, 0, 0, 'coding');
  assert.equal(plant.showWateringCan, true);

  const mounting = computeFullCharacterPose('bed_sleep', 1.0, 0, 0, 0, 'coding', 0.8);
  assert.ok(mounting.leftHipPitch > 1.0 && mounting.leftKneePitch < -1.0);
});
