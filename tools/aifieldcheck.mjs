// aifieldcheck.mjs — a whole FIELD of racing AI, node only, full contact (contact.ts), from a standing grid laid out like main.ts spawnAI:
// per car its persona, laps done, best lap; for the field: contact-seconds (time any pair is touching), contact EVENTS (new touches),
// overtakes (order changes on track), stuck resets, seconds off the road. Difficulty and seed decide the mix.
// node tools/aifieldcheck.mjs [level] [car] [diff 0-4] [n 1-6] [seed] [laps]
// RANKSTOP=0..10: the field is dealt as the Test setup's RIVALS slider at that stop (menu/rankrow.ts), shuffled by the seed
// OPENING=1: the opening report (tools/lib/opening.mjs): the first lap to the exit of the second real corner;
//   UNTIL=lead1 ends the run when the leader has done lap 1. Use GRID=new DMG=1 (the game's grid, damage)
// LEVELS=engine,body,suspension,drivetrain,quality TYRE=id: every car at those upgrade levels and on that tyre, fitted as the game's launch does a mission's lent car
import './lib/seedrandom.mjs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { lapReadOf } from './lib/lapread.mjs';
import { lendTyre } from '../src/missions/lenttyre.ts';
import { STAT_NAMES, levelMods } from '../src/carlevels.ts';
import { levelSpecOf } from '../src/levelspec.ts';
import { carContact } from '../src/contact.ts';
import { clampWorld } from '../src/world/crossings.ts';
import { sameLevel } from '../src/world/crossinggeo.ts';
import { wakeStep } from '../src/physics/wake.ts';
import { hit, repair, tooInjured } from '../src/damage.ts';
import { firstFree, lapStepBack } from '../src/game/resetspot.ts';
import { clearOfUnder } from '../src/world/trackunder.ts';
import { tyreGrip } from '../src/vehicle.ts';
import { RESET_BACK, RESET_ANG } from '../src/game/session.ts';   // DMG=1: damage on, as main.ts
// TRACKC=2: the track (and the air) at that many degrees C when the cars are made, so their tyres start there
if (process.env.TRACKC) { const { WEATHER } = await import('../src/world/weather.ts'); WEATHER.trackC = +process.env.TRACKC; WEATHER.tempC = +process.env.TRACKC; }
const DMG = !!process.env.DMG;
// THINKLOG=1: every car's drive() time per step; at the end the 20 worst, the worst-step/median ratio and the spread by car
const THINKLOG = process.env.THINKLOG ? [] : null, GCS = [];
if (THINKLOG) { const { PerformanceObserver } = await import('node:perf_hooks'); new PerformanceObserver((list) => { for (const e of list.getEntries()) GCS.push([e.startTime, e.duration]); }).observe({ entryTypes: ['gc'] }); }
// RANKMIX=0,0.85,1.85: driver i rides the career ramp's dials at that place on the climb (story/careerramp.ts), cycled
const RANKMIX = process.env.RANKMIX ? process.env.RANKMIX.split(',').map(Number) : null;
const { climbDials } = await import('../src/story/careerramp.ts');
// PSTYLE=DIRTY:2,QUICK:1 (?packstyle): that style on every driver, as the game deals it (story/packstyle.ts); QPACE=0.02: QUICK's pace step
const PSTYLE = process.env.PSTYLE ? process.env.PSTYLE.split(',').map((each) => { const [name, level] = each.split(':'); return [name, +level]; }) : null;
const { styleDials } = await import('../src/story/packstyle.ts');
const { tuneOf } = await import('../src/ai/tune.ts');
// STEPK=2: every dial of the style x2 (the curve beyond today's step; tool only)
const STEPK = +(process.env.STEPK || 1);
const scaled = (dials) => Object.fromEntries(Object.entries(dials).map(([key, value]) => [key, value * STEPK]));
// STAGE=2.4: a pair side by side (middles that far apart, from the pole row) with the same driver
// (traits and random stream), run STAGE_T s: the room kept, touches, hard hits, spins, damage (DMG=1)
const STAGE = +(process.env.STAGE || 0), STAGE_T = +(process.env.STAGE_T || 22);
const ACT_FROM = STAGE ? 1 : 12;
// STYLE=DIRTY:3 (or MIXED:3): RACER BEHAVIOUR (?behaviour, game/behaviour.ts): that pack style at that strength on every driver, ON TOP of the
// dials (with RANKSTOP=n: on top of each driver's rank), as the Test setup deals it
const STYLE = process.env.STYLE ? process.env.STYLE.split(':') : null;
const { behaviourStyles, addStyle } = await import('../src/game/behaviour.ts'), { styleDials: styleOffsets } = await import('../src/story/packstyle.ts');
// DIALS=aggression:0.25,defence:0.1: those offsets (ai/tune.ts KindDials) on every driver, one dial at a time for a sensitivity run
const DIALS = process.env.DIALS ? Object.fromEntries(process.env.DIALS.split(',').map((each) => { const [name, size] = each.split(':'); return [name, +size]; })) : null;
const tuneOfRun = (diff, index) => {
  const plain = tuneOfRun0(diff, index);
  if (!STYLE) return plain;
  const names = behaviourStyles(STYLE[0], FN, +(process.argv[6] || 7)), base = plain ?? tuneOf(diff);
  return { ...base, kinds: names.map((name, at) => addStyle(base.kinds?.[at], styleOffsets([[name, +(STYLE[1] || 3)]]))) };
};
const tuneOfRun0 = (diff, index) => { if (DIALS) return { ...tuneOf(diff), kinds: Array.from({ length: FN }, () => DIALS) };
  const base = POINTS ? dealtTune() : RANKMIX ? climbDials(diff, RANKMIX[index % RANKMIX.length]) : undefined;
  const forAll = PSTYLE ? scaled(styleDials(PSTYLE)) : (process.env.LEAN ? { lean: +process.env.LEAN } : null);
  // PLAYER=n: car n of the pack has no style (the stand-in for the player in the pack)
  return forAll ? { ...(base ?? tuneOf(diff)), kinds: Array.from({ length: FN }, (unused, at) => (STAGE || at !== +(process.env.PLAYER ?? -1) ? forAll : null)) } : base; };
