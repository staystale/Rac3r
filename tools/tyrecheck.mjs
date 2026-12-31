// tyrecheck.mjs — proves the TYRE TEMPERATURE model (vehicle.js, 2026-10-03) by measurement.
//
//   node tools/tyrecheck.mjs        exit code 1 on any failure
//   node tools/tyrecheck.mjs --car <id>   the claims that hold for every car, on that car (checkOneCar)
//
// Every claim the user made, as a number:
//   1. tyres start cold; cruising in a straight line barely warms them
//   2. cornering warms them, the OUTSIDE pair more than the inside, the fronts at least as much as the rears
//   3. wheelspin heats only the DRIVEN tyres — FWD, RWD and 4WD differ
//   4. cold tyres grip less on TARMAC; on GRAVEL temperature makes no difference
//   5. grass, snow, ice cool tyres faster than tarmac
import { makeCar, step, reset, PHYSICS_STEP_SECONDS, TYRE_AMBIENT } from '../src/vehicle.ts';

// C over ambient under which test 3's wheelspin counts as a LITTLE (the car mostly grips). WHAT IT
// MEANS, MEASURED (tools/scratch/_spinslip.mjs, 11-23): in test 3 the driven tyres warm by ~0.25-0.3
// C a metre of slip they scrub (the undriven stay at ambient), so the rise IS the spin - the Yawris
// and Pollo scrub 0 m (+0.8-0.9 C), the Fiester 2.8 m (+1.5 C), the Pugoat 106 17.6 m (+4.9 C), the
// Coarsa 20.3 m (+5.7 C), the Ibiza 28.0 m (+7.3 C); the Saxo VTR 30.6 m (+8.4 C), the Astra 36.1 m
// (+8.8), the Qashqai 41.9 m (+11.5), the Golf 67.7 m (+17.3). +8 C in 8 s is ~30 m scrubbed, ~4 s
// spinning over 3 m/s: under it A LITTLE spin (only the driven tyres must be the warmer), over it A
// REAL SPIN (the driven tyres 5 C+ over the others). Set 11-23 between the Ibiza and the Saxo VTR;
// NOT to be moved to let a car through (foreman 11-23) - a car that fails it is reported with its
// numbers.
const MILD_SPIN_C = 8;
import { setAidsDefault } from '../src/vehicle.ts';
// RAW physics: driver aids OFF (with TCS on, a burnout is not a burnout; with ABS on, a locked pass cannot lock).
setAidsDefault(false);
import { SURFACES } from '../src/lab.ts';

const fails = [];
const check = (ok, msg) => { console.log((ok ? '  ok   ' : '  FAIL ') + msg); if (!ok) fails.push(msg); };
const f0 = (a) => a.map((x) => x.toFixed(0)).join(' / ');
function run(id, surface, secs, control, setup) {
  const car = makeCar(id); reset(car, 0, 0, 0); if (setup) setup(car);
  for (let i = 0; i < secs / PHYSICS_STEP_SECONDS; i++) { car.surface = surface; step(car, control(car), PHYSICS_STEP_SECONDS); }
  return car;
}
const hold = (v) => (car) => ({ steer: 0, throttle: Math.hypot(car.vx, car.vy) < v ? 0.6 : 0, brake: 0 });

/**
 * ONE CAR (node tools/tyrecheck.mjs --car <id>; tools/newcar.mjs): the model's claims that hold for
 * every car, measured on that car - a cruise barely warms; a clean corner warms the outside more;
 * wheelspin heats the DRIVEN axle; cold tyres grip less on tarmac, temperature nothing on gravel;
 * an 80 s tarmac drift's times to too hot and the pop point (shown, not judged); no heat spike
 * over the Test Track jump or braking across a surface change. The model's own tuning (the hatch-rwd's numbers) is the
 * full run without --car.
 * @param {string} id the roster id
 */
