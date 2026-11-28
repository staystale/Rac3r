// _brakelog.mjs - BRAKING UNDER THE PLAN IN THE REAL GAME (measure only): the owner's "strange
// braking for nothing", in a full pack. The real game, deterministic, nothing drawn, your car on
// ?autopilot, AI 19 (20 cars). Each frame, each AI on its racing line braking (> 0.1) while 3 %+
// under what the road alone asks of it (its line's plan over the stretch it reads, 3 m + 0.25 s
// ahead, x its pace - as tools/scratch/_aidiag.mjs) is braking for something else: the reason
// its driver had (follow + why, dodge, mistake, capped, the understeer floor's 0.35, none) and
// the NEAREST car, where it is from the braking car: AHEAD in its lane (within 2.5 m across),
// AHEAD to one side, BESIDE (within 2 m along: overlapping), BEHIND, or none within 40 m. Per
// run: car-seconds and the share of the AI's driving time, by reason and by where the nearest car was; EPISODES
// (one stretch of such braking) of 0.3 s+, the first EPISODES of each reason listed (where on the
// lap, speeds, the nearest car).
// RUNS=brands,moanaco,slidden (default all), CAR=hatch-rwd, SECONDS=180, SEED=1, EPISODES=6,
// OUT=<file.json>; the link's switches through RAC3R_QUERY.
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ALL_RUNS = { brands: 'brands-snatch', moanaco: 'moanaco', slidden: 'slidden-hill' };
const RUN_IDS = (process.env.RUNS || Object.keys(ALL_RUNS).join(',')).split(',');
const SECONDS = Number(process.env.SECONDS || 180), SEED = Number(process.env.SEED || 1);
const CAR = process.env.CAR || 'hatch-rwd', EPISODES = Number(process.env.EPISODES || 6);
const OUT = process.env.OUT || '', CHUNK = 600;
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: the reason a driver had (as _aidiag's PHANTOM classification). */
function reasonOf(state, brake) {
  const why = state.follow ? 'follow ' + (state.followWhy || '') : Math.abs(state.dodge || 0) > 0.3
    ? 'dodge' : state.mist ? 'mistake' : state.capBinds ? 'capped' : 'none';
  return Math.abs(brake - 0.35) < 1e-6 ? 'understeer 0.35 (' + why.split(' ')[0] + ')' : why;
}

/** Page side: where the nearest other car is from this one (in its frame), and its gap. */
function nearestOf(entry, racers, player) {
  const car = entry.car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  let best = null, bestGap = 40;
  for (const other of [...racers.map((one) => one.car), player]) {
    if (other === car) continue;
    const dx = other.x - car.x, dy = other.y - car.y, gap = Math.hypot(dx, dy);
    if (gap >= bestGap) continue;
    bestGap = gap;
    best = { along: dx * cos + dy * sin, across: -dx * sin + dy * cos, gap,
      speed: Math.hypot(other.vx, other.vy), you: other === player };
  }
  if (!best) return { where: 'none within 40 m' };
  // (a car's length is ~4 m: within 2 m along, its side overlaps; a car ahead within 2.5 m
  // across is in its lane)
  best.where = Math.abs(best.along) <= 2 ? 'beside' : best.along < 0 ? 'behind'
    : Math.abs(best.across) < 2.5 ? 'ahead in its lane' : 'ahead to one side';
  return best;
}

/** Page side: one frame of every AI. */
function tickBrake() {
  const log = window.__brk, game = window.__game, racers = game.ai, frameS = 1 / 60;
  log.t += frameS;
  for (const entry of racers) {
    const car = entry.car, state = entry.drv.state, path = state.path;
    const speed = Math.hypot(car.vx, car.vy), mine = log.cars.get(entry) || { open: null };
    log.cars.set(entry, mine);
    if (!path || !path.closed || state.i == null) continue;
    log.driveS += frameS;
    const brake = car.brakeLight || 0;
    let under = false;
    if (speed > 10 && brake > 0.1) {
      const prof = window.__brkProf(path, car.spec);
      let ahead = Infinity;
      for (let k = 0; k <= Math.round((3 + speed * 0.25) / path.sp); k++) {
        ahead = Math.min(ahead, prof[(state.i + k) % path.n]);
      }
      const roadV = ahead * (entry.drv.traits.pace ?? 1);
      under = speed < 0.97 * roadV;
      if (under) {
        const why = reasonOf(state, brake), near = nearestOf(entry, racers, game.car);
        const key = why + ' | ' + near.where;
        log.byKey[key] = (log.byKey[key] || 0) + frameS;
        if (!mine.open) {
          mine.open = { t: log.t, why, m: state.i * path.sp, v: speed * 3.6, road: roadV * 3.6,
            vT: (state.vT ?? 0) * 3.6, brake, near, len: 0, onStraight: (path.pts[state.i].R || 1e9) > 300 };
        }
        mine.open.len += frameS;
      }
    }
    if (!under && mine.open) {
      if (mine.open.len >= 0.3) log.episodes.push(mine.open);
      mine.open = null;
    }
  }
}

/** Page side: step frames. */
function stepBrake(count) {
  for (let frame = 0; frame < count; frame++) {
    window.__rt.step(1);
    window.__brkTick();
  }
}

/** One run. */
async function runOne(browser, base, id) {
  const errors = [], level = ALL_RUNS[id];
  const page = await openPage(browser, base, level, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  await page.evaluate(launchLevel, [level, { car: CAR, ai: 19, laps: 30 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(async () => {
    const line = await import('/src/ai/line.ts');
    window.__brkProf = (path, spec) => line.profileOf(path, spec);
  });
  await page.evaluate(`window.__brk = { t: 0, driveS: 0, byKey: {}, episodes: [], cars: new Map() };
    window.__brkReason = ${reasonOf.toString()}; window.__brkNear = ${nearestOf.toString()};
    window.__brkTick = ${tickBrake.toString().replace(/reasonOf\(/g, 'window.__brkReason(')
    .replace(/nearestOf\(/g, 'window.__brkNear(')};`);
  for (let done = 0; done < SECONDS * 60; done += CHUNK) {
    await page.evaluate(stepBrake, Math.min(CHUNK, SECONDS * 60 - done));
  }
  const out = await page.evaluate(() => ({ driveS: window.__brk.driveS, byKey: window.__brk.byKey,
    episodes: window.__brk.episodes, racers: window.__game.ai.length }));
  await page.context().close();
  out.errors = errors.slice(0, 3);
  return out;
}

/** Node side: one run's lines. */
function printRun(id, out) {
  const total = Object.values(out.byKey).reduce((sum, value) => sum + value, 0);
  console.log(`${id} ${CAR} seed ${SEED}: ${out.racers} AI, ${out.driveS.toFixed(0)} AI-s on the line;`
    + ` BRAKING UNDER THE PLAN ${total.toFixed(1)} s = ${(100 * total / Math.max(1, out.driveS)).toFixed(2)} %`
    + `${out.errors.length ? ' ERR ' + out.errors[0] : ''}`);
  const sums = (part) => {
    const acc = {};
    for (const [key, value] of Object.entries(out.byKey)) {
      const name = key.split(' | ')[part];
      acc[name] = (acc[name] || 0) + value;
    }
    return Object.entries(acc).sort((one, two) => two[1] - one[1])
      .map(([name, value]) => `${name} ${(100 * value / Math.max(1, out.driveS)).toFixed(2)}%`).join(', ');
  };
  console.log(`  by reason: ${sums(0)}`);
  console.log(`  by the nearest car: ${sums(1)}`);
  const top = Object.entries(out.byKey).sort((one, two) => two[1] - one[1]).slice(0, 8);
  console.log(`  top pairs: ${top.map(([key, value]) => `${key} ${value.toFixed(1)} s`).join('; ')}`);
  const shown = {};
  console.log(`  episodes of 0.3 s+: ${out.episodes.length}`
    + ` (on a straight ${out.episodes.filter((one) => one.onStraight).length})`);
  for (const one of out.episodes) {
    shown[one.why] = (shown[one.why] || 0) + 1;
    if (shown[one.why] > EPISODES) continue;
    const near = one.near.gap == null ? one.near.where : `${one.near.where} ${one.near.gap.toFixed(1)} m`
      + ` (along ${one.near.along.toFixed(1)}, across ${one.near.across.toFixed(1)}, ${(one.near.speed * 3.6).toFixed(0)}`
      + ` km/h${one.near.you ? ', YOU' : ''})`;
    console.log(`    t ${one.t.toFixed(1)} ${one.why}: line m ${one.m.toFixed(0)}${one.onStraight ? ' STRAIGHT' : ''}`
      + ` ${one.len.toFixed(1)} s, v ${one.v.toFixed(0)} road ${one.road.toFixed(0)} target ${one.vT.toFixed(0)}`
      + ` brake ${one.brake.toFixed(2)} | nearest: ${near}`);
  }
}

const server = await startServer();
const browser = await launchBrowser();
const report = {};
try {
  for (const id of RUN_IDS) {
    const out = await runOne(browser, server.url, id);
    report[id] = out;
    printRun(id, out);
  }
} finally {
  await browser.close();
  server.stop();
}
if (OUT) writeFileSync(OUT, JSON.stringify(report, null, 1));
