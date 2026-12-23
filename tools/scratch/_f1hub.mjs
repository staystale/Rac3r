// _f1hub.mjs - an F1 team car on the Story hub's pitch at the GARAGE zoom (hub.zoomIn), as the
// owner sees it: the real race renderer's car picture, at the phone's dpr 3, wheels straight and
// steered. node tools/scratch/_f1hub.mjs [out dir]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const IDS = ['f1t-honder', 'f1t-rossa', 'f1t-indya', 'track-rwd'];
const OUT = process.argv[2] || new URL('./f1hub/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of [[390, 844], [844, 390]]) for (const id of IDS) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${id} ${width}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&menu=1&loadscreen=0&night=0&hubcar=${id}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction(
    "window.__game.level && window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /^GARAGE/ }).first().click();
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}hub-${id}-${width}x${height}.png` });
  await page.evaluate(() => { window.__game.car.delta = 0.4; });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}hub-steer-${id}-${width}x${height}.png` });
  console.log('shot', id, width, height);
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
