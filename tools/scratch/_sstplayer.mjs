// _sstplayer.mjs - YOUR car (autopilot) on an SST level: its x, y, speed, heading, air and roll state every few seconds, to see where and why it stops
//   CAR=stadyum-sst1 EXTRA="&sst1=1&sst2=1" SEED=1 CHECK_PORT=8095 node tools/scratch/_sstplayer.mjs <level> [ai=7] [seconds=60] [every=4]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const level = process.argv[2] || 'sst-brands-indy', AI = Number(process.argv[3] || 7), SECONDS = Number(process.argv[4] || 60), EVERY = Number(process.argv[5] || 4);
const CAR = process.env.CAR || 'stadyum-sst1', SEED = process.env.SEED || '1';
const srv = await startServer(); const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&sst=1${process.env.EXTRA || ''}&seed=${SEED}&level=${level}&car=${CAR}`);
  await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
  await page.evaluate(([id, ai, car]) => { window.__game.launch(id, car, { ai, laps: 3, diff: 3, aiCars: 'class' }); window.__game.setAutopilot && window.__game.setAutopilot(true); }, [level, AI, CAR]);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  for (let at = 0; at < SECONDS; at += EVERY) {
    await page.waitForTimeout(EVERY * 1000);
    console.log(await page.evaluate(() => {
      const g = window.__game, car = g.car, keys = Object.keys(car).filter((k) => /roll|flip|roof|wreck|stuck|upside|tip/i.test(k)).map((k) => k + '=' + JSON.stringify(car[k]).slice(0, 30));
      return `t ${g.start && g.start.t.toFixed(0)} (${car.x.toFixed(1)}, ${car.y.toFixed(1)}) v ${Math.hypot(car.vx, car.vy).toFixed(1)} h ${car.heading.toFixed(2)} air ${(car.air || 0).toFixed(2)} z ${(car.z || 0).toFixed(2)} ${keys.join(' ')} autopilot ${g.autopilot ?? '?'}`;
    }));
  }
  console.log('errors', errs.length);
} finally { await browser.close(); srv.stop(); }