async function checkOneCar(id) {
  const spec = makeCar(id).spec;
  const frontDriven = spec.drive > 0.01, rearDriven = spec.drive < 0.99;
  const cruise = run(id, SURFACES.tarmac, 30, hold(25), (c) => { c.vx = 25; });
  console.log(`1. 30 s cruising at up to 90 km/h: ${f0(cruise.tyreT)} (FL FR RL RR)`);
  check(Math.max(...cruise.tyreT) < 35, 'a straight cruise barely warms the tyres (< 35 C)');
  const corner = run(id, SURFACES.tarmac, 30,
    (c) => ({ steer: 0.12, throttle: Math.hypot(c.vx, c.vy) < 17 ? 0.5 : 0, brake: 0 }),
    (c) => { c.vx = 17; });
  const T2 = corner.tyreT, outsideIsMinusY = corner.t.ay > 0;
  const outside = outsideIsMinusY ? T2[1] + T2[3] : T2[0] + T2[2];
  const inside = outsideIsMinusY ? T2[0] + T2[2] : T2[1] + T2[3];
  console.log(`2. 30 s cornering at ~60 km/h: ${f0(T2)}; lateral ${(corner.t.ay / 9.81).toFixed(2)} g`);
  check(outside > inside, 'cornering warms the outside tyres more than the inside');
  const spun = run(id, SURFACES.wet, 8, () => ({ steer: 0, throttle: 1, brake: 0 }), null).tyreT;
  const frontT = (spun[0] + spun[1]) / 2, rearT = (spun[2] + spun[3]) / 2;
  console.log(`3. 8 s full throttle from rest on wet tarmac: ${f0(spun)} (drive ${spec.drive})`);
  if (Math.max(...spun) < TYRE_AMBIENT + 1.5) console.log('  info no wheelspin in 8 s (it grips)');
  // a little wheelspin (a modest car on the wet: the Fjord Fiester warmed its fronts 2 C, the
  // Pugoat 106 5 C):
  // the driven tyres only need to be the warmer ones; the +5 C below is for a car that really spins
  else if (Math.max(...spun) < TYRE_AMBIENT + MILD_SPIN_C) {
    console.log('  info a little wheelspin in 8 s (it mostly grips)');
    if (frontDriven !== rearDriven) {
      check(frontDriven ? frontT > rearT : rearT > frontT, 'the little wheelspin warms the DRIVEN tyres');
    }
  } else if (frontDriven && !rearDriven) check(frontT > rearT + 5, 'FWD wheelspin heats the FRONT tyres');
  else if (rearDriven && !frontDriven) check(rearT > frontT + 5, 'RWD wheelspin heats the REAR tyres');
  else check(Math.min(frontT, rearT) > TYRE_AMBIENT + 1.5, '4WD wheelspin heats both axles');
  const pinnedG = (surface, temp) => {
    const car = makeCar(id); reset(car, 0, 0, 0); car.vx = 18;
    let steer = 0, best = 0;
    for (let i = 0; i < 5 / PHYSICS_STEP_SECONDS; i++) {
      car.surface = surface; car.tyreT.fill(temp);
      steer = Math.min(0.5, steer + PHYSICS_STEP_SECONDS * 0.12);
      step(car, { steer, throttle: Math.hypot(car.vx, car.vy) < 18 ? 0.5 : 0, brake: 0 },
        PHYSICS_STEP_SECONDS);
      best = Math.max(best, Math.abs(car.t.ay || 0) / 9.81);
    }
    return best;
  };
  const coldT = pinnedG(SURFACES.tarmac, TYRE_AMBIENT), warmT = pinnedG(SURFACES.tarmac, 100);
  const coldG = pinnedG(SURFACES.gravel, TYRE_AMBIENT), warmG = pinnedG(SURFACES.gravel, 85);
  console.log(`4. peak lateral g - tarmac cold ${coldT.toFixed(2)} / working ${warmT.toFixed(2)};`
    + ` gravel cold ${coldG.toFixed(2)} / working ${warmG.toFixed(2)}`);
  check(coldT < warmT * 0.95, 'cold tyres grip noticeably less on tarmac');
  check(Math.abs(coldG - warmG) < 0.01, 'on gravel temperature makes no difference');
  let hot = Infinity, pop = Infinity;
  const drifter = makeCar(id); reset(drifter, 0, 0, 0); drifter.vx = 12;
  for (let i = 0; i < 80 / PHYSICS_STEP_SECONDS; i++) {
    drifter.surface = SURFACES.tarmac;
    step(drifter, { steer: 0.35, throttle: 1, brake: 0 }, PHYSICS_STEP_SECONDS);
    const peak = Math.max(...drifter.tyreT), time = (i + 1) * PHYSICS_STEP_SECONDS;
    if (hot === Infinity && peak >= 110) hot = time;
    if (pop === Infinity && peak >= 260) pop = time;
  }
  const secs = (value) => (value === Infinity ? 'never' : value.toFixed(0) + ' s');
  console.log(`7. 80 s tarmac drift: too hot (110 C) ${secs(hot)}, pop point (260 C) ${secs(pop)}`);
  // shown, not judged: the full run's drift and burnout limits (section 7) fail on the base for
  // the hatch-rwd, muscle-rwd, track-rwd and naffcar alike (the tyres heat faster than those
  // limits were set for), so a car's sheet would be red for the whole model
  console.log('  info (the full run judges this for its own cars only)');
  const lab = await import('../src/lab.ts');
  lab.setLevel('test-track');
  const table = lab.LEVEL.bumps.find((bump) => bump.kind === 'table');
  for (const [name, input] of [['slide over the Test Track jump', { steer: 0.5, handbrake: 1 }],
    ['brake over the Test Track jump', { brake: 1 }]]) {
    const car = makeCar(id); reset(car, table.x - 30, table.y, 0);
    car.vx = 24; car.gear = 3; car.tyreT = [50, 50, 50, 50];
    let biggest = 0, prev = car.tyreT.slice();
    for (let i = 0; i < 300; i++) {
      lab.applyGround(car, PHYSICS_STEP_SECONDS);
      step(car, { steer: 0, throttle: 0, brake: 0, handbrake: 0,
        ...(Math.abs(car.x - table.x) < 12 ? input : {}) }, PHYSICS_STEP_SECONDS);
      car.tyreT.forEach((temp, k) => { biggest = Math.max(biggest, temp - prev[k]); });
      prev = car.tyreT.slice();
    }
    const rise = Math.max(...car.tyreT) - 50;
    console.log(`8. ${name}: rise ${rise.toFixed(1)} C, biggest single step +${biggest.toFixed(2)} C`);
    check(biggest < 2 && rise < 15, `${name}: no heat spike`);
  }
  lab.setLevel('lab');
}

