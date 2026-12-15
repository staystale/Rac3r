// cu-upshots.mjs (scratch) - ?upvariety: the garage and the ENGINE and BODY upgrade screens of
// the Fyat 126, the Golf GTI and the Soopra at 844x390 and 390x844.
//   CHECK_PORT=<port> node tools/scratch/cu-upshots.mjs <outdir> [query]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/cu', QUERY = '&upvariety=1'] = process.argv.slice(2);
const CARS = ['fyat-126', 'hatch-fwd', 'toyoter-soopra'], SETTLE_MS = 700, MEASURE_MS = 7000;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

async function runSize(carId, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript((id) => {
    try {
      const key = 'carsim.profile.v1', saved = JSON.parse(localStorage.getItem(key) || '{}');
      saved.active = id;
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, carId);
  const tap = async (text, index = 0) => {
    await page.waitForTimeout(SETTLE_MS);
    const button = page.locator('#menu button', { hasText: text }).nth(index);
    await button.waitFor({ state: 'visible', timeout: 30000 });
    await button.tap();
  };
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0&upgradelooks=1' + QUERY);
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await page.waitForTimeout(MEASURE_MS);
  await page.screenshot({ path: `${OUT}/${carId}-1-garage-${width}x${height}.png` });
  for (const [index, name] of [[0, 'engine'], [3, 'body']]) {
    await tap('UPGRADE ▸', index);
    await page.waitForTimeout(MEASURE_MS);
    await page.screenshot({ path: `${OUT}/${carId}-2-${name}-next-${width}x${height}.png` });
    await page.locator('#menu button', { hasText: /^10$/ }).first().tap();
    await page.waitForTimeout(MEASURE_MS);
    await page.screenshot({ path: `${OUT}/${carId}-3-${name}-lv10-${width}x${height}.png` });
    await tap('GARAGE');
    await page.waitForTimeout(SETTLE_MS);
  }
  console.log(`${carId} ${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await context.close();
}

try {
  for (const carId of CARS) for (const [w, h] of [[844, 390], [390, 844]]) await runSize(carId, w, h);
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
