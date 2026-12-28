// _n32warm.mjs - ?warmcars before / after: the loading screen's time (launch to the fade) and the
// frames of the first seconds after it, on cold pages, off and on interleaved. Measure only.
// env: LEVEL (highway) AI (7) CPU (4) ROUNDS (3) AFTER (8) CAR RAC3R_QUERY
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const env = process.env, LEVEL = env.LEVEL || 'highway', AI = +(env.AI ?? 7), CPU = +(env.CPU || 4);
const ROUNDS = +(env.ROUNDS || 3), AFTER = +(env.AFTER || 8);
const server = await startServer();
const browser = await launchBrowser();
const results = { off: [], on: [] };
try {
  for (let round = 0; round < ROUNDS; round++) {
    for (const mode of ['off', 'on']) {
      const ctx = await browser.newContext({ viewport: { width: 440, height: 746 },
        deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${LEVEL}`
        + `&traffic=1&noaudio=1${mode === 'on' ? '&warmcars=1' : ''}${extraQuery()}`);
      await page.waitForTimeout(1500);
      await page.touchscreen.tap(220, 373);
      await page.waitForTimeout(800);
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      const run = await page.evaluate(([level, car, ai, seconds]) => new Promise((done) => {
        const game = window.__game, began = performance.now();
        let loadedAt = 0, last = 0;
        const times = [];
        game.launch(level, car, { ai, diff: 2, traffic: 1, weather: { mode: 'dry', season: 0 }, time: 12 });
        const frame = (now) => {
          const screen = document.getElementById('loadscreen');
          const isDone = !screen || /fading|gone/.test(screen.className);
          if (!loadedAt && isDone && now - began > 300) { loadedAt = now; last = now; }
          else if (loadedAt) { times.push(now - last); last = now; }
          if (loadedAt && now - loadedAt > seconds * 1000) done({ loadMs: loadedAt - began, times });
          else if (now - began > 120000) done({ loadMs: -1, times });
          else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }), [LEVEL, env.CAR || 'pugoat-406est', AI, AFTER]);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      results[mode].push(run);
      await ctx.close();
    }
  }
  const q = (list, share) => [...list].sort((one, two) => one - two)[Math.floor(share * (list.length - 1))];
  for (const mode of ['off', 'on']) {
    const rows = results[mode];
    const all = rows.flatMap((run) => run.times);
    console.log(`${LEVEL} ai ${AI} warmcars ${mode}: load ms ${rows.map((run) => run.loadMs.toFixed(0)).join(' / ')} | frames after ${all.length}: `
      + `median ${q(all, .5).toFixed(0)} p95 ${q(all, .95).toFixed(0)} worst per run ${rows.map((run) => Math.max(...run.times).toFixed(0)).join(' / ')} | `
      + `over 100 ms ${rows.map((run) => run.times.filter((one) => one > 100).length).join(' / ')} per run, over 200 ms ${rows.map((run) => run.times.filter((one) => one > 200).length).join(' / ')}`);
  }
} finally {
  await browser.close();
  server.stop();
}
