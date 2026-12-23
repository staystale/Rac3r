// _edgeaudit.mjs - THE OPEN-EDGES AUDIT: for every level, how much the box (floor edge, 3.5 m kerb,
// 42 m run-off, fence) matters today. Node only, no browser.
//   STATIC   road (lap, lanes) to the fence: nearest road edge to the fence, the length of road
//            within NEAR_M of it, and how much of that road has a barrier between it and the fence
//            (an axis ray from the road point out to the fence; the barriers are the level's own
//            Armco, walls, tyre walls). Levels with no road: the floor's size and how much of the
//            floor's perimeter has a barrier within 15 m.
//   RUN      a lap with the racing AI field (circuits) or the demo driver (stages): fence contacts
//            (the step fenceClamp moved the car), contacts per car per lap, the furthest any car
//            went past the road edge and past the floor edge.
// node tools/scratch/_edgeaudit.mjs [--ids a,b] [--static] [--near 60] [--run-within 100]
// Switch-gated circuits: ALBERTPARK=1 REDBULLRING=1 INTERLAGOS=1 IMOLA=1 ZANDVOORT=1 MONTREAL=1.
import * as L from '../../src/lab.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
import { fenceClamp } from '../../src/world/obstacles.ts';
import { clampWorld } from '../../src/world/crossings.ts';

addStageLevels();
addHighwayLevel();

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const NEAR_M = +option('--near', 60);
const RUN_WITHIN_M = +option('--run-within', 100);
const STATIC_ONLY = args.includes('--static');
const ONLY = option('--ids', '').split(',').filter(Boolean);
const FIELD = 4;
const LAPS = 2;
const RUN_SECONDS = 420;
const CAR = 'hatch-rwd';

/** Seeded generator so a run repeats. */
function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(state ^ (state >>> 15), 1 | state);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
}

/** Metres from (x, y) to the nearest floor edge, and which side: x0 x1 y0 y1. */
function edgeSide(x, y) {
  const sides = [['x0', x - L.FX0], ['x1', L.FX1 - x], ['y0', y - L.FY0], ['y1', L.FY1 - y]];
  sides.sort((one, two) => one[1] - two[1]);
  return { side: sides[0][0], inside: sides[0][1] };
}

/** Where the axis ray from (x, y) leaves the box: the fence line on that side. */
function fenceEnd(x, y, side) {
  if (side === 'x0') return [L.FX0 - L.RUNOFF_W, y];
  if (side === 'x1') return [L.FX1 + L.RUNOFF_W, y];
  if (side === 'y0') return [x, L.FY0 - L.RUNOFF_W];
  return [x, L.FY1 + L.RUNOFF_W];
}

/** Whether segment p-q crosses segment a-b. */
function crosses(px, py, qx, qy, ax, ay, bx, by) {
  const orient = (ox, oy, ux, uy, vx, vy) => Math.sign((ux - ox) * (vy - oy) - (uy - oy) * (vx - ox));
  return orient(px, py, qx, qy, ax, ay) !== orient(px, py, qx, qy, bx, by)
    && orient(ax, ay, bx, by, px, py) !== orient(ax, ay, bx, by, qx, qy);
}

/** The level's own walls as segments [ax, ay, bx, by, kind]. */
function wallSegments(level) {
  const segments = [];
  for (const barrier of level.barriers || []) {
    if (barrier.kind === 'line') continue;
    for (let i = 0; i + 1 < barrier.pts.length; i++) {
      const [ax, ay] = barrier.pts[i], [bx, by] = barrier.pts[i + 1];
      segments.push([ax, ay, bx, by, barrier.kind]);
    }
    if (barrier.closed && barrier.pts.length > 2) {
      const first = barrier.pts[0], last = barrier.pts[barrier.pts.length - 1];
      segments.push([last[0], last[1], first[0], first[1], barrier.kind]);
    }
  }
  return segments;
}

/** The road as sample points {x, y, half}: the lap, then the lanes. */
function roadPoints(level) {
  const points = [];
  const sub = level.subtrack;
  if (sub) for (const pt of sub.pts) points.push({ x: pt.x, y: pt.y, half: sub.width / 2, lap: true });
  for (const lane of level.lanes || []) {
    for (const [x, y] of lane.pts) points.push({ x, y, half: lane.width / 2 });
  }
  return points;
}

