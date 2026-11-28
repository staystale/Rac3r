// _stuckbehind.mjs - MEASURE ONLY (the owner 11-28: "it still waits / doesn't change lane to avoid
// traffic fast enough"): HOW LONG a racer sits behind a slower car before it pulls out, and what
// holds it. The real game, deterministic, nothing drawn, your car on ?autopilot (as _whyheld.mjs).
// An EPISODE: a racer held by its follow cap below its plan (state.follow and state.capBinds)
// behind the same car (the nearest ahead within 40 m and 2.5 m across), frame after frame; it ends
// when the cap lets go - PULLED OUT (the car it was behind now over 2.5 m across), PASSED (now
// behind it), GAP (the cap let go with the car still ahead in line: it sped away or my plan fell
// below it), LOST (no car there any more). Per episode: its length, its reasons (state.followWhy:
// CLOSE / NO-ROOM / KEEP-SIDE / SWERVE / BOXED / YIELD ...), the share of it with a car beside me
// (FLANKED: one within 6 m along, 1.8-5 m across) or with the room to the edge too small
// (EDGE: under one car's width + 1 m from my place to the road's edge on the far side of it), and
// how much slower the car ahead was than my plan.
// RUNS=thruston,brands,motorway SEEDS=1,2 SECONDS=180; a switch through RAC3R_QUERY.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ALL_RUNS = {
  motorway: { level: 'highway', opts: { ai: 5, traffic: 1.5, road: 'motorway' } },
  thruston: { level: 'thruston', opts: { ai: 19, laps: 30 } },
  brands: { level: 'brands-snatch', opts: { ai: 19, laps: 30 } },
};
const RUN_IDS = (process.env.RUNS || Object.keys(ALL_RUNS).join(',')).split(',');
const SEEDS = (process.env.SEEDS || '1,2').split(',').map(Number);
const SECONDS = Number(process.env.SECONDS || 180), CHUNK = 600;
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: one frame - each racer's episode stepped. */
function tickStuck() {
  const st = window.__stuck, game = window.__game, frame = 1 / 60;
  st.t += frame;
  if (st.t < 15) return;
  const traffic = game.traffic ? game.traffic.cars : [];
  const everyone = [{ car: game.car, kind: 'PLAYER' },
    ...game.ai.map((entry) => ({ car: entry.car, kind: 'RACER' })),
    ...traffic.map((car) => ({ car, kind: 'TRAFFIC' }))];
  game.ai.forEach((entry, index) => {
    const car = entry.car, state = entry.drv.state, speed = Math.hypot(car.vx, car.vy);
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    const rel = (other) => {
      const dx = other.x - car.x, dy = other.y - car.y;
      return { fwd: dx * cos + dy * sin, across: -dx * sin + dy * cos };
    };
    let near = null, nearFwd = Infinity, flanked = false;
    for (const other of everyone) {
      if (other.car === car) continue;
      const { fwd, across } = rel(other.car);
      if (fwd > 0 && fwd < 40 && Math.abs(across) < 2.5 && fwd < nearFwd) {
        near = other;
        nearFwd = fwd;
      }
      if (Math.abs(fwd) < 6 && Math.abs(across) > 1.8 && Math.abs(across) < 5) flanked = true;
    }
    const held = state.follow && state.capBinds && speed > 8;
    const open = st.open[index];
    const finish = () => {
      st.done.push({ kind: open.kind, secs: open.secs, end: open.end, why: open.why,
        flanked: open.flanked / Math.max(frame, open.secs), slower: open.slower / open.frames,
        speed: open.speed / open.frames });
      st.open[index] = null;
    };
    // (a cap letting go for under MERGE_S and taking hold again behind the same car, still in
    // line: one episode, the let-go time counted in it)
    if (open && open.end && (st.t - open.endT > 1 || (held && near && near.car !== open.car)
      || open.end !== 'GAP')) finish();
    else if (open && open.end && held && near && near.car === open.car) {
      open.secs += st.t - open.endT;
      open.end = null;
    }
    if (st.open[index] && !st.open[index].end && (!held || (near && near.car !== open.car))) {
      // let go: how
      const now = rel(open.car);
      open.end = now.fwd < 0 ? 'PASSED' : Math.abs(now.across) > 2.5 ? 'PULLED OUT'
        : now.fwd > 40 ? 'LOST' : 'GAP';
      open.endT = st.t;
      if (open.end !== 'GAP' || (held && near)) finish();
    }
    if (!held || !near || (st.open[index] && st.open[index].end)) return;
    const ep = st.open[index] || (st.open[index] = { car: near.car, kind: near.kind, secs: 0,
      frames: 0, why: {}, flanked: 0, slower: 0, speed: 0 });
    ep.secs += frame;
    ep.frames++;
    const why = (state.followWhy || 'none').toUpperCase();
    ep.why[why] = (ep.why[why] || 0) + frame;
    if (flanked) ep.flanked += frame;
    const nearV = near.car.vx * cos + near.car.vy * sin;
    ep.slower += Math.min(99, state.vT ?? speed) - nearV;
    ep.speed += speed;
  });
}

