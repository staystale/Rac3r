// _tc4park.mjs - TEST CENTRE round 4: how MISSION 4 (PARKING, tc3) judges a park. In the real game
// the car is held in the forward bay at offsets / angles / speeds and the step's progress read; then
// the car rolls free (no input, handbrake on / off) to see whether it ever counts as still.
// node tools/scratch/_tc4park.mjs   (CHECK_PORT; RAC3R_QUERY="&tcmissions2=1&tcexaminer=1")
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message.slice(0, 150)));
await page.goto(`${srv.url}/?pc=1&guide=0&rules=0&menu=0&tcmap=1&level=testcentre${extraQuery()}`);
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(195, 420);
await page.waitForTimeout(3000);
const out = await page.evaluate(async () => {
  const E = await import('/src/missions/engine.ts');
  const S = await import('/src/game/state.ts');
  const game = window.__game;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const inp = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
  game.input.update = () => ({ ...inp });
  const BAY = { x: -112.2, y: -46.95, h: -Math.PI / 2 };
  const begin = async () => { E.setMission('tc3'); game.restart(); await wait(1500); };
  const log = [];
  log.push('mode ' + S.shared.mode + ' mission ' + (E.chosenMission() && E.chosenMission().id) + ' progress ' + JSON.stringify(E.missionProgress()));
  const car = game.car;
  // the car is put in the bay once (a pose held every frame breaks the stillness count) and left;
  // the examiner's words are read as well
  async function hold(dx, dy, degOff, kmh, ms) {
    await begin();
    const h = BAY.h + degOff * Math.PI / 180;
    car.x = BAY.x + dx; car.y = BAY.y + dy; car.heading = h;
    car.vx = Math.cos(h) * kmh / 3.6; car.vy = Math.sin(h) * kmh / 3.6; car.yawRate = 0;
    await wait(ms);
    const p = E.missionProgress();
    return p ? { step: p.step, share: +p.share.toFixed(2), ang: +p.angleDeg.toFixed(1), say: E.examinerLine() } : null;
  }
  const rows = [];
  for (const dx of [0, 0.3, 0.6, 0.9]) for (const deg of [0, 5, 9, 12]) for (const dy of [0]) {
    const r = await hold(dx, dy, deg, 0, 2200);
    rows.push(`lat ${dx} ang ${deg} -> step ${r && r.step} share ${r && r.share} ang ${r && r.ang} says ${r && r.say}`);
  }
  for (const kmh of [0.5, 1.5, 3]) {
    const r = await hold(0, 0, 0, kmh, 2200);
    rows.push(`set rolling at ${kmh} km/h centred, let go -> step ${r && r.step}, ${Math.hypot(car.vx, car.vy) * 3.6} km/h after`);
  }
  // rolling free in the bay: the car's own creep, handbrake off and on
  for (const hb of [0, 1]) {
    await begin();
    car.x = BAY.x; car.y = BAY.y; car.heading = BAY.h; car.vx = 0; car.vy = 0; car.yawRate = 0;
    inp.handbrake = hb;
    const speeds = [];
    for (let i = 0; i < 6; i++) { await wait(500); speeds.push(+(Math.hypot(car.vx, car.vy) * 3.6).toFixed(2)); }
    const p = E.missionProgress();
    rows.push(`free, handbrake ${hb}: km/h ${speeds.join(' ')} -> step ${p && p.step} gear ${car.gear}`);
    inp.handbrake = 0;
  }
  // rolling in at 8 km/h then brake: time to still
  await begin();
  car.x = BAY.x; car.y = BAY.y + 7; car.heading = BAY.h; car.vx = 0; car.vy = -8 / 3.6; car.yawRate = 0;
  inp.brake = 0.5;
  const t0 = performance.now(); let still = null, trace = [];
  for (let i = 0; i < 20; i++) { await wait(250); const k = Math.hypot(car.vx, car.vy) * 3.6; trace.push(+k.toFixed(1)); }
  inp.brake = 0;
  rows.push('roll in 8 km/h brake .5: ' + trace.join(' ') + ' -> ' + JSON.stringify(E.missionProgress()));
  return log.concat(rows);
});
console.log(out.join('\n'));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
process.exit(0);
