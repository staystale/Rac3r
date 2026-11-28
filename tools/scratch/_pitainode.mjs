// _pitainode.mjs - DIAGNOSTIC ONLY: the AI's compulsory pit stop without a browser. A small F1
// field (AI only, seeded) races LAPS laps at a venue with the pit stops on and compulsory (as
// _pitaicheck's race); per car: the lap its stop is planned for, whether it turned onto the pit
// branch and on which lap, whether it stopped in its box, its put-backs. With it, the pit branch's
// shape: where it leaves the racing line, the tightest radius in its first and last 80 m, and how
// far its line passes from each box. Run it with PITMOUTH=1 and without to compare.
// LANELAT=1: every car's place ACROSS the pit lane every 0.25 s on the branch (LANE lines: m along
// the lane, m off its middle, + the garages' side - the boxes sit at + width / 4), its speed, its
// stop's phase, why it is held (follow) and the nearest car - the side of the lane it keeps.
// node tools/scratch/_pitainode.mjs [levels,comma] [ai] [laps] [car]
import * as L from '../../src/lab.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { carContacts } from '../../src/contact.ts';
import { hit, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { racingLine } from '../../src/ai/line.ts';

let seedState = +(process.env.SEED || 0x5eed) >>> 0;
Math.random = () => { seedState = (seedState * 1664525 + 1013904223) >>> 0; return seedState / 4294967296; };
const [levelsArg = 'brands-snatch', aiArg = '3', lapsArg = '4', carId = 'track-rwd'] = process.argv.slice(2);
const COUNT = +aiArg, LAPS = +lapsArg;

/** The pit branch's shape: switch point, tightest radii near its ends, its distance to each box. */
function branchShape(level, line) {
  const branch = level._branches.pit, pits = level.pits;
  if (!branch) return 'NO PIT BRANCH';
  const pts = branch.pts, sp = branch.sp, ends = Math.round(80 / sp);
  let inR = Infinity, outR = Infinity;
  for (let i = 3; i < Math.min(ends, pts.length - 3); i++) inR = Math.min(inR, pts[i].R);
  for (let i = Math.max(3, pts.length - ends); i < pts.length - 3; i++) outR = Math.min(outR, pts[i].R);
  const boxGap = pits.boxes.slice(0, COUNT).map((box) => {
    let best = Infinity;
    for (const point of pts) best = Math.min(best, Math.hypot(point.x - box.x, point.y - box.y));
    return best.toFixed(1);
  });
  return `branch ${(pts.length * sp).toFixed(0)} m, leaves the line at ${(branch.switchI * line.sp).toFixed(0)} m; `
    + `tightest R in its first 80 m ${inR.toFixed(0)}, last 80 m ${outR.toFixed(0)}; boxes ${boxGap.join(' / ')} m off it`;
}

/** LANELAT: one car's place across the pit lane (m along it, m off its middle, + garages' side). */
function logLane(level, field, entry, stepNo) {
  const car = entry.car, lanePts = level.pits.pts;
  let best = Infinity, along = 0, across = 0, run = 0;
  for (let k = 1; k < lanePts.length; k++) {
    const [ax, ay] = lanePts[k - 1], dx = lanePts[k][0] - ax, dy = lanePts[k][1] - ay;
    const len = Math.hypot(dx, dy) || 1e-9;
    const share = Math.max(0, Math.min(1, ((car.x - ax) * dx + (car.y - ay) * dy) / (len * len)));
    const gap = Math.hypot(car.x - ax - dx * share, car.y - ay - dy * share);
    if (gap < best) { best = gap; along = run + share * len; across = (-(car.x - ax) * dy + (car.y - ay) * dx) / len; }
    run += len;
  }
  const garage = across * level.pits.boxes[0].side, state = entry.driver.state;
  const near = Math.min(...field.filter((o) => o !== entry).map((o) => Math.hypot(o.car.x - car.x, o.car.y - car.y)));
  console.log(`LANE car ${field.indexOf(entry) + 1} t ${(stepNo * DT).toFixed(2)} lane m ${along.toFixed(0)} `
    + `garage-side ${garage.toFixed(2)} v ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} phase ${state.pit?.phase} `
    + `follow ${state.follow ? state.followWhy || 'yes' : '-'} near ${near.toFixed(1)} latT ${(state.steerHold?.latT ?? NaN).toFixed(2)} cross ${(state.steerHold?.crossMax ?? NaN).toFixed(2)} dodge ${(state.dodge ?? 0).toFixed(2)}`);
}

function runRace(levelId) {
  L.setLevel(levelId); L.clearWear();
  const level = L.LEVEL, sub = level.subtrack, total = sub.totalDist, spawn = level.spawn;
  if (!level.pits) { console.log(`${levelId}: no pits`); return; }
  const line = racingLine(level);
  const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
  const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const field = [];
  for (let slot = 0; slot < COUNT; slot++) {
    const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
    const dist = ((startDist - 8 - slot * 8) % total + total) % total;
    const spot = L.onTrack(sub, dist, slot % 2 ? lateral : -lateral, {});
    reset(car, spot.x, spot.y, spot.rot); car._pitBox = slot;
    const driver = createAIDriver(level, aiTraits(2, slot, COUNT, 7));
    field.push({ car, driver, prog: -slot * 8 - 8, last: dist, stuckS: 0, putBacks: 0, branchLap: null, x: car.x, y: car.y });
  }
  const cars = field.map((entry) => entry.car);
  const shape = branchShape(level, line);
  const maxSteps = Math.round((LAPS * total / 25 + 120) / DT);
  for (let stepNo = 0; stepNo < maxSteps; stepNo++) {
    for (const entry of field) {
      const car = entry.car, v0x = car.vx, v0y = car.vy;
      clampWorld(car, DT); hit(car, v0x, v0y); applyGround(car, DT);
      const lap = Math.max(1, Math.floor(entry.prog / total) + 1);
      if (lap > LAPS) continue;
      const want = entry.driver.drive(car, DT, () => ({ obstacles: [], cars: cars.filter((o) => o !== car), lap,
        laps: LAPS, pits: { on: true, compulsory: true } }));
      if (rolling(car)) stepRoll(car, DT, () => {});
      else { step(car, want, DT); tripCheck(car, DT); stepTipping(car, DT); applyBurst(car); }
      stepDamage(car, DT);
      const state = entry.driver.state, pit = state.pit;
      if (state.path === level._branches.pit && entry.branchLap == null) entry.branchLap = lap;
      // TRACEPIT=n: car n's every half second on the pit branch
      if (+process.env.TRACEPIT === field.indexOf(entry) + 1 && state.path === level._branches.pit
        && stepNo % Math.round(0.5 / DT) === 0) {
        const q = L.querySubtrack(sub, car.x, car.y);
        console.log(`  t ${(stepNo * DT).toFixed(1)} lap m ${q.trackDist.toFixed(0)} branch i ${state.i} v ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} `
          + `phase ${pit?.phase} thr ${(want.throttle || 0).toFixed(2)} brk ${(want.brake || 0).toFixed(2)} st ${(want.steer || 0).toFixed(2)} `
          + `road ${(q.dist - sub.width / 2).toFixed(1)} m past its edge, vT ${((state.vT ?? 0) * 3.6).toFixed(0)}`);
      }
      if (process.env.LANELAT && state.path === level._branches.pit
        && stepNo % Math.round(0.25 / DT) === 0) logLane(level, field, entry, stepNo);
      const inBox = pit && pit.phase === 'stopped';
      entry.stuckS = !inBox && Math.hypot(car.vx, car.vy) < 1 ? entry.stuckS + DT : 0;
      if (tooInjured(car) || entry.stuckS > 4) {
        const q = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, q.x, q.y, q.heading); repair(car);
        entry.driver.relocate(); entry.stuckS = 0; entry.putBacks++;
        entry.putWhere = (entry.putWhere || []).concat(L.querySubtrack(sub, car.x, car.y).trackDist.toFixed(0));
      }
      const now = L.querySubtrack(sub, car.x, car.y).trackDist;
      let delta = now - entry.last; if (delta > total / 2) delta -= total; if (delta < -total / 2) delta += total;
      if (Math.abs(delta) < 30) entry.prog += delta;
      entry.last = now;
    }
    const vel = cars.map((c) => [c.vx, c.vy]); carContacts(cars); cars.forEach((c, k) => hit(c, vel[k][0], vel[k][1]));
  }
  console.log(`${levelId} (pitmouth ${process.env.PITMOUTH ? 'on' : 'off'}): ${shape}`);
  field.forEach((entry, k) => {
    const pit = entry.driver.state.pit || {};
    console.log(`  AI ${k + 1}: planned lap ${pit.plan ?? '-'}, onto the pit branch ${entry.branchLap == null ? 'never' : 'lap ' + entry.branchLap}, `
      + `stopped ${pit.done ? 'yes' : 'NO'}; laps run ${(entry.prog / total).toFixed(1)}; put-backs ${entry.putBacks}${entry.putWhere ? ' at ' + entry.putWhere.join(', ') + ' m' : ''}`);
  });
}

for (const levelId of levelsArg.split(',')) runRace(levelId);
