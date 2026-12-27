// n56-tc-run.mjs - THE DRIVING TEST'S PARTS WITH ?cleartests, PASSED ONCE (tc1 car put in its box, tc6 weaved by waypoints). Pictures runner header: n56-pics.mjs - THE TEST CENTRE'S TESTS AT A GLANCE: each test launched as the game does, the car put at
// the start and at a few points along its route, a 390x844 picture at each (what a phone sees).
//   set RAC3R_QUERY=<the link's list>&& set REAL=1&& set TAG=before&& set ONLY=tc6,adv2&& node tools/scratch/n56-pics.mjs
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
  adv2: [[88, 120, 0], [118, 120, 0], [150, 120, 0]],
  adv3: [[184, 117, H], [153, 119, 0]],
  adv4: [[2, 22, H], [143, 60.2, 0], [203, 57, -H], [75, 2, Math.PI]],
};
const ONLY = (process.env.ONLY || Object.keys(ROUTES).join(',')).split(',');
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
const ids = (process.env.ONLY || 'tc1,tc6').split(',');
for (const id of ids) {
  await page.evaluate(async (missionId) => {
    const eng = await import('/src/missions/engine.ts'), flow = await import('/src/game/menuflow.ts');
    const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
    flow.launch('testcentre', eng.missionById(missionId).car, { mission: missionId });
  }, id);
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
  await closeCards();
  const left = await page.evaluate(async (missionId) => {
    const game = window.__game, eng = await import('/src/missions/engine.ts'), veh = await import('/src/vehicle.ts');
    const cones = game.cones.list.filter((obj) => obj.kind === 'cone').length;
    if (missionId === 'tc1') {   // (the car put in the stop box: the game's own judge reads it)
      veh.reset(game.car, -125, -100, 0);
    } else {   // the slalom: weave the five cones by waypoints, then stop in the box
      const way = [[50, 97.5], [64, 102.5], [78, 97.5], [92, 102.5], [106, 97.5], [120, 100], [135, 100]];
      let leg = 0; const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      game.input.update = () => {
        const car = game.car, [tx, ty] = way[Math.min(leg, way.length - 1)];
        if (Math.hypot(tx - car.x, ty - car.y) < 3 && leg < way.length - 1) leg++;
        const last = leg === way.length - 1, speed = Math.hypot(car.vx, car.vy);
        let turn = Math.atan2(ty - car.y, tx - car.x) - car.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        const stop = last && car.x > 134.5;
        return { steer: clamp(turn * 2, -1, 1), throttle: stop ? 0 : clamp(0.3 + 0.6 * ((last ? 3 : 4.5) - speed), 0, 1),
          brake: stop ? 1 : 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
      };
    }
    return cones;
  }, id);
  let sheet = '';
  for (let n = 0; n < 240 && !/TICKED|PASSED|NOT YET|FAILED/.test(sheet); n++) {
    await page.waitForTimeout(500);
    const card = await guideNow();   // (a hint card pauses the game: closed as a player does)
    if (card.active && card.next) await page.touchscreen.tap(card.next.x, card.next.y);
    sheet = await page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 200));
  }
  const state = await page.evaluate(async () => {
    const st = await import('/src/game/state.ts'), eng = await import('/src/missions/engine.ts'), car = window.__game.car;
    return JSON.stringify({ clock: +eng.missionSeconds().toFixed(1), guide: !!st.shared.guide.active, pending: st.shared.rulesPending || null,
      at: [+car.x.toFixed(0), +car.y.toFixed(0)], speed: +Math.hypot(car.vx, car.vy).toFixed(1), menu: (document.querySelector('#menu')?.innerText || '').slice(0, 80) });
  });
  console.log(id, 'cones standing at start', left, '|', sheet, '|', state);
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
