// _garageslip.mjs - THE SLIP ROAD OUT OF THE DUAL CARRIAGEWAY'S GARAGES (?garageslip): what stands
// on it (barriers, solids), and the cars leaving by it: the speed each joins at, the wait at its
// end, touches near it. OFF=1: the same without the switch. SEEDS=1,2,3 SECS=400 SCENERY=countryside
import { makeCar, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { FIX } from '../../src/core/fixes.ts';
FIX.garageslip = !process.env.OFF;
const { createTraffic } = await import('../../src/traffic.ts');
const { carContact } = await import('../../src/contact.ts');
const { sameLevel } = await import('../../src/world/crossinggeo.ts');
const { bayOut } = await import('../../src/highway/laybys.ts');
H.addHighwayLevel();
let hold = 0, done = 0, sum = 0, touches = 0, least = Infinity, stuck = 0, onSlip = 0, slow = 0;
for (const seed of (process.env.SEEDS || '1,2,3').split(',').map(Number)) {
  let roll = 7 + seed; const rnd = () => ((roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lv = H.createHighway(4242 + seed * 31, 'dual'); lv.id = 'gs' + seed; L.LEVELS.push(lv); L.setLevel(lv.id);
  if (process.env.SCENERY) { H.setHighwayPreset(lv, 'dual', process.env.SCENERY); H.resetHighway(lv); }
  const me = makeCar('saloon-rwd'), tr = createTraffic({ rnd }), left = new Map(), waited = new Set(), checked = new Set();
  let road = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s; const centre = H.laneGeo(lv._cfg).centres[1];
  tr.reset(lv, 1);
  for (let step = 0; step < (+process.env.SECS || 400) / DT; step++) {
    // (90 s parked off the road by each garage, to see its cars out)
    const by = lv.props.find((prop) => prop.kind === 'gasstation' && prop._s - road > 0 && prop._s - road < 40 && !waited.has(prop._s));
    if (by) { waited.add(by._s); hold = 90; }
    hold -= DT; const speed = hold > 0 ? 0 : 22; road += speed * DT;
    const pose = H.roadPose(lv, road, hold > 0 ? -lv._hw.geo.hw - 12 : centre);
    Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * speed, vy: Math.sin(pose.h) * speed });
    H.stepHighway(lv, me); road = H.roadFrame(lv, me.x, me.y, null).s;
    tr.step(DT, { player: me, others: [] });
    if (step % 600 === 0) for (const prop of lv.props) if (prop.kind === 'gasstation' && !checked.has(prop._s) && prop._s < road + 500) {
      checked.add(prop._s);
      for (const item of [...lv.solids, ...lv.props.filter((each) => ['tree', 'rock', 'sign', 'bridge', 'river', 'slipcount', 'board', 'gantry'].includes(each.kind)),
        ...lv.barriers.flatMap((bar) => (bar.pts || []).map(([x, y]) => ({ x, y, kind: 'barrier ' + bar.kind })))]) {
        const frame = H.roadFrame(lv, item.x, item.y, prop._s + 100); if (!frame) continue;
        const past = frame.s - prop._s, out = -frame.off - lv._hw.geo.hw;
        if (past > 20 && past < 187 && out > -0.3 && out < bayOut(lv, frame.s)) { onSlip++; console.log(`  on the slip, seed ${seed} at ${prop._s | 0}+${past | 0}: ${item.kind ?? item.type ?? 'solid'} ${out.toFixed(1)} m out`); }
      }
    }
    if (step % 4) continue;
    for (const slot of tr.list) {
      if (slot.broke?.at != null && slot.broke.out) { const was = left.get(slot.car) ?? { wait: 0 }; if (slot.vAl < 1 && slot.s - slot.broke.at > 60) was.wait += DT * 4; was.v = slot.vAl; was.past = slot.s - slot.broke.at; left.set(slot.car, was); }
      else if (left.has(slot.car)) { const was = left.get(slot.car); left.delete(slot.car); if (was.past < 25) continue; console.log(`  joined ${(was.v * 3.6).toFixed(0)} km/h, ${was.past.toFixed(0)} m past, ${tr.cars.includes(slot.car) ? slot.car.spec.id : "GONE"}${slot.broke ? " still stopping" : ""}, wanting ${(slot.vWant * 3.6).toFixed(0)}`); done++; sum += was.v; least = Math.min(least, was.v); if (was.v < 14) slow++; if (was.wait > 8) stuck++; }
    }
    for (const slot of tr.list) if (slot.broke?.at != null) for (const other of tr.cars) if (other !== slot.car && other !== slot.car.trailer && Math.abs(other.x - slot.car.x) < 12 && sameLevel(other, slot.car) && carContact(slot.car, other)) touches++;
  }
  console.log(`seed ${seed}: ${checked.size} garages, ${(road / 1000).toFixed(1)} km`);
}
console.log(`${FIX.garageslip ? 'SLIP' : 'off '}: ${done} cars joined, at ${(sum / done * 3.6).toFixed(0)} km/h on average, the slowest ${(least * 3.6).toFixed(0)}, ${slow} under 50; ${stuck} waited over 8 s; touches ${touches}; things standing on slips ${onSlip}`);
