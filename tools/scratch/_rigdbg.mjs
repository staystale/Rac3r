import { makeCar, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { carContact } from '../../src/contact.ts';
H.addHighwayLevel();
let r = 4242 + 6 * 7; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
const preset = process.env.PRESET || 'walled';
const lv = H.createHighway(4242 + preset.length * 7, preset); lv.id = 'tf-m'; L.LEVELS.push(lv); L.setLevel(lv.id);
const me = makeCar('saloon-rwd'), tr = createTraffic({ rnd });
let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s;
const C = H.laneGeo(lv._cfg).centres;
const place = (v) => { const p = H.roadPose(lv, pS, C[0]); me.x = p.x; me.y = p.y; me.heading = p.h; me.vx = Math.cos(p.h) * v; me.vy = Math.sin(p.h) * v; };
place(0); H.stepHighway(lv, me); tr.reset(lv, 1);
const vis = (x, y, s) => s - pS > -35 && s - pS < 100;
let orphans = 0, first = null, steps = 0;
const pairs = {}, firstPair = {};
const isTrailerBody = (c) => c.spec && c.spec.id && /scanyah|volvoh/.test(c.spec.id) === false && c.spec.fullBox;
for (let t = 0; t < 25; t += PHYSICS_STEP_SECONDS) {
  pS += 38 * PHYSICS_STEP_SECONDS; place(38);
  H.stepHighway(lv, me);
  tr.step(PHYSICS_STEP_SECONDS, { player: me, others: [], visible: vis });
  const held = new Set(); for (const slot of tr.list) if (!slot.parked && slot.car.trailer) held.add(slot.car.trailer);
  for (const car of tr.cars) if (car.spec && car.spec.fullBox && !held.has(car)) { orphans++; if (!first) first = { t: +t.toFixed(2), n: tr.list.filter((slot) => slot.rig).length, parked: tr.list.filter((slot) => slot.rig && slot.parked).length }; }
  const kind = (c) => (c.spec.fullBox ? 'TRL' : tr.list.find((s) => s.car === c)?.rig ? 'RIG' : 'car');
  const cs = tr.cars;
  for (let i = 0; i < cs.length; i++) for (let k = i + 1; k < cs.length; k++) {
    if (cs[i].trailer === cs[k] || cs[k].trailer === cs[i]) continue;
    if (carContact(cs[i], cs[k])) { const key = kind(cs[i]) + '-' + kind(cs[k]); pairs[key] = (pairs[key] || 0) + 1; if (!firstPair[key]) firstPair[key] = { t: +t.toFixed(2), ia: Math.hypot(cs[i].vx, cs[i].vy).toFixed(1), ib: Math.hypot(cs[k].vx, cs[k].vy).toFixed(1), dx: (cs[i].x - cs[k].x).toFixed(1), dy: (cs[i].y - cs[k].y).toFixed(1), headA: cs[i].heading.toFixed(2), headB: cs[k].heading.toFixed(2) }; }
  }
  steps++;
}
console.log('PAIRS', JSON.stringify(pairs), JSON.stringify(firstPair));
console.log('preset', preset, 'orphan trailer-steps', orphans, 'of', steps, 'first', JSON.stringify(first), JSON.stringify(tr.stats()));