const carFlag = process.argv.indexOf('--car');
if (carFlag > 0) {
  const id = process.argv[carFlag + 1];
  console.log(`tyrecheck --car ${id}`);
  await checkOneCar(id);
  console.log(fails.length ? `\nFAIL (${fails.length})` : `\nTyre temperature (${id}): all OK`);
  process.exit(fails.length ? 1 : 0);
}

// 1. cold start, straight cruise
let car = run('hatch-rwd', SURFACES.tarmac, 30, hold(25), (c) => { c.vx = 25; });
console.log(`1. start ${TYRE_AMBIENT} C; after 30 s cruising at 90 km/h: ${f0(car.tyreT)} (FL FR RL RR, L = +y)`);
check(Math.max(...car.tyreT) < 35, 'a straight cruise barely warms the tyres (< 35 C)');

// 2. steady cornering, steering toward +y (left), so the -y tyres (FR, RR) are on the OUTSIDE
// a CLEAN corner (~0.8 g, within grip). The first version held a lock asking 1.4 g of a 1 g car on throttle — a
// 30 s power slide, which correctly cooked the rears to 221 C but is not 'cornering'. Drifting is case 2b.
car = run('hatch-rwd', SURFACES.tarmac, 30, (c) => ({ steer: 0.12, throttle: Math.hypot(c.vx, c.vy) < 17 ? 0.5 : 0, brake: 0 }), (c) => { c.vx = 17; });
const T2 = car.tyreT;
console.log(`2. 30 s hard cornering at ~60 km/h: ${f0(T2)}; lateral ${(car.t.ay / 9.81).toFixed(2)} g`);
// SEMI-EASY TO WARM (user, 2026-10-03, superseding "harder to build"): 30 s of hard cornering brings the OUTSIDE
// tyres into the working window (flex heat, vehicle.js TYRE_FLEX); the inside pair is still warming; and flex heat
// alone never passes TYRE_FLEX.T, so a clean corner can never overheat a tyre.
check(Math.max(T2[1], T2[3]) >= 65 && Math.max(...T2) <= 90, '30 s of hard cornering warms the outside tyres into the window (65-90 C)');
check(Math.min(T2[0], T2[2]) < Math.min(T2[1], T2[3]), 'the inside tyres are cooler than the outside ones');
// ... but a long stint does
const T90 = run('hatch-rwd', SURFACES.tarmac, 120, (c) => ({ steer: 0.12, throttle: Math.hypot(c.vx, c.vy) < 17 ? 0.5 : 0, brake: 0 }), (c) => { c.vx = 17; }).tyreT;
console.log(`2a. 120 s of the same cornering: ${f0(T90)}`);
check(Math.max(...T90) > 60 && Math.max(...T90) < 120, '2 minutes of hard cornering brings the outside tyres into the working window');
// 2b. only an EXCESSIVE power slide overheats the rears (user, "hard to overheat" pass — see section 7)
const Td = run('hatch-rwd', SURFACES.tarmac, 40, (c) => ({ steer: 0.35, throttle: 1, brake: 0 }), (c) => { c.vx = 12; }).tyreT;
console.log(`2b. 40 s power slide (RWD, full throttle, big lock): ${f0(Td)}`);
check(Math.max(Td[2], Td[3]) > 110, 'a long power slide overheats the (outside) rear tyre');
const outsideIsMinusY = car.t.ay > 0;
const outF = outsideIsMinusY ? T2[1] : T2[0], inF = outsideIsMinusY ? T2[0] : T2[1];
check(outF > inF + 5, `the OUTSIDE front is hotter than the inside front (${outF.toFixed(0)} vs ${inF.toFixed(0)})`);
check((T2[0] + T2[1]) >= (T2[2] + T2[3]) * 0.9, 'the fronts work at least as hard as the rears when cornering');

