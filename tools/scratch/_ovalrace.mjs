// _ovalrace.mjs - ONE ROLLING-START RACE in the real game, repeatable (the determinism page:
// seeded Math.random, a fake clock stepped by hand): the player on the demo driver, N AI, 3 laps.
// Sampled every 0.1 s: contact (two bodies' boxes overlapping) - seconds, new touches, those in
// the first lap; spins (sliding > 70 deg above 5 m/s); car-time off the road (past the edge +
// 0.5 m); PILE-UPS (3 or more cars under 8 m/s at once after the green, a new one 3 s after the
// last ended); each car's laps.
// node tools/scratch/_ovalrace.mjs [level] [ai] [seed] [extra query]   (CHECK_PORT)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';

const [level = 'oldwobbly', aiArg = '6', seedArg = '1', query = 'oldwobbly=1'] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, level, errors, `&noaudio=1&${query}`);
  // (as simhash: a key to leave the title, the seed, the game's own launch; its restart arms the
  // start with a real setTimeout - let it fire before stepping)
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed * 7919), +seedArg);
  await page.evaluate(([lv, aiCount]) => window.__game.launch(lv, window.__game.car.spec.id,
    { ai: aiCount, laps: 3, diff: 2 }), [level, +aiArg]);
  await page.waitForTimeout(400);
  if (process.env.TRACE) await page.evaluate(() => { window.__traceOn = true; });
  const result = await page.evaluate(async () => {
    const game = window.__game, rt = window.__rt;
    const { querySubtrack } = await import('/src/world/tyrewall.ts');
    const { aiWant } = await import('/src/game/ai.ts');
    const { createAIDriver } = await import('/src/ai/circuit.ts');
    const { reset } = await import('/src/vehicle.ts');
    const { findNearestSubtrackPoint } = await import('/src/world/tyrewall.ts');
    const sub = game.level.subtrack, half = sub.width / 2, total = sub.totalDist;
    // the player driven as one of the field: an AI driver with the middle AI car's traits
    const mid = game.ai[Math.floor(game.ai.length / 2)].drv.traits;
    const playerEntry = { car: game.car, drv: createAIDriver(game.level, { ...mid }), obs: [] };
    game.input.update = () => ({ ...aiWant(playerEntry, 1 / 60), reverse: 0, shiftUp: false,
      shiftDown: false });
    const cars = () => [game.car, ...game.ai.map((entry) => entry.car)];
    const corners = (car) => {
      const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
      const hl = car.spec.len / 2, hw = car.spec.wid / 2;
      return [[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]].map(([fwd, side]) =>
        [car.x + cosH * fwd - sinH * side, car.y + sinH * fwd + cosH * side]);
    };
    const overlap = (first, second) => {
      if (Math.hypot(first.x - second.x, first.y - second.y) > 6) return false;
      const boxA = corners(first), boxB = corners(second);
      for (const car of [first, second]) for (const angle of [car.heading, car.heading + Math.PI / 2]) {
        const axisX = Math.cos(angle), axisY = Math.sin(angle);
        const span = (box) => box.map(([px, py]) => px * axisX + py * axisY);
        const spanA = span(boxA), spanB = span(boxB);
        if (Math.max(...spanA) < Math.min(...spanB) || Math.max(...spanB) < Math.min(...spanA))
          return false;
      }
      return true;
    };
    const touching = new Set(), spinAt = new Map(), prog = new Map(), lastQ = new Map();
    const laps = new Map(), lapStart = new Map();
    let greenAt = null, contactS = 0, events = 0, firstLapEvents = 0, spins = 0, offS = 0;
    let pileups = 0, pileOn = false, pileEnd = -99, worstSlow = 0, leaderLaps = 0, simT = 0;
    const pileTimes = [];
    let playerAt = null, stuckS = 0, playerResets = 0;
    const trace = [], mine = game.input.update;
    for (let tick = 0; tick < 2400; tick++) {
      rt.step(6);
      simT += 0.1;
      if (window.__traceOn && tick % 10 === 0 && simT < 40) trace.push(Math.round(simT) + ":" + Math.round(Math.hypot(game.car.vx, game.car.vy) * 3.6) + (game.input.update === mine ? "" : "!") + JSON.stringify(game.input.update()).slice(0, 40));
      if (greenAt === null && game.start.green) greenAt = simT;
      // (stuck 3 s after the green: put back on the road, as the AI are, and counted)
      stuckS = Math.hypot(game.car.vx, game.car.vy) < 1 && greenAt !== null ? stuckS + 0.1 : 0;
      if (stuckS > 3) {
        const back = findNearestSubtrackPoint(sub, game.car.x, game.car.y);
        reset(game.car, back.x, back.y, back.heading);
        playerResets++;
        stuckS = 0;
      }
      const list = cars();
      // contact
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const key = i + ':' + j, now = overlap(list[i], list[j]);
        if (now) {
          contactS += 0.1;
          if (!touching.has(key)) {
            events++;
            if (leaderLaps < 1) firstLapEvents++;
          }
          touching.add(key);
        } else touching.delete(key);
      }
      let slow = 0;
      list.forEach((car, index) => {
        const speed = Math.hypot(car.vx, car.vy);
        if (greenAt !== null && simT > greenAt + 3 && speed < 8) slow++;
        if (speed > 5) {
          let slip = Math.atan2(car.vy, car.vx) - car.heading;
          slip = Math.abs(Math.atan2(Math.sin(slip), Math.cos(slip)));
          if (slip > 1.22 && simT - (spinAt.get(index) ?? -99) > 3) {
            spinAt.set(index, simT);
            spins++;
          }
        }
        const hit = querySubtrack(sub, car.x, car.y);
        if (hit.dist > half + 0.5 && isFinite(hit.dist)) offS += 0.1;
        if (!isFinite(hit.dist) || greenAt === null) return;
        if (!prog.has(index)) {
          prog.set(index, 0);
          lapStart.set(index, simT);
          laps.set(index, []);
        } else {
          let step = hit.trackDist - lastQ.get(index);
          if (step > total / 2) step -= total;
          if (step < -total / 2) step += total;
          const before = Math.floor(prog.get(index) / total);
          prog.set(index, prog.get(index) + step);
          if (Math.floor(prog.get(index) / total) > before && prog.get(index) > 0) {
            laps.get(index).push(+(simT - lapStart.get(index)).toFixed(1));
            lapStart.set(index, simT);
          }
        }
        lastQ.set(index, hit.trackDist);
      });
      leaderLaps = Math.max(0, ...[...laps.values()].map((done) => done.length));
      worstSlow = Math.max(worstSlow, slow);
      if (slow >= 3 && !pileOn && simT - pileEnd > 3) {
        pileups++;
        pileTimes.push(+(simT - greenAt).toFixed(1));
        pileOn = true;
      }
      if (slow < 3 && pileOn) {
        pileOn = false;
        pileEnd = simT;
      }
      if (greenAt !== null && [...laps.values()].every((done) => done.length >= 3)) break;
      if (leaderLaps >= 3 && !playerAt) playerAt = { at: [+game.car.x.toFixed(1), +game.car.y.toFixed(1)],
        kmh: Math.round(Math.hypot(game.car.vx, game.car.vy) * 3.6), off: +querySubtrack(sub, game.car.x, game.car.y).dist.toFixed(1) };
      if (greenAt !== null && simT - greenAt > 150) break;
    }
    return { lap: +total.toFixed(1), road: sub.width, greenAt: greenAt && +greenAt.toFixed(1),
      simS: +simT.toFixed(0), contactS: +contactS.toFixed(1), events, firstLapEvents, spins,
      ...(trace.length ? { trace } : {}), playerResets, offS: +offS.toFixed(1), pileups, pileTimes, worstSlow, playerAt,
      laps: [...laps.entries()].map(([index, done]) => (index ? 'ai' + index : 'player') + ' '
        + done.join('/')) };
  });
  // (one key a line: the browser wrapper cuts long lines)
  for (const [key, value] of Object.entries(result))
    for (const item of Array.isArray(value) && key !== 'pileTimes' ? value : [value])
      console.log(key, JSON.stringify(item));
  console.log(errors.length ? `ERRORS ${errors.slice(0, 3).join(' | ')}` : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
