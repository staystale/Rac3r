// n25-instructor-run.mjs - PC browser run of the ARDS instructor (?instructor=1) on one ARDS leg: the
// game's AI at the wheel, switched between a pace driver, a late braker, a sliding driver and a slow
// one so that cues come; a picture each time a new line shows (390x844 first run, 844x390 the retry),
// the lines and their times logged, page errors counted. Pictures in tools/scratch/n25i/.
// (from _ardsrun.mjs; a Story save at rep
// 20 with the driving licence: LICENCES > ARDS RACE LICENCE, each of the three circuits driven by
// the game's own racing AI at the wheel; one failed on purpose by RESET, retried and passed; the
// licence after the third; CIRCUIT RACING open without ?ards=1. Pictures at 390x844 and 844x390
// in tools/scratch/ards/.   CHECK_PORT=8191 node tools/scratch/_ardsrun.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n25i/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 844 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'ardstest instructor storypaint hwbonus homeclock worldweather').split(' ')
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
const drive = (modes) => page.evaluate(async (list) => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const { makePlanReader } = await import('/src/missions/instructorplan.ts');
  const driver = createAIDriver(game.level, aiTraits(1, 0, 6, 99));
  const reader = makePlanReader(game.level, game.car.spec);
  const t0 = performance.now();
  game.input.update = (dt) => {
    const ai = driver.drive(game.car, Math.max(dt, 1 / 120), { cars: [], hold: false });
    const speed = Math.hypot(game.car.vx, game.car.vy), view = reader.at(game.car.x, game.car.y);
    const ratio = view.planMps > 0 ? speed / view.planMps : 1, secs = (performance.now() - t0) / 1000;
    let mode = list[0][1];
    for (const [from, name] of list) if (secs >= from) mode = name;
    let out = ai;
    if (mode === 'late') out = { ...ai, throttle: ratio < 1.3 ? 1 : ai.throttle, brake: ai.brake * 0.2 };
    if (mode === 'slow') out = { ...ai, throttle: ratio < 0.68 ? 1 : 0, brake: ratio > 0.8 ? 0.6 : 0 };
    if (mode === 'coast') out = { ...ai, throttle: ratio < 0.6 ? 1 : 0 };
    if (mode === 'slide') out = { ...ai, steer: ai.steer * 1.15, throttle: ratio < 1.2 ? 1 : 0 };
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...out, reverse: 0, shiftUp: false,
      shiftDown: false };
  };
}, modes);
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

const seen = new Set();
const lines = [];
/** Watches the box for new lines until the sheet shows; a picture of each new one. */
async function watch(tag) {
  const t0 = Date.now();
  let last = null;
  while (Date.now() - t0 < 240000) {
    await page.waitForTimeout(120);
    if (/PASSED|FAILED/.test(await text())) break;
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line === last) continue;
    last = line;
    if (!line) continue;
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    lines.push(tag + ' ' + secs + ' ' + line);
    console.log('LINE', tag, secs, line);
    if (!seen.has(tag + line)) {
      seen.add(tag + line);
      const n = [...seen].filter((one) => one.startsWith(tag)).length;
      // (the box is drawn by the next frame: wait for it, the game is slow here)
      await page.waitForTimeout(700);
      if (n <= 6) await page.screenshot({ path: OUT + tag + '-' + n + '.png' });
    }
  }
}
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
await tap(/^LICENCES/);
await tap(/ARDS RACE LICENCE/);
await tap(/BRANDS SNATCH/);
await tap(/START/, 500);
await inSession();
console.log('TITLE', await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerTitle()));
await drive([[0, 'ai'], [10, 'late'], [34, 'slide'], [52, 'slow']]);
await watch('up');
console.log('RESULT1', await text());
await page.setViewportSize(WIDE);
await tap(/RETRY/, 500);
await inSession();
await drive([[0, 'ai'], [6, 'late'], [26, 'slide'], [44, 'coast']]);
await watch('wide');
console.log('RESULT2', await text());
console.log('lines', lines.length, 'page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