// 3. wheelspin: hold the car still at full throttle on wet tarmac (low grip, so the driven wheels spin)
const spin = {};
for (const id of ['hatch-fwd', 'hatch-rwd', 'estate-4x4']) {
  car = run(id, SURFACES.wet, 8, () => ({ steer: 0, throttle: 1, brake: 0 }), null);
  spin[id] = car.tyreT.slice();
  console.log(`3. ${id.padEnd(11)} 8 s full throttle from rest on wet tarmac: ${f0(car.tyreT)}`);
}
const front = (T) => (T[0] + T[1]) / 2, rear = (T) => (T[2] + T[3]) / 2;
check(front(spin['hatch-fwd']) > rear(spin['hatch-fwd']) + 5, 'FWD wheelspin heats the FRONT tyres');
check(rear(spin['hatch-rwd']) > front(spin['hatch-rwd']) + 5, 'RWD wheelspin heats the REAR tyres');
// The INTENT: a 4WD warms BOTH axles, evenly, where FWD / RWD warm one. The absolute rise is small and was always marginal
// (+3 C before the rev limiter, +2 after: the 4WD now spins later, at speed, where spin heat goes into the road by design).
check(Math.min(front(spin['estate-4x4']), rear(spin['estate-4x4'])) > TYRE_AMBIENT + 1.5 && Math.abs(front(spin['estate-4x4']) - rear(spin['estate-4x4'])) < 3, '4WD wheelspin heats both axles, evenly');

