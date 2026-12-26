// _tyrelooks.mjs - every place a tyre shows, on the link's switches at a phone's own sharpness: the
// home's rack, the tyre rack screen, the warehouse, a tyre wall on a track; pictures to compare.
// RAC3R_QUERY=... CHECK_PORT=n node tools/scratch/_tyrelooks.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./tyrelooks/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const worn = (tyre, wear) => ({ tyre, wear: [wear, wear, wear, wear] });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'realish', money: 6000, rep: 60,
  licences: ['driving'], done: ['tc5', 'hw-first'], tried: true, started: true,
  owned: ['hatch-rwd', 'wrz-awd'].map((carId, index) => ({ id: 'c' + index, carId,
    condition: 'good', levels })),
  rack: [worn('road-sport', 0), worn('road-sport', 0.4), worn('gravel', 0), worn('snow', 0)] } };
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 390, height: 660 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 3 });
await context.addInitScript((arg) => {
  localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
}, STORE);
const page = await context.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
const labels = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
  .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').slice(0, 40)).join(' | '));
const press = async (text) => {
  await page.locator('#menu button:visible', { hasText: text }).first().evaluate((el) => el.click());
  await page.waitForTimeout(3500);
  console.log(String(text), '->', await labels());
};
const shot = (name) => page.screenshot({ path: `${OUT}${name}.png`, timeout: 90000 });
await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&noaudio=1${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(2500);
await press(/^STORY$/);
await page.waitForFunction("window.__game.level?.id === 'storyhub' && document.querySelector('.hmenu')",
  null, { timeout: 400000 });
await page.waitForTimeout(9000);
await shot('1-home');
await press(/^GARAGE/);
await shot('2-garage');
await press(/BUY TYRES/);
await shot('3-warehouse');
await page.evaluate(() => { document.querySelector('.whbox').scrollTop = 700; });
await page.waitForTimeout(1500);
await shot('4-warehouse-down');
await press(/BACK/);
await press(/TYRE|RACK/).catch((err) => console.log('no rack button', String(err).slice(0, 90)));
await shot('5-rack');
await browser.close(); server.stop?.(); process.exit(0);
