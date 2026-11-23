// _crawl.mjs - DIAGNOSTIC ONLY: why a full F1 field crawls at Moanaco (19 AI ~53 km/h, ~115 s laps;
// 1 AI ~76 km/h, ~73 s). The real game, seeded, nothing drawn, your car on ?autopilot, the fake
// clock (tools/lib/determinism.mjs), every car the Formula Won. After 15 s, for SECONDS of race,
// every frame, per AI car:
//  - where it is round the lap (BIN_M bins of the racing distance): the time spent and mean speed
//    in each bin - set beside a lone AI's run, the bins where the field loses its time;
//  - its driver's state: following a car (state.follow, by state.followWhy), the follow cap holding
//    it (capBinds: the cap below its own plan), braking (its brake light) and braking while it
//    follows, held (on the grid / hurt pause), its speed under 3 m/s;
//  - put-backs (a jump of 15 m+ in one frame: the stuck / hurt reset), where;
//  - per car: its distance along the lap, the time it spent under 3 m/s and its longest such spell
//    (where, its state, how far off the road's middle).
// RUNS=19,1 (the AI counts) SEEDS=1,2 SECONDS=150 BIN_M=50 OUT=file.json (all the raw numbers)
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'moanaco';
const RUNS = (process.env.RUNS || '19,1').split(',').map(Number);
const SEEDS = (process.env.SEEDS || '1,2').split(',').map(Number);
const SECONDS = Number(process.env.SECONDS || 150), BIN_M = Number(process.env.BIN_M || 50);
const CHUNK = 600, OUT = process.env.OUT || '';
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: one frame's look at every AI car. */
function tickCrawl() {
  const crawl = window.__crawl, game = window.__game, frameS = 1 / 60;
  crawl.t += frameS;
  if (crawl.t < 15) return;
  const sub = game.level.subtrack, total = sub.totalDist;
  game.ai.forEach((entry, index) => {
    const car = entry.car, state = entry.drv.state || {}, speed = Math.hypot(car.vx, car.vy);
    const row = crawl.cars[index] || (crawl.cars[index] = { along: 0, jumps: 0, slowS: 0,
      longest: null, spell: null, resets: 0, last: { x: car.x, y: car.y } });
    if (Math.hypot(car.x - row.last.x, car.y - row.last.y) > 15) {
      row.resets++;
      crawl.resets.push(Math.floor((((car._prog ?? 0) % total) + total) % total / crawl.binM));
    }
    row.last = { x: car.x, y: car.y };
    const prog = car._prog ?? 0, delta = prog - (row.lastProg ?? prog);
    if (Math.abs(delta) < 20) row.along += delta; else row.jumps++;
    if (Math.abs(delta) < 20 && delta < 0 && speed > 3) row.backS = (row.backS || 0) + frameS;
    if (Math.round(crawl.t * 60) % 30 === 0) {
      (row.trace || (row.trace = [])).push([+crawl.t.toFixed(1), Math.round(speed * 3.6), Math.round(prog),
        state.follow ? state.followWhy || "(none)" : "-", entry.held || entry.hurtWait != null ? "held" : "", window.__crawlNear(car)]);
      if (row.trace.length > 400) row.trace.shift();
    }
    row.lastProg = prog;
    const bin = Math.floor((((car._prog ?? 0) % total) + total) % total / crawl.binM);
    const cell = crawl.bins[bin] || (crawl.bins[bin] = { t: 0, v: 0, follow: 0, binds: 0, brake: 0,
      brakeFollow: 0, slow: 0 });
    cell.t += frameS;
    cell.v += speed * frameS;
    const following = !!state.follow, binds = following && !!state.capBinds;
    const braking = (car.brakeLight || 0) > 0.1;
    const held = !!entry.held || entry.hurtWait != null;
    if (following) cell.follow += frameS;
    if (binds) cell.binds += frameS;
    if (braking) cell.brake += frameS;
    if (braking && binds) cell.brakeFollow += frameS;
    if (speed < 3) cell.slow += frameS;
    crawl.carS += frameS;
    if (following) {
      const why = state.followWhy || '(none)';
      crawl.why[why] = (crawl.why[why] || 0) + frameS;
    }
    if (binds) crawl.binds += frameS;
    if (braking) crawl.brake += frameS;
    if (braking && binds) crawl.brakeFollow += frameS;
    if (held) crawl.held += frameS;
    if (speed < 3) {
      row.slowS += frameS;
      if (!row.spell) {
        const near = sub ? window.__crawlNear(car) : null;
        row.spell = { from: crawl.t, bin, why: following ? state.followWhy || '(none)' : '-',
          off: near, held, hurt: entry.hurtWait != null };
      }
      row.spell.to = crawl.t;
    } else if (row.spell) {
      const spell = row.spell;
      if (!row.longest || spell.to - spell.from > row.longest.to - row.longest.from)
        row.longest = spell;
      row.spell = null;
    }
  });
}

