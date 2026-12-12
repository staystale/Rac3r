// _stubkink.mjs - ?stubkink off vs on: a torn front and rear corner of four cars, upright and
// rolled, dsf 3, then thrown arm / shaft / rod pieces at tear 0.1 and 0.8.
// node tools/scratch/_stubkink.mjs [outdir]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/stubkink';
mkdirSync(out, { recursive: true });
const CARS = [['hatch-fwd', 5], ['transfit-van', 4], ['routemonster', 2.6], ['scanyah-r450', 2.6]];
const W = 844, H = 390, SIZE = Number(process.env.TEAR || 0.15);
const srv = await startServer(); const browser = await launchBrowser();
for (const [label, query] of [['off', ''], ['on', '&stubkink=1']]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3 })).newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
  await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
  for (const [carId, zoom] of CARS) {
    for (const [name, corners] of [['front', [0]], ['rear', [2]]]) for (const phi of [0, 2.4]) {
      const log = await page.evaluate(async ([id, zoom, corners, phi, size]) => {
        const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
        const db = await import('/src/world/debris.ts');
        if (!st.game.car || st.game.car.spec.id !== id) {
          st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12 });
          await new Promise((r) => setTimeout(r, 3500));
        }
        st.shared.paused = true;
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
        return { susp: car.suspOff[corners[0]], tear: car.tearSize[corners[0]] };
      }, [carId, zoom, corners, phi, SIZE]);
      await page.waitForTimeout(600);
      console.log(label, carId, name, phi, JSON.stringify(log));

      await page.screenshot({ path: `${out}/${label}-${carId}-${name}-p${phi}.png` });
    }
  }
  // thrown pieces drawn as the game draws them, enlarged
  const info = await page.evaluate(async () => {
    const cp = await import('/src/render/carparts.ts'), st = await import('/src/game/state.ts');
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;inset:0;background:#555;z-index:99999;padding:10px;display:flex;flex-wrap:wrap;gap:16px;align-items:center';
    const spec = st.game.car.spec; let n = 0;
    for (const tear of [0.1, 0.8]) for (const kind of ['wishbone', 'shaft', 'rod']) {
      const bit = cp.drawnBit(spec, kind, 5, tear);
      if (!bit) continue;
      const copy = document.createElement('canvas'); copy.width = bit.width; copy.height = bit.height;
      copy.getContext('2d').drawImage(bit, 0, 0);
      copy.style.cssText = `width:${bit.width * 16}px;height:${bit.height * 16}px;image-rendering:pixelated;background:#777`;
      holder.appendChild(copy); n++;
    }
    document.body.appendChild(holder);
    return n;
  });
  console.log(label, 'pieces', info);
  await page.screenshot({ path: `${out}/${label}-pieces.png` });
  await page.context().close();
}
await browser.close(); srv.stop();
