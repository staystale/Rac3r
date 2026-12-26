// _buycarsshots.mjs - ?buycars: the real game, pictures at phone sharpness (deviceScaleFactor 3)
// and the walk: the hub's BUY CARS row, the list of places, one place of each KIND (FLOGGER, a
// cheap dealer, a main dealer, a big dealer, PISSTONHEADS), SAVED, TEST DRIVE at two of them, one
// buy at a used place and one at a main dealer, one too dear, SELL, BACK from every screen, and
// the EVENTS list and FLOGGER without ?buycars as the pictures to put beside them. 0 page errors.
// node tools/scratch/_buycarsshots.mjs WIDTH HEIGHT [walk]    (pictures to tools/scratch/buycars-shots/)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const width = Number(process.argv[2] || 390), height = Number(process.argv[3] || 660);
const walk = process.argv[4] === 'walk';
const OUT = new URL('./buycars-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const tag = `${width}x${height}`;
const out = (name) => `${OUT}${name}-${tag}.png`;
const market = { seed: 4242, bought: [], saved: [] };
const saveWith = (money, diff = 'game', rep = 15) => ({ v: 1, backedOut: true,
  save: { v: 1, diff, money, rep,
  licences: ['driving'], owned: [], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true,
  started: true, market } });
const base = '&story=1&storyhub=1&storybank=1&storymoney=1&flogger=1&menu=1&loadscreen=0&night=0'
  + '&storyevents=1&homecars=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
let failed = 0;
const check = (name, ok) => {
  if (!ok) failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name);
};

/** Taps the button with these words and lets the screen settle. */
async function tap(page, words) {
  await page.locator('#menu button', { hasText: words }).first().click({ timeout: 60000,
    noWaitAfter: true });
  await page.waitForTimeout(900);
}

/** The Story save as stored. */
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem(
  'carsim.story.v1')).save);

/** Logs the buttons under 44 px and anything wider than the screen. */
async function audit(page, name) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('#menu button, #menu .fcard, #menu .fnote')) {
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      if (el.tagName === 'BUTTON' && box.height < 44 && !el.classList.contains('htap')) {
        out.push('SHORT ' + el.textContent.slice(0, 20) + ' ' + Math.round(box.height));
      }
      if (box.right > innerWidth + 1 || box.left < -1) out.push('WIDE ' + el.textContent.slice(0, 20));
    }
    return out;
  });
  console.log(name, bad.length ? bad.join(' | ') : 'buttons ok');
}

