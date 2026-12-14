// _putbackcount.mjs - AI RIG PUT-BACKS AND PIN BREAKS (scratch, ?aitrailers, ?rigputback): the real
// game's sim stepped by hand (fake clock), 5 AI Scanyahs with trailers and the demo driver on the
// player's own rig. Per run (a level, a seed) one JSON line: pin breaks (a trailer going pinFree)
// of every rig, put-backs (a rig's trailer replaced by a new one), the pin gap and the cab's speed in the first
// frame of each new trailer, and the new trailers whose pin broke within 3 frames of birth.
// LEVELS=oldwobbly,highway SEEDS=1,2,3 DURATION_S=60 EXTRA="&rigputback=1" CHECK_PORT=8192
//   node tools/scratch/_putbackcount.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const list = (name, fallback) => (process.env[name] || fallback).split(',');
const SECONDS = Number(process.env.DURATION_S || 60), EXTRA = process.env.EXTRA || '';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const level of list('LEVELS', 'oldwobbly')) for (const seed of list('SEEDS', '1').map(Number)) {
    const page = await openPage(browser, server.url, level, errors,
      `&skip=world,ground,car&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1${EXTRA}`);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), seed);
    await page.evaluate(launchLevel, [level, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same',
      traffic: 0, trailer: 'curtain' }]);
    await page.waitForTimeout(SETTLE_MS);
    const out = await page.evaluate((seconds) => {
      const game = window.__game, rigs = [game.car, ...game.ai.map((entry) => entry.car)];
      const known = new Map(), res = { breaks: 0, putBacks: 0, firstGaps: [], firstPeakKmh: [], brokeInFirst3: 0 };
      const gapOf = (car, trl) => {
        const along = -(car.spec.lr - 0.5);
        return Math.hypot(car.x + Math.cos(car.heading) * along - trl.x - Math.cos(trl.heading) * trl.spec.lf,
          car.y + Math.sin(car.heading) * along - trl.y - Math.sin(trl.heading) * trl.spec.lf);
      };
      const young = [];
      for (let frame = 0; frame < 60 * seconds; frame++) {
        window.__rt.step(1);
        rigs.forEach((car) => {
          const trl = car.trailer;
          if (!trl) return;
          const seen = known.get(trl);
          if (!seen) {
            if (known.size >= rigs.length) {
              res.putBacks++;
              res.firstGaps.push(+gapOf(car, trl).toFixed(2));
              young.push({ car, trl, left: 3, peak: 0 });
            }
            known.set(trl, { free: !!trl.pinFree });
          } else if (trl.pinFree && !seen.free) { seen.free = true; res.breaks++; }
        });
        for (const entry of young) if (entry.left > 0) {
          entry.left--;
          entry.peak = Math.max(entry.peak, Math.hypot(entry.car.vx, entry.car.vy) * 3.6);
          if (entry.trl.pinFree && !entry.broke) { entry.broke = true; res.brokeInFirst3++; }
          if (entry.left === 0) res.firstPeakKmh.push(Math.round(entry.peak));
        }
      }
      return res;
    }, SECONDS);
    console.log(JSON.stringify({ level, seed, extra: EXTRA, ...out }));
  }
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
