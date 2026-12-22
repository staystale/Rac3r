// pitcheck.mjs - DO EVERY CLASS OF CAR PIT? (12-21 "every car should work in pit stops"): headless on
// the fake clock, the game's own pitInput / pitChosen (game/pitstop.ts) for the PLAYER, the AI's own
// pit driver (ai/driverPits.ts) for the AI, with PIT STOPS ON in a 5-lap race at a venue with a pit
// lane (so fuel is on and the race is long enough to need a stop). Per car: ENTRY (reached the lane
// on its way in), BOX (the menu opened / the AI stood in its box), REFUEL (litres in), TYRES (the
// menu offers fitting tyres and the stop fits them, wear to nothing), REPAIR (damage set before is
// gone), REJOIN (drove down the lane to its end without a put-back), AI (the same for the AI).
// node tools/pitcheck.mjs [ids,comma|all] [level]   ids may be a build key "road-id:series"
// PITSALL=1 (or ?pitsall) the fix is on
// node tools/pitcheck.mjs field [level]   FIELD CHECK: a field with the Skool bus, the Citarro, a
// rig and short cars arrives at the lane in many orders, each given its box by the game's own pick
// (world/pitpick.ts) and stood in it; no two cars' footprints (cab, trailer) may overlap, and the
// boxes each got are printed
import * as L from '../src/lab.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../src/vehicle.ts';
import { stepDamage, tooInjured, repair, hit, applyBurst, damageInit } from '../src/damage.ts';
import { createCones } from '../src/cones.ts';
import { hitchTrailer, trailerBehind } from '../src/physics/trailer.ts';
import { stepRigTrailer } from '../src/game/rigstep.ts';
import { applyGround } from '../src/world/wear.ts';
import { clampWorld } from '../src/world/crossings.ts';
import { createAIDriver } from '../src/ai/circuit.ts';
import { aiTraits } from '../src/ai/traits.ts';
import { game, shared } from '../src/game/state.ts';
import { pitInput, pitView, pitChosen, resetPitStop, myBox } from '../src/game/pitstop.ts';
import { aiFuel, fuelStep, rateOf, fillForRace } from '../src/game/fuel.ts';
import { pointAlong, lineLength } from '../src/world/venuegeo.ts';
import { shareInBox, pickBox, boxSpan } from '../src/world/pitpick.ts';
import { FAST_SHARE } from '../src/world/pitlane.ts';
import { applyTyre, ROSTER } from '../src/cars.ts';
import { raceTyreOf } from '../src/racegrip.ts';
import { roadIdOf, RACE_VERSIONS } from '../src/raceversions.ts';
import { runningClsOf } from '../src/carclass.ts';

let seed = 0x5eed;
Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const [idsArg = 'rep', levelArg = 'brands-snatch'] = process.argv.slice(2);
const LAPS = 5, FAR = 1e7;

// one of each family (the owner's list), builds as "road:series"
const REP = ['hatch-fwd', 'saloon-rwd', 'estate-4x4', 'lend-discoverer', 'transfit-lwb', 'sprintah-w906',
  'mxfiver-na', 'seven-420r', 'lambo-awd', 'maclaren-720s', 'muscle-rwd', 'mini-fwd', 'fyat-500f',
  'aerial-atomm', 'scanyah-r450', 'volvoh-fh460', 'kamass-4326', 'mershady-unimug', 'skool-bus',
  'routemonster', 'adl-enviro400', 'mershady-citarro', 'tractor', 'effing-tt', 'gravedigga-monsta',
  'bigfut-monsta', 'torro-locko', 'defunder-110', 'stadyum-sst1', 'wrz-awd', 'rally-4x4', 'kit-2l',
  'wrz-awd:wrc', 'citrone-xsarah:wrc', 'fiester-mk7:rally', 'rx-super', 'olsbugs-rxlite',
  'citrone-ds3rx:rxsuper', 'civvic-btcc', 'ashtray-j:btcc', 'porch-gt3r', 'lambo-awd:gt3', 'naffcar',
  'track-rwd', 'f2-rwd', 'f1t-freeari', 'ts010', 'porch-962c', 'bmv-e36peak', 'folks-idr',
  'drift-s13:drift', 'volvoh-240folk:folk'];
const ALL = [...ROSTER.map((row) => row.id), ...Object.keys(RACE_VERSIONS)];
const ids = idsArg === 'rep' ? REP : idsArg === 'all' ? ALL : idsArg.split(',');

