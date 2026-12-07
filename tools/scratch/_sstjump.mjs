// _sstjump.mjs - THE SST RAMPS, measured (scratch): puts a truck on the lap 70 m before each ramp, held to a speed (a pure-
// pursuit line down the lap's middle), over the ramp; reports where it leaves the ground and comes down (m past the lip),
// its airtime, the hardest landing load, its height, and the lateral drift. Landing MUST lie on clear road: compare the
// landing metres with the clear run printed (the road's straight past the lip: where the next bend starts).
//   SST=1 node tools/scratch/_sstjump.mjs [level] [car] [speeds km/h]
// RAMPS below: [lip distance along the lap m, ramp rise m]; ramp length / width as the series' (5.3 m, 8 m wide).
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { prepBumps } from '../../src/world/terrain.ts';
import { smoothOnTrack } from '../../src/world/trackalong.ts';

const levelId = process.argv[2] || 'sst-lalively', carId = process.argv[3] || 'effing-tt';
const speeds = (process.argv[4] || '50,70,90,110,130').split(',').map(Number);
const RAMPS = JSON.parse(process.env.RAMPS || '[[722,0.6]]');
const LEN = Number(process.env.LEN || 5.3), WID = Number(process.env.WID || 8);
L.setLevel(levelId);
const sub = L.LEVEL.subtrack, total = sub.totalDist;
const at = (dist, off = 0) => smoothOnTrack(sub, dist, off);
const bumps = RAMPS.map(([lip, rise]) => {
  const centre = at(lip - LEN / 2), ahead = at(lip - LEN / 2 + 1), back = at(lip - LEN / 2 - 1);
  return { kind: 'ramp', x: +centre.x.toFixed(2), y: +centre.y.toFixed(2),
    rot: +Math.atan2(ahead.y - back.y, ahead.x - back.x).toFixed(3), len: LEN, wid: WID, h: rise };
});
// OWN=1: the level's own SST ramps (any ramp 6 m long and 8 m across) are dropped, so the ramps laid here stand alone
const kept = (L.LEVEL.bumps || []).filter((bump) => !(process.env.OWN && bump.kind === 'ramp' && bump.len === 6 && bump.wid === 8));
L.LEVEL.bumps = prepBumps([...kept, ...bumps]);
if (process.env.PRINT) console.log(JSON.stringify(bumps));
for (const [index, [lip, rise]] of RAMPS.entries()) {
  console.log(`ramp ${index}: lip at ${lip} m (rise ${rise} m), ${carId}`);
  for (const kmh of speeds) {
    const start = lip - Number(process.env.RUN || 70), first = at(start), nextPt = at(start + 1);
    const car = makeCar(carId);
    reset(car, first.x, first.y, Math.atan2(nextPt.y - first.y, nextPt.x - first.x));
    car.vx = Math.cos(car.heading) * kmh / 3.6; car.vy = Math.sin(car.heading) * kmh / 3.6;
    let along = start, time = 0, leave = null, land = null, air = 0, loadWorst = 0, drift = 0, topZ = 0;
    while (along < lip + 120 && time < 20) {
      const speed = Math.hypot(car.vx, car.vy) * 3.6;
      // nearest lap distance (search ahead)
      let best = along, bd = 1e9;
      for (let d = along - 4; d < along + 12; d += 0.5) { const pt = at(d); const dd = Math.hypot(pt.x - car.x, pt.y - car.y); if (dd < bd) { bd = dd; best = d; } }
      along = best;
      const look = at(along + 4 + speed * 0.12);
      const want = Math.atan2(look.y - car.y, look.x - car.x);
      const err = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading));
      const input = { throttle: speed < kmh ? 1 : 0.1, brake: 0, steer: Math.max(-1, Math.min(1, err * 2.2)), handbrake: 0 };
      L.applyGround(car, PHYSICS_STEP_SECONDS);
      step(car, input, PHYSICS_STEP_SECONDS);
      time += PHYSICS_STEP_SECONDS;
      if (car.air > 0 && leave == null && along > lip - 6) leave = along;
      if (leave != null && land == null && car.air === 0 && along > leave + 2) land = along;
      air = Math.max(air, car.air);
      topZ = Math.max(topZ, car.z || 0);
      if (land != null) { loadWorst = Math.max(loadWorst, car.loadK || 0); }
      drift = Math.max(drift, bd);
      if (land != null && along > land + 25) break;
    }
    const past = (dist) => (dist == null ? '-' : (dist - lip).toFixed(1));
    console.log(`  ${String(kmh).padStart(3)} km/h: off ${past(leave)} m, down ${past(land)} m, air ${air.toFixed(2)} s, landing load ${loadWorst.toFixed(2)}, drift ${drift.toFixed(1)} m`);
  }
}
