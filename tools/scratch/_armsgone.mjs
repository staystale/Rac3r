// a torn corner TODAY (no switch) vs ?armsgone=1, at 844x390 and 390x844: a wheel torn with its
// arms kept, a strut only thrown, everything thrown, and a big tear (the frame rail bent, both
// options, 25 and 40 degrees). The page's other elements are hidden so the corner shows; each shot
// is clipped round the front right (+y) corner. Also the underside picture of the same corners.
// node tools/scratch/_armsgone.mjs [outdir]   (default tools/scratch/out/armsgone, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/armsgone';
mkdirSync(out, { recursive: true });
const CARS = ['hatch-rwd', 'estate-4x4', 'aerial-atomm'];
// [name, suspOff bits, tearing hit's size, rail bend degrees]
const CASES = [['keep', 0, 0.3, 25], ['strut', 1, 0.4, 25], ['allgone', 15, 0.6, 25],
  ['bend25', 15, 1, 25], ['bend40', 15, 1, 40]];
const srv = await startServer(); const b = await launchBrowser();
for (const [W, H] of [[844, 390], [390, 844]]) {
  for (const [label, query] of [['today', ''], ['on', '&armsgone=1']]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1&skip=world,ground' + query);
    await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
    for (const carId of CARS) {
      await p.evaluate(async (carId) => {
        const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
        st.shared.started = true; window.__game.launch('thruston', carId, { ai: 0 });
        await new Promise(r => setTimeout(r, 4000));
        st.shared.paused = true;
        const car = st.game.car; car.x = 0; car.y = 0; car.vx = car.vy = 0; car.heading = Math.PI;
        dm.damageInit(car);
        window.__game.renderer.debugZoom(8);
        // (nothing but the canvases)
        const hide = document.createElement('style');
        hide.textContent = 'body * { visibility: hidden !important } canvas { visibility: visible !important }';
        document.head.appendChild(hide);
        // (the body and its shadow not drawn - the sprites are canvases of car size - so the torn
        // corner's parts show on their own, as under the body)
        const drawn = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (img, ...rest) {
          if (img instanceof HTMLCanvasElement && img.width > 30 && img.width < 400) return undefined;
          return drawn.call(this, img, ...rest);
        };
      }, carId);
      for (const [name, bits, size, deg] of CASES) {
        const at = await p.evaluate(async ([bits, size, deg]) => {
          const st = await import('/src/game/state.ts'), rc = await import('/src/render/cars.ts');
          const cc = await import('/src/render/carcorners.ts'), car = st.game.car;
          cc.tuneRailBend(deg);
          car.wheelOff = [false, true, false, true]; car.suspOff = [0, bits, 0, bits];
          car.tearSize = [0, size, 0, size];
          const bounds = window.__game.renderer.viewBounds, ppm = innerWidth / (bounds[2] - bounds[0]);
          const spec = rc.drawnSpec(car.spec);
          // (heading 180: the car points left, its +y side is the screen's top)
          return { x: innerWidth / 2 - spec.lf * ppm, y: innerHeight / 2 - (spec.trackWidth || 1.5) / 2 * ppm };
        }, [bits, size, deg]);
        await p.waitForTimeout(500);
        const clip = { x: Math.max(0, Math.round(at.x - 60)), y: Math.max(0, Math.round(at.y - 50)), width: 120, height: 100 };
        clip.width = Math.min(clip.width, W - clip.x); clip.height = Math.min(clip.height, H - clip.y);
        await p.screenshot({ path: `${out}/${label}-${carId}-${name}-${W}x${H}.png`, clip });
        if (name === 'allgone' && carId === 'estate-4x4') await p.screenshot({ path: `${out}/${label}-whole-${W}x${H}.png` });
      }
    }
    // the underside of the same corners (once per size and switch state)
    if (W === 844) {
      const under = await p.evaluate(async () => {
        const rc = await import('/src/render/cars.ts'), cp = await import('/src/render/carprofile.ts');
        const veh = await import('/src/vehicle.ts'), cc = await import('/src/render/carcorners.ts');
        const spec = rc.drawnSpec(veh.makeCar('estate-4x4').spec), res = {};
        for (const [name, bits, size, deg] of [['keep', 0, 0.3, 25], ['allgone', 15, 0.6, 25], ['bend40', 15, 1, 40]]) {
          cc.tuneRailBend(deg);
          const pic = cp.paintUnderProfile(spec, 30, { wheelOff: [false, true, false, true], suspOff: [0, bits, 0, bits], tearSize: [0, size, 0, size] });
          const cv = document.createElement('canvas'); cv.width = pic.img.width; cv.height = pic.img.height;
          cv.getContext('2d').putImageData(pic.img, 0, 0);
          res[name] = cv.toDataURL('image/png');
        }
        return res;
      });
      for (const [name, url] of Object.entries(under)) {
        writeFileSync(`${out}/${label}-under-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
      }
    }
    await p.context().close();
  }
}
await b.close(); srv.stop();