L.setLevel(levelArg); L.clearWear();
const level = L.LEVEL, sub = level.subtrack, total = sub.totalDist, pits = level.pits;
if (!pits) { console.log(`${levelArg}: no pit lane`); process.exit(1); }
const laneLen = lineLength(pits.pts);

/** The car made for an id or a build key: its road id, its race tyre, its build. */
function carOf(key, tag) {
  const roadId = roadIdOf(key), car = makeCar(roadId);
  car.spec = { ...car.spec, id: tag ? roadId + '#' + tag : roadId };
  if (key.includes(':')) { car.build = key; applyTyre(car.spec, raceTyreOf(key)); }
  damageInit(car); car.tyreWear = [0.5, 0.5, 0.5, 0.5];
  return car;
}

/** The car's m along the pit lane (and the lane's point there). */
function alongOf(x, y) {
  let best = Infinity, along = 0, run = 0;
  for (let k = 1; k < pits.pts.length; k++) {
    const [ax, ay] = pits.pts[k - 1], dx = pits.pts[k][0] - ax, dy = pits.pts[k][1] - ay;
    const len = Math.hypot(dx, dy) || 1e-9, share = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (len * len)));
    const gap = Math.hypot(x - ax - dx * share, y - ay - dy * share);
    if (gap < best) { best = gap; along = run + share * len; }
    run += len;
  }
  return along;
}

/** Pure pursuit down the lane: to the box's middle and a stop there (box given), else on at speed. */
function laneDrive(car, box, phase) {
  const along = alongOf(car.x, car.y), boxAlong = box ? alongOf(box.x, box.y) : Infinity;
  const toBox = boxAlong - along, speed = Math.hypot(car.vx, car.vy);
  const aimAlong = Math.min(laneLen, along + 7);
  const mid = pointAlong(pits.pts, aimAlong) || pointAlong(pits.pts, laneLen - 0.1);
  // (to the garages' side near the box, the fast lane's side otherwise)
  const side = pits.boxes[0].side, quarter = pits.width / 4;
  const toGarage = box && phase === 'in' ? Math.max(0, Math.min(1, 1 - (toBox - 6) / 20)) : 0;
  const lat = side * quarter * toGarage - (phase === 'in' ? 0 : 0) - side * pits.width * FAST_SHARE * (1 - toGarage);
  const aimX = mid.x + mid.nx * lat, aimY = mid.y + mid.ny * lat;
  const want = Math.atan2(aimY - car.y, aimX - car.x);
  const err = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading));
  const target = box && phase === 'in' ? (toBox < 0.4 ? 0 : Math.max(2, Math.min(13, Math.sqrt(2 * 2 * toBox) + 0.2))) : 13;
  const stopDist = box && phase === 'in' ? toBox : Infinity;
  const brake = speed > target + 0.7 ? Math.min(1, 0.3 + (speed - target) * 0.3) : 0;
  const throttle = speed < target && !(stopDist < 0.3) ? Math.min(0.5, 0.1 + (target - speed) * 0.1) : 0;
  return { steer: Math.max(-1, Math.min(1, err * 2.2)), throttle, brake, handbrake: 0,
    reverse: 0, shiftUp: false, shiftDown: false };
}

