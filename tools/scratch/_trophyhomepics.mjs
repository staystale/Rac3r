// _trophyhomepics.mjs - ?trophyhome: YOUR HOME with 0, 1, 12 and every trophy outside (both phone
// sizes, and a close crop of the lawn), the hub's menu, MORE with its rows, the tap on the house, the
// moment of a 1st, a 3rd and a diamond, and the frame cost of the full set at home against the
// switch off. Pictures in tools/scratch/trophyhomepics/.
//   RAC3R_QUERY=trophyset=1,trophyhome=1 CHECK_PORT=8194 node tools/scratch/_trophyhomepics.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
for (const pair of ('trophyset=1,trophyhome=1,storyevents=1').split(',')) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const OUT = new URL('./trophyhomepics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const { trophyEvents } = await import('../../src/story/trophyplace.ts');
const { EVENTS } = await import('../../src/story/events.ts');
const { artRows, artKeyFor } = await import('../../src/menu/trophyset.ts');
const all = trophyEvents();
console.log('EVENTS WITH A TROPHY:', all.length, '| of', EVENTS.length, 'events');
console.log('NO CUP OF THEIR OWN (fall back to the type cup):', all.filter((event) =>
  ![1, 2, 3].every((place) => artRows(event.id + '.' + place).length)).map((event) =>
  event.id + '(' + artKeyFor(event.id, event.kind, 1) + ')').join(', ') || 'none');
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const BASE = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather trophyset').split(' ').map((name) => '&' + name + '=1')
  .join('') + '&menu=1&touch=1&guide=0&loadscreen=0&noaudio=1'
  + extraQuery().replace(/&trophyhome=1/g, '');
const done = (places, top, rivals) => ({ season: 1, paid: true, dealt: 30, places,
  pts: places.map(() => 5), best: places, bonus: true,
  rv: Array.from({ length: rivals }, (unused, slot) => (slot < top - 1 ? 999 : 0)), top, last: top });
function saveWith(count) {
  const events = {}, diamonds = [];
  all.slice(0, count).forEach((event, index) => {
    const place = [1, 2, 3, 1, 3, 2][index % 6];
    events[event.id] = done(event.venues.map(() => place), place, event.rivals);
    if (index % 5 === 0) diamonds.push(event.id);
  });
  return { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
    { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2,
      drivetrain: 2, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] }, events, diamonds };
}
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
async function open(size, count, extra = '&trophyhome=1') {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, saveWith(count));
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${BASE}${extra}&night=0`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(4000);
  return { page, context };
}
const frames = (page) => page.evaluate(() => new Promise((resolve) => {
  const gaps = []; let last = performance.now(); const end = last + 6000;
  const tick = (now) => { gaps.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else resolve(gaps); };
  requestAnimationFrame(tick);
}));
const stats = (gaps) => { const sorted = [...gaps].sort((a, b) => a - b);
  return 'mean ' + (gaps.reduce((s, g) => s + g, 0) / gaps.length).toFixed(2) + ' ms, p95 '
    + sorted[Math.floor(sorted.length * 0.95)].toFixed(1) + ' ms, n ' + gaps.length; };
const FULL = all.length;
const PART = process.env.PART || 'all', want = (name) => PART === 'all' || PART.split(',').includes(name);
const shotBoth = async (page, name) => {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + name + '-' + tag + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(600);
};
const click = async (page, words, wait = 1200) => {
  await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(wait);
};
const heading = (page) => page.evaluate(() => document.querySelector('#menu h2')?.innerText ?? '(none)');
// the home with 0, 1, 12 and every trophy outside, both sizes
if (want('homes')) for (const count of [0, 1, 12, FULL]) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    const { page, context } = await open(size, count);
    await page.screenshot({ path: OUT + 'home-' + count + '-' + tag + '.png' });
    if (count === FULL) {
      const zones = await page.evaluate(() => [...document.querySelectorAll('.htap')].map((el) => (el.hidden ? 'hidden' : el.getAttribute('aria-label') + ' ' + Math.round(el.getBoundingClientRect().left) + ',' + Math.round(el.getBoundingClientRect().top) + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height))));
      console.log('TAP ZONES', tag, zones.join(' | '));
    }
    await context.close();
  }
}
// the outside of the home with the switch on against the switch off, at 0 and every trophy: a
// pixel compare (two shots with it off show the noise of the moving scene)
const diffOf = (page, one, two) => page.evaluate(async ([first, second]) => {
  const load = (data) => new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + data; });
  const [left, right] = await Promise.all([load(first), load(second)]);
  const draw = (img) => { const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0); return ctx.getImageData(0, 0, img.width, img.height).data; };
  const one = draw(left), two = draw(right); let different = 0, strong = 0;
  for (let at = 0; at < one.length; at += 4) {
    const gap = Math.max(Math.abs(one[at] - two[at]), Math.abs(one[at + 1] - two[at + 1]), Math.abs(one[at + 2] - two[at + 2]));
    if (gap > 0) different++;
    if (gap > 40) strong++;
  }
  return { pixels: one.length / 4, different, strong };
}, [one.toString('base64'), two.toString('base64')]);
if (want('compare')) for (const count of [0, FULL]) {
  const shots = [];
  for (const extra of ['', '', '&trophyhome=1', '']) {
    const { page, context } = await open(UP, count, extra);
    await page.waitForTimeout(2000);
    // (the strip's clock and the moving scene are cut off: the lower part of the screen, under the strip, is compared)
    shots.push(await page.screenshot({ clip: { x: 0, y: 70, width: 390, height: 330 } }));
    await context.close();
  }
  writeFileSync(OUT + 'compare-' + count + '-off.png', shots[0]);
  writeFileSync(OUT + 'compare-' + count + '-on.png', shots[2]);
  const judge = await browser.newContext({ viewport: UP });
  const page = await judge.newPage();
  console.log('PIXELS (' + count + ' trophies) 1st off against 2nd off:', JSON.stringify(await diffOf(page, shots[0], shots[1])));
  console.log('PIXELS (' + count + ' trophies) on against the 3rd off:', JSON.stringify(await diffOf(page, shots[2], shots[3])));
  console.log('PIXELS (' + count + ' trophies) 2nd off against on :', JSON.stringify(await diffOf(page, shots[1], shots[2])));
  console.log('PIXELS (' + count + ' trophies) 1st off against on :', JSON.stringify(await diffOf(page, shots[0], shots[2])));
  await judge.close();
}
// MORE at both sizes: the rows and whether they fit; SETTINGS and back; ACCOLADES and back
if (want('more')) {
  const { page, context } = await open(UP, 6);
  await click(page, /^MORE/);
  const rows = () => page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 14) + ' ' + Math.round(b.getBoundingClientRect().top) + '-' + Math.round(b.getBoundingClientRect().bottom)).join(' | '));
  console.log('MORE 390x660:', await rows());
  await shotBoth(page, 'more');
  await page.setViewportSize(WIDE); await page.waitForTimeout(800);
  console.log('MORE 844x390:', await rows(), '| scrolls:', await page.evaluate(() => { const box = document.querySelector('#menu .pane'); return box ? box.scrollHeight > box.clientHeight : 'no pane'; }));
  await page.setViewportSize(UP); await page.waitForTimeout(600);
  await click(page, /^SETTINGS/);
  console.log('SETTINGS heading:', await heading(page));
  await page.screenshot({ path: OUT + 'more-settings-up.png' });
  await click(page, /^BACK/);
  console.log('BACK from SETTINGS lands on:', await heading(page));
  await context.close();
}
// ACCOLADES, the grid: 16 won and 4 won, both sizes, scrolled, a tap and a second tap
if (want('grid')) for (const won of [16, 4]) {
  const { page, context } = await open(UP, won);
  await click(page, /^MORE/);
  await click(page, /^ACCOLADES/);
  console.log('ACCOLADES (' + won + ' won) heading:', await heading(page));
  await shotBoth(page, 'accolades-' + won);
  const info = await page.evaluate(() => { const pane = document.querySelector('#menu .pane'); const cells = [...document.querySelectorAll('#menu .pane > div > div')]; return { scroll: pane ? pane.scrollHeight + '/' + pane.clientHeight : 'none', cells: cells.length }; });
  console.log('GRID (' + won + ' won):', JSON.stringify(info));
  if (won === 16) {
    await page.evaluate(() => { const pane = document.querySelector('#menu .pane'); if (pane) pane.scrollTop = pane.scrollHeight; });
    await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + 'accolades-16-scrolled-up.png' });
    await page.evaluate(() => { const pane = document.querySelector('#menu .pane'); if (pane) pane.scrollTop = 0; });
    const cell = page.locator('#menu .pane > div > div').nth(1);
    await cell.click({ noWaitAfter: true }); await page.waitForTimeout(600);
    await page.screenshot({ path: OUT + 'accolades-16-tapped-up.png' });
    await cell.click({ noWaitAfter: true }); await page.waitForTimeout(1200);
    console.log('SECOND TAP opens:', await heading(page));
    await page.screenshot({ path: OUT + 'accolades-16-card-up.png' });
    await click(page, /BACK/);
    console.log('BACK from the card lands on:', await heading(page));
    await click(page, /BACK/);
    console.log('BACK from ACCOLADES lands on:', await heading(page));
  }
  await context.close();
}
// tapping the house: the room (scroll, tap a trophy, BACK), and whether every plaque holds its whole name
const overflow = (page) => page.evaluate(() => { const plaques = [...document.querySelectorAll('#menu .pane div')].filter((el) => el.style.position === 'absolute' && el.style.height && el.style.fontSize === '11px'); const cut = plaques.filter((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1).map((el) => el.innerText); return { plaques: plaques.length, cut }; });
if (want('house')) {
  const { page, context } = await open(UP, FULL);
  const house = page.locator('.htap[aria-label="Trophy room"]');
  console.log('HOUSE tap visible:', await house.count() ? await house.first().isVisible() : 'none');
  await house.first().click({ noWaitAfter: true });
  await page.waitForTimeout(1500);
  console.log('HOUSE TAP opens:', await page.evaluate(() => document.querySelector('#menu .pane')?.innerText.split('\n')[0]));
  await shotBoth(page, 'room-caravan');
  console.log('PLAQUES (caravan, 390x660):', JSON.stringify(await overflow(page)));
  await page.evaluate(() => { const pane = document.querySelector('#menu .pane'); pane.scrollTop = pane.scrollHeight; });
  await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + 'room-caravan-scrolled-up.png' });
  console.log('SCROLL:', await page.evaluate(() => { const pane = document.querySelector('#menu .pane'); return pane.scrollTop + ' of ' + pane.scrollHeight + ' (view ' + pane.clientHeight + ')'; }));
  await page.evaluate(() => { document.querySelector('#menu .pane').scrollTop = 0; });
  await page.waitForTimeout(400);
  await page.locator('#menu .pane canvas').nth(1).click({ noWaitAfter: true });
  await page.waitForTimeout(1200);
  console.log('TROPHY TAP opens:', await heading(page));
  await page.screenshot({ path: OUT + 'room-trophy-card-up.png' });
  await click(page, /BACK/);
  console.log('BACK from the card lands on:', await page.evaluate(() => document.querySelector('#menu .pane')?.innerText.split('\n')[0]));
  await click(page, /BACK/);
  console.log('BACK from the room lands on the hub:', await page.evaluate(() => !!document.querySelector('.hmenu')));
  await context.close();
}
// every home's room in the real browser, 390x660 and 844x390: whole names, page errors
if (want('rooms')) {
  const { page, context } = await open(UP, FULL);
  for (const id of ['caravan', 'flat', 'terrace', 'semi', 'detached', 'mansion', 'carstle']) {
    await page.evaluate(async (home) => {
      history.replaceState(null, '', location.pathname + location.search.replace(/&room=[^&]*/g, '') + '&room=' + home);
      const mod = await import('/src/menu/trophyroom.ts');
      mod.showTrophyRoom({ root: document.getElementById('menu'), openedAt: 0 }, () => {});
    }, id);
    await page.waitForTimeout(900);
    await shotBoth(page, 'room-' + id);
    console.log('ROOM ' + id + ' plaques cut:', JSON.stringify(await overflow(page)));
  }
  await context.close();
}
// the moment: a 1st, a 3rd and a diamond as the card, then the rule: a better place shows, the same does not
if (want('moment')) {
  const { page, context } = await open(UP, 0);
  for (const [name, id, rank, isDiamond] of [['first', 'cheap-hatch-cup', 1, false], ['third', 'van-cup', 3, false], ['diamond', 'sheep-stages', 1, true]]) {
    await page.evaluate(async ([eventId, place, dia]) => {
      const present = await import('/src/menu/trophypresent.ts');
      present.presentTrophy({ root: document.getElementById('menu'), openedAt: 0 }, eventId, place, dia, () => {});
    }, [id, rank, isDiamond]);
    await page.waitForTimeout(1500);
    await shotBoth(page, 'moment-' + name);
  }
  const verdict = await page.evaluate(async () => {
    const home = await import('/src/menu/trophyhome.ts'), store = await import('/src/story/store.ts');
    const save = store.storyStore().save, id = 'cheap-hatch-cup';
    const run = (before) => new Promise((resolve) => {
      let shown = false;
      home.presentNewBest({ root: document.getElementById('menu'), openedAt: 0 }, id, before, () => resolve(shown ? 'shown then closed' : 'straight on'));
      shown = !!document.querySelector('#menu button');
      if (shown) [...document.querySelectorAll('#menu button')].find((b) => /CONTINUE/.test(b.innerText))?.click();
    });
    const rec = (top, last) => { save.events = { [id]: { season: 1, paid: true, dealt: 30, places: [last, last, last, last], pts: [5, 5, 5, 5], best: [last, last, last, last], bonus: true, rv: [], top, last } }; };
    const out = {};
    rec(3, 3); out['3rd, best before none'] = await run({ top: 0, hadDiamond: false });
    rec(1, 1); out['1st, best before 3rd'] = await run({ top: 3, hadDiamond: false });
    rec(1, 1); out['1st again, best before 1st'] = await run({ top: 1, hadDiamond: false });
    rec(3, 3); out['3rd, best before 1st'] = await run({ top: 1, hadDiamond: false });
    return out;
  });
  console.log('NEW BEST RULE:', JSON.stringify(verdict));
  await context.close();
}
// frame cost at home: the full set against the switch off (the same save, twice each)
if (want('frames')) for (const [name, extra] of [['switch off', ''], ['full set', '&trophyhome=1'], ['switch off', ''], ['full set', '&trophyhome=1']]) {
  const { page, context } = await open(UP, FULL, extra);
  console.log('FRAMES ' + name + ':', stats(await frames(page)));
  await context.close();
}
console.log('DONE page errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
