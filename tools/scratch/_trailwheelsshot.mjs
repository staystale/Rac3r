// _trailwheelsshot.mjs - ?trailwheels SCREENSHOTS (844x390 and 390x844): SCENE=snow (a rig driven by
// the demo driver on a snowy circuit; the trailer's tracks in the snow) or SCENE=skid (a rig
// thrown into a hard bend on tarmac; skid marks). SWITCH=on|off. OUT=<dir> LEVEL=thruston ZOOM=
// SCENE=snow SWITCH=on OUT=<dir> CHECK_PORT=8180 node tools/scratch/_trailwheelsshot.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', OUT = process.env.OUT || '.';
const on = (process.env.SWITCH || 'on') === 'on', scene = process.env.SCENE || 'snow';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL_ID}`
      + `&cargomore=1&cargoloose=1${on ? '&trailwheels=1' : ''}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 0, traffic: 0,
      trailer: 'curtain', weather: scene === 'snow' ? { mode: 'snow', season: 0 } : { mode: 'dry', season: 2, seed: 1 } }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(installDriver);
    if (process.env.ZOOM) await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), Number(process.env.ZOOM));
    const info = await page.evaluate(async ([sceneName]) => {
      const game = window.__game, cover = await import('/src/world/coverfield.ts');
      const driverUpdate = game.input.update;
      const out = { slid: 0, maxSlip: 0, hitch: 0 };
      const frames = sceneName === 'snow' ? 60 * 30 : 60 * 14;
      for (let frame = 0; frame < frames; frame++) {
        if (sceneName === 'snow') cover.FIELD.snow = 1.15;
        if (sceneName === 'skid' && frame >= 60 * 11 && frame < 60 * 13) {
          // (a hard turn at speed, throttle held: the tractor swings, the trailer follows)
          game.input.update = () => ({ ...driverUpdate(), steer: 1, throttle: 1, brake: 0, handbrake: 0 });
        } else game.input.update = driverUpdate;
        window.__rt.step(1);
        const trailer = game.car.trailer;
        if (trailer && trailer.wheelSlip) {
          const slip = Math.max(...trailer.wheelSlip);
          out.maxSlip = Math.max(out.maxSlip, slip);
          if (slip > 2.2) out.slid++;
        }
        if (trailer) out.hitch = Math.max(out.hitch, Math.abs(Math.atan2(Math.sin(trailer.heading - game.car.heading), Math.cos(trailer.heading - game.car.heading))) * 57.3);
      }
      game.input.update = driverUpdate;
      return out;
    }, [scene]);
    await page.screenshot({ path: `${OUT}/tw-${scene}-${on ? 'on' : 'off'}-${width}x${height}.png` });
    console.log(`${scene} ${on ? 'on' : 'off'} ${width}x${height}: frames with a wheel past the mark threshold ${info.slid}, peak wheel slip ${info.maxSlip.toFixed(2)} m/s, peak hitch ${info.hitch.toFixed(1)} deg`);
    await context.close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
