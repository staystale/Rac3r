// n72-pics.mjs - THE FOUR LESSONS, the pictures for the owner: the four cards at three sizes, the layouts from above (lesson 4's as a
// map with the lap line and the arrows marked), lesson 2 at the start, at the pull and on the way out in both
// orientations (a real drive of it).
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
const PHONE = [390, 844], SHORT = [390, 660], WIDE = [844, 390];
const SHOTS = [];
for (const lesson of ['adv1', 'adv2', 'adv3', 'adv4']) {
  for (const [tag, size] of [['up', PHONE], ['short', SHORT], ['wide', WIDE]]) SHOTS.push([lesson, 'card', lesson + '-card-' + tag, 0, 0, 0, 0, size]);
}
SHOTS.push(['adv1', 'plan', 'adv1-layout', -100, 24, Math.PI / 2, 4.6, PHONE], ['adv2', 'plan', 'adv2-layout', 150, 114, Math.PI / 2, 8, PHONE],
  ['adv3', 'plan', 'adv3-layout', 155, 116, Math.PI / 2, 5.4, PHONE], ['adv4', 'map', 'adv4-map', 100, 163.1, 0, 1.6, PHONE]);
for (const [tag, size] of [['up', PHONE], ['wide', WIDE]]) SHOTS.push(['adv2', 'drive2', 'adv2-' + tag, 0, 0, 0, 0, size]);
SHOTS.push(['adv3', 'start', 'adv3-start', 0, 0, 0, 0, PHONE], ['adv3', 'start', 'adv3-start-wide', 0, 0, 0, 0, WIDE]);   // (as the player finds it)
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
for (const [lesson, kind, name, px, py, ph, ppm, size] of SHOTS) {
  if (ONLY.length && !ONLY.some((word) => name.includes(word))) continue;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.evaluate(async ([missionId, isPlan]) => {
    const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
    const mission = eng.missionById(missionId), lessonLaunch = adv.ADV_LAUNCH[isPlan ? 'adv1' : missionId];   // (a layout is photographed by day)
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch(mission.levelId, mission.car, { mission: missionId, testDrive: true, time: lessonLaunch.time, weather: lessonLaunch.weather, learners: 0, ...(adv.LENT_BUILD[missionId] || {}) });
  }, [lesson, kind === 'plan' || kind === 'map']);
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  if (kind === 'drive2') {
    await closeCards();
    await page.evaluate(async () => {
      const game = window.__game, eng = await import('/src/missions/engine.ts'), drv = await import('/tools/scratch/n27drivers.mjs');
      const pick = drv.laneDriver('good', 10), memo = {};
      window.__lane = { pick, memo };
      game.input.update = () => ({ ...{ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false }, ...pick(game.car, eng.missionSeconds(), memo, eng.lessonStateNow() || {}) });
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: OUT + name + '-start.png', timeout: 200000 });
    const seen = await page.waitForFunction(async () => window.__game.car.y >= 107.5, null, { timeout: 60000, polling: 30 }).then(() => true).catch(() => false);
    await page.screenshot({ path: OUT + name + '-pull.png', timeout: 200000 });
    await page.waitForFunction(async () => { const m = await import('/src/world/testmarks.ts'); return m.testArrows.length === 1 && !m.testArrows[0].bend; }, null, { timeout: 60000, polling: 30 }).catch(() => null);
    await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + name + '-out.png', timeout: 200000 });
    continue;
  }
  if (kind === 'card') {
    await page.waitForFunction(async () => { const guide = (await import('/src/game/state.ts')).shared.guide; return guide.active && guide.last && guide.last.nextB; }, null, { timeout: 120000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
    continue;
  }
  await closeCards();
  if (kind === 'start') {
    await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
    continue;
  }
  if (lesson === 'adv4') await page.touchscreen.tap(93, size[1] - 30);   // (lights on: the lap needs them in 5 s)
  await page.evaluate(async ([x, y, heading, ppm, isPlan]) => {
    const { reset } = await import('/src/vehicle.ts'), st = await import('/src/game/state.ts');
    reset(window.__game.car, x, y, heading);
    if (st.shared.renderer.snap) st.shared.renderer.snap(window.__game.car);
    // (the HUD's own draw is kept, and put back for the shots that follow a layout)
    window.__hudDraw ??= st.shared.hud.draw;
    st.shared.hud.draw = window.__hudDraw;
    st.shared.renderer.debugZoom(null);   // (a layout's pinned zoom is let go)
    if (isPlan) {
      st.shared.hud.draw = () => {};   // (no HUD pieces: a picture of the layout only)
      const r = st.shared.renderer;
      r.debugZoom(1); const base = r.debugView().ppm;
      r.debugZoom(ppm / base);
    }
  }, [px, py, ph, ppm, kind === 'plan' || kind === 'map']);
  if (kind === 'map') await page.evaluate(async () => {
    // (the lap's line and its arrows marked on the map: drawn over the game's canvas for the owner to look at)
    const st = await import('/src/game/state.ts'), lay2 = await import('/src/missions/lessonlay2.ts'), ta = await import('/src/missions/testarrows.ts');
    st.shared.hud.draw = () => {};
    const v = st.shared.renderer.debugView(), over = document.createElement('canvas');
    over.width = v.w; over.height = v.h; over.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99';
    document.body.appendChild(over);
    const g = over.getContext('2d'), sx = (x) => v.w / 2 + (x - v.x) * v.ppm, sy = (y) => v.h / 2 + (y - v.y) * v.ppm;
    g.lineWidth = 3; g.strokeStyle = '#ff3b30'; g.beginPath();
    lay2.NIGHT2_ROUTE.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.stroke();
    g.fillStyle = '#ffd60a'; g.strokeStyle = '#000'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center';
    ta.arrowsOf('adv4').forEach((arrow, i) => { g.beginPath(); g.arc(sx(arrow.x), sy(arrow.y), 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.fillText(String(i + 1) + (arrow.bend ? 'B' : 'S'), sx(arrow.x), sy(arrow.y) + 4); g.fillStyle = '#ffd60a'; });
    g.fillStyle = '#0af'; lay2.NIGHT2_TURNS.forEach((turn, i) => { g.beginPath(); g.arc(sx(turn.at[0]), sy(turn.at[1]), 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText('L' + (i + 1), sx(turn.at[0]) + 14, sy(turn.at[1]) - 8); g.fillStyle = '#0af'; });
    g.fillStyle = '#34c759'; g.beginPath(); g.arc(sx(2), sy(66), 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText('START', sx(2) + 26, sy(66));
  });
  await page.waitForTimeout(kind === 'plan' || kind === 'map' ? 9000 : 700);
  await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
