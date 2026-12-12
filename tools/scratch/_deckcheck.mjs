// _deckcheck.mjs - THE DECK'S SLIDE, node only (scratch): a transporter's load on a fake trailer driven by a speed profile; reports the
// order pieces leave the deck, when, their exit speed against the trailer's, and the chain knocks. ?cargoloose + ?cargo via env.
// CARGOLOOSE=1 CARGO=1 node --experimental-strip-types tools/scratch/_deckcheck.mjs [scenario]
// scenarios: rollfar (a rolled trailer's angle past a half turn), rearhit (a hit from behind frees the load), climb (a steep hill, all free), brake (all free, hard stop), accel
import { buildLoad, loadHit, stepLoad } from '../../src/physics/cargoloose.ts';
const scenario = process.argv[2] || 'rearhit', cargo = process.argv[3] || 'transporter-loaded';
const dt = 1 / 120;
const spec = { len: 13.6, wid: 2.55, mass: 19400, cg: 1.5, L: 9, cargo };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const body = { x: 0, y: 0, heading: 0, vx: 20, vy: 0, yawRate: 0, spec, roll: null, groundF: 0, groundR: 0 };
body.load = buildLoad(spec); body.load.carsOk = true;
const tractor = { air: 0, zvF: 0, zvR: 0 };
const load = body.load, pieces = load.pieces;
const leave = [], knocks = [];
const label = (p) => p.carId ? `${p.deck[0]}${p.carId.slice(0, 5)}` : `${p.kind}@${p.along.toFixed(1)}`;
const speedAt = (t) => {
  if (scenario === 'brake') return Math.max(0, 25 - 8 * t);
  if (scenario === 'accel') return Math.min(25, 5 * t);
  return 20;
};
if (scenario === 'climb') { body.groundF = 3; body.groundR = 0; for (const p of pieces) p.strap = 0; }
if (scenario === 'brake' || scenario === 'accel') for (const p of pieces) p.strap = 0;
let t = 0, hitDone = false, first = true;
const seen = new Set();
const log = [];
for (let step = 0; step < 120 * 12; step++, t += dt) {
  const before = body.vx;
  if (scenario === 'rearhit') {
    if (t >= 1 && !hitDone) { hitDone = true; body.vx = 20 + 9; loadHit(body, 9, -1, rnd, { vx: before, vy: 0 }); }
  } else if (scenario === 'roll' || scenario === 'rollfar') {
    body.vx = 15;
    if (t >= 1 && !hitDone) { hitDone = true; body.roll = { phase: 'rolling', phi: 0.9, w: 3 }; }
    if (t >= 2) body.roll = { phase: 'side', phi: scenario === 'rollfar' ? 4.71 : 1.55, w: 0 };
  } else if (scenario === 'climb') { body.vx = 8; }
  else body.vx = speedAt(t);
  const strapsBefore = pieces.map((p) => p.strap);
  stepLoad(tractor, body, dt, rnd);
  pieces.forEach((p, i) => { if (strapsBefore[i] > 0 && p.strap < strapsBefore[i] && !seen.has(i) && p.strap >= 0) { /* wear */ } });
  pieces.forEach((p, i) => { if (!p.aboard && !seen.has(i)) { seen.add(i); leave.push({ t: +t.toFixed(2), who: label(p), exit: p.exit, vs: +(p.vs ?? 0).toFixed(2),
    pieceV: +(p.vx).toFixed(2), trailerV: +body.vx.toFixed(2), jump: +(Math.abs(p.vx - body.vx) - Math.abs(p.vs ?? 0)).toFixed(3) }); } });
  if (step % 60 === 0) log.push(`${t.toFixed(1)}s v${body.vx.toFixed(1)} a${load.deck.accel.toFixed(1)} ` + pieces.map((p) => `${label(p)}:${p.aboard ? `${p.strap.toFixed(2)}/${(p.along + p.slide).toFixed(1)}/${(p.vs ?? 0).toFixed(1)}` : 'off'}`).join(' '));
}
console.log(`scenario ${scenario} ${cargo}`);
console.log(log.filter((_, i) => i % 2 === 0).join('\n'));
console.log('LEFT, in order:'); for (const row of leave) console.log(' ', JSON.stringify(row));
console.log('aboard at the end:', pieces.filter((p) => p.aboard).map((p) => `${label(p)}(strap ${p.strap.toFixed(2)})`).join(' ') || 'none');
