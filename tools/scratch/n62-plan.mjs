// n62-plan.mjs - LESSON 1 AS A PATH, FROM ABOVE with no HUD: the car at the start of the path and the whole path to its end in view.
// (was: n62-view.mjs - LESSON 1 AS A PATH, MOVING: a real run straight down the path at 35 to 38 mph on a phone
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
await page.goto(`${server.url}/?touch=0&${(process.env.RAC3R_QUERY || '').replace(/,/g, '&')}&menu=1&loadscreen=0${extraQuery()}&bundle=0&flyfields=0&flylive=0&flysharp=0`);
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
const fill = (fn) => '(' + fn.toString().replace(/ADVID/g, process.env.MID || 'adv1').replace(/ATPOS/g, process.env.ATPOS || '[-100,24,1.5708]').replace(/PPMWANT/g, process.env.PPM || '4.6') + ')()';
await page.evaluate(fill(async () => {
  const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
  const MID = (window.__mid = 'ADVID'), mission = eng.missionById(MID), lesson = adv.ADV_LAUNCH[MID];
  const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
  flow.launch(mission.levelId, mission.car, { mission: MID, testDrive: true, time: lesson.time, weather: lesson.weather, learners: 0, ...(adv.LENT_BUILD[MID] || {}) });
}));
await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
await closeCards();
await page.evaluate(fill(async () => {
  const st = await import('/src/game/state.ts'), { reset } = await import('/src/vehicle.ts');
  st.shared.hud.draw = () => {};   // (no HUD pieces drawn: a picture of the layout only)
  const at = JSON.parse('ATPOS');
  reset(window.__game.car, at[0], at[1], at[2]);
  const r = st.shared.renderer, now = r.debugView();
  r.debugZoom(1); const base = r.debugView().ppm;
  r.debugZoom(PPMWANT / base);
  if (r.snap) r.snap(window.__game.car);
}));
await page.waitForTimeout(9000);   // (the instructor's box has gone by now)
await page.screenshot({ path: OUT + (process.env.FILE || 'layout-from-above.png'), timeout: 200000 });
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
