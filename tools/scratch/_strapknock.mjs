// _strapknock.mjs - REAL CAR KNOCKS ON A LOADED TRANSPORTER (scratch; node, env CARGO=1 CARGOMORE=1
// CARGOLOOSE=1 STRAPWEAR=1): a striker car is driven into the trailer of a Scanyah rig at rest, through
// the game's own contact.ts carContacts and damage.ts hit(), as game/sim.ts runs them. Per knock: the
// trailer's own speed change (what loadHit reads), the striker's, its mass; then the knocks until the
// first piece frees (over seeds) and the lowest strap after 20 light taps.
// node tools/scratch/_strapknock.mjs [seeds] [strikerId]
import { makeCar, reset } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { hit } from '../../src/damage.ts';
import { carContacts } from '../../src/contact.ts';

const SEEDS = Number(process.argv[2] || 12), STRIKER = process.argv[3] || 'hatch-rwd';
const KMH = (v) => v / 3.6;
L.setLevel('lab');
function seeded(seed) { let s = seed * 2654435761 >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function rig() {
  const car = makeCar('scanyah-r450');
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  car.trailerChoice = 'transporter-loaded';
  attachTrailer(car);
  car.trailer.load.carsOk = true;
  return car.trailer;
}
const gone = (tr) => tr.load.pieces.filter((p) => !p.aboard || p.strap <= 0).length;
// one knock; returns { dvT (max step), dvS (max step), mass }
function knock(tr, kmh, rnd, side, id = STRIKER) {
  const st = makeCar(id);
  const h = tr.heading + (side ? Math.PI / 2 : 0), c = Math.cos(h), s = Math.sin(h);
  const reach = side ? tr.spec.wid / 2 : tr.spec.len / 2;
  const gap = reach + st.spec.len * 0.48 + 0.3;
  const sx = tr.x - Math.cos(h) * gap + (side ? 0 : 0), sy = tr.y - Math.sin(h) * gap;
  reset(st, sx, sy, h);
  st.vx = c * KMH(kmh); st.vy = s * KMH(kmh);
  tr.vx = 0; tr.vy = 0; tr.yawRate = 0;
  let dvT = 0, dvS = 0;
  for (let n = 0; n < 90; n++) {
    st.x += st.vx / 120; st.y += st.vy / 120;
    const t0 = [tr.vx, tr.vy], s0 = [st.vx, st.vy];
    carContacts([tr, st]);
    dvT = Math.max(dvT, Math.hypot(tr.vx - t0[0], tr.vy - t0[1]));
    dvS = Math.max(dvS, Math.hypot(st.vx - s0[0], st.vy - s0[1]));
    hit(tr, t0[0], t0[1], 1 / 120, rnd); hit(st, s0[0], s0[1], 1 / 120, rnd);
    tr.vx = 0; tr.vy = 0; tr.yawRate = 0;
  }
  return { dvT, dvS, mass: st.spec.mass };
}
const out = [];
for (const side of [false, true]) {
  const name = side ? 'side' : 'rear';
  for (const kmh of [10, 20, 30, 50]) {
    const tr = rig(), k = knock(tr, kmh, seeded(1), side);
    out.push(`${name} ${kmh} km/h: trailer dv ${k.dvT.toFixed(3)} m/s (${(k.dvT * 3.6).toFixed(2)} km/h), striker dv ${k.dvS.toFixed(2)} m/s, mass ${k.mass} kg, min strap ${Math.min(...tr.load.pieces.map((p) => p.strap)).toFixed(3)}, freed ${gone(tr)}`);
  }
  for (const kmh of [15, 20, 30]) {
    const firsts = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const tr = rig(), rnd = seeded(seed); let first = 41;
      for (let n = 1; n <= 40; n++) { knock(tr, kmh, rnd, side); if (gone(tr)) { first = n; break; } }
      firsts.push(first);
    }
    firsts.sort((a, b) => a - b);
    out.push(`repeat ${name} ${kmh} km/h: knocks to first car freed: min ${firsts[0]} median ${firsts[SEEDS >> 1]} max ${firsts[SEEDS - 1]} (41 = none in 40)`);
  }
}
for (const kmh of [4, 6, 8]) {
  const tr = rig(), rnd = seeded(7);
  for (let n = 0; n < 20; n++) knock(tr, kmh, rnd, n % 2 === 1);
  out.push(`taps 20 x ${kmh} km/h: min strap ${Math.min(...tr.load.pieces.map((p) => p.strap)).toFixed(3)}, freed ${gone(tr)}`);
}
console.log(`striker ${STRIKER} strapwear=${process.env.STRAPWEAR === '1' ? 'ON' : 'off'}\n` + out.join('\n'));
