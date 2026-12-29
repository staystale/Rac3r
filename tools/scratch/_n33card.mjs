// _n33card.mjs - a sponsored event's card (?deals): the sponsor's logo and name under the event's
// own name, at 440x746 and 844x390. CHECK_PORT=8191 OUT=n33card node tools/scratch/_n33card.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const limit = setTimeout(() => { console.log('TIME LIMIT'); process.exit(2); }, 8 * 60 * 1000);
const OUT = process.env.OUT || 'n33card';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'deals', 'stickers', 'storypaint', 'repladder', 'onecard', 'clearcards']
  .filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const { stockLevels } = await import('../../src/carlevels.ts');
const CAR = 'coarsa-c', LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const first = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving', 'ards'], owned: [{ id: 'c1', carId: CAR, condition: 'good', levels: stockLevels(CAR) }], done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const errors = [], server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
let context, page;
async function tap(words, wait = 900) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 60000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
try {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    if (context) await context.close();
    context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      if (localStorage.getItem('carsim.story.v1')) return;
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
    }, first);
    page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await tap(/^STORY$/, 1000);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(6000);
    await tap(/^EVENTS/);
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: 'STOCK CARS' }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(/BUMPER TO BUMPER/, 1500);
    const text = (await page.evaluate(() => document.querySelector('#menu').innerText)).replace(/\s+/g, ' ');
    console.log(label, /SPONSORED BY/.test(text) ? 'card says ' + /SPONSORED BY [A-Z' ]{3,20}/.exec(text)[0] : 'NO SPONSOR LINE', text.slice(0, 120));
    await page.screenshot({ path: OUT + '/card-' + label + '.png' });
  }
} finally {
  clearTimeout(limit);
  await context?.close().catch(() => undefined);
  await browser.close().catch(() => undefined);
  server.stop();
}
console.log('PAGE ERRORS', errors.length);
process.exit(errors.length ? 1 : 0);