const { createAIDriver } = await import(process.env.AINEXT ? '../src/ai/circuit.next.js' : '../src/ai/circuit.ts'), { aiTraits } = await import('../src/ai/traits.ts');   // AINEXT=1: test a patch before it goes live
for (const k of ['SB', 'SG', 'CP_SCALE', 'QPACE', 'LB_CAP', 'LB_KEEP', 'LB_MODE', 'LB_BLEND0', 'LB_OLDDROP', 'OC_PARTS']) if (process.env[k] != null) globalThis['__' + k] = +process.env[k];
if (process.env.NOATK) globalThis.__NOATK = 1; if (process.env.NOCOV) globalThis.__NOCOV = 1;
const [lv = 'thruston', carId = 'hatch-rwd', d = '2', nArg = '6', seedArg = '7', lapsArg = '3'] = process.argv.slice(2);
// SECTION_FILE / REPLAY_FILE: a stretch or a crash instead of a race (tools/lib/sectionrace.mjs): the field is the recorded cars, made as the race made them (FN: the race's field size)
const { prepareSection, makeSection } = await import('./lib/sectionrace.mjs');
const SECP = prepareSection(process.env);
const FN = SECP ? SECP.fieldN : +nArg, N = SECP ? SECP.indices.length : +nArg, LAPS = +lapsArg, seed = +seedArg;
const { pointsOfMix } = await import('../src/menu/rankrow.ts'), { OWN_SPREAD } = await import('../src/story/fieldblend.ts');
const POINTS = process.env.RANKSTOP == null ? null : (() => {
  const points = pointsOfMix(+process.env.RANKSTOP, FN); let state = seed * 7 + 1;
  for (let i = points.length - 1; i > 0; i--) { state = (state * 16807) % 2147483647; const j = state % (i + 1); [points[i], points[j]] = [points[j], points[i]]; }
  return points; })();
