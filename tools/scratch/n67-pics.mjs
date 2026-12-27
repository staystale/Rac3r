// n67-pics.mjs - THE FOUR LESSONS AS A TRAINING COURSE, as the player sees them: the start card and a mid-lesson shot at
// 390x844 and 844x390, a clean layout from above (no HUD) and every arrow of the lap.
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
for (const id of ONLY) {
  let index = 0;
  // (each point on a fresh launch: a car put past the cones would fail the test and its sheet would cover the next picture)
  for (const [x, y, heading, zoom, vw, vh] of ROUTES[id]) {
    const missionId = id.replace(/(path|zone)$/, '');
    await page.evaluate(async (missionId) => {
      const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
      const mission = eng.missionById(missionId), lesson = adv.ADV_LAUNCH[missionId];
      const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
      flow.launch(mission.levelId, mission.car, lesson
        ? { mission: missionId, testDrive: true, time: lesson.time, weather: lesson.weather, learners: 0, ...(adv.LENT_BUILD[missionId] || {}) }
        : { mission: missionId });
    }, missionId);
    await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
    await closeCards();
    if (missionId === 'adv4') await page.touchscreen.tap(93, 814);   // (lights on: the night lap fails without them in 5 s)
    if (index > 0 || /(path|zone)$/.test(id)) {
      await page.evaluate(async ([px, py, ph]) => {
        const { reset } = await import('/src/vehicle.ts'), st = await import('/src/game/state.ts');
        reset(window.__game.car, px, py, ph);
        if (st.shared.renderer && st.shared.renderer.snap) st.shared.renderer.snap(window.__game.car);
      }, [x, y, heading]);
    }
    await page.evaluate(async (zoomTo) => (await import('/src/game/state.ts')).shared.renderer.debugZoom(zoomTo || null), zoom || 0);
    if (vw) await page.setViewportSize({ width: vw, height: vh });
    await page.waitForTimeout(vw ? 1200 : 450);
    await page.screenshot({ path: `${OUT}${id}-${index}-${TAG}.png`, timeout: 200000 });
    if (vw) await page.setViewportSize(UP);
    index++;
  }
  console.log('pics', id, ROUTES[id].length);
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
const H = Math.PI / 2, W = Math.PI;
const PHONE = [390, 844], WIDE = [844, 390];
// [lesson, kind (card | play | plan), name, x, y, heading, ppm (plan), size]
const SHOTS = [
  ['adv1', 'card', 'adv1-card-up', 0, 0, 0, 0, PHONE], ['adv1', 'card', 'adv1-card-wide', 0, 0, 0, 0, WIDE],
  ['adv1', 'play', 'adv1-mid-up', -100, 76, H, 0, PHONE], ['adv1', 'play', 'adv1-mid-wide', -100, 76, H, 0, WIDE],
  ['adv1', 'plan', 'adv1-layout', -100, 24, H, 4.6, PHONE],
  ['adv2', 'card', 'adv2-card-up', 0, 0, 0, 0, PHONE], ['adv2', 'card', 'adv2-card-wide', 0, 0, 0, 0, WIDE],
  ['adv2', 'play', 'adv2-mid-up', 150, 108, H, 0, PHONE], ['adv2', 'play', 'adv2-mid-wide', 150, 108, H, 0, WIDE],
  ['adv2', 'play', 'adv2-start-up', 150, 92, H, 0, PHONE], ['adv2', 'play', 'adv2-start-short', 150, 92, H, 0, [390, 660]],
  ['adv2', 'plan', 'adv2-layout', 150, 112, H, 8.5, PHONE],
  ['adv3', 'card', 'adv3-card-up', 0, 0, 0, 0, PHONE], ['adv3', 'card', 'adv3-card-wide', 0, 0, 0, 0, WIDE],
  ['adv3', 'play', 'adv3-mid-up', 184, 117, H, 0, PHONE], ['adv3', 'play', 'adv3-mid-wide', 184, 117, H, 0, WIDE],
  ['adv3', 'plan', 'adv3-layout', 165, 117, H, 5.6, PHONE],
  ['adv4', 'card', 'adv4-card-up', 0, 0, 0, 0, PHONE], ['adv4', 'card', 'adv4-card-wide', 0, 0, 0, 0, WIDE],
  ['adv4', 'play', 'adv4-mid-up', 80, 163.1, 0, 0, PHONE], ['adv4', 'play', 'adv4-mid-wide', 80, 163.1, 0, 0, WIDE],
  ['adv4', 'plan', 'adv4-layout', 100, 115, 0, 1.8, PHONE],
  // every arrow of the lap, the car about 25 m before it
  ['adv4', 'play', 'adv4-arrow1-bent-roundabout', 1.9, 84, H, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow2-straight-exit', 14, 156, 0.3, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow3-bent-long', 80, 163.1, 0, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow4-straight-north', 190, 148, -1.1, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow5-bent-park', 198.1, 132, -H, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow6-straight-west', 180, 66, W, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow7-bent-spine', 90, 63.3, W, 0, PHONE],
  ['adv4', 'play', 'adv4-arrow8-straight-spine', 10, 66, 2.6, 0, PHONE],
];
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
for (const [lesson, kind, name, px, py, ph, ppm, size] of SHOTS) {
  if (ONLY.length && !ONLY.some((word) => name.includes(word))) continue;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.evaluate(async (missionId) => {
    const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
    const mission = eng.missionById(missionId), lessonLaunch = adv.ADV_LAUNCH[missionId];
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch(mission.levelId, mission.car, { mission: missionId, testDrive: true, time: lessonLaunch.time, weather: lessonLaunch.weather, learners: 0, ...(adv.LENT_BUILD[missionId] || {}) });
  }, lesson);
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  if (kind === 'card') {
    await page.waitForFunction(async () => { const guide = (await import('/src/game/state.ts')).shared.guide; return guide.active && guide.last && guide.last.nextB; }, null, { timeout: 120000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
    continue;
  }
  await closeCards();
  if (lesson === 'adv4') await page.touchscreen.tap(93, size[1] - 30);   // (lights on: the lap needs them in 5 s)
  await page.evaluate(async ([x, y, heading, ppm, isPlan]) => {
    const { reset } = await import('/src/vehicle.ts'), st = await import('/src/game/state.ts');
    reset(window.__game.car, x, y, heading);
    if (st.shared.renderer.snap) st.shared.renderer.snap(window.__game.car);
    // (the HUD's own draw is kept, and put back for the shots that follow a layout)
    window.__hudDraw ??= st.shared.hud.draw;
    st.shared.hud.draw = window.__hudDraw;
    if (isPlan) {
      st.shared.hud.draw = () => {};   // (no HUD pieces: a picture of the layout only)
      const r = st.shared.renderer;
      r.debugZoom(1); const base = r.debugView().ppm;
      r.debugZoom(ppm / base);
    }
  }, [px, py, ph, ppm, kind === 'plan']);
  await page.waitForTimeout(kind === 'plan' ? 9000 : 700);
  await page.screenshot({ path: OUT + name + '.png', timeout: 200000 });
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
