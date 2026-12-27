// n78-pics.mjs - THE PROGRESS BOX (?testprogress): lessons 3, 2 and a driving test in the states the owner asked for, at
// 390x844 and 844x390, and the card that rings the box. The lesson's memory is set, the game held, and the picture taken.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const TAG = process.env.TAG || 'before', OUT = process.env.PICDIR || 'C:/Users/Admin/Desktop/G/_n56-pics/raw/';
mkdirSync(OUT, { recursive: true });
// the points of each test's route (x, y, heading rad): its start, then where it turns or ends
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 870000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: [], owned: [{ id: 'c1', carId: 'yawris-xp90',
  condition: 'good', levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 } }],
  done: ['tc1', 'tc2', 'tc6', 'tc3'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  localStorage.setItem('carsim.guideSeen', '1'); localStorage.setItem('carsim.rulesSeen', '{}');
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err).slice(0, 200)); });
await page.goto(`${server.url}/?touch=1&${(process.env.RAC3R_QUERY || '').replace(/,/g, '&')}&menu=1&loadscreen=0${extraQuery()}&bundle=0&flyfields=0&flylive=0&flysharp=0`);
await page.waitForFunction(() => document.querySelector('#bootbar button') || document.getElementById('bootbar')?.className === 'gone', null, { timeout: 500000 });
if (await page.locator('#bootbar button').count()) await page.locator('#bootbar button').dispatchEvent('click');
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const guideNow = () => page.evaluate(async () => {
  const guide = (await import('/src/game/state.ts')).shared.guide, next = guide.last && guide.last.nextB;
  return { active: guide.active, next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
});
async function closeCards() {
  for (let n = 0; n < 12; n++) {
    await page.waitForTimeout(600);
    const now = await guideNow();
    if (!now.active) { if (n > 3) break; continue; }
    if (now.next) await page.touchscreen.tap(now.next.x, now.next.y);
  }
}
const H = Math.PI / 2;
const PHONE = [390, 844], WIDE = [844, 390];
// [mission, name, x, y, heading, mem, size, extra] : the lesson's memory set after the cards are closed
const SHOTS = [];
for (const [tag, size] of [['up', PHONE], ['wide', WIDE]]) {
  SHOTS.push(['adv3', 'adv3-notsliding-' + tag, 184, 117, H, { begun: 0 }, size],
    ['adv3', 'adv3-sliding-half-' + tag, 184, 117, H, { begun: 1, chain: 2.1, gap: 0, best: 2.1, orbit: 2.6 }, size],
    ['adv3', 'adv3-slide-held-' + tag, 184, 117, H, { begun: 1, chain: 3.4, gap: 0, best: 3.4, orbit: 4.4 }, size],
    ['adv2', 'adv2-turn1-half-' + tag, 150, 112, H, { pulled: 1, turned: -1.0, turns: 0, stage: 1 }, size],
    ['adv2', 'adv2-start-' + tag, 150, 86, H, {}, size, 'live'],
    ['adv2', 'adv2-out-' + tag, 160, 136, -1.2, { pulled: 1, turned: -2.8, turns: 0, stage: 1, lastX: 136 }, size, 'live'],
    ['tc6', 'tc6-cones-3-' + tag, 0, 0, 0, null, size, 'cones3'],
    ['adv1', 'adv1-weave-' + tag, -100, 100, H, { crossed: 1, braked: 1, lineMps: 16 }, size]);
}
for (const [tag, size] of [['up', PHONE], ['wide', WIDE]]) {
  // lesson 4, just before each of its four corners
  [[2, 137, H], [156, 162.9, 0], [198.1, 80, -H], [18, 63.3, Math.PI]].forEach(([x, y, way], i) =>
    SHOTS.push(['adv4', 'adv4-corner' + (i + 1) + '-' + tag, x, y, way, {}, size, 'live']));
}
for (const [tag, size] of [['up', PHONE], ['wide', WIDE]]) SHOTS.push(['adv3', 'ringcard-' + tag, 0, 0, 0, null, size, 'card']);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
for (const [missionId, name, px, py, ph, mem, size, extra] of SHOTS) {
  if (ONLY.length && !ONLY.some((word) => name.includes(word))) continue;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.evaluate(async ([id, isCard]) => {
    const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
    const st = await import('/src/game/state.ts');
    st.shared.paused = false;
    if (isCard) localStorage.setItem('carsim.rulesSeen', JSON.stringify({ [id]: 1 }));
    else localStorage.setItem('carsim.rulesSeen', JSON.stringify({ [id]: 1, [id + 'prog']: 1 }));
    const mission = eng.missionById(id), launch = adv.ADV_LAUNCH[id] || { time: 12, weather: { mode: 'dry', season: 1 } };
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch(mission.levelId, mission.car, { mission: id, testDrive: true, time: launch.time, weather: launch.weather, learners: 0, ...(adv.LENT_BUILD[id] || {}) });
  }, [missionId, extra === 'card']);
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  if (extra === 'card') {
    // (the goal card, tapped away: the next one rings the box)
    await page.waitForFunction(async () => { const guide = (await import('/src/game/state.ts')).shared.guide; return guide.active && guide.last && guide.last.nextB; }, null, { timeout: 120000 });
    const now = await guideNow(); await page.touchscreen.tap(now.next.x, now.next.y);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
    continue;
  }
  await closeCards();
  await page.evaluate(async ([x, y, heading, memNow, how]) => {
    const { reset } = await import('/src/vehicle.ts'), st = await import('/src/game/state.ts'), eng = await import('/src/missions/engine.ts');
    const game = window.__game;
    if (how === 'cones3') {
      const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
      for (let i = 0; i < 3; i++) {
        reset(game.car, 50 + 14 * i - 4, 100 + (i % 2 ? 3 : -3), 0); game.car.vx = 6; game.car.vy = 0; game.car.gear = 2;
        game.input.update = () => ({ steer: 0, throttle: 0.3, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
        await sleep(1500);
      }
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      await sleep(900);
    } else {
      reset(game.car, x, y, heading);
      if (st.shared.renderer.snap) st.shared.renderer.snap(game.car);
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      const lesson = eng.lessonStateNow();
      if (lesson && memNow) Object.assign(lesson.mem, memNow, how === 'live' ? { lastH: heading, pulledAt: lesson.t } : {});
      if (how === 'live') await new Promise((done) => setTimeout(done, 300));
    }
    st.shared.paused = true;
  }, [px, py, ph, mem, extra]);
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