const dealtTune = () => ({ ...climbDials(+d, pointsOfMix(+process.env.RANKSTOP, 1)[0]), kinds: POINTS.map((point) => ({ own: { ...climbDials(+d, point), spread: OWN_SPREAD } })) });
// CARS=a,b,c: the cars of the field by place (cycled); LIMITS=e,b,s,d: the Test setup's race limits, every rival built up
// under them as the game does (game/testlimits.ts limitedBuildFor); ROLLS=1: rolls and the two-wheel state are stepped;
// NOPLANGRIP=1: the plan ignores the suspension's grip. TRACE=1: every car's way off the road in the opening, and every roll, as a TRACE line
const CARS = process.env.CARS ? process.env.CARS.split(',') : null;
const LIMITS = process.env.LIMITS ? Object.fromEntries(['engine', 'body', 'suspension', 'drivetrain'].map((stat, at) => [stat, +process.env.LIMITS.split(',')[at]])) : null;
if (process.env.FCDIAL) globalThis.__FCDIAL = process.env.FCDIAL;
const ROLLS = !!process.env.ROLLS, TRACE = !!process.env.TRACE, TRACE_FULL = !!process.env.TRACEFULL;
const { rolling, tripCheck, stepRoll, clearPendingRoll } = await import('../src/roll.ts'), { isTipping, stepTipping, tipEase, tipSave } = await import('../src/physics/tip.ts'), { hitRoll } = await import('../src/damage.ts');
L.setLevel(lv); L.clearWear();
// WET=0.8 (drizzle 0.45, rain 0.8, heavy 1): the ground as wet as that, the rain on
if (process.env.WET) { const wx = await import('../src/world/weather.ts'); wx.setRain(+process.env.WET > 0.3 ? 1 : 0.3); wx.setWetness(+process.env.WET); }
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
const LENT = process.env.LEVELS ? Object.fromEntries(process.env.LEVELS.split(',').map((level, i) => [STAT_NAMES[i], +level])) : null;
const field = [];
const LIMITED = LIMITS ? await import('../src/game/testlimits.ts') : null;
const { shared } = LIMITS ? await import('../src/game/state.ts') : { shared: null };
if (LIMITS) Object.assign(shared, { aiLimits: LIMITS, aiCount: N, aiDiff: +d, aiTune: tuneOfRun(+d, 0) ?? null });
const idOf = (i) => (CARS ? CARS[i % CARS.length] : carId);
const makeEntry = (j) => {
  const i = SECP ? SECP.indices[j] : j;
  const car = makeCar(idOf(i)); car.spec = { ...car.spec, id: idOf(i) + '#' + (i + 1) };
  if (LIMITS) car.levelsUsed = LIMITED.limitedBuildFor(car, idOf(i), seed, i);
  // (NOPLANGRIP=1: the built car's corner plan counts none of its suspension's extra grip, a test of the plan)
  if (process.env.NOPLANGRIP) delete car.spec.planGrip;
  if (process.env.TYRE) lendTyre(car.spec, process.env.TYRE);
  if (LENT) { Object.assign(car.mods, levelMods(idOf(i), LENT)); Object.assign(car.spec, levelSpecOf(idOf(i), LENT)); }
  // GRID=new: the 2026-10-05 main.ts gridPos (7 m per slot, columns +-3.2 m, counted back from the spawn); default = the old layout
  const NEW = process.env.GRID === 'new', lat = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const row = Math.floor(i / 2), jitter = STAGE ? (Math.random() - 0.5) * 0.4 : 0, flip = process.env.SWAP ? -1 : 1;
  const side = STAGE ? flip * (i % 2 ? 1 : -1) * STAGE / 2 + jitter : NEW ? (i % 2 ? lat : -lat) : (i % 2 ? 3 : -3), bk = STAGE ? 0 : NEW ? i * 7 : row * 9 + (i % 2 ? 4.5 : 0);
  const d0 = NEW ? L.querySubtrack(sub, sp.x, sp.y).trackDist : total - 15;
  if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * bk - sh * side, sp.y - sh * bk + ch * side, sp.heading); }
  else { const p = L.onTrack(sub, ((d0 - bk) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
  return ({ car, drv: (() => { const dv = createAIDriver(L.LEVEL, aiTraits(+d, STAGE ? 0 : i, FN, seed, tuneOfRun(+d, STAGE ? 0 : i))); car.mods.power *= dv.traits.power ?? 1; return dv; })(), prog: null, lastQ: null, laps: [], tl: 0, stuck: 0, resets: 0, off: 0 });
};
for (let i = 0; i < N; i++) field.push(makeEntry(i));
const { makeOpening } = await import('./lib/opening.mjs');
const OPEN = process.env.OPENING ? makeOpening({ lab: L, field, make: makeEntry, step, startDist: L.querySubtrack(sub, sp.x, sp.y).trackDist }) : null;
let lead1Order = null, driveMs = 0, exitSeen = null; const wall0 = performance.now();
// PUT-BACKS as the game's (game/ai.ts aiReset, behind): RESET_BACK m behind where the car was last
// on the road, out of any stretch under the track, on the road's edge on its side, nose turned back
// toward the road (the middle of RESET_ANG: no Math.random, the run stays repeatable), stepped back
// until clear of the other cars. (Before: the nearest point of the road - beside Moanaco's tunnel
// mouth that was where the car already stood, against the tunnel's wall: 140+ put-backs in a run.)
function putBack(f) {
  f.troubleT = t;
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
// ACTS (per car): the acts a style should change, counted where the driver does them
for (const f of field) f.acts = { mist: 0, covers: 0, atkStart: 0, atkLost: 0, atkGaps: [], alongT: 0, room: 0, touchT: 0, sideT: 0 };
const PROFILE = N === 1 ? { speed: [], brake: [], count: [] } : null;
const edgeSteps = { all: 0, avoid: 0, beside: 0 }; let startBig = 0; const START_S = +(process.env.START_S || 8); const INC_OFF = +(process.env.INC_OFF || 4), INC_HIT = +(process.env.INC_HIT || 6); const inc = { off: 0, spin: 0, hit: 0, reset: 0, roll: 0 };
const surf = {}; const kinds = { start: 0, noseTail: 0, side: 0 }; let nowTouch = new Set(); const passKinds = { clean: 0, free: 0, regain: 0 }; let t = 0, touchT = 0, events = 0, wasTouch = new Set(), overtakes = 0, order = null, passes = 0; const pairs = {};
/** TRACE: a car's state every 0.1 s, the last 2.5 s kept. */
function traceSample(f, q, now) {
  f.tick = (f.tick || 0) + 1;
  if (f.tick % 12) return;
  const c = f.car, st = f.drv.state, pt = st.path?.pts?.[st.i ?? 0];
  const ring = f.ring || (f.ring = []);
  const cosH = Math.cos(c.heading), sinH = Math.sin(c.heading);
  let ahead = 99;
  for (const o of field) { if (o === f) continue; const dx = o.car.x - c.x, dy = o.car.y - c.y, fwd = dx * cosH + dy * sinH, across = Math.abs(-dx * sinH + dy * cosH); if (fwd > 0 && across < 3) ahead = Math.min(ahead, fwd - 4.5); }
  const u = f.lastU || {};
  ring.push({ t: +now.toFixed(1), prog: +(f.prog ?? 0).toFixed(0), v: +Math.hypot(c.vx, c.vy).toFixed(1), vPlan: +(st.vPlan ?? NaN).toFixed(1), vT: +Math.min(99, st.vT).toFixed(1), road: +((q.side === 'left' ? 1 : -1) * q.dist).toFixed(1), line: pt ? +Math.hypot(pt.x - c.x, pt.y - c.y).toFixed(1) : null, brake: +(u.brake || 0).toFixed(2), thr: +(u.throttle || 0).toFixed(2), ahead: +ahead.toFixed(0), grip: +tyreGrip(c.tyreT.reduce((a, b) => a + b, 0) / 4, c.spec).toFixed(3), lock: (c.t.lockedF ? 'F' : '') + (c.t.lockedR ? 'R' : ''), cap: +(st.lockCap ?? 1).toFixed(2), sF: +(c.t.slipF || 0).toFixed(2), sR: +(c.t.slipR || 0).toFixed(2), tyre: +(c.tyreT.reduce((a, b) => a + b, 0) / 4).toFixed(0), latT: +(st.steerHold?.latT ?? 0).toFixed(1), lineOff: +(st.steerHold?.lineOff ?? 0).toFixed(1), dodge: +st.dodge.toFixed(1), atk: st.atk ? 1 : 0, cover: st.cover ? 1 : 0, fol: st.follow ? 1 : 0 });
  if (ring.length > 45) ring.shift();
}
/** EVT=1: one line for an incident - kind, car, place along the lap, speed, the quick-line blend (now and the highest in the last 3 s), the nearest car (m). */
function evt(kind, f, other) {
  SEC?.incident(kind, f, other);
  if (!process.env.EVT) return;
  const c = f.car, st = f.drv.state, ring = f.qwRing || [];
  let near = 1e9; for (const o of field) if (o !== f) near = Math.min(near, Math.hypot(o.car.x - c.x, o.car.y - c.y));
  const q = L.querySubtrack(sub, c.x, c.y);
  console.log('TRACE EVT ' + JSON.stringify({ kind, point: POINTS ? +POINTS[field.indexOf(f)].toFixed(2) : null, t: +t.toFixed(1), lap: Math.floor((f.prog ?? 0) / total), dist: +q.trackDist.toFixed(0), v: +Math.hypot(c.vx, c.vy).toFixed(1),
    qw: +(st.qw ?? 0).toFixed(2), qwMax: +Math.max(0, ...ring).toFixed(2), near: +near.toFixed(1), with: other ? field.indexOf(other) : null,
    over: +(Math.hypot(c.vx, c.vy) - (st.vPlan ?? NaN)).toFixed(1), tyre: +(c.tyreT.reduce((x, y) => x + y, 0) / 4).toFixed(0), dmg: +(c.dmgBill || 0).toFixed(0), skill: +f.drv.traits.skill.toFixed(2) }));
}
/** TRACE: a car leaving the road in the opening: its last second and what it was doing. */
function traceOff(f, q, now) {
  const c = f.car, st = f.drv.state, ring = f.ring || [], last = ring[ring.length - 1] || {}, row = ring.filter((r) => now - r.t < 1.6);
  const touchAgo = +(now - (f.lastTouchT ?? -99)).toFixed(2), hitAgo = +(now - (f.lastHitT ?? -99)).toFixed(2);
  const tooFast = row.length ? Math.max(...row.map((r) => r.v - r.vPlan)) : 0;
  const near = row.some((r) => r.ahead < 12);
  const lineMax = row.length ? Math.max(...row.map((r) => r.line ?? 0)) : 0;
  const cause = touchAgo < 1.5 || hitAgo < 1.5 ? 'touched' : near || Math.abs(st.dodge) > 0.3 || st.atk || st.cover ? 'avoiding' : lineMax > 3 ? 'offline' : tooFast > 1 ? 'toofast' : 'other';
  // squeezed: a car within 4 m beside me on BOTH sides (alongside, 6 m along); accident: a car ahead within 40 m that is nearly stopped or sliding across its way
  const cosH = Math.cos(c.heading), sinH = Math.sin(c.heading);
  let left = false, right = false, accident = false;
  for (const o of field) {
    if (o === f) continue; const dx = o.car.x - c.x, dy = o.car.y - c.y, fwd = dx * cosH + dy * sinH, across = -dx * sinH + dy * cosH;
    if (Math.abs(fwd) < 6 && Math.abs(across) < 4) { if (across > 0) left = true; else right = true; }
    const ov = Math.hypot(o.car.vx, o.car.vy);
    if (fwd > 0 && fwd < 40 && Math.abs(across) < 8) { let slide = Math.atan2(o.car.vy, o.car.vx) - o.car.heading; slide = Math.abs(Math.atan2(Math.sin(slide), Math.cos(slide))); if ((ov < 3 && now > 3) || (ov > 4 && slide > 1)) accident = true; }
  }
  const squeezed = left && right;
  console.log('TRACE OFF ' + JSON.stringify({ squeezed, accident, car: c.spec.id, point: POINTS ? +POINTS[field.indexOf(f)].toFixed(2) : null, skill: +f.drv.traits.skill.toFixed(2), t: +now.toFixed(2), prog: +(f.prog ?? 0).toFixed(0), cause, touchAgo, hitAgo, hitWith: f.lastHitWith, hitV: f.lastHitV, tooFast: +tooFast.toFixed(1), lineMax: +lineMax.toFixed(1), full: TRACE_FULL ? ring : undefined, v: last.v, vPlan: last.vPlan, vT: last.vT, grip: last.grip, planGrip: c.spec.planGrip ?? 1, gripLat: c.mods.gripLat, susp: c.levelsUsed?.suspension, back: +(st.fcBack || 0).toFixed(2), aware: +(st.fcAware || 0).toFixed(2), dodge: +st.dodge.toFixed(1), atk: !!st.atk, follow: !!st.follow, row }));
}
/** ROLLS=1: the car's step as the game's (game/ai.ts stepAIPhysics): a roll, the two-wheel state, the trip check. */
function stepWithRolls(f, now) {
  const c = f.car, dt = PHYSICS_STEP_SECONDS;
  if (rolling(c)) {
    stepRoll(c, dt, (kind, side, weight) => hitRoll(c, kind, side, weight));
    if (c.roll && c.roll.phase !== 'rolling' && c.roll.still > 1.5) { putBack(f); f.drv.relocate(); repair(c); c.roll = null; clearPendingRoll(c); f.resets++; inc.reset++; evt('reset', f); OPEN?.note(field.indexOf(f), 'reset'); }
    return;
  }
  const input = isTipping(c) ? tipSave(f.lastU) : tipEase(c, f.lastU, f.drv.traits.skill);
  const before = c._rolls || 0, kick = c._sideKick, ride = c._rideUp, pull = c._tipPull;
  step(c, input, dt);
  tripCheck(c, dt);
  stepTipping(c, dt);
  if ((c._rolls || 0) > before) {
    inc.roll++; OPEN?.note(field.indexOf(f), 'roll');
    if (TRACE) console.log('TRACE ROLL ' + JSON.stringify({ car: c.spec.id, t: +now.toFixed(2), prog: +(f.prog ?? 0).toFixed(0), v: +Math.hypot(c.vx, c.vy).toFixed(1), kickDv: kick ? +kick.dv.toFixed(1) : null, ride: !!ride, pull: +(pull ?? 0).toFixed(1), surf: c.surface?.id ?? c.surface?.name, suspension: c.levelsUsed?.suspension, body: c.levelsUsed?.body, lastHitAgo: +(now - (f.lastHitT ?? -99)).toFixed(2), lastHitV: f.lastHitV, lastHitWith: f.lastHitWith }));
  }
}
// EPOCHEVERY=s: the ground's grip step (weather epoch) moved every s seconds, as a changing weather does (the AI plans again)
// SPEEDLOG=1: build time (process start to the loop), loop time, steps; CPUPROF=file.cpuprofile / HEAPPROF=file.heapprofile: the loop only (not the level's building)
const SPEED = process.env.SPEEDLOG || process.env.CPUPROF || process.env.HEAPPROF ? { build: performance.now() } : null;
const inspSession = process.env.CPUPROF || process.env.HEAPPROF ? new (await import('node:inspector')).Session() : null;
if (inspSession) { inspSession.connect(); const post = (m, p) => new Promise((ok) => inspSession.post(m, p, ok));
  if (process.env.CPUPROF) { await post('Profiler.enable'); await post('Profiler.setSamplingInterval', { interval: 250 }); await post('Profiler.start'); }
  if (process.env.HEAPPROF) { await post('HeapProfiler.enable'); await post('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); } }
const SEC = process.env.SEC_FROM || SECP || process.env.CRASH_FILE || process.env.SNAP_FILE ? makeSection({ field, sub, total, dt: PHYSICS_STEP_SECONDS, prep: SECP, env: process.env,
  meta: { level: lv, carId, d, seed, fieldN: FN, from: +process.env.SEC_FROM, to: +process.env.SEC_TO } }) : null;
if (SECP) t = SEC.restore();
if (SPEED) SPEED.loop0 = performance.now();
// (process.env is slow to read: the dials the loop uses, read once; and each car's list of the other cars, made once
// - the field and its cars never change in the loop)
const ENVF = Object.fromEntries(["EVT","NODRAFT","OFFLOG","RESETLOG","SURF","TRACE_T","UNTIL","THINKSPIKE"].map((name) => [name, process.env[name]]));
const othersCache = new Map();
const othersOf = (self) => { let list = othersCache.get(self); if (!list) othersCache.set(self, list = Object.freeze(field.filter((o) => o !== self).map((o) => o.car))); return list; };
const wxm = process.env.EPOCHEVERY ? await import("../src/world/weather.ts") : null; let lastEp = 0; while (t < 200 + LAPS * 120) { if (wxm && t > 5 && t - lastEp >= +process.env.EPOCHEVERY) { lastEp = t; wxm.WEATHER.epoch++; }
  for (const f of field) {
    const c = f.car, lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    // (a level with bridges and tunnels - the stadiums' crossover: the car's level stepped and
    // held to it, as the game's physics step does - world/crossings.ts; else the barriers and solids)
    const v0x = c.vx, v0y = c.vy; if (L.LEVEL.crossings?.length) clampWorld(c, PHYSICS_STEP_SECONDS); else { L.barrierClamp(c); L.solidClamp(c); } if (DMG) { const hits0 = c.dmgHits || 0; hit(c, v0x, v0y, PHYSICS_STEP_SECONDS); if ((c.dmgHits || 0) > hits0) Object.assign(f, { lastHitT: t, lastHitV: +Math.hypot(v0x, v0y).toFixed(1), lastHitWith: 'wall' }); if (tooInjured(c)) { putBack(f); f.drv.relocate(); repair(c); f.dmgResets = (f.dmgResets || 0) + 1; inc.reset++; evt('reset', f); OPEN?.note(field.indexOf(f), 'reset'); f.inc = (f.inc || 0) + 1; } }
    L.applyGround(c, PHYSICS_STEP_SECONDS);
    const tDrive = performance.now(); f.lastU = f.drv.drive(c, PHYSICS_STEP_SECONDS, { cars: othersOf(f), lap, laps: LAPS }); { const took = performance.now() - tDrive; driveMs += took; if (THINKLOG) { THINKLOG.push([t, field.indexOf(f), took, tDrive]); if (ENVF.THINKSPIKE && took > +ENVF.THINKSPIKE) console.log(`SPIKE t ${t.toFixed(2)} car ${field.indexOf(f) + 1} ${took.toFixed(1)} ms cpu ${((p) => ((p.user + p.system) / 1000).toFixed(1))(process.cpuUsage(cpu0))} ${JSON.stringify(Object.fromEntries(Object.entries(globalThis.__SEC).filter(([, v]) => v > 0.3).map(([k, v]) => [k, +v.toFixed(1)])))}`); } }
    if (ROLLS) stepWithRolls(f, t); else step(c, f.lastU, PHYSICS_STEP_SECONDS);
    if (f.drv.state.edgeReturn) { const st = f.drv.state; edgeSteps.all++; if (st.atk || st.cover || Math.abs(st.dodge) > 0.3) edgeSteps.avoid++; if (field.some((o) => o !== f && Math.hypot(o.car.x - c.x, o.car.y - c.y) < 6)) edgeSteps.beside++; }
    if (ENVF.SURF && t > 12) { const k = c.surface.id || c.surface.name || String(c.surface.mu), S = surf[k] || (surf[k] = { t: 0, v: 0, vT: 0, brk: 0, lift: 0, under: 0, mu: c.surface.mu }), u = f.lastU || {}, sF = Math.abs(c.t.slipF || 0);
      S.t += PHYSICS_STEP_SECONDS; S.v += Math.hypot(c.vx, c.vy) * PHYSICS_STEP_SECONDS; S.vT += Math.min(95, f.drv.state.vT) * PHYSICS_STEP_SECONDS; if (u.brake > 0) S.brk += PHYSICS_STEP_SECONDS; else if ((u.throttle || 0) < 0.3) S.lift += PHYSICS_STEP_SECONDS; if (sF > 0.14) S.under += PHYSICS_STEP_SECONDS; }
    { const st = f.drv.state, A = f.acts;
      if (st.mist && st.mist !== A.lastMist) A.mist++;
      A.lastMist = st.mist;
      if (st.cover && st.cover !== A.lastCover) A.covers++;
      A.lastCover = st.cover;
      const tg = st.atk && st.atk.car;
      if (st.atk && st.atk !== A.lastAtk) { A.atkStart++; const l = -(tg.x - c.x) * Math.sin(c.heading) + (tg.y - c.y) * Math.cos(c.heading); A.atkGaps.push(Math.abs(l) - 1.8); }
      if (A.lastAtk && !st.atk) { const o = A.lastAtk.car, fwd = (o.x - c.x) * Math.cos(c.heading) + (o.y - c.y) * Math.sin(c.heading); if (fwd > 2) A.atkLost++; }
      A.lastAtk = st.atk; }
    f.stuck = Math.hypot(c.vx, c.vy) < 1 ? f.stuck + PHYSICS_STEP_SECONDS : 0;
    if (f.drv.state.follow && t > 12) f.fol = (f.fol || 0) + PHYSICS_STEP_SECONDS;   // QUEUEING: seconds held to the speed of a car ahead (after the start)
    if (f.stuck > 3 || f.drv.state.giveUp) { if (ENVF.RESETLOG) { const q = L.querySubtrack(sub, c.x, c.y); console.log(`PUTBACK #${f.car.spec.id.split("#")[1]} t ${t.toFixed(1)} lapdist ${q.trackDist.toFixed(0)} off ${(q.side === "left" ? 1 : -1) * q.dist | 0} at ${c.x.toFixed(0)},${c.y.toFixed(0)} v ${Math.hypot(c.vx, c.vy).toFixed(1)} giveUp ${!!f.drv.state.giveUp}`); } putBack(f); f.drv.relocate(); f.stuck = 0; f.resets++; inc.reset++; evt('reset', f); OPEN?.note(field.indexOf(f), 'reset'); f.inc = (f.inc || 0) + 1; }
    { const vv = Math.hypot(c.vx, c.vy); if (vv > 5 && t > 2) { let a = Math.atan2(c.vy, c.vx) - c.heading; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 1.22 && t - (f.spinT ?? -99) > 3) { f.spinT = f.troubleT = t; inc.spin++; evt('spin', f); OPEN?.note(field.indexOf(f), 'spin'); f.inc = (f.inc || 0) + 1; } } }
    // (the lap read as the game reads it: at the car's level, held on a bridge and where the lap
    // crosses itself on the ground - tools/lib/lapread.mjs)
    const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
    if (PROFILE && f.laps.length === 1 && isFinite(q.trackDist)) { const bin = Math.floor(q.trackDist / 5); PROFILE.speed[bin] = (PROFILE.speed[bin] || 0) + Math.hypot(c.vx, c.vy); PROFILE.brake[bin] = (PROFILE.brake[bin] || 0) + ((f.lastU && f.lastU.brake > 0.1) ? 1 : 0); PROFILE.count[bin] = (PROFILE.count[bin] || 0) + 1; }
    if (TRACE && t < 40 && isFinite(q.dist)) traceSample(f, q, t);
    if (ENVF.EVT && (f.ev = (f.ev || 0) + 1) % 12 === 0) {
      (f.qwRing ||= []).push(f.drv.state.qw ?? 0); if (f.qwRing.length > 30) f.qwRing.shift();
      let near = 1e9; for (const o of field) if (o !== f) near = Math.min(near, Math.hypot(o.car.x - c.x, o.car.y - c.y));
      f.gapMin = Math.min(f.gapMin ?? 1e9, near);
    }
    if (ENVF.EVT && f.prog != null) { const seg = Math.floor(f.prog / 100); f.spl ||= { t: [], gap: [] }; if (f.spl.t[seg] === undefined) { f.spl.t[seg] = +t.toFixed(2); f.spl.gap[seg] = +Math.min(f.gapMin ?? 99, 99).toFixed(0); f.gapMin = 1e9; } }
    // (where it was last on the road: the put-back's record)
    if (isFinite(q.dist) && q.dist <= sub.width / 2) f.lastOn = { dist: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist };
    if (isFinite(q.trackDist)) {
      // (out of the track's range - querySubtrack: dist Infinity, trackDist 0 - the progress holds,
      // as game/order.ts: that 0 read as the start line credited short laps)
      if (!isFinite(q.dist)) { /* hold */ } else if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq; if (Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.tl); f.tl = t; } }
      if (isFinite(q.dist)) f.lastQ = q.trackDist;
      SEC?.car(f, q, t);
      if (q.dist > sub.width / 2 + 0.5) { if (ENVF.OFFLOG && !f.wasOff) { const s = f.drv.state; console.log(`OFF #${f.car.spec.id.split("#")[1]} t ${t.toFixed(1)} d ${q.trackDist.toFixed(0)} v ${Math.hypot(c.vx, c.vy).toFixed(1)} vT ${s.vT.toFixed(1)} atk ${!!s.atk} cov ${!!s.cover} mist ${s.mist ? s.mist.kind : "-"} follow ${s.follow} dodge ${s.dodge.toFixed(1)}`); } if (TRACE && !f.wasOff && t < (+ENVF.TRACE_T || 40)) traceOff(f, q, t); if (!f.wasOff) f.troubleT = t; f.wasOff = true; f.off += PHYSICS_STEP_SECONDS; } else f.wasOff = false;
      if (q.dist > sub.width / 2 + INC_OFF) { if (!f.wellOff) { f.wellOff = true; inc.off++; evt('off', f); OPEN?.note(field.indexOf(f), 'off'); f.inc = (f.inc || 0) + 1; } } else if (q.dist < sub.width / 2) f.wellOff = false;
    }
  }
  if (!ENVF.NODRAFT) wakeStep(field.map((f) => f.car));
  const vS = DMG ? field.map((f) => [f.car.vx, f.car.vy]) : null;
  // every touching pair, classified in the REAR car's frame: NOSE-TAIL (lateral < 1.6 m) or SIDE; the first 8 s are the START
  let any = false;
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const A = field[a].car, B = field[b].car; if (Math.hypot(A.x - B.x, A.y - B.y) > 7) continue;
    const ddx = B.x - A.x, ddy = B.y - A.y, fwdAB = ddx * Math.cos(A.heading) + ddy * Math.sin(A.heading), latAB = -ddx * Math.sin(A.heading) + ddy * Math.cos(A.heading), roomAB = Math.abs(latAB) - 1.8;
    if (t > ACT_FROM && Math.abs(fwdAB) < 4 && roomAB < 0.5 && roomAB > -0.3) for (const k of [a, b]) { field[k].acts.alongT += PHYSICS_STEP_SECONDS; field[k].acts.room += roomAB * PHYSICS_STEP_SECONDS; field[k].acts.minRoom = Math.min(field[k].acts.minRoom ?? 9, roomAB); }
    // (a car on a bridge or in a tunnel touches only the cars on it, as contact.ts carContacts)
    if (!sameLevel(A, B) || !carContact(A, B)) continue;
    any = true; const key = a + ':' + b; field[a].lastTouchT = field[b].lastTouchT = t;
    if (t > ACT_FROM) for (const k of [a, b]) { field[k].acts.touchT += PHYSICS_STEP_SECONDS; if (Math.abs(latAB) >= 1.6) field[k].acts.sideT += PHYSICS_STEP_SECONDS; }
    if (!wasTouch.has(key)) { events++; OPEN?.contact(a, b, Math.hypot(A.vx - B.vx, A.vy - B.vy) > INC_HIT); SEC?.contact(a, b, Math.hypot(A.vx - B.vx, A.vy - B.vy) > INC_HIT); if (Math.hypot(A.vx - B.vx, A.vy - B.vy) > INC_HIT) { inc.hit++; evt('hit', field[a], field[b]); if (t < START_S) startBig++; field[a].inc = (field[a].inc || 0) + 1; field[b].inc = (field[b].inc || 0) + 1; } const fa = (B.x - A.x) * Math.cos(A.heading) + (B.y - A.y) * Math.sin(A.heading), rear = fa > 0 ? A : B, front = fa > 0 ? B : A;
      const l = -(front.x - rear.x) * Math.sin(rear.heading) + (front.y - rear.y) * Math.cos(rear.heading);
      kinds[t < START_S ? 'start' : Math.abs(l) < 1.6 ? 'noseTail' : 'side']++; }
    nowTouch.add(key);
  }
  if (DMG) field.forEach((f, i) => { const hits0 = f.car.dmgHits || 0; hit(f.car, vS[i][0], vS[i][1], PHYSICS_STEP_SECONDS); if ((f.car.dmgHits || 0) > hits0) Object.assign(f, { lastHitT: t, lastHitV: +Math.hypot(vS[i][0], vS[i][1]).toFixed(1), lastHitWith: 'car' }); });
  if (any) touchT += PHYSICS_STEP_SECONDS;
  wasTouch = nowTouch; nowTouch = new Set();
  t += PHYSICS_STEP_SECONDS;
  OPEN?.tick(t);
  if (SEC?.tick(t)) break;
  // (UNTIL=c2: 20 s after the first car leaves the opening - a long lap, only its start wanted)
  if (OPEN && ENVF.UNTIL === 'c2') { if (exitSeen === null && field.some((f) => f.prog >= OPEN.exitDist)) exitSeen = t; if (exitSeen !== null && t > exitSeen + 20) break; }
  // (UNTIL=finish: the race ends when every car has done its laps)
  if (ENVF.UNTIL === 'finish' && field.every((f) => f.laps.length >= LAPS)) break;
  if (OPEN && ENVF.UNTIL === 'lead1' && field.some((f) => f.prog >= total)) { lead1Order = OPEN.order(); break; }
  // overtakes: the running order by progress, once a second
  if (Math.abs(t % 1) < PHYSICS_STEP_SECONDS && t > 5) { const o = field.map((f, i) => [f.prog, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(','); if (order && o !== order) { const A = order.split(','), B = o.split(','); for (let k = 0; k < N; k++) if (A[k] !== B[k]) { overtakes++; break; } } order = o; }
  // PASSES: a pair swaps running order and HOLDS it 3 s (after the first 12 s, so the start's shuffle is not counted)
  if (t > 12 && Math.abs(t % 0.5) < PHYSICS_STEP_SECONDS) for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const k = a + ':' + b, ahead = field[a].prog > field[b].prog, P = pairs[k] || (pairs[k] = { ahead, since: t, held: ahead });
    if (ahead !== P.ahead) { P.ahead = ahead; P.since = t; }
    if (P.ahead !== P.held && t - P.since >= 3) { P.held = P.ahead; passes++; const [win, lose] = P.ahead ? [field[a], field[b]] : [field[b], field[a]]; passKinds[t - (lose.troubleT ?? -99) < 11 ? 'free' : t - (win.troubleT ?? -99) < 23 ? 'regain' : 'clean']++; }
  }
  if (STAGE && t > STAGE_T) break;
  if (field.every((f) => f.prog != null && f.prog >= total * LAPS)) break;
}
if (ENVF.EVT) for (const f of field) console.log('TRACE SPL ' + JSON.stringify({ point: POINTS ? +POINTS[field.indexOf(f)].toFixed(2) : null, t: f.spl?.t ?? [], gap: f.spl?.gap ?? [] }));
console.log(`${lv} ${carId} diff ${d} x${N} seed ${seed}: ${t.toFixed(0)} s | contact ${touchT.toFixed(1)} s in ${events} events (${JSON.stringify(kinds)}) | order changes ${overtakes} | PASSES ${passes} PASSKINDS ${JSON.stringify(passKinds)} | INCIDENTS ${inc.off + inc.spin + inc.hit + inc.reset} ${JSON.stringify(inc)} | START-BIG ${startBig} | EDGE-RETURN s ${(edgeSteps.all * PHYSICS_STEP_SECONDS).toFixed(1)} avoiding ${(edgeSteps.avoid * PHYSICS_STEP_SECONDS).toFixed(1)} beside ${(edgeSteps.beside * PHYSICS_STEP_SECONDS).toFixed(1)} | FOLLOW ${field.reduce((a, f) => a + (f.fol || 0), 0).toFixed(0)} s`);
console.log('ACTS ' + JSON.stringify({ minutes: (t - 12) / 60 * N, cars: field.map((f) => ({ ...f.acts, lastMist: undefined, lastCover: undefined, lastAtk: undefined, lap: f.laps[1] ?? null, bill: Math.round(f.car.dmgBill || 0), done: f.prog == null ? 0 : f.prog / total })) }));
if (OPEN) console.log('OPEN ' + JSON.stringify({ ...OPEN.report(lead1Order), drive: field.map((f) => ({ persona: f.drv.traits.persona, skill: +f.drv.traits.skill.toFixed(2), laps: f.laps.map((x) => +x.toFixed(1)) })), points: POINTS || (RANKMIX ? field.map((f, i) => RANKMIX[i % RANKMIX.length]) : null), wallS: +((performance.now() - wall0) / 1000).toFixed(1), driveMs: +driveMs.toFixed(0) }));
if (STAGE) console.log('STAGE ' + JSON.stringify({ hard: inc.hit, spins: inc.spin, off: inc.off, events, light: events - inc.hit, touchT }));
if (PROFILE) console.log('PROFILE ' + JSON.stringify(PROFILE.speed.map((s, i) => [Math.round(100 * s / PROFILE.count[i]) / 100, Math.round(100 * PROFILE.brake[i] / PROFILE.count[i]) / 100])));
if (process.env.SURF) for (const [k, S] of Object.entries(surf).sort((x, y) => y[1].t - x[1].t)) console.log(`  SURF ${k.padEnd(11)} mu ${S.mu} | ${S.t.toFixed(0)} car-s | v ${(S.v / S.t).toFixed(1)} vs target ${(S.vT / S.t).toFixed(1)} | braking ${(100 * S.brk / S.t).toFixed(0)} % lifting ${(100 * S.lift / S.t).toFixed(0)} % front-slip>0.14 ${(100 * S.under / S.t).toFixed(0)} %`);
for (const f of field) console.log(`  #${f.car.spec.id.split('#')[1]} ${RANKMIX ? 'along ' + RANKMIX[field.indexOf(f) % RANKMIX.length] + ' ' : POINTS ? 'along ' + POINTS[field.indexOf(f)].toFixed(2) + ' ' : ''}${f.drv.traits.persona.padEnd(10)} pace ${f.drv.traits.pace.toFixed(3)} skill ${f.drv.traits.skill.toFixed(2)} | laps ${f.laps.length} [${f.laps.map((x) => x.toFixed(1)).join(', ')}] | off ${f.off.toFixed(1)} s | inc ${f.inc || 0} | resets ${f.resets} dmgR ${f.dmgResets || 0} bill ${Math.round(f.car.dmgBill || 0)} | near ${(f.drv.state.nearT || 0).toFixed(0)} s atk ${f.drv.state.nAtk || 0} | done ${(f.prog / total).toFixed(2)}`);
if (THINKLOG) {
  const ms = THINKLOG.map((row) => row[2]).sort((x, y) => x - y), med = ms[ms.length >> 1];
  await new Promise((done) => setTimeout(done, 200));
  const gcIn = (from, len) => GCS.reduce((sum, [at, dur]) => sum + Math.max(0, Math.min(from + len, at + dur) - Math.max(from, at)), 0);
  const clean = THINKLOG.map((row) => [row[0], row[1], row[2] - gcIn(row[3], row[2]), row[3]]);
  const cms = clean.map((row) => row[2]).sort((x, y) => x - y);
  console.log(`THINKNOGC max ${cms[cms.length - 1].toFixed(2)} ms, p99.9 ${cms[Math.floor(cms.length * 0.999)].toFixed(2)} ms; GC total ${GCS.reduce((sum, e) => sum + e[1], 0).toFixed(0)} ms in ${GCS.length} runs`);
  const worst = [...THINKLOG].sort((x, y) => y[2] - x[2]).slice(0, 20);
  console.log(`THINK ${THINKLOG.length} calls, median ${med.toFixed(3)} ms, p99 ${ms[Math.floor(ms.length * 0.99)].toFixed(3)} ms, max ${ms[ms.length - 1].toFixed(2)} ms, max/median ${(ms[ms.length - 1] / med).toFixed(0)}x`);
  for (const [at, who, took, from] of worst) console.log(`  THINKWORST t ${at.toFixed(2)} car ${who + 1} ${took.toFixed(2)} ms (gc inside ${gcIn(from, took).toFixed(2)})`);
  const steps = new Map(); for (const [at, , took] of THINKLOG) steps.set(at, (steps.get(at) || 0) + took);
  const sums = [...steps.values()].sort((x, y) => x - y);
  console.log(`THINKSTEP median ${sums[sums.length >> 1].toFixed(2)} ms, p99 ${sums[Math.floor(sums.length * 0.99)].toFixed(2)} ms, max ${sums[sums.length - 1].toFixed(2)} ms (all cars in one step)`);
}

SEC?.report();
if (SPEED) {
  const loopMs = performance.now() - SPEED.loop0, steps = Math.round(t / PHYSICS_STEP_SECONDS);
  console.log(`SPEED build ${SPEED.build.toFixed(0)} ms | loop ${loopMs.toFixed(0)} ms | ${steps} steps | ${(loopMs / steps).toFixed(3)} ms a step | ${(loopMs / steps / N * 1000).toFixed(1)} us a car-step | in the loop: drive() ${driveMs.toFixed(0)} ms`);
}
if (inspSession) {
  const post = (m, p) => new Promise((ok) => inspSession.post(m, p, (err, res) => ok(res)));
  const { writeFileSync } = await import('node:fs');
  if (process.env.CPUPROF) writeFileSync(process.env.CPUPROF, JSON.stringify((await post('Profiler.stop')).profile));
  if (process.env.HEAPPROF) writeFileSync(process.env.HEAPPROF, JSON.stringify((await post('HeapProfiler.stopSampling')).profile));
}
// (run alone, the tool ends when its report is written: a message port the game leaves open can keep node waiting)
if (/aifieldcheck\.mjs$/.test(process.argv[1] ?? '')) process.stdout.write('', () => process.exit(0));
