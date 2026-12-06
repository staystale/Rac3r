// _g2rimgame.mjs: ?rimdrag in the live game: a tyre on its rim and a torn-off wheel, forced on your
// car at speed, on tarmac, gravel and ice: the rim voices' target levels (audio.rimLevels).
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await gotoGame(page, srv.url + '/?menu=0&guide=0&rimdrag=1');
  await page.mouse.click(422, 195);
  await page.waitForFunction(() => window.__game.audio.state === 'running' && !window.__game.raceHeld,
    null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const rows = [];
  for (const [what, ground, kmh] of [['none', 'tarmac', 60], ['rim', 'tarmac', 60], ['rim', 'tarmac', 20],
    ['locked', 'tarmac', 60], ['axle', 'tarmac', 50], ['rim', 'gravel', 60], ['axle', 'gravel', 50],
    ['rim', 'ice', 60], ['rim', 'tarmac', 1]]) {
    const levels = await page.evaluate(async ([w, g, k]) => {
      const car = window.__game.car;
      const { slipDemandOf } = await import('/src/audioroad.ts');
      void slipDemandOf;
      const force = () => {
        car.vx = k / 3.6; car.vy = 0;
        car.onRim = [w === 'rim' || w === 'locked', false, false, false];
        car.wheelOff = [false, false, w === 'axle', false];
        car.surface = { id: g };
        car.t = Object.assign(car.t || {}, w === 'locked' ? { lockedF: true, lockedR: true }
          : { lockedF: false, lockedR: false, satF: 0, satR: 0, slipSpeedF: 0, slipSpeedR: 0 });
      };
      const timer = setInterval(force, 4);
      await new Promise((resolve) => setTimeout(resolve, 500));
      clearInterval(timer);
      return window.__game.audio.rimLevels;
    }, [what, ground, kmh]);
    rows.push(`${what.padEnd(7)} ${ground.padEnd(7)} ${String(kmh).padStart(3)} km/h  -> ${JSON.stringify(levels)}`);
  }
  console.log(rows.join('\n'));
  console.log('page errors:', errs.length ? errs.join('|') : 'none');
} finally { await browser.close(); srv.stop(); }
