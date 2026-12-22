// testgroundsdrive.mjs - DRIVE INTO EVERY KIND of the grown Surface Bowling Alley (?testgrounds2)
// and prove it is a collidable thing: a hatch at 20 m/s from 4 m before the first object of the
// kind, on its own lane, alone, for 1.5 s of the game's own steps (ground, vehicle, objects). Contact =
// an object of the kind moved, broke or the car lost speed. Fails on a kind with no contact.
// node tools/testgroundsdrive.mjs
process.env.TESTGROUNDS2 = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import('../src/vehicle.ts');
const L = await import('../src/lab.ts');
const { createCones } = await import('../src/cones.ts');

// m: a container is a 12 m box along the lane: the car starts clear of its west end
const LONG_RUN_UP_M = { container: 11 };
const RUN_UP_M = 4, SPEED_MPS = 20, SECONDS = 1.5;
L.setLevel('bowling-alley');
const kinds = [...new Set(L.LEVEL.cones.map((obj) => obj.kind || 'cone'))];
const failed = [];
// m an object stands off its lane's centre line (lanes are 14 m apart from y 296)
const LANE_Y0 = 296, LANE_PITCH = 14;
const offLine = (obj) =>
  Math.abs(obj.y - (LANE_Y0 + LANE_PITCH * Math.round((obj.y - LANE_Y0) / LANE_PITCH)));
/**
 * One run into the first object of a kind.
 * @param first the object aimed at
 * @param withObjects false: the lane's objects are taken away (the control run)
 * @return the speed the car lost over the run, and the objects of the kind that moved
 */
function drive(first, withObjects) {
  const cones = createCones();
  let standing = [];
  // only the kind under test stands in the lane (the lane's other kinds would be hit first)
  standing = withObjects ? cones.list.filter((obj) => obj.kind === first.kind) : [];
  cones.list.length = 0;
  cones.list.push(...standing);
  const car = makeCar('hatch-rwd');
  reset(car, first.x - (LONG_RUN_UP_M[first.kind] ?? RUN_UP_M), first.y, 0);
  car.vx = SPEED_MPS;
  for (let i = 0; i < SECONDS / PHYSICS_STEP_SECONDS; i++) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, { throttle: 0, brake: 0, steer: 0 }, PHYSICS_STEP_SECONDS);
    cones.step(car, PHYSICS_STEP_SECONDS);
  }
  // touched: it moved, took a hit, changed into its broken kind, or was taken out of the list
  const touched = (obj) => obj.moved || obj.hitCount > 0 || obj.kind !== first.kind
    || !cones.list.includes(obj);
  const moved = standing.filter(touched).length;
  return { lost: SPEED_MPS - Math.hypot(car.vx, car.vy), moved };
}
// contact: an object of the kind moved, or the car lost clearly more speed than on the same lane
// with its objects taken away (a soft lane slows a car anyway)
const EXTRA_LOST_MPS = 0.5, MAX_TRIES = 8;
for (const kind of kinds) {
  // the object of the kind nearest the lane line, west-most: the car is aimed straight at it
  const first = L.LEVEL.cones.filter((obj) => (obj.kind || 'cone') === kind)
    .sort((one, two) => (offLine(one) - offLine(two)) || one.x - two.x)[0];
  // (a stone may be driven over, by the game's own chance: tried again, up to MAX_TRIES times)
  let test = drive(first, true), tries = 1;
  while (!test.moved && tries < MAX_TRIES) { test = drive(first, true); tries++; }
  const control = drive(first, false);
  const extra = test.lost - control.lost;
  const hit = test.moved > 0 || extra > EXTRA_LOST_MPS;
  console.log(`${hit ? 'ok  ' : 'FAIL'} ${kind.padEnd(13)} touched ${String(test.moved).padStart(2)}, `
    + `car lost ${test.lost.toFixed(2)} m/s (${control.lost.toFixed(2)} on the bare lane)`
    + (tries > 1 ? `, ${tries} tries` : ''));
  if (!hit) failed.push(kind);
}
console.log(failed.length ? `testgroundsdrive: ${failed.length} FAIL (${failed.join(', ')})`
  : `testgroundsdrive: OK, contact with all ${kinds.length} kinds`);
process.exit(failed.length ? 1 : 0);
