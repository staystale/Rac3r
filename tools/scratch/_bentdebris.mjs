// _armsdebris.mjs - a big tear (wheelBits at SIZE) thrown by the sim; screenshot the car and the
// loose suspension pieces around it, upright and rolled (PHI). SIZE, PHI, ZOOM env.
// node tools/scratch/_armsdebris.mjs [outdir]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/armsdiag/debris';
mkdirSync(out, { recursive: true });
const [W, H] = (process.env.SZ || '844x390').split('x').map(Number), tag = process.env.TAG || 'a';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: W, height: H },
  deviceScaleFactor: 3 })).newPage();
page.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1&' + (process.env.OFF ? '' : '&bentarms=1'));
await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
for (const size of (process.env.SIZES || '0.9').split(',').map(Number)) {
  for (const phi of (process.env.PHIS || '0').split(',').map(Number)) {
    const log = await page.evaluate(async ([size, phi, zoom, carId]) => {
      const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
      const db = await import('/src/world/debris.ts');
      st.shared.started = true; window.__game.launch('test-track', carId, { ai: 0, time: 12 });
      await new Promise(r => setTimeout(r, 3500));
      const car = st.game.car; car.vx = car.vy = 0; dm.damageInit(car);
      window.__game.renderer.debugZoom(zoom);
      car.wheelOff[0] = true; db.wheelBits(car, 0, size);
      if (phi) car.roll = { phase: 'rolling', phi, w: 0, still: 0 };
      await new Promise(r => setTimeout(r, 1500));
      st.shared.paused = true;
      const bits = st.game.cones.list.filter(c => ['wishbone', 'strut', 'shaft', 'rod'].includes(c.kind))
        .map(c => `${c.kind}@${(c.x - car.x).toFixed(2)},${(c.y - car.y).toFixed(2)}`);
      return { tear: car.tearSize[0], susp: car.suspOff[0], off: car.wheelOff[0], bits };
    }, [size, phi, Number(process.env.ZOOM || 4), process.env.CAR || 'hatch-rwd']);
    console.log(tag, size, phi, JSON.stringify(log));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${tag}-${W}x${H}-s${size}-p${phi}.png`, clip: { x: Math.max(0, W / 2 - 150), y: 0, width: Math.min(300, W), height: Math.min(H, 260) } });
    await page.evaluate(async () => { (await import('/src/game/state.ts')).shared.paused = false; });
  }
}
await browser.close(); srv.stop();
