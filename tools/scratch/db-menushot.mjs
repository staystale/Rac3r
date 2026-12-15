// db-menushot.mjs - the rally stage list on the plain link at 844x390 (PNG printed as base64 between
// markers, for a run on the second PC), and a launch of turini-1 and turini-2 with page errors counted.
// CHECK_PORT=8191 node tools/scratch/db-menushot.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
await gotoGame(page, `${server.url}/?touch=1&guide=0&rules=0`);
await page.waitForTimeout(2500);
const text = async (tag) => console.log(tag, 'text:', (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 300));
const step = async (label, pattern) => {
  try { await page.getByText(pattern).first().click({ timeout: 6000 }); } catch { console.log('could not click', label); }
  await page.waitForTimeout(1800);
  await text(label);
};
await text('start');
await page.touchscreen.tap(422, 195);
await page.waitForTimeout(1800);
await text('after tap');
await step('TEST MODE', /^TEST MODE$/);
await step('RALLY STAGES', /RALLY STAGES/);
await page.getByText('Col de Turnip 1').first().scrollIntoViewIfNeeded().catch(() => console.log('no Col de Turnip 1 card'));
await page.waitForTimeout(500);
console.log('rally list:', (await page.evaluate(() => [...document.querySelectorAll('.nm')].map((el) => el.textContent))).join(' | '));
console.log('PNG64<<' + (await page.screenshot()).toString('base64') + '>>');
for (const id of ['turini-1', 'turini-2']) {
  const before = errors.length;
  const ok = await page.evaluate((level) => { try { window.__game.launch(level, 'rally-4x4', { ai: 3 }); return true; } catch (e) { return String(e); } }, id);
  await page.waitForTimeout(3000);
  console.log(`launch ${id}: ${ok === true ? 'ok' : ok}, page errors ${errors.length - before}`);
}
console.log('total page errors:', errors.length, errors.join(' | '));
await browser.close();
await server.close?.();
process.exit(errors.length ? 1 : 0);
