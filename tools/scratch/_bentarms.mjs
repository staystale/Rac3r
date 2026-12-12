// ?bentarms: the arms a torn wheel left on a closed car, switch off vs on, at 844x390 and 390x844,
// for each car, tearing hit sizes 0.35 (straight), 0.55 / 0.64 (bent), 0.8 (thrown); clipped round
// the front right corner; plus the underside picture of one car. suspOff as world/debris.ts
// suspensionOff would set it (strut from 0.3, wishbone from 0.65, shaft driven, rod front).
// node tools/scratch/_bentarms.mjs [outdir]   (default tools/scratch/out/bentarms, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/bentarms';
mkdirSync(out, { recursive: true });
const CARS = (process.env.CARS || 'sowber-c9,hatch-fwd,estate-4x4,vaxhaul-vivarro').split(',');
const SIZES = (process.env.SIZES || '0.2,0.35,0.55,0.64,0.8').split(',').map(Number);
const srv = await startServer(); const b = await launchBrowser();
const bitsFor = (spec, size) => (size >= 0.3 ? 1 : 0) | (size >= 0.65 ? 2 : 0)
  | ((spec.drive ?? 0) > 0 ? 4 : 0) | 8;
for (const [W, H] of [[844, 390], [390, 844]]) {
  for (const [label, query] of [['off', ''], ['on', '&bentarms=1']]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1&skip=world,ground&c9=1&vivarro=1' + query);
    await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
    for (const carId of CARS) {
      await p.evaluate(async (carId) => {
        const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
        st.shared.started = true; window.__game.launch('thruston', carId, { ai: 0 });
        await new Promise(r => setTimeout(r, 4000));
        st.shared.paused = true;
        const car = st.game.car; car.x = 0; car.y = 0; car.vx = car.vy = 0; car.heading = Math.PI;
        dm.damageInit(car);
        window.__game.renderer.debugZoom(innerWidth < innerHeight ? 4.5 : 8);
        const hide = document.createElement('style');
        hide.textContent = 'body * { visibility: hidden !important } canvas { visibility: visible !important }';
        document.head.appendChild(hide);
        const drawn = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (img, ...rest) {
          if (img instanceof HTMLCanvasElement && img.width > 30 && img.width < 400) return undefined;
          return drawn.call(this, img, ...rest);
        };
      }, carId);
      for (const size of SIZES) {
        const at = await p.evaluate(async ([size, bitsSrc]) => {
          const st = await import('/src/game/state.ts'), rc = await import('/src/render/cars.ts');
          const car = st.game.car, spec = rc.drawnSpec(car.spec);
          const bits = new Function('spec', 'size', 'return (' + bitsSrc + ')(spec, size)')(spec, size);
          car.wheelOff = [false, true, false, true]; car.suspOff = [0, bits, 0, bits];
          car.tearSize = [0, size, 0, size];
          const bounds = window.__game.renderer.viewBounds, ppm = innerWidth / (bounds[2] - bounds[0]);
          return { x: -bounds[0] * ppm - spec.lf * ppm, y: -bounds[1] * ppm - (spec.trackWidth || 1.5) / 2 * ppm, bits };
        }, [size, bitsFor.toString()]);
        await p.waitForTimeout(400);
        if (process.env.LOG) console.log(label, carId, size, W, "bits", at.bits);
        const clip = { x: Math.max(0, Math.round(at.x - 60)), y: Math.max(0, Math.round(at.y - 50)), width: 120, height: 100 };
        clip.x = Math.min(clip.x, W - clip.width); clip.y = Math.min(clip.y, H - clip.height);
        await p.screenshot({ path: `${out}/${label}-${carId}-${size}-${W}x${H}.png`, clip: { x: 0, y: 0, width: W, height: H } });
        if (process.env.WHOLE && size === Number(process.env.WHOLE)) await p.screenshot({ path: `${out}/whole-${label}-${carId}-${W}x${H}.png` });
      }
    }
    if (W === 844) {
      const under = await p.evaluate(async (carId) => {
        const rc = await import('/src/render/cars.ts'), cp = await import('/src/render/carprofile.ts');
        const veh = await import('/src/vehicle.ts');
        const spec = rc.drawnSpec(veh.makeCar(carId).spec), res = {};
        for (const [name, bits, size] of [['0.2', 13, 0.2], ['0.35', 13, 0.35], ['0.64', 13, 0.64], ['0.8', 15, 0.8]]) {
          const pic = cp.paintUnderProfile(spec, 30, { wheelOff: [false, true, false, true], suspOff: [0, bits, 0, bits], tearSize: [0, size, 0, size] });
          const cv = document.createElement('canvas'); cv.width = pic.img.width; cv.height = pic.img.height;
          cv.getContext('2d').putImageData(pic.img, 0, 0);
          res[name] = cv.toDataURL('image/png');
        }
        return res;
      }, CARS[2]);
      for (const [name, url] of Object.entries(under)) {
        writeFileSync(`${out}/${label}-under-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
      }
    }
    await p.context().close();
  }
}
await b.close(); srv.stop();
