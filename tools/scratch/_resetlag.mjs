// _resetlag.mjs - HOW FAR BEHIND THE CAR THE RESET'S RECORD LIES in a normal race (scratch, the
// reset bug of 11-23: "putting me back too far" on Snotterton's biggest layout). A race with AI
// (?autopilot=1: the AI drives the player too); every second each car's record (_driven.dist, or
// without ?resetdriven its _lastOn) against its own place on the road (read at its level):
// the lag round the lap. Every RESET_EVERY s the player is RESET and where it lands is read.
// node tools/scratch/_resetlag.mjs level seconds   (env RAC3R_QUERY adds e.g. resetdriven=1)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const [level = 'snotterton', seconds = '150'] = process.argv.slice(2);
const resetEvery = +(process.env.RESET_EVERY || 30);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&autopilot=1${extraQuery()}`);
  await page.mouse.click(400, 200);
  await page.waitForTimeout(1200);
  await page.evaluate(([lv, ai]) => window.__game.launch(lv, window.__game.car.spec.id,
    { ai, laps: 20 }), [level, +(process.env.AI || 5)]);
  await page.waitForTimeout(4000);
  const out = await page.evaluate(async ([secs, every]) => {
    const game = window.__game, sub = game.level.subtrack, total = sub.totalDist;
    const { queriesAt, querySubtrack } = await import('/src/world/tyrewall.ts');
    const { queryLevelOf } = await import('/src/world/trackunder.ts');
    const { FIX } = await import('/src/core/fixes.ts');
    const placeOf = (car) => {
      const was = queriesAt(queryLevelOf(car));
      const hit = querySubtrack(sub, car.x, car.y);
      queriesAt(was);
      return hit;
    };
    const ahead = (from, onto) => ((onto - from) % total + total * 1.5) % total - total / 2;
    const recOf = (car) => (FIX.resetdriven ? car._driven : car._lastOn);
    const cars = [game.car, ...game.ai.map((entry) => entry.car)];
    const lagMax = cars.map(() => 0), lagSum = cars.map(() => 0), samples = cars.map(() => 0);
    const resets = [], trace = [];
    for (let sec = 1; sec <= secs; sec++) {
      await new Promise((done) => setTimeout(done, 1000));
      cars.forEach((car, i) => {
        const rec = recOf(car), hit = placeOf(car);
        if (!rec || !(hit.dist <= sub.width / 2)) return;
        const lag = ahead(rec.dist, hit.trackDist);
        lagMax[i] = Math.max(lagMax[i], lag);
        lagSum[i] += lag;
        samples[i]++;
        if (i === 0 && sec % 5 === 0) trace.push([sec, Math.round(hit.trackDist), Math.round(lag),
          Math.round(car._driven?.sinceM ?? -1)]);
      });
      if (sec % every === 0) {
        const hit = placeOf(game.car);
        const before = hit.trackDist, rec = recOf(game.car);
        game.reset();
        await new Promise((done) => setTimeout(done, 60));
        const landed = placeOf(game.car).trackDist;
        resets.push({ sec, at: Math.round(before), record: rec ? Math.round(rec.dist) : null,
          landed: Math.round(landed), backM: Math.round(ahead(landed, before)) });
      }
    }
    return { resetdriven: FIX.resetdriven, total: Math.round(total), resets, trace,
      lagMax: lagMax.map(Math.round), lagMean: lagSum.map((sum, i) => Math.round(sum / (samples[i] || 1))) };
  }, [+seconds, resetEvery]);
  console.log(level, 'resetdriven', out.resetdriven, 'lap', out.total, 'm');
  console.log('record lag behind the car, m (player first, then AI): max', out.lagMax.join(' '),
    ' mean', out.lagMean.join(' '));
  for (const row of out.resets) console.log('RESET', JSON.stringify(row));
  console.log('TRACE [s, place, lag, sinceM]', JSON.stringify(out.trace));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
