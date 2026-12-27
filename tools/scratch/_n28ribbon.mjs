// _n28ribbon.mjs - pictures of the NEW ribbon (?newevents=1 sash, 3 rosette) on the real event list:
// the EVENTS pane, the GRASS TRACK list (a trophy, NO SUITABLE CAR rows, locked rows), a row mid
// flash (the button's "hit" class), and A and C side by side. Pictures go to PICS.
// CHECK_PORT=8191 PICS=dir node tools/scratch/_n28ribbon.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n44-pics/';
mkdirSync(OUT, { recursive: true });
const BASE = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents ards '
  + 'storypaint hwbonus homeclock worldweather morecircuits moreevents repladder firstrun '
  + 'earlyevents eventlimit frontrunners rivalmix2 repgrid trophyset')
  .split(' ').map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&noaudio=1';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const save = { v: 1, diff: 'game', money: 3000, rep: 50, licences: ['driving'], pick: 'yawris-xp90',
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV },
    { id: 'c2', carId: 'seat-ibiza', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first'], tried: true, started: true, opened: [],
  told: { rep: 50, licences: ['driving'] }, market: { seed: 4242, bought: [], saved: [] },
  events: { 'mud-monday': { season: 1, paid: true, dealt: 30, places: [2, 1, 3], pts: [8, 10, 6],
    best: [2, 1, 3], bonus: false, rv: [] } } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

/** Clicks the first visible button whose text matches. */
async function tap(page, words, wait = 900) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 8000,
      noWaitAfter: true });
  } catch (error) {
    const found = await page.evaluate((text) => {
      const button = [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent
        && each.innerText.includes(text));
      if (button) button.click();
      return !!button;
    }, words);
    if (!found) throw new Error('no button ' + words);
  }
  await page.waitForTimeout(wait);
}

const shots = {};
for (const size of [{ width: 390, height: 660 }, { width: 844, height: 390 }]) {
for (const style of [2, 1]) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${BASE}&newevents=${style}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await tap(page, 'STORY', 800);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3500);
  const name = (style === 2 ? 'A' : 'C') + '-' + size.width;
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-home.png' });
  await tap(page, 'EVENTS');
  await page.evaluate(() => document.querySelector('#menu .pane, #menu').scrollTo?.(0, 0));
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-events.png' });
  await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
    each.innerText.startsWith('GRASS TRACK')).scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-eventsgrass.png' });
  await tap(page, 'GRASS TRACK');
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-list.png' });
  shots[name] = OUT + 'ribbon-' + name + '-list.png';
  await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
    each.innerText.startsWith('MOW MONEY')).scrollIntoView({ block: 'end' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-listlow.png' });
  await page.evaluate(() => { document.querySelector('#menu button.cat').scrollIntoView(); });
  await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
    each.innerText.startsWith('DOG GUARD')).classList.add('hit'));
  await page.screenshot({ path: OUT + 'ribbon-' + name + '-flash.png' });
  await context.close();
}
}
// A and C side by side, each labelled
const context = await browser.newContext({ viewport: { width: 820, height: 700 } });
const page = await context.newPage();
const img = (file) => 'data:image/png;base64,' + readFileSync(file).toString('base64');
await page.setContent(`<body style="margin:0;background:#222;color:#fff;font:bold 28px monospace">
  <div style="display:flex;gap:20px;padding:10px">
  <div>A<br><img src="${img(OUT + 'ribbon-A-390-list.png')}"></div>
  <div>C<br><img src="${img(OUT + 'ribbon-C-390-list.png')}"></div></div></body>`);
await page.screenshot({ path: OUT + 'ribbon-A-vs-C.png' });
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
