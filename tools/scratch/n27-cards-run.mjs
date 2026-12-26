// n27-cards-run.mjs - WHEN THE WALKTHROUGH CARDS CLOSE, IS THE LESSON'S CLOCK AT 0? (the cards forced on with
// rules=1; the real NEXT / DONE taps; the clock when the cards are up, just after they close, and the
// instructor's lines for the first seconds). Derived from n27-retry-run.mjs (DOES A LESSON STEP AFTER RETRY? No driver, no engine hooks: a player's touches
// through the page (CDP touch events: a held GAS), RESET to fail the lesson as a player would, the
// real RETRY button, then for OBSERVE_S seconds the lesson clock, the mode, the guide, the fly-in
// and the car's speed are read each second. ROUNDS retries per lesson.
//   set RAC3R_QUERY=advlicence=1,advlessons2=1&& set ONLY=adv1,adv2&& set ROUNDS=5&& node tools/scratch/n27-retry-run.mjs
// env: ONLY (lessons), ROUNDS (default 5), OBSERVE_S (default 7), TOUCH=0 (do not hold GAS)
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
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: ['driving'],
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
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', (err.stack || String(err)).split('\n').slice(0, 3).join(' | ')); });
const cdp = await context.newCDPSession(page);
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 400));
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 120000, noWaitAfter: true });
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
    x: +car.x.toFixed(0), y: +car.y.toFixed(0) });
});
const lines = [];
const rows = [];
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/); await tap(/^LICENCES/);
for (const id of ONLY) {
  await tap(/ADVANCED LICENCE/);
  await tap(TITLE[id], 500);
  await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
  let up = false;
  for (let i = 0; i < 150 && !up; i++) {
    up = await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.active);
    if (!up) await page.waitForTimeout(300);
  }
  const before = JSON.parse(await snapshot());
  // a second look after 3 s of waiting on the cards: the clock must not have moved
  await page.waitForTimeout(3000);
  const waited = JSON.parse(await snapshot());
  let taps = 0;
  for (; taps < 6; taps++) {
    const box = await page.evaluate(async () => {
      const guide = (await import('/src/game/state.ts')).shared.guide;
      if (!guide.active) return null;
      const next = guide.last && guide.last.nextB;
      return next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null;
    });
    if (!box) break;
    await page.touchscreen.tap(box.x, box.y);
    await page.waitForTimeout(500);
  }
  const closed = JSON.parse(await snapshot());
  const seen = [];
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(500);
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line && seen[seen.length - 1] !== line) seen.push(line);
  }
  const later = JSON.parse(await snapshot());
  console.log(id, 'cards up:', up, '| clock when they came up', before.lesson, '| after 3 s waiting', waited.lesson,
    '| 0.5 s after the last tap', closed.lesson, '| 6 s later', later.lesson, '| taps', taps);
  console.log('  lines said in order:', JSON.stringify(seen));
  await page.touchscreen.tap(RESET.x, RESET.y);
  await page.waitForTimeout(3000);
  await tap(/HOME/, 3000);
}
// the driving test's first mission and the first ARDS leg: the same walkthrough cards, the same start
for (const [name, path] of [['tc1', [/PULL AWAY/]], ['ards', [/ARDS RACE LICENCE/, /BRANDS SNATCH/]]]) {
  if (process.env.TESTS === '0') break;
  if (name === 'tc1') await tap(/BACK|HOME/, 1500).catch(() => {});
  try {
    if (name === 'tc1') { await tap(/^EVENTS/).catch(() => {}); await tap(/^LICENCES/).catch(() => {}); }
    for (const words of path) await tap(words, 800);
    await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
    let up = false;
    for (let i = 0; i < 150 && !up; i++) {
      up = await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.active);
      if (!up) await page.waitForTimeout(300);
    }
    const before = JSON.parse(await snapshot());
    await page.waitForTimeout(3000);
    const waited = JSON.parse(await snapshot());
    for (let taps = 0; taps < 8; taps++) {
      const box = await page.evaluate(async () => {
        const guide = (await import('/src/game/state.ts')).shared.guide;
        if (!guide.active) return null;
        const next = guide.last && guide.last.nextB;
        return next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null;
      });
      if (!box) break;
      await page.touchscreen.tap(box.x, box.y);
      await page.waitForTimeout(500);
    }
    const closed = JSON.parse(await snapshot());
    console.log(name, 'cards up:', up, '| mission clock when they came up', before.clock, '| after 3 s waiting', waited.clock, '| 0.5 s after the last tap', closed.clock);
  } catch (err) { console.log(name, 'could not run:', String(err).slice(0, 160)); }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