/** Opens the page with this store and query, and gets to the home. */
async function openHome(money, query, diff, rep) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3 });
  await context.addInitScript((store) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    }
  }, saveWith(money, diff, rep));
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    errors.push(`${tag}: ${err}`);
    console.log('PAGE ERROR', String(err));
  });
  await page.goto(`${server.url}/?touch=1${base}${query}${extraQuery()}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { context, page };
}

/** The pane's words on one line. */
const words = (page) => page.evaluate(() => document.querySelector('#menu .pane')
  ?.innerText.replace(/\s+/g, ' ').slice(0, 300) ?? '');

/** Opens a place from the list, takes its picture, and says what the advert is. */
async function visit(page, place, name) {
  await tap(page, place);
  await page.screenshot({ timeout: 120000, path: out('site-' + name) });
  await audit(page, name);
  console.log(name, await words(page));
}

/** A test drive: the highway run with the advert's own car, then HOME to the advert. */
async function testDrive(page, name) {
  await page.locator('#menu button', { hasText: /^TEST DRIVE/ }).first().click();
  await page.waitForFunction("window.__game.mode === 'session'", null, { timeout: 120000 });
  await page.waitForTimeout(7000);
  await page.screenshot({ timeout: 120000, path: out('drive-' + name) });
  const run = await page.evaluate(() => ({ level: window.__game.level.id,
    car: window.__game.car.spec.id }));
  check('test drive ' + name + ': the highway, ' + run.car, run.level === 'highway');
  await page.evaluate(() => window.__game.menu.pause({ resume() {}, restart() {}, guide() {},
    exit() {}, close() {}, tests: false, rules: null, hud: [] }));
  await page.waitForTimeout(800);
  await page.locator('#menu button', { hasText: /^HOME/ }).first().click();
  await page.waitForTimeout(4000);
  check('test drive ' + name + ': HOME comes back to the advert', await page.evaluate(
    () => !!document.querySelector('#menu .fcard')));
}

/** One buy: the advert's BUY, the page's confirm, the home; the save says what happened. */
async function buyOne(page, place, name, before) {
  await tap(page, /BUY CARS/);
  await tap(page, place);
  await tap(page, /^BUY £/);
  await page.screenshot({ timeout: 120000, path: out('buy-page-' + name) });
  await tap(page, /^BUY FOR/);
  await page.waitForTimeout(2500);
  const save = await stored(page);
  check('bought at ' + name + ': one more car, money down', save.owned.length === before + 1
    && save.money < 1e9 && save.payments?.[0]?.amount < 0);
  console.log('payment line', save.payments?.[0]?.what);
  return save;
}

const { context, page } = await openHome(300000, '&buycars=1');
await page.waitForTimeout(3500);
await page.screenshot({ timeout: 120000, path: out('00-home-buy-cars') });
await tap(page, /BUY CARS/);
await page.screenshot({ timeout: 120000, path: out('01-places') });
await audit(page, 'places');
console.log(await words(page));
await page.evaluate(() => document.querySelector('#menu .pane').scrollTo(0, 99999));
await page.waitForTimeout(400);
await page.screenshot({ timeout: 120000, path: out('02-places-end') });
await page.evaluate(() => document.querySelector('#menu .pane').scrollTo(0, 0));
// the places with their own sponsor boards: Ron and Dave, one picture each
for (const [place, name] of [[/ONE CAREFUL OWNER/, 'ron'], [/DAVE KNOWS/, 'dave']]) {
  await visit(page, place, 'board-' + name);
  await tap(page, /◀ PLACES/);
}
if (walk) {
  const kinds = [['FLOGGER', 'flogger'], ['DAVE KNOWS', 'dave'], ['USED FJORDS', 'fjord'], ['USED VAXHAULS', 'vaxhaul'],
    ['USED CITRONES', 'citrone'],
    ['ARNOLD CLUNK', 'clunk'], ['PISSTONHEADS', 'pistons'], ['BRAND NEW CITRONES', 'citrone']];
  for (const [place, name] of kinds) {
    if (name === 'citrone') {
      const row = page.locator('#menu button', { hasText: place }).first();
      check('citrone: greyed, no new cars', await row.isDisabled());
      continue;
    }
    await visit(page, new RegExp(place), name);
    if (name === 'dave') {
      await tap(page, /^SAVE$/);
      await tap(page, /^SAVED 1/);
      await page.screenshot({ timeout: 120000, path: out('saved-list') });
      await tap(page, /RUST|£/);
      await page.screenshot({ timeout: 120000, path: out('saved-advert') });
      await tap(page, /^BUY £/);
      await tap(page, /^◀ BACK$/);
      await tap(page, /^◀ BACK$/);
      await tap(page, /BACK TO THE ADVERTS/);
      await testDrive(page, name);
    }
    if (name === 'pistons') await testDrive(page, name);
    await tap(page, /◀ PLACES/);
    check('BACK from ' + name + ' is the list of places', /BUY CARS/.test(await words(page)));
  }
  await tap(page, /SELL YOUR CAR/);
  await page.screenshot({ timeout: 120000, path: out('sell-empty') });
  await tap(page, /BACK TO THE PLACES/);
  await tap(page, /BACK TO THE GARAGE/);
  check('BACK from the places is the home', await page.evaluate(
    () => !!document.querySelector('.hmenu')));
  const first = await buyOne(page, /DAVE KNOWS/, 'dave', 0);
  await page.screenshot({ timeout: 120000, path: out('home-after-buy-dave') });
  const second = await buyOne(page, /USED FJORDS/, 'fjord', first.owned.length);
  const newCar = second.owned[second.owned.length - 1];
  console.log('main dealer car', newCar.carId, newCar.condition, JSON.stringify(newCar.levels));
  await tap(page, /BUY CARS/);
  await tap(page, /SELL YOUR CAR/);
  await page.screenshot({ timeout: 120000, path: out('sell-two') });
  await tap(page, /BACK TO THE PLACES/);
}
await context.close();
if (walk) {
  // one too dear: little money, the dearest place
  const poor = await openHome(2000, '&buycars=1');
  await tap(poor.page, /BUY CARS/);
  await tap(poor.page, /PISSTONHEADS/);
  await tap(poor.page, /^BUY £/);
  await poor.page.screenshot({ timeout: 120000, path: out('too-dear') });
  const dear = await words(poor.page);
  console.log(dear);
  check('too dear: says what is missing and cannot be bought', /YOU NEED/.test(dear)
    && await poor.page.locator('#menu button', { hasText: /^BUY FOR/ }).first().isDisabled());
  await tap(poor.page, /^◀ BACK$/);
  await tap(poor.page, /◀ PLACES/);
  await poor.context.close();
}
// the start: £1,600, rep 0, no car - the places and FLOGGER
const start = await openHome(1600, '&buycars=1', 'realish', 0);
await start.page.waitForTimeout(3000);
await tap(start.page, /BUY CARS/);
await start.page.screenshot({ timeout: 120000, path: out('start-places') });
console.log('start places', await words(start.page));
await tap(start.page, /FLOGGER/);
await start.page.screenshot({ timeout: 120000, path: out('start-flogger') });
console.log('start flogger', await words(start.page));
await start.context.close();
// the screens to put beside: EVENTS, and FLOGGER as it is without ?buycars
const old = await openHome(300000, '');
await tap(old.page, /^EVENTS/);
await old.page.screenshot({ timeout: 120000, path: out('ref-events') });
await tap(old.page, /BACK/);
await tap(old.page, /^BUY & SELL/);
await old.page.screenshot({ timeout: 120000, path: out('ref-flogger') });
await old.context.close();
await browser.close();
server.stop();
console.log(errors.length ? 'PAGE ERRORS ' + errors.length : '0 page errors');
process.exit(errors.length || failed ? 1 : 0);
