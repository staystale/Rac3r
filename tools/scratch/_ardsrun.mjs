// _ardsrun.mjs - PC browser run of the ARDS race licence test (?ardstest) from a Story save at rep
// 20 with the driving licence: LICENCES > ARDS RACE LICENCE, each of the three circuits driven by
// the game's own racing AI at the wheel; one failed on purpose by RESET, retried and passed; the
// licence after the third; CIRCUIT RACING open without ?ards=1. Pictures at 390x844 and 844x390
// in tools/scratch/ards/.   CHECK_PORT=8191 node tools/scratch/_ardsrun.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./ards/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 844 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'ardstest storypaint hwbonus homeclock worldweather').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 20, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 1200));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    if (tag === 'wide') {
      console.log(name, 'wide buttons:', await page.evaluate(() => [...document.querySelectorAll(
        '#menu button')].filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g,
        ' ').slice(0, 22) + ' ' + Math.round(el.getBoundingClientRect().top) + '-'
        + Math.round(el.getBoundingClientRect().bottom)).join(' | ')));
    }
    await page.screenshot({ path: OUT + name + '-' + tag + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(500);
}
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 30000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await text());
    await page.screenshot({ path: OUT + 'stuck.png' });
    throw err;
  }
  await page.waitForTimeout(wait);
}
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99));
  game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: [], hold: false }), reverse: 0,
    shiftUp: false, shiftDown: false });
});
async function inSession() {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(2500);
}
async function sheetWait(maxMs = 300000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    await page.waitForTimeout(2000);
    if (/PASSED|FAILED/.test(await text())) break;
  }
  await page.waitForTimeout(800);
}
async function toArds() {
  await tap(/^EVENTS/);
  await tap(/^LICENCES/);
  await tap(/ARDS RACE LICENCE/);
}
async function leg(name, how) {
  await tap(new RegExp(name));
  await shot('sheet-' + name.replace(/\W/g, '').toLowerCase());
  console.log('SHEET', name, await text());
  const money = (await saved()).money;
  await tap(/START/, 500);
  await inSession();
  console.log('LAP START', JSON.stringify(await page.evaluate(() => ({ car: window.__game.car.spec.id,
    level: window.__game.level.id, lap: window.__game.shared?.lapState }))));
  await drive();
  if (how === 'reset') {
    await page.waitForTimeout(12000);
    await shot('drive-' + name.replace(/\W/g, '').toLowerCase());
    await page.evaluate(() => window.__game.reset());
  } else {
    await page.waitForTimeout(15000);
    await shot('drive-' + name.replace(/\W/g, '').toLowerCase());
  }
  await sheetWait();
  console.log('RESULT', name, how, await text());
  await shot('result-' + how + '-' + name.replace(/\W/g, '').toLowerCase());
  const now = await saved();
  console.log('SAVE money', money, '->', now.money, 'rep', now.rep, 'done', now.done.join(),
    'licences', now.licences.join());
}
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
console.log('EVENTS before:', await text());
await tap(/^LICENCES/);
await shot('licences');
console.log('LICENCES:', await text());
await tap(/ARDS RACE LICENCE/);
await shot('list');
console.log('LIST:', await text());
// the sheet built with the phone held sideways (a sheet is laid out when it opens)
await page.setViewportSize(WIDE);
await page.waitForTimeout(800);
await tap(/THRUSTON/);
console.log('HELD WIDE sheet buttons:', await page.evaluate(() => [...document.querySelectorAll(
  '#menu button')].filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ')
  .slice(0, 22) + ' ' + Math.round(el.getBoundingClientRect().top) + '-'
  + Math.round(el.getBoundingClientRect().bottom)).join(' | ')));
await page.screenshot({ path: OUT + 'sheet-heldwide.png' });
await tap(/BACK/);
await page.setViewportSize(UP);
await page.waitForTimeout(800);
await leg('BRANDS SNATCH', 'drive');
await tap(/^HOME$/, 3000);
console.log('AFTER HOME:', await text());
await tap(/ARDS RACE LICENCE/);
console.log('LIST 2:', await text());
await shot('list-after-one');
await leg('CASTLE KUM', 'reset');
await tap(/RETRY/, 500);
await inSession();
await drive();
await sheetWait();
console.log('RETRY RESULT:', await text());
await shot('result-retry-castlekum');
console.log('SAVE', JSON.stringify((await saved()).done));
await tap(/^HOME$/, 3000);
await tap(/ARDS RACE LICENCE/);
await leg('THRUSTON', 'drive');
await tap(/^HOME$/, 3000);
await shot('licences-after');
console.log('LICENCES after:', await text());
const end = await saved();
console.log('FINAL licences', end.licences.join(), 'rep', end.rep, 'money', end.money, 'done',
  end.done.join());
await tap(/BACK/, 1500);
console.log('EVENTS after:', await text());
await shot('events-after');
await tap(/CIRCUIT RACING/);
await shot('circuit-open');
console.log('CIRCUIT:', await text());
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
