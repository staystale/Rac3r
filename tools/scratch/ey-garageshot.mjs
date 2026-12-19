// ey-garageshot.mjs - the default Test-mode garage on the BTCC series page at 844x390.
// CHECK_PORT=8097 node tools/scratch/ey-garageshot.mjs [outdir]  (the picture also goes to the console as base64)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import fs from 'node:fs';
const out = process.argv[2] || 'tools/scratch/ey-out';
fs.mkdirSync(out, { recursive: true });
const PRESS_WAIT_MS = 240;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
const read = () => page.evaluate(() => {
  const rows = {};
  for (const row of document.querySelectorAll('.prow')) {
    const capEl = row.querySelector('.cap'), val = row.querySelector('.val');
    if (capEl && val) rows[capEl.textContent.trim()] = (val.classList.contains('car')
      ? val.childNodes[0].textContent : val.textContent).trim();
  }
  return rows;
});
const click = (cap) => page.evaluate((capText) => {
  const row = [...document.querySelectorAll('.prow')]
    .find((el) => el.querySelector('.cap')?.textContent.trim() === capText);
  row.querySelectorAll('button')[1].click();
}, cap).then(() => page.waitForTimeout(PRESS_WAIT_MS));
await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 30000 });
await page.waitForTimeout(1500);
for (const label of ['TEST MODE', 'CIRCUITS', '', 'GARAGE']) {
  const button = label ? page.locator('#menu button', { hasText: label }).first()
    : page.locator('#menu button.card').first();
  await button.click();
  await page.waitForTimeout(700);
}
for (let i = 0; i < 30 && !/TOURING/i.test((await read()).CLASS); i++) await click('CLASS');
for (let i = 0; i < 40 && !/BTCC/i.test((await read()).TYPE); i++) await click('TYPE');
console.log(JSON.stringify(await read()));
const names = [];
for (let i = 0; i < 12; i++) { names.push((await read()).CAR); await click('CAR'); }
console.log('CARS: ' + names.join(' | '));
await click('CAR');
const path = out + '/ey-btcc-garage.png';
await page.screenshot({ path });
console.log('IMG ' + path.split('/').pop() + ' ' + fs.readFileSync(path).toString('base64'));
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
await browser.close();
await server.close?.();
process.exit(errors.length ? 1 : 0);
