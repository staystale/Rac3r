// n72-touch.mjs - ANY TOUCH ENDS A LESSON (?clearlessons): a car driven at a sign board and a building block at 2 and 8 m/s
// (placed so it really reaches them): the game's touches (dmgTouches) and hits; and a cone knocked, and the drift's
// outer cones, which must not count as a touch.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const TAG = process.env.TAG || 'before', OUT = process.env.PICDIR || 'C:/Users/Admin/Desktop/G/_n56-pics/raw/';
mkdirSync(OUT, { recursive: true });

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
await page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), adv = await import('/src/missions/advancedata.ts'), flow = await import('/src/game/menuflow.ts');
  const mission = eng.missionById('adv3'), lesson = adv.ADV_LAUNCH.adv3;
  const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
  flow.launch(mission.levelId, mission.car, { mission: 'adv3', testDrive: true, time: lesson.time, weather: lesson.weather, learners: 0, ...(adv.LENT_BUILD.adv3 || {}) });
});
await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
await closeCards();
const trial = (label, make) => page.evaluate(async ([name, spec]) => {
  const { reset } = await import('/src/vehicle.ts'), game = window.__game, eng = await import('/src/missions/engine.ts');
  const { LEVEL } = await import('/src/world/state.ts');
  const solid = (kind) => LEVEL.solids.find((one) => one.kind === kind);
  let pos;
  if (spec.kind === 'cone') pos = { x: spec.x - 5, y: spec.y, heading: 0 };
  else { const one = solid(spec.kind); pos = { x: one.x, y: one.y - one.h / 2 - 2.1 - 0.4, heading: Math.PI / 2 }; }
  reset(game.car, pos.x, pos.y, pos.heading);
  game.car.vx = spec.v * Math.cos(pos.heading); game.car.vy = spec.v * Math.sin(pos.heading); game.car.gear = 3;
  game.input.update = () => ({ steer: 0, throttle: 0.2, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  const t0 = game.car.dmgTouches || 0, h0 = game.car.dmgHits || 0;
  await new Promise((resolve) => setTimeout(resolve, 2500));
  const les = eng.lessonStateNow();
  return { touches: (game.car.dmgTouches || 0) - t0, hits: (game.car.dmgHits || 0) - h0, lesson: les && les.fail ? les.fail.key : les && les.done ? 'done' : 'running' };
}, [label, make]);
for (const v of [2, 8]) {
  for (const [label, spec] of [['sign board', { kind: 'board', v }], ['building', { kind: 'block', v }]]) {
    console.log(label.padEnd(12), v + ' m/s', JSON.stringify(await trial(label, spec)));
  }
}
// a cone and the drift's outer cones: not a touch (the lesson ends on its own area or cones rules only)
const cone = await page.evaluate(async () => { const { LEVEL } = await import('/src/world/state.ts'); const c = LEVEL.cones.find((one) => one.kind === 'cone'); return { x: c.x, y: c.y }; });
console.log('a cone'.padEnd(12), '8 m/s', JSON.stringify(await trial('cone', { kind: 'cone', x: cone.x, y: cone.y, v: 8 })));
const ring = await page.evaluate(async () => { const lay = await import('/src/missions/lessonlay.ts'); return { x: lay.RING_LAY.x + lay.RING_LAY.rOut, y: lay.RING_LAY.y }; });
console.log('drift cone'.padEnd(12), '8 m/s', JSON.stringify(await trial('ringcone', { kind: 'cone', x: ring.x, y: ring.y, v: 8 })));
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
