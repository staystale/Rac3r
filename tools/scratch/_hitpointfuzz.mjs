// _hitpointfuzz.mjs - random hits (scratch): no hit may add energy, lose momentum or give a bad
// number; and its cost. HITPOINT=1 node tools/scratch/_hitpointfuzz.mjs
import { carContact } from '../../src/contact.ts';
let state = 12345; const rnd = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
const make = (far) => { const big = rnd() < 0.2; const len = big ? 13.6 : 3 + rnd() * 2, wid = big ? 2.55 : 1.6 + rnd() * 0.4;
  return { x: far + rnd() * 8, y: far + rnd() * 8, heading: rnd() * 6.283 * (rnd() < 0.8 ? 1 : 0), vx: rnd() * 60 - 30, vy: rnd() * 60 - 30, yawRate: rnd() * 4 - 2,
    spec: { len, wid, mass: big ? 20000 : 700 + rnd() * 1500 } }; };
const energy = (car) => 0.5 * car.spec.mass * (car.vx ** 2 + car.vy ** 2) + 0.5 * car.spec.mass * (car.spec.len ** 2 + car.spec.wid ** 2) / 12 * car.yawRate ** 2;
let hits = 0, gained = 0, worst = 0, bad = 0, lost = 0, maxTurn = 0;
for (let i = 0; i < 300000; i++) { const far = i % 2 ? 20000 : 0, one = make(far), two = make(far), was = energy(one) + energy(two),
    px = one.spec.mass * one.vx + two.spec.mass * two.vx, yaw = one.yawRate;
  if (!carContact(one, two)) continue; hits++;
  const now = energy(one) + energy(two); if (now > was * 1.0001) { gained++; worst = Math.max(worst, now / was - 1); }
  if (!Number.isFinite(now + one.x + two.x)) bad++;
  if (Math.abs(one.spec.mass * one.vx + two.spec.mass * two.vx - px) > 1e-3 * Math.abs(px) + 1) lost++;
  maxTurn = Math.max(maxTurn, Math.abs(one.yawRate - yaw)); }
const pairs = Array.from({ length: 2000 }, () => [make(0), make(0)]); const start = performance.now(); let done = 0;
for (let k = 0; k < 300; k++) for (const [one, two] of pairs) if (carContact({ ...one }, { ...two })) done++;
console.log(JSON.stringify({ hits, bad, lost, gained, worstGainPct: +(worst * 100).toFixed(2), maxTurnRad: +maxTurn.toFixed(1), usPerHit: +((performance.now() - start) * 1000 / done).toFixed(2) }));
