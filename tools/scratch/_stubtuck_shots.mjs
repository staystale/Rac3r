// _stubtuck_shots.mjs - ?stubtuck off vs on: a torn front wheel (corner 0) of four cars, upright
// and rolled (side, roof), at 844x390 and 390x844.
// CHECK_PORT=8186 node tools/scratch/_stubtuck_shots.mjs [outdir]   (TEAR=0.15 the hit size, CORNER=0 or 0+2 the corners, POSES=1.57,-1.57 the roll angles,
// CARS=id:zoom,id:zoom the cars)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/stubtuck';
mkdirSync(out, { recursive: true });
const CARS = process.env.CARS ? process.env.CARS.split(',').map((c) => [c.split(':')[0], Number(c.split(':')[1])])
  : [['hatch-fwd', 5], ['nissun-patroll', 4.5], ['lambo-awd', 5], ['transfit-van', 4]];
const POSES = process.env.POSES ? process.env.POSES.split(',').map((q) => [q, Number(q)])
  : [['up', 0], ['side', 1.57], ['roof', 3.14]];
const SIZE = Number(process.env.TEAR || 0.15), CORNERS = String(process.env.CORNER || 0).split('+').map(Number);
const srv = await startServer(); const browser = await launchBrowser();
for (const [W, H] of [[844, 390], [390, 844]]) for (const [label, query] of [['off', ''], ['on', '&stubtuck=1']]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
  if (process.env.UNPAUSE) await page.evaluate(() => { window.__unpause = true; });
  await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
  for (const [carId, zoom] of CARS) for (const [pose, phi] of POSES) {
    await page.evaluate(async ([id, zoom, corners, phi, size]) => {
      const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
      const db = await import('/src/world/debris.ts');
      if (!st.game.car || st.game.car.spec.id !== id) {
        st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12 });
        await new Promise((r) => setTimeout(r, 3500));
      }
      st.shared.paused = !window.__unpause;
      const car = st.game.car; car.vx = car.vy = 0; car.heading = Math.PI;
      window.__game.renderer.debugZoom(zoom);
      dm.damageInit(car);
      car.wheelOff = [false, false, false, false]; car.suspOff = [0, 0, 0, 0];
      car.tearSize = [0, 0, 0, 0]; car.dmg = [0, 0, 0, 0];
      for (const corner of corners) {
        car.dmg[corner] = 1; car.wheelOff[corner] = true; db.wheelBits(car, corner, size);
        car.wheelOff[corner] = true;
      }
      car.roll = phi ? { phase: 'rolling', phi, w: 0, still: 0 } : null;
    }, [carId, zoom, CORNERS, phi, SIZE]);
    await page.waitForTimeout(Number(process.env.WAIT || 500));
    await page.screenshot({ path: `${out}/${W}x${H}-${label}-${carId}-${pose}.png` });
  }
  await page.context().close();
}
await browser.close(); srv.stop();