/** Page side: step frames. */
function stepStuck(count) {
  for (let frame = 0; frame < count; frame++) {
    window.__rt.step(1);
    window.__stuckTick();
  }
}

/** One run. */
async function runOne(browser, base, id, seed) {
  const errors = [], run = ALL_RUNS[id];
  const page = await openPage(browser, base, run.level, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((value) => window.__rt.seed(value), seed);
  await page.evaluate(launchLevel, [run.level, { car: 'hatch-rwd', ...run.opts }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(`window.__stuck = { t: 0, open: [], done: [] };
    window.__stuckTick = ${tickStuck.toString()};`);
  for (let done = 0; done < SECONDS * 60; done += CHUNK) {
    await page.evaluate(stepStuck, Math.min(CHUNK, SECONDS * 60 - done));
  }
  const out = await page.evaluate(() => window.__stuck.done);
  await page.context().close();
  return { episodes: out, errors: errors.slice(0, 3) };
}

const pct = (list, share) => (list.length ? list[Math.min(list.length - 1,
  Math.floor(list.length * share))].toFixed(1) : '-');

/** The episodes of one run (or all): their lengths, how they ended, what held the long ones. */
function summary(name, episodes) {
  const secs = episodes.map((ep) => ep.secs).sort((one, two) => one - two);
  const ends = {};
  for (const ep of episodes) ends[ep.end] = (ends[ep.end] || 0) + 1;
  const long = episodes.filter((ep) => ep.secs >= 3), why = {};
  let heldS = 0, flankS = 0, slower = 0;
  for (const ep of long) {
    for (const [key, value] of Object.entries(ep.why)) why[key] = (why[key] || 0) + value;
    heldS += ep.secs;
    flankS += ep.flanked * ep.secs;
    slower += ep.slower * ep.secs;
  }
  const whyLine = Object.entries(why).sort((one, two) => two[1] - one[1]).slice(0, 6)
    .map(([key, value]) => `${key} ${(100 * value / Math.max(0.01, heldS)).toFixed(0)}%`).join(' ');
  const behind = {};
  for (const ep of long) behind[ep.kind] = (behind[ep.kind] || 0) + 1;
  return `${name}: ${episodes.length} episodes, s median ${pct(secs, 0.5)} p90 ${pct(secs, 0.9)}`
    + ` max ${pct(secs, 1)} | ended ${JSON.stringify(ends)} | ${long.length} of 3 s+ (${heldS
      .toFixed(0)} s, behind ${JSON.stringify(behind)}): ${whyLine} | flanked ${(100 * flankS
      / Math.max(0.01, heldS)).toFixed(0)}% | ahead slower than my plan by ${(slower
      / Math.max(0.01, heldS)).toFixed(1)} m/s`;
}

const server = await startServer();
const browser = await launchBrowser();
try {
  for (const id of RUN_IDS) {
    const all = [];
    for (const seed of SEEDS) {
      const out = await runOne(browser, server.url, id, seed);
      all.push(...out.episodes);
      console.log(summary(`${id} seed ${seed}`, out.episodes)
        + (out.errors.length ? ' | ERR ' + out.errors[0] : ''));
    }
    console.log(summary(`${id} ALL`, all));
  }
} finally {
  await browser.close();
  server.stop();
}
