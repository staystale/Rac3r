// _rollsounds.mjs - WHAT SOUNDS A ROLL MAKES, per vehicle (scratch; node, the game's own steps: damage.ts hit and hitRoll as
// game/sim.ts runs them). For a car, a tractor alone, and a tractor with each trailer (the cab rolled over, and the trailer
// tipping on its own), counts the crash notes (crashqueue.ts takeCrashes) and the layer notes (takeLayerNotes) the roll made, and
// what the sound picks for each (audiocrash.ts pickCrash / pickLayer). node tools/scratch/_rollsounds.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck, startRoll } from '../../src/roll.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { takeCrashes, takeLayerNotes } from '../../src/crashqueue.ts';
import { pickCrash, pickLayer, crashNearness } from '../../src/audiocrash.ts';
import { rollHeft } from '../../src/audiorollheft.ts';
import { stepTankerLeak } from '../../src/world/tankspill.ts';

const TRAILERS = [undefined, 'curtain', 'flatbed-pipes', 'flatbed-pallets', 'flatbed-container', 'box', 'tanker-fuel', 'tanker-milk',
  'haulage-logs', 'military-tarp', 'transporter-loaded', 'transporter-empty'];
const out = [];
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
Math.random = rnd;

// the level a sound reaches the master at (the pick's gain x the distance law), BEFORE and AFTER ?rollsound
function levels(note, isLayer, you, trailer) {
  const who = isLayer ? note.at : note.car;
  const dist = Math.hypot(who.x - you.x, who.y - you.y);
  const one = (size, isOwn) => {
    const pick = isLayer ? pickLayer(note.material, size) : pickCrash(size, note.kind, note.isWheelHit);
    if (!pick) return { tier: 'silent', level: 0, size };
    return { tier: isLayer ? pick.key : pick.tier, level: pick.gain * (isOwn ? 1 : crashNearness(dist, size)), size };
  };
  const before = one(note.size, who === you);
  const heft = who === you ? rollHeft(you, trailer && rolling(trailer) ? trailer : null) : rollHeft(who);
  const after = one(isLayer && note.material !== 'roll' ? note.size : note.size * heft, who === you || who === trailer);
  return { before, after, dist };
}
function summarise(label, notes) {
  const rows = [];
  for (const [list, isLayer] of [[notes.layers, true], [notes.crashes, false]]) {
    const kind = isLayer ? 'crunch' : 'impact';
    const all = list.map((note) => levels(note, isLayer, notes.you, notes.trailer));
    if (!all.length) { rows.push(kind + ' none'); continue; }
    const top = (key) => all.reduce((best, row) => (row[key].level > best.level ? row[key] : best), all[0][key]);
    const b = top('before'), a = top('after');
    rows.push(`${kind} x${all.length}: ${b.tier}@${b.size.toFixed(1)} ${b.level.toFixed(2)} -> ${a.tier}@${a.size.toFixed(1)} ${a.level.toFixed(2)}`);
  }
  out.push({ label, rows });
}

function runOne(carId, choice, how) {
  const car = makeCar(carId);
  reset(car, 0, 0, 0);
  const isTractor = carId !== 'hatch-rwd';
  if (isTractor) car.trailerChoice = choice ?? 'none';
  if (isTractor && choice) attachTrailer(car); else if (isTractor) car.trailer = null;
  car.surface = SURFACES.tarmac;
  const trailer = isTractor ? car.trailer : null;
  if (trailer) { trailer.surface = SURFACES.tarmac; trailer.isTrailerBody = true; }
  takeCrashes(); takeLayerNotes();
  const notes = { layers: [], crashes: [], tipped: false, cabRolled: false, trailerRolled: false, you: car, trailer };
  let time = 0, started = false, easeFrom = null;
  const speed0 = isTractor ? 18 : 28;
  car.vx = speed0; car.t && (car.t.vLong = speed0);
  if (trailer) { trailer.vx = speed0; }
  while (time < 14) {
    car.surface = SURFACES.tarmac; if (trailer) trailer.surface = SURFACES.tarmac;
    const v0x = trailer ? trailer.vx : 0, v0y = trailer ? trailer.vy : 0;
    if (how === 'cab' && !started && time > 1) { startRoll(car, 1, 12); started = true; }
    if (trailer && trailer.roll) easeFrom ??= time;
    const input = { steer: how === 'trailer' ? 0.3 : 0, throttle: easeFrom !== null ? 0 : (car.t.vLong < (how === 'trailer' ? 6 + 0.6 * time : speed0) ? 1 : 0.3), brake: 0, handbrake: 0, reverse: 0 };
    const pv0x = car.vx, pv0y = car.vy;
    if (rolling(car)) stepRoll(car, dt, (kind, side, weight) => hitRoll(car, kind, side, weight));
    else { step(car, input, dt); tripCheck(car, dt, () => 0); stepTipping(car, dt); }
    hit(car, pv0x, pv0y);
    if (trailer) {
      hit(trailer, v0x, v0y);
      stepTankerLeak(trailer, dt);
      stepRigRoll(car, trailer, { vx: v0x, vy: v0y }, () => stepTrailer(car, input.brake, dt),
        (body) => stepRoll(body, dt, (kind, side, weight) => hitRoll(body, kind, side, weight)), dt);
      if (trailer.roll?.phase === 'tipping') notes.tipped = true;
      if (rolling(trailer)) notes.trailerRolled = true;
    }
    if (rolling(car)) notes.cabRolled = true;
    notes.layers.push(...takeLayerNotes());
    notes.crashes.push(...takeCrashes());
    time += dt;
    if (how === 'trailer' && !trailer) break;
    if ((how === 'cab' && started && time > 12) || (how === 'trailer' && notes.trailerRolled && time > 12)) break;
  }
  summarise(`${carId} ${choice ?? 'no trailer'} [${how}]`, notes);
}

runOne('hatch-rwd', undefined, 'cab');
for (const id of ['scanyah-r450', 'volvoh-fh460']) {
  runOne(id, undefined, 'cab');
  for (const choice of TRAILERS.slice(1)) { runOne(id, choice, 'cab'); runOne(id, choice, 'trailer'); }
}
for (const row of out) console.log(row.label.padEnd(40), row.rows.join(' | '));
