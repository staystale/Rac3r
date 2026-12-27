// n72-lapview.mjs - LESSON 4's camera, MOVING: at 20, 30 and 40 mph, 55 m before each of the four left turns, how far
// ahead along the road the view shows, clear of the HUD and the instructor's box, on three phone sizes.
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
for (const [vw, vh] of SIZES) for (const mph of [20, 30, 40]) {
  await page.setViewportSize({ width: vw, height: vh });
  await page.evaluate(async () => {
    const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
    const mission = eng.missionById('adv4'), lesson = adv.ADV_LAUNCH.adv4;
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch(mission.levelId, mission.car, { mission: 'adv4', testDrive: true, time: lesson.time, weather: lesson.weather, learners: 0, ...(adv.LENT_BUILD.adv4 || {}) });
  });
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  await closeCards();
  await page.touchscreen.tap(93, vh - 30);   // (lights on)
  for (let turn = 0; turn < 4; turn++) {
    const info = await page.evaluate(async ([mps, turnNo, shotName]) => {
      const game = window.__game, st = await import('/src/game/state.ts'), { reset } = await import('/src/vehicle.ts');
      const lay2 = await import('/src/missions/lessonlay2.ts'), drv = await import('/tools/scratch/n27drivers.mjs');
      const pts = []; const route = lay2.NIGHT2_ROUTE;
      for (let i = 0; i < route.length - 1; i++) { const [ax, ay] = route[i], [bx, by] = route[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); }
      const at = lay2.NIGHT2_TURNS[turnNo].at; let idx = 0, best = 1e9;
      pts.forEach((pt, i) => { const gap = Math.hypot(pt[0] - at[0], pt[1] - at[1]); if (gap < best) { best = gap; idx = i; } });
      const from = Math.max(0, idx - (turnNo === 1 ? 105 : 170)), heading = Math.atan2(pts[from + 1][1] - pts[from][1], pts[from + 1][0] - pts[from][0]);
      reset(game.car, pts[from][0], pts[from][1], heading); game.car.vx = mps * Math.cos(heading); game.car.vy = mps * Math.sin(heading); game.car.gear = 3;
      const pick = drv.lapDriver(route, mps), memo = { idx: from };
      game.input.update = () => ({ ...{ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false }, ...(() => { const out = pick(game.car, 5, memo, {}); delete out.lights; return out; })() });
      // run until the car is 55 m before the turn (along the route), then measure
      for (let guard = 0; guard < 400; guard++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        if (memo.idx >= idx - 55) break;
      }
      const v = st.shared.renderer.debugView(), car = game.car, speed = Math.hypot(car.vx, car.vy);
      const rects = st.shared.hud.keepout(game, v.w, v.h);
      const dirX = car.vx / speed, dirY = car.vy / speed;
      let seen = 0;
      for (let s = 2; s < 160; s += 0.5) {
        const sx = v.w / 2 + (car.x + dirX * s - v.x) * v.ppm, sy = v.h / 2 + (car.y + dirY * s - v.y) * v.ppm;
        if (sx < 0 || sx > v.w || sy < 0 || sy > v.h || rects.some((r) => sx > r.x && sx < r.x + r.w && sy > r.y && sy < r.y + r.h)) break;
        seen = s;
      }
      st.shared.paused = true;
      return { seenM: +seen.toFixed(0), seconds: +(seen / speed).toFixed(1), mph: +(speed / 0.44704).toFixed(0), ppm: +v.ppm.toFixed(1), carAt: [+car.x.toFixed(0), +car.y.toFixed(0)], idxGap: idx - memo.idx };
    }, [mph * 0.44704, turn, '']);
    console.log(vw + 'x' + vh, mph + ' mph', 'turn ' + (turn + 1), JSON.stringify(info));
    if (process.env.SHOTS && mph === 30 && turn === 2) await page.screenshot({ path: OUT + 'adv4-moving30-before-park-' + vw + 'x' + vh + '.png', timeout: 200000 });
    await page.evaluate(async () => { (await import('/src/game/state.ts')).shared.paused = false; });
  }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