/** The player's stop: in, box, menu, work, GO, on down the lane. */
function playerStop(key) {
  const out = { entry: false, box: false, refuel: false, tyres: false, repair: false, rejoin: false, note: [] };
  const car = carOf(key);
  Object.assign(shared, { pitsOn: true, raceLaps: LAPS });
  Object.assign(game, { car, ai: [] });
  let choice = null;
  shared.menu = { pitStop: (view, done) => {
    out.view = view; choice = { tyre: view.current, repair: true, fuel: 'full' }; done(choice); } };
  resetPitStop();
  const start = pointAlong(pits.pts, 3), ahead = pointAlong(pits.pts, 4);
  reset(car, start.x, start.y, Math.atan2(ahead.y - start.y, ahead.x - start.x));
  car.vx = 8 * Math.cos(car.heading); car.vy = 8 * Math.sin(car.heading);
  game.cones = createCones(); game.traffic = { cars: [] };
  hitchTrailer(car);
  car.tyreWear = [0.6, 0.6, 0.6, 0.6]; car.dmg = [0.4, 0.4, 0.4, 0.4];
  car.fuelL = Math.max(1, (car.fuelL ?? 5) * 0.3);
  const fuel0 = car.fuelL, tyreBefore = car.spec.tyre?.id ?? 'stock';
  let phase = 'in', t = 0, stopped = false, wasInLane = false;
  for (; t < 160; t += DT) {
    const box = myBox();
    let inp = phase === 'in' || phase === 'on' ? laneDrive(car, box || pits.boxes.at(-1), phase) : { throttle: 0, brake: 1, steer: 0, handbrake: 0 };
    if (!box && phase === 'in') inp = laneDrive(car, null, 'in');
    if (phase === 'in' && box) inp.speedBoxed = true;
    inp = pitInput(inp);
    if (game.pitLimiter) wasInLane = true;
    clampWorld(car, DT); applyGround(car, DT);
    inp = fuelStep(car, inp, DT);
    const v0x = car.vx, v0y = car.vy;
    step(car, inp, DT); hit(car, v0x, v0y); applyBurst(car); stepDamage(car, DT);
    stepRigTrailer(car, inp.brake, DT, { cones: game.cones, traffic: game.traffic, rnd: Math.random });
    if (process.env.DEBUG && Math.round(t / DT) % 240 === 0) {
      console.log(`  t ${t.toFixed(0)} along ${alongOf(car.x, car.y).toFixed(1)} box ${box ? alongOf(box.x, box.y).toFixed(1) : '-'} v ${Math.hypot(car.vx, car.vy).toFixed(1)} share ${box ? shareInBox(car, box).toFixed(2) : '-'} phase ${phase}`);
    }
    if (!out.box && out.view) { out.box = true; out.boxShare = box ? shareInBox(car, box).toFixed(2) : '-'; }
    if (out.view && !stopped && game.pitGo) { stopped = true; phase = 'on'; }
    if (phase === 'on' && alongOf(car.x, car.y) > laneLen - 3) { out.rejoin = true; break; }
  }
  out.entry = wasInLane;
  out.refuel = (car.fuelL ?? 0) > fuel0 + 0.5 || car.fuelL == null;
  out.fuel = `${fuel0.toFixed(0)}->${(car.fuelL ?? NaN).toFixed(0)} L of ${rateOf(car).tankL}`;
  out.tyres = !!out.view && out.view.tyres.length > 0 && car.tyreWear.every((w) => w < 0.05);
  out.tyreSet = `${tyreBefore}->${car.spec.tyre?.id ?? 'stock'} (${out.view ? out.view.tyres.length : 0} offered)`;
  out.repair = car.dmg.every((d) => d === 0);
  if (car.trailer) out.note.push(`towing ${car.trailer.spec.len} m trailer, pin ${car.trailer.pinFree ? 'BROKEN' : 'held'}`);
  if (!out.box) out.note.push(`never stopped in box (t ${t.toFixed(0)}s)`);
  return out;
}

