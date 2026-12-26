// aifieldcheck.mjs — a whole FIELD of racing AI, node only, full contact (contact.ts), from a standing grid laid out like main.ts spawnAI:
// per car its persona, laps done, best lap; for the field: contact-seconds (time any pair is touching), contact EVENTS (new touches),
// overtakes (order changes on track), stuck resets, seconds off the road. Difficulty and seed decide the mix.
// node tools/aifieldcheck.mjs [level] [car] [diff 0-4] [n 1-6] [seed] [laps]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { lapReadOf } from '../lib/lapread.mjs';
import { carContact } from '../../src/contact.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { sameLevel } from '../../src/world/crossinggeo.ts';
import { wakeStep } from '../../src/physics/wake.ts';
import { hit, repair, tooInjured } from '../../src/damage.ts';
import { firstFree, lapStepBack } from '../../src/game/resetspot.ts';
import { clearOfUnder } from '../../src/world/trackunder.ts';
import { RESET_BACK, RESET_ANG } from '../../src/game/session.ts';   // DMG=1: damage on, as main.ts
const DMG = !!process.env.DMG;
const { createAIDriver } = await import(process.env.AINEXT ? '../../src/ai/circuit.next.js' : '../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');   // AINEXT=1: test a patch before it goes live
for (const k of ['SB', 'SG']) if (process.env[k] != null) globalThis['__' + k] = +process.env[k];
if (process.env.NOATK) globalThis.__NOATK = 1; if (process.env.NOCOV) globalThis.__NOCOV = 1;
const [lv = 'thruston', carId = 'hatch-rwd', d = '2', nArg = '6', seedArg = '7', lapsArg = '3'] = process.argv.slice(2);
let N = +nArg, LAPS = +lapsArg, seed = +seedArg;
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
import { rampTune } from '../../src/story/careerramp.ts';
import { tuneOf } from '../../src/ai/tune.ts';
import { EVENTS, poolOf, specOf } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
import { startSlotByRep } from '../../src/story/gridplace.ts';
import { payoutOf } from '../../src/story/payout.ts';
import { frontOf, frontClimbAt } from '../../src/story/frontrunners.ts';
import { frontLevelsFor } from '../../src/game/aiupgrades.ts';
import { heatOf, rivalDialsOfField } from '../../src/story/rivalmix2.ts';
import { stockLevels, levelMods, faultMods } from '../../src/carlevels.ts';
import { roadIdOf } from '../../src/raceversions.ts';
import { lcg } from '../../src/core/random.ts';
// n25-evrace.mjs: a Story event race with a STAND-IN PLAYER among the field's rivals.
// env: EVENT, REP, SEASON, FRONT=1 (?frontrunners) | 0 (today), PLAYER=new|decent|quick, PCAR=stock|top, PCARID
const EV = EVENTS.find((e) => e.id === process.env.EVENT), REP = +(process.env.REP || 0), SEASON = +(process.env.SEASON || 0);
const FRONT_ON = process.env.FRONT === '1', PLAYER = process.env.PLAYER || 'decent', PCARID = process.env.PCARID || 'pugoat-106';
const PERSONA_SEED = 4;   // a fixed persona (balanced) for every stand-in: the three differ only by their difficulty
const RIV = N - 1, PDIFF = { new: 1, decent: 2, quick: 4 }[PLAYER];
const pool = poolOf(EV).filter((c) => roadIdOf(c) !== roadIdOf(PCARID)), rnd0 = lcg(seed >>> 0);
let ids = []; while (ids.length < RIV) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd0() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } ids.push(...deck); } ids = ids.slice(0, RIV);
const PSLOT = startSlotByRep('lower', REP, RIV, seed);
const MIX2 = process.env.RIVALMIX2 === '1';   // ?rivalmix2: the rep mix, the heat, folk upgrades, FRONTSTEPS=n overrides the extra levels
const front = FRONT_ON ? frontOf(EV, SEASON, process.env.NOAROUND ? undefined : PSLOT, MIX2 ? REP : undefined) : null;
if (front && MIX2 && process.env.FRONTSTEPS) front.steps = +process.env.FRONTSTEPS;
if (front) { const quick = front.quick.filter((c) => roadIdOf(c) !== roadIdOf(PCARID)); front.slots.forEach((slot, o) => { if (quick.length && slot < RIV) ids[slot] = quick[front.pick[o] % quick.length]; }); }
let tune = rampTune(+d, REP, seed, 0, FRONT_ON);
if (front) { const kinds = MIX2 ? rivalDialsOfField(EV, REP, seed) : []; front.slots.forEach((s2) => { kinds[s2] = { ceiling: process.env.FRONTNEXT ? 1 : frontClimbAt(REP), ...(MIX2 ? heatOf(EV, REP) : {}) }; }); /* FRONTNEXT=1: the VARIANT, front runners at the next difficulty from rep 0 (measured only) */ tune = { ...tune, kinds }; }
const spec = specOf(EV);
const field = [];
const slotsFor = Array.from({ length: N }, (_, i) => i).filter((i) => i !== PSLOT);   // grid slots the rivals take, in order
const make = (carId, levels) => { const car = makeCar(carId); if (levels) { Object.assign(car.mods, levelMods(carId, levels)); Object.assign(car.mods, faultMods(levels)); } return car; };
// SOLO=front: the first front runner alone (own car, levels, traits); SOLO=frontcar: its car and levels, driven by the stand-in; SOLO=stock|top: the stand-in's own car
const SOLO = process.env.SOLO, FJ = front ? front.slots[0] : 0;
for (let g = 0; g < (SOLO ? 1 : N); g++) {
  const isP = SOLO ? SOLO !== 'front' && SOLO !== 'rival' : g === PSLOT;
  const j = SOLO === 'rival' ? +process.env.J : SOLO ? FJ : slotsFor.indexOf(g);
  const carId = SOLO === 'stock' || SOLO === 'top' ? PCARID : isP ? (SOLO ? ids[j] : PCARID) : ids[j];
  const levels = SOLO === 'front' || SOLO === 'frontcar' || SOLO === 'rival' ? frontLevelsFor(front, carId, seed, j) : isP ? ((process.env.PCAR === 'top' || SOLO === 'top') && spec ? { ...stockLevels(carId), engine: spec.engine.top, body: spec.body.top } : null)
    : (front ? frontLevelsFor(front, carId, seed, j) : null);
  const car = make(carId, levels); car.spec = { ...car.spec, id: carId + '#' + (g + 1) };
  const NEW = process.env.GRID === 'new', lat = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const row = Math.floor(g / 2), side = NEW ? (g % 2 ? lat : -lat) : (g % 2 ? 3 : -3), bk = NEW ? g * 7 : row * 9 + (g % 2 ? 4.5 : 0);
  const d0 = NEW ? L.querySubtrack(sub, sp.x, sp.y).trackDist : total - 15;
  if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * bk - sh * side, sp.y - sh * bk + ch * side, sp.heading); }
  else { const p = L.onTrack(sub, ((d0 - bk) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
  const traits = isP ? aiTraits(PDIFF, 0, 1, PERSONA_SEED, tuneOf(PDIFF)) : aiTraits(+d, j, RIV, seed, tune);
  const role = isP || SOLO ? 'player' : front && front.slots.includes(j) ? 'front' : 'rest';
  field.push({ role, car, drv: (() => { const dv = createAIDriver(L.LEVEL, traits); car.mods.power *= dv.traits.power ?? 1; return dv; })(), prog: null, lastQ: null, laps: [], tl: 0, stuck: 0, resets: 0, off: 0 });
}
if (SOLO) N = 1;
// PUT-BACKS as the game's (game/ai.ts aiReset, behind): RESET_BACK m behind where the car was last
// on the road, out of any stretch under the track, on the road's edge on its side, nose turned back
// toward the road (the middle of RESET_ANG: no Math.random, the run stays repeatable), stepped back
// until clear of the other cars. (Before: the nearest point of the road - beside Moanaco's tunnel
// mouth that was where the car already stood, against the tunnel's wall: 140+ put-backs in a run.)
function putBack(f) {
  const c = f.car, rec = f.lastOn || (() => { const q = L.querySubtrack(sub, c.x, c.y); return { dist: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist }; })();
  const side = Math.sign(rec.off) || 1, ang = (RESET_ANG[0] + RESET_ANG[1]) / 2 * Math.PI / 180;
  let dist = clearOfUnder(sub, (rec.dist - RESET_BACK + total) % total);
  const others = field.filter((o) => o !== f).map((o) => o.car);
  dist = firstFree(dist, (at) => { const p = L.onTrack(sub, at, side * sub.width / 2, {}); return { x: p.x, y: p.y, heading: p.rot - side * ang }; }, lapStepBack(sub), 0, { spec: c.spec, others });
  const p = L.onTrack(sub, dist, side * sub.width / 2, {});
  reset(c, p.x, p.y, p.rot - side * ang);
  f.lastOn = { dist, off: side * (sub.width / 2 - 0.5) };
}
// INCIDENTS (user, 2026-10-07: "an incident should be a full crash or well off track, rubbing is racing ... small contact / track drift is ok"):
//   WELL OFF  the car's centre > INC_OFF m past the road edge (one per excursion)     SPIN   sliding > 70 deg off its heading above 5 m/s (one per 3 s)
//   BIG HIT   a car-to-car touch that STARTS at > INC_HIT m/s closing speed (rubbing and nudges are below it)     RESET  stuck / too-injured put-back
const edgeSteps = { all: 0, avoid: 0, beside: 0 }; let startBig = 0; const START_S = +(process.env.START_S || 8); const INC_OFF = +(process.env.INC_OFF || 4), INC_HIT = +(process.env.INC_HIT || 6); const inc = { off: 0, spin: 0, hit: 0, reset: 0 };
const surf = {}; const kinds = { start: 0, noseTail: 0, side: 0 }; let playerTouch = 0, playerBig = 0; let nowTouch = new Set(); let t = 0, touchT = 0, events = 0, wasTouch = new Set(), overtakes = 0, order = null, passes = 0; const pairs = {};
while (t < 200 + LAPS * 120) {
  for (const f of field) {
    const c = f.car, lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    // (a level with bridges and tunnels - the stadiums' crossover: the car's level stepped and
    // held to it, as the game's physics step does - world/crossings.ts; else the barriers and solids)
    const v0x = c.vx, v0y = c.vy; if (L.LEVEL.crossings?.length) clampWorld(c, PHYSICS_STEP_SECONDS); else { L.barrierClamp(c); L.solidClamp(c); } if (DMG) { hit(c, v0x, v0y, PHYSICS_STEP_SECONDS); if (tooInjured(c)) { putBack(f); f.drv.relocate(); repair(c); f.dmgResets = (f.dmgResets || 0) + 1; inc.reset++; f.inc = (f.inc || 0) + 1; } }
    L.applyGround(c, PHYSICS_STEP_SECONDS);
    step(c, f.lastU = f.drv.drive(c, PHYSICS_STEP_SECONDS, { cars: field.filter((o) => o !== f).map((o) => o.car), lap, laps: LAPS }), PHYSICS_STEP_SECONDS);
    if (f.drv.state.edgeReturn) { const st = f.drv.state; edgeSteps.all++; if (st.atk || st.cover || Math.abs(st.dodge) > 0.3) edgeSteps.avoid++; if (field.some((o) => o !== f && Math.hypot(o.car.x - c.x, o.car.y - c.y) < 6)) edgeSteps.beside++; }
    if (process.env.SURF && t > 12) { const k = c.surface.id || c.surface.name || String(c.surface.mu), S = surf[k] || (surf[k] = { t: 0, v: 0, vT: 0, brk: 0, lift: 0, under: 0, mu: c.surface.mu }), u = f.lastU || {}, sF = Math.abs(c.t.slipF || 0);
      S.t += PHYSICS_STEP_SECONDS; S.v += Math.hypot(c.vx, c.vy) * PHYSICS_STEP_SECONDS; S.vT += Math.min(95, f.drv.state.vT) * PHYSICS_STEP_SECONDS; if (u.brake > 0) S.brk += PHYSICS_STEP_SECONDS; else if ((u.throttle || 0) < 0.3) S.lift += PHYSICS_STEP_SECONDS; if (sF > 0.14) S.under += PHYSICS_STEP_SECONDS; }
    f.stuck = Math.hypot(c.vx, c.vy) < 1 ? f.stuck + PHYSICS_STEP_SECONDS : 0;
    if (f.drv.state.follow && t > 12) f.fol = (f.fol || 0) + PHYSICS_STEP_SECONDS;   // QUEUEING: seconds held to the speed of a car ahead (after the start)
    if (f.stuck > 3 || f.drv.state.giveUp) { putBack(f); f.drv.relocate(); f.stuck = 0; f.resets++; inc.reset++; f.inc = (f.inc || 0) + 1; }
    { const vv = Math.hypot(c.vx, c.vy); if (vv > 5 && t > 2) { let a = Math.atan2(c.vy, c.vx) - c.heading; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 1.22 && t - (f.spinT ?? -99) > 3) { f.spinT = t; inc.spin++; f.inc = (f.inc || 0) + 1; } } }
    // (the lap read as the game reads it: at the car's level, held on a bridge and where the lap
    // crosses itself on the ground - tools/lib/lapread.mjs)
    const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
    // (where it was last on the road: the put-back's record)
    if (isFinite(q.dist) && q.dist <= sub.width / 2) f.lastOn = { dist: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist };
    if (isFinite(q.trackDist)) {
      // (out of the track's range - querySubtrack: dist Infinity, trackDist 0 - the progress holds,
      // as game/order.ts: that 0 read as the start line credited short laps)
      if (!isFinite(q.dist)) { /* hold */ } else if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq; if (Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.tl); f.tl = t; } }
      if (isFinite(q.dist)) f.lastQ = q.trackDist;
      if (q.dist > sub.width / 2 + 0.5) { if (process.env.OFFLOG && !f.wasOff) { const s = f.drv.state; console.log(`OFF #${f.car.spec.id.split("#")[1]} t ${t.toFixed(1)} d ${q.trackDist.toFixed(0)} v ${Math.hypot(c.vx, c.vy).toFixed(1)} vT ${s.vT.toFixed(1)} atk ${!!s.atk} cov ${!!s.cover} mist ${s.mist ? s.mist.kind : "-"} follow ${s.follow} dodge ${s.dodge.toFixed(1)}`); } f.wasOff = true; f.off += PHYSICS_STEP_SECONDS; } else f.wasOff = false;
      if (q.dist > sub.width / 2 + INC_OFF) { if (!f.wellOff) { f.wellOff = true; inc.off++; f.inc = (f.inc || 0) + 1; } } else if (q.dist < sub.width / 2) f.wellOff = false;
    }
  }
  if (!process.env.NODRAFT) wakeStep(field.map((f) => f.car));
  const vS = DMG ? field.map((f) => [f.car.vx, f.car.vy]) : null;
  // every touching pair, classified in the REAR car's frame: NOSE-TAIL (lateral < 1.6 m) or SIDE; the first 8 s are the START
  let any = false;
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const A = field[a].car, B = field[b].car; if (Math.hypot(A.x - B.x, A.y - B.y) > 7) continue;
    // (a car on a bridge or in a tunnel touches only the cars on it, as contact.ts carContacts)
    if (!sameLevel(A, B) || !carContact(A, B)) continue;
    any = true; const key = a + ':' + b;
    if (!wasTouch.has(key)) { events++; if (field[a].role === 'player' || field[b].role === 'player') { playerTouch++; if (Math.hypot(A.vx - B.vx, A.vy - B.vy) > INC_HIT) playerBig++; } if (Math.hypot(A.vx - B.vx, A.vy - B.vy) > INC_HIT) { inc.hit++; if (t < START_S) startBig++; field[a].inc = (field[a].inc || 0) + 1; field[b].inc = (field[b].inc || 0) + 1; } const fa = (B.x - A.x) * Math.cos(A.heading) + (B.y - A.y) * Math.sin(A.heading), rear = fa > 0 ? A : B, front = fa > 0 ? B : A;
      const l = -(front.x - rear.x) * Math.sin(rear.heading) + (front.y - rear.y) * Math.cos(rear.heading);
      kinds[t < START_S ? 'start' : Math.abs(l) < 1.6 ? 'noseTail' : 'side']++; }
    nowTouch.add(key);
  }
  if (DMG) field.forEach((f, i) => hit(f.car, vS[i][0], vS[i][1], PHYSICS_STEP_SECONDS));
  if (any) touchT += PHYSICS_STEP_SECONDS;
  wasTouch = nowTouch; nowTouch = new Set();
  t += PHYSICS_STEP_SECONDS;
  // overtakes: the running order by progress, once a second
  if (Math.abs(t % 1) < PHYSICS_STEP_SECONDS && t > 5) { const o = field.map((f, i) => [f.prog, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(','); if (order && o !== order) { const A = order.split(','), B = o.split(','); for (let k = 0; k < N; k++) if (A[k] !== B[k]) { overtakes++; break; } } order = o; }
  // PASSES: a pair swaps running order and HOLDS it 3 s (after the first 12 s, so the start's shuffle is not counted)
  if (t > 12 && Math.abs(t % 0.5) < PHYSICS_STEP_SECONDS) for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const k = a + ':' + b, ahead = field[a].prog > field[b].prog, P = pairs[k] || (pairs[k] = { ahead, since: t, held: ahead });
    if (ahead !== P.ahead) { P.ahead = ahead; P.since = t; }
    if (P.ahead !== P.held && t - P.since >= 3) { P.held = P.ahead; passes++; }
  }
  for (const f of field) if (f.fin === undefined && f.prog != null && f.prog >= total * LAPS) f.fin = t;
  if (field.find((f) => f.role === 'player').fin !== undefined) break;
}
console.log(`${lv} ${carId} diff ${d} x${N} seed ${seed}: ${t.toFixed(0)} s | contact ${touchT.toFixed(1)} s in ${events} events (${JSON.stringify(kinds)}) | order changes ${overtakes} | PASSES ${passes} | INCIDENTS ${inc.off + inc.spin + inc.hit + inc.reset} ${JSON.stringify(inc)} | START-BIG ${startBig} | EDGE-RETURN s ${(edgeSteps.all * PHYSICS_STEP_SECONDS).toFixed(1)} avoiding ${(edgeSteps.avoid * PHYSICS_STEP_SECONDS).toFixed(1)} beside ${(edgeSteps.beside * PHYSICS_STEP_SECONDS).toFixed(1)} | FOLLOW ${field.reduce((a, f) => a + (f.fol || 0), 0).toFixed(0)} s`);
if (process.env.SURF) for (const [k, S] of Object.entries(surf).sort((x, y) => y[1].t - x[1].t)) console.log(`  SURF ${k.padEnd(11)} mu ${S.mu} | ${S.t.toFixed(0)} car-s | v ${(S.v / S.t).toFixed(1)} vs target ${(S.vT / S.t).toFixed(1)} | braking ${(100 * S.brk / S.t).toFixed(0)} % lifting ${(100 * S.lift / S.t).toFixed(0)} % front-slip>0.14 ${(100 * S.under / S.t).toFixed(0)} %`);
for (const f of field) console.log(`  #${f.car.spec.id.split('#')[1]} ${f.drv.traits.persona.padEnd(10)} pace ${f.drv.traits.pace.toFixed(3)} skill ${f.drv.traits.skill.toFixed(2)} | laps ${f.laps.length} [${f.laps.map((x) => x.toFixed(1)).join(', ')}] | off ${f.off.toFixed(1)} s | inc ${f.inc || 0} | resets ${f.resets} dmgR ${f.dmgResets || 0} bill ${Math.round(f.car.dmgBill || 0)} | near ${(f.drv.state.nearT || 0).toFixed(0)} s atk ${f.drv.state.nAtk || 0} | done ${(f.prog / total).toFixed(2)}`);

{ const pl = field.find((f) => f.role === 'player'), place = 1 + field.filter((f) => f !== pl && f.fin !== undefined).length;
  const med = (fs) => { const a = fs.flatMap((f) => f.laps).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
  console.log('JSON ' + JSON.stringify({ place, fin: pl.fin ?? null, pLap: med([pl]), frontLap: med(field.filter((f) => f.role === 'front')), restLap: med(field.filter((f) => f.role === 'rest')), passes, contactPerCar: events * 2 / N, incidents: inc.off + inc.spin + inc.hit + inc.reset, noseTail: kinds.noseTail, side: kinds.side, pslot: PSLOT, playerTouch, playerBig, spread: (() => { const fins = field.filter((f) => f.fin !== undefined).map((f) => f.fin).sort((x, y) => x - y); return fins.length > 1 ? fins[fins.length - 1] - fins[0] : null; })(), nfin: field.filter((f) => f.fin !== undefined).length, prize: payoutOf(REP, N).ladder[place - 1] ?? 0, frontSlots: front ? front.slots.join(',') : '', nfront: front ? front.slots.length : 0 })); }