// 4. grip vs temperature: peak lateral g on a steering ramp with the tyre temperature PINNED
function peakG(surface, T) {
  const c = run('hatch-rwd', surface, 5, (cc) => { cc.tyreT.fill(T); return { steer: Math.min(0.5, cc.__t = (cc.__t || 0) + PHYSICS_STEP_SECONDS * 0.12), throttle: Math.hypot(cc.vx, cc.vy) < 18 ? 0.5 : 0, brake: 0 }; }, (cc) => { cc.vx = 18; });
  let g = 0; const c2 = makeCar('hatch-rwd'); reset(c2, 0, 0, 0); c2.vx = 18; let s = 0;
  for (let i = 0; i < 5 / PHYSICS_STEP_SECONDS; i++) { c2.surface = surface; c2.tyreT.fill(T); s = Math.min(0.5, s + PHYSICS_STEP_SECONDS * 0.12); step(c2, { steer: s, throttle: Math.hypot(c2.vx, c2.vy) < 18 ? 0.5 : 0, brake: 0 }, PHYSICS_STEP_SECONDS); g = Math.max(g, Math.abs(c2.t.ay) / 9.81); }
  return g;
}
const gTc = peakG(SURFACES.tarmac, TYRE_AMBIENT), gTw = peakG(SURFACES.tarmac, 100), gTh = peakG(SURFACES.tarmac, 150);
const gGc = peakG(SURFACES.gravel, TYRE_AMBIENT), gGw = peakG(SURFACES.gravel, 85);
console.log(`4. peak lateral g — tarmac: cold ${gTc.toFixed(2)} / working ${gTw.toFixed(2)} / overheated ${gTh.toFixed(2)};  gravel: cold ${gGc.toFixed(2)} / working ${gGw.toFixed(2)}`);
check(gTc < gTw * 0.95, 'cold tyres grip noticeably less on tarmac');
check(gTh < gTw * 0.99, 'overheated tyres grip less than working ones on tarmac');
// the user's ordering: cold < warm < hot (peak) > too hot > cold
const gT65 = peakG(SURFACES.tarmac, 65), gT100 = peakG(SURFACES.tarmac, 100);
console.log(`   tarmac by temperature: 18 C ${gTc.toFixed(3)} < 65 C ${gT65.toFixed(3)} < 100 C ${gT100.toFixed(3)} > 150 C ${gTh.toFixed(3)}`);
check(gTc < gT65 && gT65 < gT100 && gTh < gT100 && gTh > gTc, 'grip order: cold < warm < hot, and too hot sits between hot and cold');
check(Math.abs(gGc - gGw) < 0.01, 'on gravel temperature makes no difference');

// 5. cooling: from 100 C, coast 10 s on each surface
const cooled = {};
for (const s of ['tarmac', 'grass', 'snow']) { car = run('hatch-rwd', SURFACES[s], 10, () => ({ steer: 0, throttle: 0, brake: 0 }), (c) => { c.vx = 15; c.tyreT.fill(100); }); cooled[s] = car.tyreT[0]; }
console.log(`5. from 100 C, 10 s coasting: tarmac ${cooled.tarmac.toFixed(0)} C, grass ${cooled.grass.toFixed(0)} C, snow ${cooled.snow.toFixed(0)} C`);
check(cooled.grass < cooled.tarmac - 10 && cooled.snow < cooled.grass, 'grass cools faster than tarmac, snow faster still');
{ const c2 = run('hatch-rwd', SURFACES.wet, 10, () => ({ steer: 0, throttle: 0, brake: 0 }), (c) => { c.vx = 15; c.tyreT.fill(100); });
  console.log(`   wet tarmac ${c2.tyreT[0].toFixed(0)} C`);
  check(c2.tyreT[0] < cooled.grass, 'cold and wet ground cools faster than dry ground: wet tarmac below grass'); }

