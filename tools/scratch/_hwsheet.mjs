// the endless-road cards as the menu shows them: one picture of each scenery's road grid
//   CHECK_PORT=8097 OUT=dir RAC3R_QUERY=&hwcards=1 node tools/scratch/_hwsheet.mjs
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = path.resolve(process.env.OUT || 'hw-sheet');
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
const errors = [];
for (const scenery of ['COUNTRYSIDE', 'DEAF VALLEY', 'GETAWAY STOCKHOLM']) {
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=1${process.env.RAC3R_QUERY || ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(6000);
  await page.locator('button', { hasText: 'TEST MODE' }).first().click({ force: true });
  await page.locator('button.cat', { hasText: 'ENDLESS ROADS' }).first().click({ force: true });
  if (scenery === 'COUNTRYSIDE') {
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, 'scenery-cards.png') });
  }
  await page.locator('button.card', { hasText: scenery }).first().click({ force: true });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, scenery.split(' ')[0].toLowerCase() + '.png'),
    fullPage: true });
  await page.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none', 'OUT', OUT);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
