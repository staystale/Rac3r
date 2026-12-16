// dh-garageshot.mjs - the garage on the PLAIN link at 844x390 with each given car active (default:
// three of the passed new cars): the screen text, and the PNG as base64 between markers (for a run on
// the second PC). CHECK_PORT=8191 node tools/scratch/dh-garageshot.mjs [carId ...]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : ['sylvya-s15', 'porch-962c', 'toyoter-tundratt', 'nissun-gtarr'];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of ids) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await context.addInitScript((carId) => localStorage.setItem('carsim.profile.v1',
    JSON.stringify({ active: carId })), id);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0`);
  await page.waitForSelector('#menu button', { timeout: 30000 });
  await page.waitForTimeout(1200);
  const tap = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(900);
  };
  await tap('TEST MODE'); await tap('CIRCUITS');
  await page.locator('#menu button.card').first().click(); await page.waitForTimeout(900);
  await tap('GARAGE');
  await page.waitForTimeout(1500);
  console.log(id, 'text:', (await page.evaluate(() => document.querySelector('#menu').innerText))
    .replace(/\s+/g, ' ').slice(0, 260));
  console.log(`PNG64:${id}<<` + (await page.screenshot()).toString('base64') + '>>');
  await context.close();
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close();
process.exit(errors.length ? 1 : 0);