/** Page side: step frames. */
function stepCrawl(count) {
  for (let frame = 0; frame < count; frame++) {
    window.__rt.step(1);
    window.__crawlTick();
  }
}

/**
 * One run: count AI, one seed.
 * @returns the page's record
 */
async function runOne(browser, base, aiCount, seed) {
  const errors = [];
  const page = await openPage(browser, base, LEVEL_ID, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((value) => window.__rt.seed(value), seed);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'track-rwd', ai: aiCount, laps: 40 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(`window.__crawl = { t: 0, carS: 0, binM: ${BIN_M}, bins: [], cars: [],
    why: {}, binds: 0, brake: 0, brakeFollow: 0, held: 0, resets: [] };
    window.__crawlTick = ${tickCrawl.toString()};`);
  await page.evaluate(async () => {
    const lab = await import('/src/lab.ts');
    window.__crawlNear = (car) => {
      const hit = lab.querySubtrack(window.__game.level.subtrack, car.x, car.y);
      return hit ? +(hit.dist ?? 0).toFixed(1) : null;
    };
  });
  for (let done = 0; done < SECONDS * 60; done += CHUNK) {
    await page.evaluate(stepCrawl, Math.min(CHUNK, SECONDS * 60 - done));
  }
  const out = await page.evaluate(() => {
    const crawl = window.__crawl;
    for (const row of crawl.cars) if (row.spell) {
      if (!row.longest || row.spell.to - row.spell.from > row.longest.to - row.longest.from)
        row.longest = row.spell;
    }
    return { ...crawl, total: window.__game.level.subtrack.totalDist };
  });
  await page.context().close();
  out.errors = errors.slice(0, 3);
  return out;
}

/** Node side: one run's summary. */
function summarise(name, out) {
  const raceS = SECONDS - 0, carCount = out.cars.length;
  const alongs = out.cars.map((row) => row.along / raceS * 3.6);
  const meanAlong = alongs.reduce((sum, value) => sum + value, 0) / Math.max(1, carCount);
  const share = (value) => (100 * value / Math.max(1, out.carS)).toFixed(1) + ' %';
  console.log(`\n${name}: ${carCount} AI, ${raceS} s; along the lap ${meanAlong.toFixed(0)} km/h`
    + ` (a lap ~${(out.total / (meanAlong / 3.6)).toFixed(0)} s); following ${share(Object.values(
      out.why).reduce((sum, value) => sum + value, 0))}, the cap holding ${share(out.binds)},`
    + ` braking ${share(out.brake)} (while the cap holds ${share(out.brakeFollow)}),`
    + ` held ${share(out.held)}; put-backs ${out.resets.length}`
    + (out.errors.length ? ' | ERR ' + out.errors[0] : ''));
  console.log('  following by why: ' + Object.entries(out.why).sort((a, b) => b[1] - a[1])
    .map(([why, secs]) => `${why} ${share(secs)}`).join(', '));
  console.log('  per car km/h along the lap: ' + alongs.map((value) => value.toFixed(0)).join(' '));
  out.cars.forEach((row, index) => {
    if (row.slowS < 3) return;
    const spell = row.longest;
    if (alongs[index] < Number(process.env.TRACE_BELOW || 0)) console.log('    trace [s, km/h, prog m, following, held, m off the middle]: '
      + JSON.stringify(row.trace));
    console.log(`  car ${index + 1}: ${alongs[index].toFixed(0)} km/h along, backwards ${(row.backS || 0).toFixed(0)} s, under 3 m/s`
      + ` ${row.slowS.toFixed(0)} s, put back ${row.resets}x, progress jumps ${row.jumps}; longest slow spell`
      + (spell ? ` ${(spell.to - spell.from).toFixed(1)} s at ${spell.bin * BIN_M} m,`
        + ` following: ${spell.why}, ${spell.off} m off the middle, held ${spell.held},`
        + ` hurt ${spell.hurt}` : ' -'));
  });
  return out;
}

/** Node side: the bins of the full field beside the lone car's. */
function compareBins(full, lone) {
  const fullCars = full.cars.length, loneCars = Math.max(1, lone.cars.length);
  console.log(`\nby ${BIN_M} m of the lap: s a car a lap spent (field / alone), mean km/h, and in the`
    + ' field the share of that time following-capped, braking, under 3 m/s; put-backs');
  const lapsOf = (out, count) => out.cars.reduce((sum, row) => sum + row.along, 0)
    / out.total / count;
  const fullLaps = lapsOf(full, fullCars), loneLaps = lapsOf(lone, loneCars);
  const rows = [];
  for (let bin = 0; bin * BIN_M < full.total; bin++) {
    const cell = full.bins[bin] || { t: 0, v: 0, binds: 0, brake: 0, slow: 0 };
    const alone = lone.bins[bin] || { t: 0, v: 0 };
    const fullS = cell.t / fullCars / Math.max(0.01, fullLaps);
    const loneS = alone.t / loneCars / Math.max(0.01, loneLaps);
    rows.push({ bin, fullS, loneS, lost: fullS - loneS,
      fullV: cell.t ? cell.v / cell.t * 3.6 : 0, loneV: alone.t ? alone.v / alone.t * 3.6 : 0,
      binds: cell.t ? cell.binds / cell.t : 0, brake: cell.t ? cell.brake / cell.t : 0,
      slow: cell.t ? cell.slow / cell.t : 0,
      resets: full.resets.filter((at) => at === bin).length });
  }
  for (const row of rows) {
    console.log(`  ${String(row.bin * BIN_M).padStart(5)} m  ${row.fullS.toFixed(1).padStart(5)} /`
      + ` ${row.loneS.toFixed(1).padStart(5)} s (+${row.lost.toFixed(1).padStart(4)})`
      + `  ${row.fullV.toFixed(0).padStart(3)} / ${row.loneV.toFixed(0).padStart(3)} km/h`
      + `  capped ${(100 * row.binds).toFixed(0).padStart(3)} %  brake`
      + ` ${(100 * row.brake).toFixed(0).padStart(3)} %  slow ${(100 * row.slow).toFixed(0)
        .padStart(3)} %  resets ${row.resets}`);
  }
  const lost = rows.reduce((sum, row) => sum + row.lost, 0);
  console.log(`  a lap: field ${rows.reduce((sum, row) => sum + row.fullS, 0).toFixed(0)} s, alone`
    + ` ${rows.reduce((sum, row) => sum + row.loneS, 0).toFixed(0)} s, lost ${lost.toFixed(0)} s;`
    + ' the worst bins: ' + [...rows].sort((a, b) => b.lost - a.lost).slice(0, 5)
      .map((row) => `${row.bin * BIN_M} m +${row.lost.toFixed(1)} s`).join(', '));
}

const server = await startServer();
const browser = await launchBrowser();
const report = {};
try {
  for (const seed of SEEDS) {
    const byCount = {};
    for (const aiCount of RUNS) {
      byCount[aiCount] = summarise(`${LEVEL_ID} seed ${seed}`, await runOne(browser, server.url,
        aiCount, seed));
      report[`${aiCount}-${seed}`] = byCount[aiCount];
      if (OUT) writeFileSync(OUT, JSON.stringify(report));
    }
    if (byCount[19] && byCount[1]) compareBins(byCount[19], byCount[1]);
  }
} finally {
  await browser.close();
  server.stop();
}
