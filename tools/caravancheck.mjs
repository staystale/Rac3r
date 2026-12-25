// caravancheck.mjs - a highway road that asks for caravans (the CARAVAN CONVOY run: the traffic
// style Mcaravan) shows them: every few seconds of a legal drive, how many cars near you tow a
// caravan, against the same road without the style.
//   node tools/caravancheck.mjs
const ON = '&towing=1&towtraffic=1&stylemix=1';
globalThis.location = { search: '?' + ON.slice(1) };
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../src/vehicle.ts');
const L = await import('../src/lab.ts');
const hw = await import('../src/highway.ts');
const { createAIDriver } = await import('../src/ai/circuit.ts');
const { aiTraits } = await import('../src/ai/traits.ts');
const { clampWorld } = await import('../src/world/crossings.ts');
const { createTraffic } = await import('../src/traffic.ts');
const { trafficStyleOf } = await import('../src/ai/trafficStyle.ts');
const { lcg } = await import('../src/core/random.ts');
const { MOODS } = await import('../src/story/highwayrun.ts');
const DRIVE_S = 120, LOOK_S = 5, NEAR_M = 200, SPEED_MPS = 31;

/** Drives a road with a style and looks round now and then. */
function drive(road, names, seed) {
  hw.addHighwayLevel();
  L.setLevel('highway');
  const level = L.LEVEL;
  level.seed = seed;
  level.roadType = null;
  hw.setHighwayPreset(level, road, 'countryside');
  hw.resetHighway(level);
  const traffic = createTraffic({ rnd: lcg(seed) }), you = makeCar('hatch-rwd');
  traffic.reset(level, 1, trafficStyleOf(names));
  reset(you, level.spawn.x, level.spawn.y, level.spawn.heading);
  const driver = createAIDriver(level, aiTraits(1, 0, 1)), seen = new Set();
  let looks = 0, caravans = 0, cars = 0;
  for (let i = 0; i < DRIVE_S / DT; i++) {
    const input = { ...driver.drive(you, DT, { cars: traffic.cars, vMax: SPEED_MPS, lap: 1,
      laps: 99 }) };
    if (Math.hypot(you.vx, you.vy) > SPEED_MPS) input.throttle = 0;
    clampWorld(you, DT);
    L.applyGround(you, DT);
    step(you, input, DT);
    hw.stepHighway(level, you);
    traffic.step(DT, { player: you, others: [] });
    if (i % Math.round(LOOK_S / DT)) continue;
    looks++;
    for (const slot of traffic.list) {
      if (slot.parked || Math.hypot(slot.car.x - you.x, slot.car.y - you.y) > NEAR_M) continue;
      cars++;
      if (!slot.tow || !/caravan/.test(JSON.stringify(slot.car.trailer?.spec?.id ?? ''))) continue;
      caravans++;
      seen.add(slot.car);
    }
  }
  return { near: caravans / looks, cars: cars / looks, met: seen.size };
}

const convoy = MOODS.find((mood) => mood.name === 'CARAVAN CONVOY').style;
let bad = 0;
for (const road of ['motorway', 'interstate', 'dual', 'walled', 'twisty']) {
  const was = drive(road, 'Dslow', 4242), now = drive(road, convoy, 4242);
  console.log(`${road}: caravans near you ${was.near.toFixed(1)} -> ${now.near.toFixed(1)}, `
    + `different ones in 2 min ${was.met} -> ${now.met}, cars near you ${was.cars.toFixed(1)} -> `
    + now.cars.toFixed(1));
  if (now.met < 1) { bad++; console.log('FAIL no caravan on ' + road); }
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
