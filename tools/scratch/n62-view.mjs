// n62-view.mjs - LESSON 1 AS A PATH, MOVING: a real run straight down the path at 35 to 38 mph on a phone
// (three screen sizes): at 20 m before the line, at the line and 15 m after it, a still and the room ahead of
// the nose that is clear of the HUD pieces, and whether the cluster is in sight and clear of them.
//   set RAC3R_QUERY=<the link's list>,lessonpath=1&& set PICDIR=...&& node tools/scratch/n62-view.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const TAG = process.env.TAG || 'before', OUT = process.env.PICDIR || 'C:/Users/Admin/Desktop/G/_n56-pics/raw/';
mkdirSync(OUT, { recursive: true });
// the points of each test's route (x, y, heading rad): its start, then where it turns or ends
const H = Math.PI / 2;
const ROUTES = {
  tc1: [[-176, -88, -H], [-170, -99.5, 0], [-125, -100, 0]],
  tc2: [[-80, -167, 0], [0, -165, 0], [200, 0, H]],
  tc6: [[28, 100, 0], [78, 100, 0], [135, 100, 0]],
  tc3: [[-146, -40.5, 0], [-105, -44, 0]],
  tc5: [[-148, -34, H], [58, -2, 0], [129, 66, 0]],
  adv1: [[-100, 15, H], [-100, 75, H]],
  // lesson 1 as a path: the whole layout from above, and the line at 390x844, 390x660 and 844x390
  adv1path: [[-100, 68, H, 0.44], [-100, 46, H], [-100, 46, H, 0, 390, 660], [-100, 46, H, 0, 844, 390],
    [-100, 78, H, 0, 390, 660], [-100, 66, H, 0, 844, 390]],
  adv2: [[88, 120, 0], [118, 120, 0], [150, 120, 0]],
  adv3: [[184, 117, H], [153, 119, 0]],
  adv4: [[2, 22, H], [151, 60.2, 0], [203, 50, -H], [66, 2, Math.PI]],
};
const SIZES = [[390, 844], [390, 660], [844, 390]];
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
  localStorage.setItem('carsim.guideSeen', '1');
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
for (const [vw, vh] of SIZES) {
  await page.setViewportSize({ width: vw, height: vh });
  await page.evaluate(async () => {
    const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
    const mission = eng.missionById('adv1'), lesson = adv.ADV_LAUNCH.adv1;
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch(mission.levelId, mission.car, { mission: 'adv1', testDrive: true, time: lesson.time, weather: lesson.weather, learners: 0, ...(adv.LENT_BUILD.adv1 || {}) });
  });
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  await closeCards();
  await page.evaluate(() => {
    const game = window.__game;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  });
  for (const [label, wantFront] of [['before', 38], ['line', 58], ['after', 73]]) {
    await page.waitForFunction((target) => { const c = window.__game.car; return c.y + c.spec.lf >= target; }, wantFront, { timeout: 60000, polling: 16 });
    const info = await page.evaluate(async () => {
      const st = await import('/src/game/state.ts'), game = window.__game, car = game.car, v = st.shared.renderer.debugView();
      const rects = st.shared.hud.keepout(game, v.w, v.h).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h }));
      const sx = (wx) => v.w / 2 + (wx - v.x) * v.ppm, sy = (wy) => v.h / 2 + (wy - v.y) * v.ppm;
      st.shared.paused = true;   // (the run held while the still is taken: the car does not go on)
      const nose = sy(car.y + car.spec.len / 2), carX = sx(car.x), mph = Math.hypot(car.vx, car.vy) / 0.44704;
      const blocking = rects.filter((r) => r.y > nose - 2 && r.x < carX + 14 && r.x + r.w > carX - 14).map((r) => r.y);
      const edge = Math.min(v.h, ...blocking);
      const cluster = { x: sx(-100), y: sy(88) };
      const hidden = cluster.y > v.h || rects.some((r) => cluster.x > r.x && cluster.x < r.x + r.w && cluster.y > r.y && cluster.y < r.y + r.h);
      return { carY: +car.y.toFixed(1), mph: +mph.toFixed(1), ppm: +v.ppm.toFixed(1), noseY: +nose.toFixed(0), clearAheadM: +((edge - nose) / v.ppm).toFixed(1),
        screenAheadM: +((v.h - nose) / v.ppm).toFixed(1), clusterScreen: [Math.round(cluster.x), Math.round(cluster.y)], clusterSeen: !hidden,
        clusterAheadM: +(88 - (car.y + car.spec.len / 2)).toFixed(1) };
    });
    console.log(vw + 'x' + vh, label, JSON.stringify(info));
    await page.screenshot({ path: OUT + 'moving-' + vw + 'x' + vh + '-' + label + '.png', timeout: 200000 });
    await page.evaluate(async () => { (await import('/src/game/state.ts')).shared.paused = false; });
  }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
