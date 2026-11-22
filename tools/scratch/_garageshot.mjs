// _garageshot.mjs - the garage row's tyre-brand banner photographed (?pitfit: never upside down):
// your car parked beside the first banner, 844x390. node tools/scratch/_garageshot.mjs [level] [out]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const level = process.argv[2] || 'brands-snatch', out = process.argv[3] || 'tools/scratch/_garage.png';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2 })).newPage();
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=0&level=${level}${extraQuery()}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate((lv) => window.__game.launch(lv, 'hatch-rwd', { ai: 0 }), level);
  await page.waitForTimeout(5000);
  const spot = await page.evaluate(() => {
    const row = (window.__game.level.props || []).find((prop) => prop.banner && prop.front);
    if (!row) return null;
    const [x, y] = row.banner[3];
    Object.assign(window.__game.car, { x, y, vx: 0, vy: 0 });
    window.__game.car._p = null;
    return [x, y];
  });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: out });
  console.log(`${level}: banner at ${JSON.stringify(spot)} -> ${out}`);
} finally {
  await browser.close();
  server.stop();
}
