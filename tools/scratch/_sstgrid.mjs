// _sstgrid.mjs - the start grid of an SST level with a car, at several times: each car's x, y, heading, speed (who is held where)
//   CAR=stadyum-sst1 EXTRA="&sst1=1&sst2=1" CHECK_PORT=8095 node tools/scratch/_sstgrid.mjs <level> [ai=9]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const level = process.argv[2] || 'sst-wobbly', AI = Number(process.argv[3] || 9), CAR = process.env.CAR || 'stadyum-sst1';
const srv = await startServer(); const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&sst=1${process.env.EXTRA || ''}&seed=1&level=${level}&car=${CAR}`);
  await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
  await page.evaluate(([id, ai, car]) => { window.__game.launch(id, car, { ai, laps: 3, diff: 3, aiCars: 'class' }); window.__game.setAutopilot && window.__game.setAutopilot(true); }, [level, AI, CAR]);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  for (const wait of [1, 6, 8, 10, 10]) {
    await page.waitForTimeout(wait * 1000);
    const rows = await page.evaluate(() => [window.__game.car, ...window.__game.ai.map((e) => e.car)].map((car) => `${String(car.spec.id).split('#')[0].slice(-4)} (${car.x.toFixed(0)},${car.y.toFixed(0)}) h${car.heading.toFixed(1)} v${Math.hypot(car.vx, car.vy).toFixed(1)}`));
    const green = await page.evaluate(() => window.__game.start && `start t ${window.__game.start.t.toFixed(1)} green ${window.__game.start.green}`);
    console.log(green, '|', rows.join(' ; '));
  }
} finally { await browser.close(); srv.stop(); }