/** The AI's stop: one AI of the car, fuel the reason, to the end of its race. */
function aiStop(key) {
  const out = { ai: false, note: [] };
  const car = carOf(key, 1);
  Object.assign(shared, { pitsOn: true, raceLaps: LAPS });
  Object.assign(game, { ai: [], car: Object.assign(makeCar('hatch-rwd'), { x: FAR, y: FAR }), traffic: { cars: [] } });
  const startDist = L.querySubtrack(sub, level.spawn.x, level.spawn.y).trackDist;
  const spot = L.onTrack(sub, ((startDist - 8) % total + total) % total, 1.6, {});
  reset(car, spot.x, spot.y, spot.rot);
  game.cones = createCones();
  hitchTrailer(car);
  const driver = createAIDriver(level, aiTraits(2, 0, 1, 7));
  fillForRace(car, driver.stopLap(LAPS));
  car.tyreWear = [0.3, 0.3, 0.3, 0.3];
  const fuel0 = car.fuelL;
  const entry = { car, driver, drv: driver, prog: -8, last: startDist, putBacks: 0 };
  game.ai = [entry];
  let stuck = 0, fuelPrev = car.fuelL, before = null, after = null, wearAfter = null, rejoined = false;
  const maxT = LAPS * total / 18 + 100;
  for (let t = 0; t < maxT; t += DT) {
    const lap = Math.max(1, Math.floor(entry.prog / total) + 1);
    if (lap > LAPS) break;
    const v0x = car.vx, v0y = car.vy;
    clampWorld(car, DT); hit(car, v0x, v0y); applyGround(car, DT);
    const want = driver.drive(car, DT, () => ({ obstacles: [], cars: [], lap, laps: LAPS,
      pits: { on: true, compulsory: false, fuel: aiFuel } }));
    if (car.trailer) hitchTrailer(car);
    step(car, fuelStep(car, want, DT), DT); stepDamage(car, DT);
    stepRigTrailer(car, want.brake, DT, { cones: game.cones, traffic: game.traffic, rnd: Math.random });
    const pit = driver.state.pit;
    if (pit && pit.phase === 'stopped' && before == null) {
      before = fuelPrev; after = car.fuelL; wearAfter = car.tyreWear.every((w) => w < 0.05);
    }
    if (pit && pit.done && pit.phase === 'out') rejoined = true;
    fuelPrev = car.fuelL;
    const inBox = pit && pit.phase === 'stopped';
    stuck = !inBox && Math.hypot(car.vx, car.vy) < 1 ? stuck + DT : 0;
    if (tooInjured(car) || stuck > 6) {
      const q = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, q.x, q.y, q.heading); repair(car);
      if (process.env.DEBUG) console.log(`  put-back t ${t.toFixed(0)} lap ${lap} phase ${pit?.phase} m ${L.querySubtrack(sub, car.x, car.y).trackDist.toFixed(0)} injured ${tooInjured(car)} stuck ${stuck.toFixed(1)}`);
      driver.relocate(); stuck = 0; entry.putBacks++;
    }
    const now = L.querySubtrack(sub, car.x, car.y).trackDist;
    let delta = now - entry.last; if (delta > total / 2) delta -= total; if (delta < -total / 2) delta += total;
    if (Math.abs(delta) < 30) entry.prog += delta;
    entry.last = now;
  }
  const pit = driver.state.pit || {};
  out.ai = !!pit.done && before != null && wearAfter && rejoined && entry.putBacks === 0
    && (after > before + 0.5);
  out.aiFuel = before == null ? 'no stop' : `${before.toFixed(0)}->${after.toFixed(0)} L (start ${fuel0.toFixed(0)})`;
  out.stopped = !!pit.done; out.putBacks = entry.putBacks; out.laps = (entry.prog / total).toFixed(1);
  out.plan = pit.plan;
  return out;
}

// the field: a long bus, a longer one, a rig, a double decker and short cars
const FIELD = ['hatch-rwd', 'skool-bus', 'saloon-rwd', 'mershady-citarro', 'scanyah-r450',
  'estate-4x4', 'routemonster', 'fyat-500f'];
// the same with seven more short cars: 11 cars for 21 boxes (the long ones lie across 3 each)
const CROWD = [...FIELD, 'mini-fwd', 'seven-420r', 'muscle-rwd', 'lambo-awd', 'hatch-fwd',
  'porch-gt3r', 'track-rwd'];

/** A car's footprints stood in a box: its body, and its trailer lined up behind it. */
function printsAt(car, box) {
  const cos = Math.cos(box.heading), sin = Math.sin(box.heading);
  const rects = [{ x: box.x, y: box.y, len: car.spec.len, wid: car.spec.wid }];
  if (car.trailer) {
    const { back, len, wid } = trailerBehind(car);
    rects.push({ x: box.x - cos * back, y: box.y - sin * back, len, wid });
  }
  return rects.map((rect) => ({ ...rect, heading: box.heading }));
}

/** Whether two oriented rectangles overlap (separating axes), shrunk by 5 cm each side. */
function overlap(one, two) {
  const corners = (rect) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([along, across]) => [
    rect.x + Math.cos(rect.heading) * (rect.len / 2 - 0.05) * along - Math.sin(rect.heading) * (rect.wid / 2 - 0.05) * across,
    rect.y + Math.sin(rect.heading) * (rect.len / 2 - 0.05) * along + Math.cos(rect.heading) * (rect.wid / 2 - 0.05) * across]);
  for (const rect of [one, two]) for (const turn of [0, Math.PI / 2]) {
    const ax = Math.cos(rect.heading + turn), ay = Math.sin(rect.heading + turn);
    const [lo1, hi1] = projectOn(corners(one), ax, ay), [lo2, hi2] = projectOn(corners(two), ax, ay);
    if (hi1 < lo2 || hi2 < lo1) return false;
  }
  return true;
}
const projectOn = (points, ax, ay) => {
  const along = points.map(([x, y]) => x * ax + y * ay);
  return [Math.min(...along), Math.max(...along)];
};