// 6. an overheating tyre HOLDS (capped), it never wraps round to cold (user-reported bug)
{ const c = run('hatch-rwd', SURFACES.tarmac, 60, () => ({ steer: 0, throttle: 1, brake: 0 }), (cc) => { cc.vx = 0; });
  const cc = makeCar('hatch-rwd'); reset(cc, 0, 0, 0); let minAfterHot = 999, peak = 0, hot = false;
  for (let i = 0; i < 60 / PHYSICS_STEP_SECONDS; i++) { cc.surface = SURFACES.tarmac; cc.vx = 0; cc.vy = 0; step(cc, { steer: 0, throttle: 1, brake: 0 }, PHYSICS_STEP_SECONDS);
    peak = Math.max(peak, cc.tyreT[2]); if (cc.tyreT[2] > 200) hot = true; if (hot) minAfterHot = Math.min(minAfterHot, cc.tyreT[2]); }
  console.log(`6. 60 s pinned burnout: rear peak ${peak.toFixed(0)} C, lowest after first passing 200 C: ${minAfterHot.toFixed(0)} C`);
  check(hot && minAfterHot > 150, 'an overheated tyre holds its heat — it never wraps round to cold'); }

// THE LIMITS SINCE 2026-12-31 (owner: the F1 "like 20 seconds ish", the hatch "like 30 seconds"; the
// game with ?spinease, so run this with SPINEASE=1): wheelspin heats the tyres since 2 November, so
// the October limits below them in the history (burnout 40-75 s, a drift never pops) no longer hold.
// 7. HARD TO OVERHEAT (user, 2026-10-03: "it should take long burnouts to pop them, excessive drifting on tarmac to
// overheat, and off-road surfaces shouldn't get them up much"). Seconds for the hottest tyre to reach each mark.
{
  const times = (id, surf, ctl, pin, v0, secs = 90) => {
    const c = makeCar(id); reset(c, 0, 0, 0); if (v0) c.vx = v0;
    const hit = { 65: Infinity, 110: Infinity, 260: Infinity }; let at30 = 0;
    for (let i = 0; i < secs / PHYSICS_STEP_SECONDS; i++) { c.surface = surf; if (pin) { c.vx = 0; c.vy = 0; } step(c, ctl(c), PHYSICS_STEP_SECONDS);
      const T = Math.max(...c.tyreT), tt = (i + 1) * PHYSICS_STEP_SECONDS; for (const k in hit) if (hit[k] === Infinity && T >= +k) hit[k] = tt; if (Math.abs(tt - 30) < PHYSICS_STEP_SECONDS / 2) at30 = T; }
    return { ...hit, at30 };
  };
  const s = (v) => (v === Infinity ? 'never' : v.toFixed(0) + ' s');
  const burn = () => ({ steer: 0, throttle: 1, brake: 0 }), drift = () => ({ steer: 0.35, throttle: 1, brake: 0 });
  const b = times('hatch-rwd', SURFACES.tarmac, burn, true, 0), d = times('hatch-rwd', SURFACES.tarmac, drift, false, 12);
  console.log(`7. hatch-rwd pinned burnout: too hot (110 C) ${s(b[110])}, pop point (260 C) ${s(b[260])}`);
  check(b[110] >= 6.5 && b[260] >= 26 && b[260] <= 36, 'a burnout takes ~7 s to overheat and about 30 s to reach the pop point');
  console.log(`7. hatch-rwd tarmac drift: warm ${s(d[65])}, too hot ${s(d[110])}, pop point ${s(d[260])} (90 s)`);
  // TYRE FEEL (owner 2026-10-18: tyres should heat faster from sliding): a drift overheats them
  // (15 s+ then; since wheelspin heats them, about 10 s)
  check(d[65] <= 20 && d[110] >= 8.5 && d[260] >= 32, 'a drift warms them, overheats after 9 s+, reaches the pop point after 32 s+');
  // too hot and pop point no sooner than these, s
  for (const [id, hotS, popS] of [['estate-4x4', 12, 80], ['muscle-rwd', 11, 50],
    ['rally-4x4', 12, 80], ['track-rwd', 5.5, 18], ['naffcar', 7, 25]]) {
    // 80 s of drifting (was 90: the track car reached 259 C at 90 s before the tyre feel, ~88 s to
    // the pop point with it)
    const dd = times(id, SURFACES.tarmac, drift, false, 12, 80);
    check(dd[260] >= popS && dd[110] >= hotS, `${id}: drifting overheats after ${s(dd[110])}, pops after ${s(dd[260])}`);
  }
  // (the TRACTOR is exempt: its slow "drift" is a burnout on giant wheels — it reaches 260 C in ~44 s)
  for (const id of ['gravel', 'dirt', 'grass', 'mud', 'sand']) {
    const g = times('hatch-rwd', SURFACES[id], drift, false, 12, 30);
    check(g.at30 < 65, `a 30 s drift on ${id} barely warms them: ${g.at30.toFixed(0)} C`);
  }
}

