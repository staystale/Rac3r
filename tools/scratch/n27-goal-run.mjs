// n27-goal-run.mjs - THE GOAL CARD BY REAL TOUCH, one mission of each set (the driving test's first mission,
// an advanced lesson, an ARDS leg): START (the goal card first, the clock held at 0 until it is closed),
// RESTART (the goal card alone), RESET (no card: the sheet comes), RETRY (the goal card alone). The
// instructor's lines said are logged to see none is cut or said twice.
//   set RAC3R_QUERY=advlicence=1,advlessons2=1,ardstest=1,rules=1&& node tools/scratch/n27-goal-run.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0' + extraQuery();
const ROUNDS = Number(process.env.ROUNDS || 5), OBSERVE_S = Number(process.env.OBSERVE_S || 7);
const ONLY = (process.env.ONLY || 'adv1,adv2,adv3,adv4').split(',');
const TITLE = { adv1: /SKID CONTROL/, adv2: /HANDBRAKE TURNS/, adv3: /DRIFT CONTROL/, adv4: /NIGHT AND WET/ };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 870000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: process.env.NOLICENCE ? [] : ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: process.env.NOLICENCE ? ['tc1', 'tc2', 'tc6', 'tc3'] : ['tc1', 'tc2', 'tc3', 'tc4', 'tc6', 'tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
// REAL=1: the page is not an automated one (as a player's), so the walkthrough shows once as it does
if (process.env.REAL) {
  await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    localStorage.setItem('carsim.guideSeen', '1');   // (HOW TO PLAY seen long ago)
  });
}
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', (err.stack || String(err)).split('\n').slice(0, 3).join(' | ')); });
const cdp = await context.newCDPSession(page);
await page.goto(`${server.url}/?touch=1${LINK}${process.env.REAL ? '&bundle=0&flyfields=0&flylive=0&flysharp=0' : ''}`);
if (process.env.REAL) {
  // (a page not marked automated waits on the TAP TO START title: tap it, then it goes)
  await page.locator('#bootbar button').click({ timeout: 400000 });
  await page.waitForFunction(() => document.getElementById('bootbar')?.className === 'gone', null, { timeout: 60000 });
}
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 400));
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().dispatchEvent('click', {}, { timeout: 120000 });
  await page.waitForTimeout(wait);
}
// the touch controls: GAS (right, low) and the RESET button (top)
const GAS = { x: 341, y: 775 }, RESET = { x: 115, y: 28 };
let isHeld = false;
async function holdGas(isOn) {
  if (process.env.TOUCH === '0' || isHeld === isOn) return;
  isHeld = isOn;
  await cdp.send('Input.dispatchTouchEvent', { type: isOn ? 'touchStart' : 'touchEnd',
    touchPoints: isOn ? [{ x: GAS.x, y: GAS.y, id: 1 }] : [] });
}
const snapshot = () => page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), st = await import('/src/game/state.ts');
  const les = eng.lessonStateNow(), car = window.__game.car, sh = st.shared;
  return JSON.stringify({ mode: sh.mode, clock: +eng.missionSeconds().toFixed(1), lesson: les ? +les.t.toFixed(1) : null,
    fail: les && les.fail && les.fail.key, guide: !!sh.guide.active, rules: sh.rulesPending || null,
    fly: !!(sh.renderer && sh.renderer.flying), paused: !!sh.paused, speed: +Math.hypot(car.vx, car.vy).toFixed(1),
    x: +car.x.toFixed(0), y: +car.y.toFixed(0),
    tyre: car.spec.tyre ? car.spec.tyre.id : null, engineLevel: car.levels ? car.levels.engine : null });
});
const RESTART = { x: 47, y: 28 };
const guideNow = () => page.evaluate(async () => {
  const guide = (await import('/src/game/state.ts')).shared.guide;
  const next = guide.last && guide.last.nextB;
  return { active: guide.active, kind: guide.kind, count: guide.count, card: guide.card,
    next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
});
async function waitGuide(maxMs = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const now = await guideNow();
    if (now.active && now.next) return now;
    await page.waitForTimeout(300);
  }
  return null;
}
async function closeAll() {
  let taps = 0;
  for (; taps < 10; taps++) {
    const now = await guideNow();
    if (!now.active) break;
    if (now.next) await page.touchscreen.tap(now.next.x, now.next.y);
    await page.waitForTimeout(500);
  }
  return taps;
}
/** The first words each card shows, to see the goal card first. */
const deckTitles = () => page.evaluate(async () => {
  const g = (await import('/src/game/state.ts')).shared.guide;
  return g.active ? g.kind + ' card ' + (g.card + 1) + ' of ' + g.count : 'none';
});
mkdirSync(new URL('./n27a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), { recursive: true });
const OUTDIR = new URL('./n27a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['short', { width: 390, height: 660 }], ['wide', { width: 844, height: 390 }]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUTDIR + name + '-' + tag + '.png', timeout: 200000 });
  }
  await page.setViewportSize(UP);
}
const lineLog = [];
async function lines(seconds) {
  const seen = [];
  for (let i = 0; i < seconds * 2; i++) {
    await page.waitForTimeout(500);
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line && seen[seen.length - 1] !== line) seen.push(line);
  }
  return seen;
}
async function oneSet(name, launch) {
  console.log('=== SET', name);
  await launch();
  await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
  // START
  const up = await waitGuide(90000);
  await shot(name + '-goal-start');
  const a1 = JSON.parse(await snapshot());
  console.log(name, 'START: cards up', !!up, '|', await deckTitles(), '| clock', a1.clock, '/ lesson', a1.lesson, '| car tyre', a1.tyre, 'engine level', a1.engineLevel);
  await page.waitForTimeout(3000);
  const a2 = JSON.parse(await snapshot());
  const taps = await closeAll();
  const a3 = JSON.parse(await snapshot());
  console.log(name, 'START closed after', taps, 'taps | clock while waiting', a2.clock, '| just after closing', a3.clock);
  console.log(name, '  lines said:', JSON.stringify(await lines(5)));
  // RESTART (the HUD button)
  if (!process.env.NOGAS) await holdGas(true);
  await page.waitForTimeout(2500);
  await page.touchscreen.tap(RESTART.x, RESTART.y);
  const b = await waitGuide(60000);
  await shot(name + '-goal-restart');
  console.log(name, 'RESTART: card up', !!b, '|', await deckTitles(), '| clock', JSON.parse(await snapshot()).clock);
  await holdGas(false);
  await closeAll();
  const b2 = JSON.parse(await snapshot());
  console.log(name, 'RESTART closed | clock just after', b2.clock);
  console.log(name, '  lines said:', JSON.stringify(await lines(4)));
  // RESET: no card, the sheet (the test fails on a reset)
  await page.touchscreen.tap(RESET.x, RESET.y);
  await page.waitForTimeout(2500);
  const c = await guideNow();
  const sheetText = await text();
  console.log(name, 'RESET: card up', c.active, '| sheet:', sheetText.slice(0, 160), '| state', await snapshot());
  if (!/RETRY/.test(sheetText)) {
    // (?licflow: a RESET starts the mission again in place: what comes up, and does the clock run)
    await page.waitForTimeout(2500);
    console.log(name, 'RESET restarted in place: card up', (await guideNow()).active, '| state', await snapshot());
    await page.touchscreen.tap(RESTART.x, RESTART.y);
    await closeAll();
    return;
  }
  // RETRY
  await tap(/RETRY/, 300);
  const d = await waitGuide(60000);
  console.log(name, 'RETRY: card up', !!d, '|', await deckTitles(), '| clock', JSON.parse(await snapshot()).clock);
  await closeAll();
  console.log(name, 'RETRY closed | clock just after', JSON.parse(await snapshot()).clock);
  console.log(name, '  lines said:', JSON.stringify(await lines(4)));
  await page.touchscreen.tap(RESET.x, RESET.y);
  await page.waitForTimeout(2500);
  await tap(/HOME|MAIN MENU/, 3000);
}
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/); await tap(/^LICENCES/);
/** Taps a row when the screen has it (the licences hub of ?licflow has one per licence). */
async function tapIf(words, wait = 800) {
  if (await page.locator('#menu button:visible', { hasText: words }).count()) await tap(words, wait);
}
const sets = { tc1: async () => { await tapIf(/DRIVING LICENCE/); await tap(/PULL AWAY/, 500); },
  tc5: async () => { await tapIf(/DRIVING LICENCE/); await tap(/THE TEST/, 500); },
  adv1: async () => { await tap(/ADVANCED (LICENCE|DRIVING)/); await tap(/SKID CONTROL/, 500); },
  ards: async () => { await tap(/ARDS RACE LICENCE/); await tap(/BRANDS SNATCH/, 500); await tap(/^START/, 500); } };
for (const name of (process.env.SETS || 'tc1,tc5,adv1,ards').split(',')) {
  try { await oneSet(name, sets[name]); } catch (err) {
    console.log(name, 'STOPPED:', String(err).slice(0, 200), '| the menu says:', (await text()).slice(0, 300));
    await shot(name + '-stopped');
    break;
  }
  if (name === 'tc1' || name === 'tc5') { await tap(/^EVENTS/).catch(() => {}); await tap(/^LICENCES/).catch(() => {}); }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
