// _trophyhomepics.mjs - ?trophyhome: YOUR HOME with 0, 1, 12 and every trophy outside (both phone
// sizes, and a close crop of the lawn), the hub's menu, MORE with its rows, the tap on the house, the
// moment of a 1st, a 3rd and a diamond, and the frame cost of the full set at home against the
// switch off. Pictures in tools/scratch/trophyhomepics/.
//   RAC3R_QUERY=trophyset=1,trophyhome=1 CHECK_PORT=8194 node tools/scratch/_trophyhomepics.mjs
import { mkdirSync } from 'node:fs';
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
  .join('') + '&menu=1&loadscreen=0' + extraQuery();
const done = (places, top) => ({ season: 1, paid: true, dealt: 30, places, pts: places.map(() => 5),
  best: places, bonus: true, rv: [], top, last: top });
function saveWith(count) {
  const events = {}, diamonds = [];
  all.slice(0, count).forEach((event, index) => {
    const place = [1, 2, 3, 1, 3, 2][index % 6];
    events[event.id] = done(event.venues.map(() => place), place);
    if (index % 5 === 0) diamonds.push(event.id);
  });
  return { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
    { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2,
      drivetrain: 2, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] }, events, diamonds };
}
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 900000);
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
for (const count of [0, 1, 12, FULL]) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    const { page, context } = await open(size, count);
    await page.screenshot({ path: OUT + 'home-' + count + '-' + tag + '.png' });
    if (count === FULL) {
      const spots = await page.evaluate(() => [...document.querySelectorAll('.htap')]
        .map((el) => el.hidden ? 'hidden' : el.getAttribute('aria-label') + ' ' + Math.round(el.getBoundingClientRect().left) + ',' + Math.round(el.getBoundingClientRect().top) + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height)));
      console.log('TAPS', tag, spots.join(' | '));
    }
    await context.close();
  }
}
// the lawn close up (3 device pixels to one) with all of them
{
  const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true,
    deviceScaleFactor: 3 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, saveWith(FULL));
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1${BASE}&trophyhome=1&night=0`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: OUT + 'home-full-sharp-up.png' });
  await context.close();
}
// MORE, the tap on the house, the room
{
  const { page, context } = await open(UP, 6);
  await page.locator('#menu button:visible', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: OUT + 'more-up.png' });
  await page.setViewportSize(WIDE);
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + 'more-wide.png' });
  console.log('MORE buttons (844x390):', await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 16) + ' ' + Math.round(b.getBoundingClientRect().top) + '-' + Math.round(b.getBoundingClientRect().bottom)).join(' | ')));
  await page.setViewportSize(UP);
  await page.waitForTimeout(600);
  console.log('MORE buttons (390x660):', await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 16) + ' ' + Math.round(b.getBoundingClientRect().top) + '-' + Math.round(b.getBoundingClientRect().bottom)).join(' | ')));
  await page.locator('#menu button:visible', { hasText: /^SETTINGS/ }).first().click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: OUT + 'more-settings-up.png' });
  await page.locator('#menu button:visible', { hasText: /^BACK/ }).first().click();
  await page.waitForTimeout(1000);
  await page.locator('#menu button:visible', { hasText: /^ACCOLADES/ }).first().click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: OUT + 'more-room-up.png' });
  await page.locator('#menu button:visible', { hasText: /BACK/ }).last().click();
  await page.waitForTimeout(1000);
  console.log('BACK from the room lands on:', await page.evaluate(() => document.querySelector('#menu h2')?.innerText));
  await context.close();
}
{
  const { page, context } = await open(UP, FULL);
  const taps = await page.evaluate(() => [...document.querySelectorAll('.htap')].map((el) => ({ label: el.getAttribute('aria-label'), hidden: el.hidden })));
  console.log('TAP ZONES:', JSON.stringify(taps));
  const house = page.locator('.htap[aria-label="Trophy room"]');
  if (await house.count() && await house.first().isVisible()) {
    await house.first().click({ noWaitAfter: true });
    await page.waitForTimeout(1200);
    console.log('HOUSE TAP OPENS:', await page.evaluate(() => document.querySelector('#menu h2')?.innerText));
    await page.screenshot({ path: OUT + 'house-tap-room.png' });
  } else console.log('HOUSE TAP not visible');
  await context.close();
}
// the moment: a 1st, a 3rd and a diamond, as ACCEPT of a last round shows them
{
  const { page, context } = await open(UP, 0);
  for (const [name, id, place, isDiamond] of [['first', 'cheap-hatch-cup', 1, false], ['third', 'van-cup', 3, false], ['diamond', 'sheep-stages', 1, true]]) {
    await page.evaluate(async ([eventId, rank, dia]) => {
      const present = await import('/src/menu/trophypresent.ts');
      present.presentTrophy({ root: document.getElementById('menu'), openedAt: 0 }, eventId, rank, dia, () => {});
    }, [id, place, isDiamond]);
    await page.waitForTimeout(1500);
    for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
      await page.setViewportSize(size);
      await page.waitForTimeout(700);
      await page.screenshot({ path: OUT + 'moment-' + name + '-' + tag + '.png' });
    }
    await page.setViewportSize(UP);
  }
  await context.close();
}
// frame cost at home: the full set against the switch off (the same save)
for (const [name, extra] of [['switch off', ''], ['full set', '&trophyhome=1'], ['switch off', ''],
  ['full set', '&trophyhome=1']]) {
  const { page, context } = await open(UP, FULL, extra);
  console.log('FRAMES ' + name + ':', stats(await frames(page)));
  await context.close();
}
console.log('DONE page errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