/** The static half: road-to-fence distances and how much of the near road has a wall. */
function staticAudit(level) {
  const walls = wallSegments(level);
  const roads = roadPoints(level);
  let nearest = Infinity, nearSide = '-', nearAt = null, nearCount = 0, walled = 0;
  let lapNearest = Infinity, lapNear = 0;
  let toKerb = Infinity;
  for (const road of roads) {
    const { side, inside } = edgeSide(road.x, road.y);
    const toFence = inside + L.RUNOFF_W - road.half;
    toKerb = Math.min(toKerb, inside - L.KERB_W - road.half);
    if (toFence < nearest) { nearest = toFence; nearSide = side; nearAt = [road.x, road.y]; }
    if (road.lap) {
      lapNearest = Math.min(lapNearest, toFence);
      if (toFence <= NEAR_M) lapNear++;
    }
    if (toFence > NEAR_M) continue;
    nearCount++;
    const end = fenceEnd(road.x, road.y, side);
    if (walls.some((seg) => crosses(road.x, road.y, end[0], end[1], seg[0], seg[1], seg[2], seg[3]))) {
      walled++;
    }
  }
  return {
    nearest, nearSide, nearAt, toKerb, nearCount, walled, samples: roads.length,
    lapNearest: +lapNearest.toFixed(1), lapNear,
  };
}

/** Free-roam levels (no road): how much of the floor's perimeter has a wall within 15 m. */
function perimeterWalled(level) {
  const walls = wallSegments(level);
  const step = 10, reach = 15;
  let total = 0, covered = 0;
  const probe = (x, y) => {
    total++;
    if (walls.some((seg) => {
      const dx = seg[2] - seg[0], dy = seg[3] - seg[1], len2 = dx * dx + dy * dy || 1e-6;
      const t = Math.max(0, Math.min(1, ((x - seg[0]) * dx + (y - seg[1]) * dy) / len2));
      return Math.hypot(x - seg[0] - dx * t, y - seg[1] - dy * t) < reach;
    })) covered++;
  };
  for (let x = L.FX0; x <= L.FX1; x += step) { probe(x, L.FY0); probe(x, L.FY1); }
  for (let y = L.FY0; y <= L.FY1; y += step) { probe(L.FX0, y); probe(L.FX1, y); }
  return total ? covered / total : 0;
}

/** One car's fence bookkeeping. */
function newTally() {
  return { steps: 0, events: 0, lastAt: -9, maxOffRoad: 0, maxPastFloor: 0, resets: 0 };
}

/** Runs fenceClamp on a car and notes a contact when it moved the car. */
function clampAndTally(car, tally, time, level, crossings) {
  const before = car.x * 7919 + car.y;
  fenceClamp(car);
  if (car.x * 7919 + car.y !== before) {
    tally.steps++;
    if (time - tally.lastAt > 1) tally.events++;
    tally.lastAt = time;
  }
  if (crossings) clampWorld(car, PHYSICS_STEP_SECONDS);
  else { L.barrierClamp(car); L.solidClamp(car); }
  tally.maxPastFloor = Math.max(tally.maxPastFloor, -(-L.edgeOut(car.x, car.y)));
}

/** A circuit lap with the racing AI field: fence contacts and excursions. */
async function runCircuit(level) {
  const { createAIDriver } = await import('../../src/ai/circuit.ts');
  const { aiTraits } = await import('../../src/ai/traits.ts');
  const sub = level.subtrack, total = sub.totalDist, spawn = level.spawn;
  const offLap = L.querySubtrack(sub, spawn.x, spawn.y).dist > sub.width / 2;
  const crossings = !!(level.crossings && level.crossings.length);
  const field = [];
  for (let i = 0; i < FIELD; i++) {
    const car = makeCar(CAR);
    car.spec = { ...car.spec, id: CAR + '#' + (i + 1) };
    const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
    const side = i % 2 ? lateral : -lateral, back = i * 7;
    if (offLap) {
      const ch = Math.cos(spawn.heading), sh = Math.sin(spawn.heading);
      reset(car, spawn.x - ch * back - sh * side, spawn.y - sh * back + ch * side, spawn.heading);
    } else {
      const start = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
      const at = L.onTrack(sub, ((start - back) % total + total) % total, side, {});
      reset(car, at.x, at.y, at.rot);
    }
    const driver = createAIDriver(level, aiTraits(2, i, FIELD, 7));
    field.push({ car, driver, tally: newTally(), progress: null, last: null, stuck: 0 });
  }
  let time = 0;
  while (time < RUN_SECONDS) {
    for (const entry of field) {
      const { car, driver, tally } = entry;
      clampAndTally(car, tally, time, level, crossings);
      L.applyGround(car, PHYSICS_STEP_SECONDS);
      const others = field.filter((other) => other !== entry).map((other) => other.car);
      step(car, driver.drive(car, PHYSICS_STEP_SECONDS, { cars: others, lap: 1, laps: LAPS }),
        PHYSICS_STEP_SECONDS);
      const hit = L.querySubtrack(sub, car.x, car.y);
      if (Number.isFinite(hit.dist)) {
        tally.maxOffRoad = Math.max(tally.maxOffRoad, hit.dist - sub.width / 2);
        if (entry.progress === null) entry.progress = hit.trackDist > total / 2 ? hit.trackDist - total : hit.trackDist;
        else {
          let delta = hit.trackDist - entry.last;
          if (delta > total / 2) delta -= total;
          if (delta < -total / 2) delta += total;
          entry.progress += delta;
        }
        entry.last = hit.trackDist;
      }
      entry.stuck = Math.hypot(car.vx, car.vy) < 1 ? entry.stuck + PHYSICS_STEP_SECONDS : 0;
      if (entry.stuck > 3 || driver.state.giveUp) {
        const at = L.onTrack(sub, entry.last ?? 0, 0, {});
        reset(car, at.x, at.y, at.rot);
        driver.relocate();
        entry.stuck = 0;
        tally.resets++;
      }
    }
    time += PHYSICS_STEP_SECONDS;
    if (field.every((entry) => entry.progress !== null && entry.progress >= total * LAPS)) break;
  }
  const laps = Math.min(LAPS, Math.min(...field.map((entry) => Math.max(0, (entry.progress ?? 0) / total))));
  return summarise(field.map((entry) => entry.tally), laps, time, 'AI x' + FIELD);
}

