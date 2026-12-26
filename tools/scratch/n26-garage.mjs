// n26-garage.mjs - one car in the TEST GARAGE at 844x390 and 390x844 (as _newcargarage.mjs, but the
// TYPE row too): TEST MODE > OVALS > Naffcar > GARAGE, the CLASS row, then the TYPE row, then the
// CAR row stepped to the names given; photos into the folder (RAC3R_QUERY=cars26=1).
// node tools/scratch/n26-garage.mjs <out dir> <class> <type> <car name>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery, gotoGame } from '../lib/browser.mjs';

const [out = 'tools/scratch/n26garage', className = 'ROAD', typeName = 'SPORTS',
  carName = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const tap = async (text) => {
      await page.waitForTimeout(600);
      const button = page.locator('#menu button', { hasText: text }).first();
      await button.waitFor({ state: 'visible', timeout: 60000 });
      await button.tap({ timeout: 60000 });
    };
    await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0${extraQuery()}`);
    await page.waitForFunction(() => window.__game.mode === 'menu', null, { timeout: 60000,
      polling: 250 });
    await tap('TEST MODE'); await tap('OVALS'); await tap('Naffcar'); await tap('GARAGE');
    const seen = [];
    // steps one row of the picker forward until its value shows the wanted text
    const stepRow = async (row, wanted) => {
      for (let i = 0; i < 40; i++) {
        await page.waitForTimeout(400);
        const shown = (await page.locator('#menu .prow .val').nth(row).innerText()).split('\n')[0];
        seen.push(shown);
        if (shown.toUpperCase().includes(wanted.toUpperCase())) return true;
        await page.locator('#menu .prow').nth(row).locator('button', { hasText: '▶' }).tap();
      }
      return false;
    };
    const found = [await stepRow(0, className), await stepRow(1, typeName),
      carName ? await stepRow(2, carName) : true];
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/garage-${carName || typeName}-${width}x${height}.png` });
    console.log(`${width}x${height}: found ${found.join('/')}; ${seen.slice(-6).join(' > ')};`,
      errors.join('; ') || 'no page errors');
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
