// _stubrigs_shots.mjs - ?stubtuck off vs on on the heavy vehicles: a torn left wheel set (corners
// 0+2, the left side, both axles) of a tractor unit (alone, or with a trailer), and of the
// trailer, upright and rolled; 844x390 (and 390x844 with SIZES=1).
// CHECK_PORT=8180 node tools/scratch/_stubrigs_shots.mjs <outdir>
// RIGS=scanyah-r450:curtain:tractor,scanyah-r450:box:trailer  (car:trailer:which, which = tractor
// or trailer: the body whose wheels are torn), POSES=up:0,side:1.57,roof:3.14, ZOOM=3, TEAR=0.15,
// CORNERS=0+2 (trailer: 2+3 as given)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/stubrigs';
mkdirSync(out, { recursive: true });
const RIGS = (process.env.RIGS || 'scanyah-r450:curtain:tractor,scanyah-r450:curtain:trailer')
  .split(',').map((r) => r.split(':'));
const POSES = (process.env.POSES || 'up:0,side:1.57,roof:3.14').split(',')
  .map((p) => [p.split(':')[0], Number(p.split(':')[1])]);
const SIZE = Number(process.env.TEAR || 0.15), ZOOM = Number(process.env.ZOOM || 3);
const SIZES = process.env.SIZES ? [[844, 390], [390, 844]] : [[844, 390]];
const srv = await startServer(); const browser = await launchBrowser();
for (const [W, H] of SIZES) for (const [label, query] of [['off', ''], ['on', '&stubtuck=1']]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H },
    deviceScaleFactor: Number(process.env.DPR || 2) })).newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
  await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
  for (const [carId, trailer, which] of RIGS) for (const [pose, phi] of POSES) {
    await page.evaluate(async ([id, choice, which, zoom, phi, size, corners]) => {
      const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
      const db = await import('/src/world/debris.ts');
      const stale = !st.game.car || st.game.car.spec.id !== id
        || (st.game.car.trailerChoice ?? 'none') !== choice;
      if (stale) {
        st.shared.started = true;
        window.__game.launch('test-track', id, { ai: 0, time: 12, trailer: choice });
        await new Promise((r) => setTimeout(r, 3500));
      }
      st.shared.paused = true;
      const car = st.game.car; car.vx = car.vy = 0; car.heading = Number(window.__heading ?? Math.PI);
      const rig = car.trailer;
      if (rig) { rig.vx = rig.vy = 0; }
      window.__game.renderer.debugZoom(zoom);
      for (const body of [car, rig]) {
        if (!body) continue;
        dm.damageInit(body);
        body.wheelOff = [false, false, false, false]; body.suspOff = [0, 0, 0, 0];
        body.tearSize = [0, 0, 0, 0]; body.dmg = [0, 0, 0, 0]; body.roll = null;
      }
      const target = which === 'trailer' ? rig : car;
      for (const corner of corners) {
        target.dmg[corner] = 1; target.wheelOff[corner] = true; db.wheelBits(target, corner, size);
        target.wheelOff[corner] = true;
      }
      // (the sim steps the rig a moment, so the trailer is drawn as torn, then holds still)
      st.shared.paused = false;
      await new Promise((r) => setTimeout(r, 400));
      car.vx = car.vy = 0; if (rig) rig.vx = rig.vy = 0;
      st.shared.paused = true;
      target.roll = phi ? { phase: 'rolling', phi, w: 0, still: 0 } : null;
    }, [carId, trailer, which, ZOOM, phi, SIZE,
      (process.env.CORNERS || (which === 'trailer' ? '2' : '0+2')).split('+').map(Number)]);
    await page.waitForTimeout(Number(process.env.WAIT || 600));
    const clip = process.env.CLIP ? (([x, y, w, h]) => ({ x, y, width: w, height: h }))(process.env.CLIP.split(",").map(Number)) : undefined;
    await page.screenshot({ path: `${out}/${W}x${H}-${label}-${carId}-${trailer}-${which}-${pose}.png`, clip });
  }
  await page.context().close();
}
await browser.close(); srv.stop();
