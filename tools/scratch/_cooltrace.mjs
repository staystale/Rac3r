// _cooltrace.mjs - THE AI AFTER ITS FLAG, in the real game (the deterministic page of simhash): a
// race of N AI over LAPS laps, the player driven by the demo driver held to a slow throttle so the
// AI finish first; every 0.25 s each AI car's state is read, and per car it prints its racing
// before the flag and its cool-down after it: mean speed, s stopped (under 2 m/s), s off the road,
// s turned round (over 90 deg from the road's way), steering reversals a second (weaving), s with
// the brake on, s within 6 m of another car (bunching), and its offset from the centre.
// TRACE=1 also prints each finished car's every second. Starts its own server (CHECK_PORT).
// RAC3R_QUERY passes switches (e.g. cooldownplain=1).
// node tools/scratch/_cooltrace.mjs <level> [ai 5] [laps 1] [after s 60] [rx 0|1]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';

const [level = 'thruston', aiArg = '5', lapsArg = '1', afterArg = '60', rxArg = '0'] =
  process.argv.slice(2);
const SAMPLE = 15, FPS = 60, MAX_S = 900;

/**
 * Page side: every AI car's state this sample.
 * @returns {object[]} one row per AI
 */
async function readCars() {
  const game = window.__game;
  const geo = window.__coolGeo ??= await import('/src/world/tyrewall.ts');
  const sub = game.level.subtrack, flow = game.flow;
  const cars = [game.car, ...game.ai.map((entry) => entry.car)];
  return game.ai.map((entry, index) => {
    const car = entry.car, row = flow?.entries?.find((one) => one.car === car);
    const spot = geo.querySubtrack(sub, car.x, car.y);
    const roadHeading = geo.onTrack(sub, spot.trackDist, 0, {}).rot;
    let turn = Math.abs(car.heading - roadHeading) % (2 * Math.PI);
    if (turn > Math.PI) turn = 2 * Math.PI - turn;
    let near = Infinity;
    for (const other of cars) {
      if (other !== car) near = Math.min(near, Math.hypot(other.x - car.x, other.y - car.y));
    }
    const want = entry.coolOut && row?.finish != null ? entry.coolOut : car.input || {};
    return {
      id: index, finished: row?.finish != null, speed: Math.hypot(car.vx, car.vy),
      off: spot.dist - sub.width / 2, turn, near,
      steer: car.delta ?? 0, brake: car.brakeLight || 0, hb: car.handbrakeOn || 0,
      throttle: want.throttle ?? 0, vT: entry.drv.state?.vT ?? 0, x: car.x, y: car.y,
      lat: spot.side === 'left' ? -spot.dist : spot.dist,
    };
  });
}

/**
 * Sums one car's samples into its numbers.
 * @param {object[]} rows the car's samples
 * @returns {object} the numbers
 */
function sumUp(rows) {
  const dt = SAMPLE / FPS, out = { s: rows.length * dt, v: 0, stop: 0, offRoad: 0, round: 0,
    flips: 0, brake: 0, bunch: 0, slow: 0, maxOff: -Infinity };
  let lastSign = 0;
  for (const row of rows) {
    out.v += row.speed * dt;
    if (row.speed < 2) out.stop += dt;
    if (row.speed < 40 / 3.6) out.slow += dt;
    if (row.off > 0) out.offRoad += dt;
    if (row.turn > Math.PI / 2 && row.speed > 1) out.round += dt;
    if (row.brake > 0.05) out.brake += dt;
    if (row.near < 6) out.bunch += dt;
    out.maxOff = Math.max(out.maxOff, row.off);
    const sign = Math.abs(row.steer) > 0.05 ? Math.sign(row.steer) : 0;
    if (sign && lastSign && sign !== lastSign) out.flips++;
    if (sign) lastSign = sign;
  }
  out.v = out.s ? out.v / out.s : 0;
  out.flipsPerS = out.s ? out.flips / out.s : 0;
  return out;
}

const fmt = (tag, sum) => `${tag} ${sum.s.toFixed(0)} s: ${(sum.v * 3.6).toFixed(0)} km/h, `
  + `under 40 km/h ${sum.slow.toFixed(1)} s, stopped ${sum.stop.toFixed(1)} s, off ${sum.offRoad.toFixed(1)} s (max ${sum.maxOff.toFixed(1)}`
  + ` m), turned round ${sum.round.toFixed(1)} s, steer flips ${sum.flipsPerS.toFixed(2)}/s, `
  + `brake ${sum.brake.toFixed(1)} s, within 6 m ${sum.bunch.toFixed(1)} s`;

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, level, errors, '&skip=world,ground,car'
    + extraQuery());
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate(launchLevel, [level, { ai: +aiArg, laps: +lapsArg, rx: rxArg === '1' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  // (the player slow, so the AI finish first)
  await page.evaluate(() => {
    const game = window.__game, drive = game.input.update;
    game.input.update = () => {
      const out = drive();
      return { ...out, throttle: Math.min(out.throttle, 0.3) };
    };
  });
  const perCar = {}, finishAt = {};
  let lastFinish = null;
  for (let t = 0; t < MAX_S; t += SAMPLE / FPS) {
    await page.evaluate((count) => window.__rt.step(count), SAMPLE);
    const rows = await page.evaluate(readCars);
    for (const row of rows) {
      const list = perCar[row.id] ??= { before: [], after: [] };
      if (row.finished && finishAt[row.id] == null) finishAt[row.id] = t;
      (row.finished ? list.after : list.before).push(row);
      if (process.env.TRACE && row.finished && Math.abs(t % 1) < SAMPLE / FPS) {
        console.log(`  t ${t.toFixed(1)} #${row.id} v ${(row.speed * 3.6).toFixed(0)} off `
          + `${row.off.toFixed(1)} turn ${(row.turn * 57.3).toFixed(0)} steer `
          + `${row.steer.toFixed(2)} thr ${row.throttle.toFixed(2)} brk ${row.brake.toFixed(2)} `
          + `vT ${(row.vT * 3.6).toFixed(0)} near ${row.near.toFixed(1)}`);
      }
    }
    if (rows.length && rows.every((row) => row.finished)) {
      lastFinish ??= t;
      if (t - lastFinish > +afterArg) break;
    }
  }
  console.log(`${level} ai ${aiArg} laps ${lapsArg} ${extraQuery() || '(no switches)'}`);
  for (const [id, list] of Object.entries(perCar)) {
    const after = list.after.slice(0, Math.round(+afterArg * FPS / SAMPLE));
    console.log(`#${id} flag at ${finishAt[id]?.toFixed(0) ?? '-'} s`);
    console.log('   ' + fmt('RACING  last', sumUp(list.before.slice(-after.length || -1))));
    console.log('   ' + fmt('COOLDOWN', sumUp(after)));
  }
  if (errors.length) console.log('PAGE ERROR ' + errors[0]);
} finally {
  await browser.close();
  server.stop();
}
