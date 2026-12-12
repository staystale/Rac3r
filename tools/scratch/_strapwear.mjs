// _strapwear.mjs - STRAP WEAR BY CONTROLLED KNOCKS (scratch; node, env CARGO=1 CARGOMORE=1 CARGOLOOSE=1,
// STRAPWEAR=1 for the switch): a loaded trailer behind a Scanyah on the Lab is given a velocity change
// (a car hitting its rear, or its side) through the game's own damage.ts hit(), so loadHit runs as in play.
// Per case over N seeds: the hits until the first strap goes, the pieces freed, the strap values.
// node tools/scratch/_strapwear.mjs <trailer> [seeds]   (trailer: transporter-loaded, flatbed-pallets, curtain)
import { makeCar, reset } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { hit } from '../../src/damage.ts';

const [choice = 'transporter-loaded', seedsArg = '20'] = process.argv.slice(2);
const SEEDS = Number(seedsArg), KMH = (value) => value / 3.6;
L.setLevel('lab');
function seeded(seed) { let s = seed * 2654435761 >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function rig() {
  const car = makeCar('scanyah-r450');
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  car.trailerChoice = choice === 'curtain' ? undefined : choice;
  attachTrailer(car);
  car.trailer.load.carsOk = true;
  return car.trailer;
}
// one knock: the trailer, at rest, gains `kmh` of speed from behind (or from the side)
function knock(tr, kmh, rnd, side) {
  const dv = KMH(kmh), h = tr.heading + (side ? Math.PI / 2 : 0);
  tr.vx = Math.cos(h) * dv; tr.vy = Math.sin(h) * dv;
  hit(tr, 0, 0, 1 / 120, rnd);
  tr.vx = 0; tr.vy = 0;
}
const gone = (tr) => tr.load.pieces.map((p, i) => (!p.aboard || p.strap <= 0 ? i : -1)).filter((i) => i >= 0);
const straps = (tr) => tr.load.pieces.map((p) => p.strap.toFixed(2)).join(' ');
const out = [];
for (const side of [false, true]) {
  const sideName = side ? 'side' : 'rear';
  // single hits
  for (const kmh of [10, 15, 20, 25, 30]) {
    let freedSum = 0, minStrapSum = 0; const which = {};
    for (let seed = 1; seed <= SEEDS; seed++) {
      const tr = rig(); knock(tr, kmh, seeded(seed), side);
      const g = gone(tr); freedSum += g.length;
      minStrapSum += Math.min(...tr.load.pieces.map((p) => p.strap));
      for (const i of g) which[i] = (which[i] || 0) + 1;
      if (seed === 1) out.push(`  [${sideName} ${kmh} km/h seed1 straps: ${straps(tr)}]`);
    }
    out.push(`single ${sideName} ${kmh} km/h: freed mean ${(freedSum / SEEDS).toFixed(2)}/${rig().load.pieces.length}, min strap mean ${(minStrapSum / SEEDS).toFixed(2)}, freed by piece ${JSON.stringify(which)}`);
  }
  // repeated knocks
  for (const kmh of [12, 13.5, 15]) {
    const firsts = [], freedAfter = [], which = {}; let trace = '';
    for (let seed = 1; seed <= SEEDS; seed++) {
      const tr = rig(); const rnd = seeded(seed); let first = null;
      for (let n = 1; n <= 30; n++) {
        knock(tr, kmh, rnd, side);
        if (first === null && gone(tr).length) { first = n; for (const i of gone(tr)) which[i] = (which[i] || 0) + 1; }
        if (seed === 1 && n <= 8) trace += `\n    hit ${n}: ${straps(tr)}`;
        if (n === 10) freedAfter.push(gone(tr).length);
      }
      firsts.push(first === null ? 31 : first);
    }
    firsts.sort((a, b) => a - b);
    out.push(`repeat ${sideName} ${kmh} km/h: hits until first piece frees: min ${firsts[0]} median ${firsts[SEEDS >> 1]} max ${firsts[SEEDS - 1]} (31 = none in 30); freed after 10 hits mean ${(freedAfter.reduce((a, b) => a + b, 0) / SEEDS).toFixed(2)}; first piece ${JSON.stringify(which)}; straps seed1:${trace}`);
  }
}
console.log(`${choice} strapwear=${process.env.STRAPWEAR === '1' ? 'ON' : 'off'}\n` + out.join('\n'));
// light car taps (km/h): 20 of each in a row on one trailer, the lowest strap afterwards
for (const kmh of [4, 6, 8]) {
  const tr = rig(); const rnd = seeded(7);
  for (let n = 0; n < 20; n++) knock(tr, kmh, rnd, n % 2 === 1);
  console.log(`taps 20 x ${kmh} km/h: min strap ${Math.min(...tr.load.pieces.map((p) => p.strap)).toFixed(3)}, freed ${gone(tr).length}`);
}