/** One arrival order: each car takes its box and stands in it; the boxes given, the overlaps. */
function fieldRun(order) {
  const cars = order.map((key) => {
    const car = carOf(key);
    car.x = car.y = FAR; car.heading = 0; car._pitPick = -1;
    hitchTrailer(car);
    return car;
  });
  const given = [];
  cars.forEach((car) => {
    const index = pickBox(pits, car, cars);
    car._pitPick = index;
    given.push(index);
    if (index >= 0) { car.x = pits.boxes[index].x; car.y = pits.boxes[index].y; car.heading = pits.boxes[index].heading; }
  });
  const clashes = [];
  for (let one = 0; one < cars.length; one++) for (let two = one + 1; two < cars.length; two++) {
    if (given[one] < 0 || given[two] < 0) continue;
    const bodies = printsAt(cars[one], pits.boxes[given[one]]), others = printsAt(cars[two], pits.boxes[given[two]]);
    if (bodies.some((mine) => others.some((theirs) => overlap(mine, theirs)))) clashes.push(`${order[one]}@${given[one]} x ${order[two]}@${given[two]}`);
  }
  const spans = cars.map((car, at) => (given[at] < 0 ? '-' : `${order[at]}:${given[at]}(-${boxSpan(car, pits.boxes).behind}/+${boxSpan(car, pits.boxes).ahead})`));
  return { given, clashes, spans, missing: given.filter((index) => index < 0).length };
}

/** The field in its order, reversed, and shuffled (seeded) orders. */
function fieldCheck(field) {
  console.log(`FIELD ${field.length} cars, ${pits.boxes.length} boxes, PITSALL ${process.env.PITSALL ? 'on' : 'off'}`);
  const orders = [field, field.slice().reverse()];
  for (let run = 0; run < 30; run++) orders.push(field.slice().sort(() => Math.random() - 0.5));
  let clashed = 0, unplaced = 0;
  orders.forEach((order, at) => {
    const { clashes, spans, missing } = fieldRun(order);
    clashed += clashes.length ? 1 : 0; unplaced += missing;
    if (at < 3 || clashes.length) console.log(`order ${at}: ${spans.join(' ')}${clashes.length ? ' CLASH ' + clashes.join(', ') : ''}`);
  });
  console.log(`FIELD RESULT: ${orders.length} orders, ${clashed} with overlapping cars, ${unplaced} cars given no box`);
}
if (idsArg === 'field') { fieldCheck(FIELD); fieldCheck(CROWD); process.exit(0); }

const yn = (flag) => (flag ? 'ok' : 'FAIL');
console.log(`${levelArg}: lane ${laneLen.toFixed(0)} m x ${pits.width} m, ${pits.boxes.length} boxes of ${pits.boxes[0].len} x ${pits.boxes[0].wid} m; PITSALL ${process.env.PITSALL ? 'on' : 'off'}`);
console.log('car | class(fuel) | len x wid | entry | box(share) | refuel | tyres | repair | rejoin | AI | fuel / tyre notes');
for (const key of ids) {
  const base = carOf(key), cls = runningClsOf(base.spec.id, base.build ?? null);
  let row;
  try {
    const player = playerStop(key), ai = aiStop(key);
    row = `${key} | ${cls} | ${base.spec.len} x ${base.spec.wid} | ${yn(player.entry)} | ${yn(player.box)}(${player.boxShare ?? '-'}) | `
      + `${yn(player.refuel)} | ${yn(player.tyres)} | ${yn(player.repair)} | ${yn(player.rejoin)} | `
      + `${yn(ai.ai)} (stop ${ai.stopped ? 'y' : 'N'}, put-backs ${ai.putBacks}, laps ${ai.laps}) | `
      + `${player.fuel}; AI ${ai.aiFuel}; ${player.tyreSet} ${player.note.join(', ')}`;
  } catch (err) { row = `${key} | ERROR ${String(err.stack || err).split("\n").slice(0, 9).join(' / ')}`; }
  console.log(row);
}
process.exit(0);