/** A stage or other point-to-point road with the demo driver: one car, one run. */
function runStage(level) {
  const sub = level.subtrack, finish = (level.stage && level.stage.finish) || sub.totalDist;
  const car = makeCar(CAR);
  reset(car, level.spawn.x, level.spawn.y, level.spawn.heading);
  const driver = createAutoDriver(sub);
  const tally = newTally();
  const crossings = !!(level.crossings && level.crossings.length);
  let time = 0;
  while (driver.state.travelled < finish && time < RUN_SECONDS) {
    clampAndTally(car, tally, time, level, crossings);
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, driver.drive(car), PHYSICS_STEP_SECONDS);
    tally.maxOffRoad = Math.max(tally.maxOffRoad, driver.state.lastDist - sub.width / 2);
    time += PHYSICS_STEP_SECONDS;
  }
  const done = driver.state.travelled >= finish;
  return summarise([tally], done ? 1 : driver.state.travelled / finish, time, 'demo driver');
}

/** Folds the cars' tallies into one result. */
function summarise(tallies, laps, time, who) {
  const events = tallies.reduce((sum, tally) => sum + tally.events, 0);
  return {
    who, seconds: Math.round(time), laps: +laps.toFixed(2), events,
    perCarPerLap: laps > 0 ? +(events / tallies.length / laps).toFixed(2) : null,
    maxOffRoad: +Math.max(...tallies.map((tally) => tally.maxOffRoad)).toFixed(1),
    maxPastFloor: +Math.max(...tallies.map((tally) => tally.maxPastFloor)).toFixed(1),
    resets: tallies.reduce((sum, tally) => sum + tally.resets, 0),
  };
}

/** One level's whole row. */
async function auditLevel(id) {
  const level = L.setLevel(id);
  const row = { id, floor: [L.FX0, L.FX1, L.FY0, L.FY1].map(Math.round), kind: 'free-roam' };
  if (level.endless) {
    row.kind = 'endless';
    return row;
  }
  if (!level.subtrack) {
    row.perimeterWalled = +perimeterWalled(level).toFixed(2);
    row.solids = (level.solids || []).length;
    row.barriers = (level.barriers || []).filter((barrier) => barrier.kind !== 'line').length;
    return row;
  }
  row.kind = level.stage ? 'stage' : 'circuit';
  row.lapMetres = Math.round(level.subtrack.totalDist);
  Object.assign(row, staticAudit(level));
  row.nearest = +row.nearest.toFixed(1);
  row.toKerb = +row.toKerb.toFixed(1);
  if (STATIC_ONLY || row.nearest > RUN_WITHIN_M) return row;
  row.run = level.stage ? runStage(level) : await runCircuit(level);
  return row;
}

const ids = ONLY.length ? ONLY : L.LEVELS.map((level) => level.id);
for (const id of ids) {
  const started = Date.now();
  try {
    const row = await auditLevel(id);
    row.ms = Date.now() - started;
    console.log('EDGE ' + JSON.stringify(row));
  } catch (error) {
    console.log('EDGE ' + JSON.stringify({ id, error: String(error && error.message).slice(0, 160) }));
  }
}
console.log('edgeaudit: done ' + ids.length);
process.exit(0);