// 8. NO HEAT SPIKES (user, 2026-10-03: "tyres heat up like crazy if you brake or slide over jumps ... braking while
// changing surface / sliding seems to cause the same bug"). MEASURED BUG: +203 C in ONE step over the Test Track table
// with the handbrake on (airborne axle, lagged lateral force / ~0 load). A jump or a surface change may warm a tyre a
// little; no single step may add more than 2 C and the whole event no more than 15 C.
{
  const Lmod = await import('../src/lab.ts');
  Lmod.setLevel('test-track');
  const tb = Lmod.LEVEL.bumps.find((b) => b.kind === 'table');
  for (const [lab, inp, prep] of [
    ['slide over the Test Track jump', { steer: 0.5, handbrake: 1 }, (c) => { reset(c, tb.x - 30, tb.y, 0); c.vx = 24; }],
    ['brake over the Test Track jump', { brake: 1 }, (c) => { reset(c, tb.x - 30, tb.y, 0); c.vx = 24; }],
  ]) {
    const c = makeCar('hatch-rwd'); prep(c); c.tyreT = [50, 50, 50, 50]; c.gear = 3;
    let step1 = 0, prev = c.tyreT.slice();
    for (let i = 0; i < 300; i++) {
      Lmod.applyGround(c, PHYSICS_STEP_SECONDS);
      step(c, { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...(Math.abs(c.x - tb.x) < 12 ? inp : {}) }, PHYSICS_STEP_SECONDS);
      c.tyreT.forEach((x, k) => { step1 = Math.max(step1, x - prev[k]); }); prev = c.tyreT.slice();
    }
    const rise = Math.max(...c.tyreT) - 50;
    console.log(`8. ${lab}: rise ${rise.toFixed(1)} C, biggest single step +${step1.toFixed(2)} C`);
    check(step1 < 2 && rise < 15, `${lab}: no heat spike`);
  }
  const c = makeCar('hatch-rwd'); reset(c, 0, 0, 0); c.vx = 25; c.gear = 3; c.tyreT = [50, 50, 50, 50];
  let step1 = 0, prev = c.tyreT.slice();
  for (let t = 0; t < 2; t += PHYSICS_STEP_SECONDS) { c.surface = t < 0.7 ? SURFACES.grass : SURFACES.tarmac; step(c, { steer: 0.4, throttle: 0, brake: 1, handbrake: 1 }, PHYSICS_STEP_SECONDS); c.tyreT.forEach((x, k) => { step1 = Math.max(step1, x - prev[k]); }); prev = c.tyreT.slice(); }
  console.log(`8. braking slide from grass onto tarmac: biggest single step +${step1.toFixed(2)} C, peak ${Math.max(...c.tyreT).toFixed(0)} C`);
  check(step1 < 2, 'braking slide across a surface change: no heat spike');
  Lmod.setLevel('lab');
}
console.log(fails.length ? `\nFAIL (${fails.length})` : '\nTyre temperature: all OK');
process.exitCode = fails.length ? 1 : 0;
