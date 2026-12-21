// _liftcheck.mjs - ?storyhub: the fly's lift put on by hand (renderer.setLift) at several zooms, in
// the menu race and in the home, one screenshot each: the picture must get SMALLER (further out)
// as the zoom falls. node tools/scratch/_liftcheck.mjs  -> tools/scratch/storyhub-shots/lift-*.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./storyhub-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
  hasTouch: true });
await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
  JSON.stringify(store)), STORE);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&menu=1&loadscreen=0&night=0&hubcar=hatch-rwd`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(2500);
async function series(name) {
  for (const zoom of [null, 0.6, 0.4, 0.25]) {
    await page.evaluate((value) => window.__game.renderer.setLift(value ? { x: 0, y: 0, zoom: value }
      : null), zoom);
    await page.waitForTimeout(900);
    const shown = await page.evaluate(() => window.__game.renderer.drawnZoom);
    console.log(name, 'lift', zoom, 'drawn zoom', shown);
    await page.screenshot({ path: `${OUT}lift-${name}-${zoom ?? 'none'}.png` });
  }
  await page.evaluate(() => window.__game.renderer.setLift(null));
}
await series('menurace');
await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
await page.waitForFunction("window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
  null, { timeout: 120000 });
await page.waitForTimeout(3000);
await series('home');
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('|') : 'page errors: none');
await browser.close();
server.stop?.();
