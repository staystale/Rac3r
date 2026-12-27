// _lescam.mjs - the camera in advanced lesson 1 (and 4): the car driven onto the skid pan, its
// place on the screen and the zoom every frame. RAC3R_QUERY: the link's switches. TAG: a name.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true });
await context.addInitScript(() => {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  localStorage.setItem('carsim.guideSeen', '1');
  localStorage.setItem('carsim.rulesSeen', JSON.stringify({ adv1: 1, adv1prog: 1, adv4: 1,
    adv4prog: 1 }));
});
const page = await context.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err).slice(0, 200)));
await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&bundle=0${extraQuery()}`
  + '&flyfields=0&flylive=0&flysharp=0&rules=0&guide=0');
await page.waitForFunction('window.__game && window.__game.menu && window.__game.renderer', null,
  { timeout: 400000 });
await page.waitForTimeout(3000);
for (const style of ['weave', 'slide']) {
  await page.evaluate(async () => {
    const adv = await import('/src/missions/advancedata.ts');
    const eng = await import('/src/missions/engine.ts');
    const flow = await import('/src/game/menuflow.ts');
    const { shared } = await import('/src/game/state.ts');
    Object.assign(shared, { paused: false, started: true });
    const root = document.getElementById('menu'), mission = eng.missionById('adv1');
    root.className = 'gone'; root.innerHTML = '';
    const { time, weather } = adv.ADV_LAUNCH.adv1;
    flow.launch(mission.levelId, mission.car, { mission: 'adv1', testDrive: true, time, weather,
      learners: 0, ...adv.LENT_BUILD.adv1 });
  });
  await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode
    === 'session', null, { timeout: 200000 });
  for (let i = 0; i < 14; i++) {
    await page.waitForTimeout(600);
    const next = await page.evaluate(async () => {
      const { guide } = (await import('/src/game/state.ts')).shared;
      const box = guide.active && guide.last && guide.last.nextB;
      return box ? { x: box.x + box.w / 2, y: box.y + box.h / 2 } : null;
    });
    if (next) await page.touchscreen.tap(next.x, next.y);
  }
  await page.waitForFunction(() => !window.__game.renderer.flying, null, { timeout: 60000 });
  const rows = await page.evaluate(async (how) => {
    const game = window.__game, { renderer } = game, out = [];
    const clamp = (value) => Math.max(-1, Math.min(1, value));
    game.input.update = () => {
      const car = game.car, mph = Math.hypot(car.vx, car.vy) * 2.237, onPan = car.y > 58;
      const side = car.y < 60 ? 0 : car.y < 88 ? 3 * (car.y - 60) / 28
        : Math.max(0, 3 * (1 - (car.y - 88) / 24));
      const want = Math.atan2(8, -100 + side - car.x);
      const off = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading));
      const spin = how === 'slide' && onPan;
      return { steer: spin ? (car.y < 85 ? 1 : -1) : clamp(off * 2.5),
        throttle: onPan ? (spin ? 0.5 : 0.1) : mph > 37 ? 0.2 : 1,
        brake: onPan && car.y < 64 ? 0.4 : 0,
        handbrake: spin && car.y < 75 ? 1 : 0, reverse: 0, shiftUp: false, shiftDown: false };
    };
    const until = performance.now() + 11000;
    await new Promise((done) => {
      const look = () => {
        const { car } = game, ppm = renderer.PPM;
        out.push([performance.now(), car.x, car.y, (car.x - renderer.cam.x) * ppm,
          (car.y - renderer.cam.y) * ppm, ppm, Math.hypot(car.vx, car.vy)]);
        if (performance.now() < until) requestAnimationFrame(look); else done();
      };
      look();
    });
    return out;
  }, style);
  let fastest = 0, atY = 0, turns = 0, lastWay = 0, far = 0;
  for (let i = 6; i < rows.length; i++) {
    // px a second the car moves across the screen, over about a tenth of a second
    const past = rows[i - 6], now = rows[i], span = (now[0] - past[0]) / 1000;
    const rate = Math.hypot(now[3] - past[3], now[4] - past[4]) / span;
    if (rate > fastest) [fastest, atY] = [rate, now[2]];
    const way = Math.abs(now[4] - past[4]) > 4 ? Math.sign(now[4] - past[4]) : lastWay;
    if (lastWay && way !== lastWay) turns++;
    lastWay = way;
    far = Math.max(far, Math.hypot(now[3], now[4]));
  }
  console.log(process.env.TAG, style, JSON.stringify({ frames: rows.length,
    fastestPxPerS: Math.round(fastest), atY: Math.round(atY), backAndForth: turns,
    furthestFromMiddlePx: Math.round(far) }));
  for (let t = rows[0][0], i = 0; i < rows.length; i++) if (rows[i][0] >= t) {
    t += 500;
    console.log('  y', rows[i][2].toFixed(0), 'screen', rows[i][3].toFixed(0), rows[i][4].toFixed(0),
      'px/m', rows[i][5].toFixed(1), 'm/s', rows[i][6].toFixed(0));
  }
}
await browser.close();
server.stop();
process.exit(0);
