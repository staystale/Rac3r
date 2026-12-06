// READABLE before / after pictures of a torn corner (?armsgone): daylight on the Test Track, the
// car drawn as the player sees it, the normal camera zoomed so the car is about half the screen,
// the front right wheel torn by wheelBits at a chosen hit size. One image per case: TODAY left,
// ?armsgone=1 right, labelled, the corner cropped and scaled up. Cases: arms kept (size 0.2),
// strut only thrown (0.4), everything thrown (0.7), a big tear (1.0) at 25 and at 40 degrees.
// node tools/scratch/_armsgone2.mjs [outdir]   (default tools/scratch/out/armsgone2, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/armsgone2';
mkdirSync(out, { recursive: true });
// [car, case name, hit size, rail bend degrees]
const CASES = [['hatch-rwd', 'keep', 0.2, 25], ['hatch-rwd', 'strut', 0.4, 25],
  ['hatch-rwd', 'allgone', 0.7, 25], ['hatch-rwd', 'bend25', 1, 25], ['hatch-rwd', 'bend40', 1, 40],
  ['f2-rwd', 'allgone', 0.7, 25], ['f2-rwd', 'bend40', 1, 40]];
const srv = await startServer(); const b = await launchBrowser();
const shots = {};
for (const [W, H] of [[844, 390], [390, 844]]) {
  for (const [label, query] of [['today', ''], ['on', '&armsgone=1']]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
    await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
    let lastCar = null;
    for (const [carId, name, size, deg] of CASES) {
      if (carId !== lastCar) {
        await p.evaluate(async ([carId, W, H]) => {
          const st = await import('/src/game/state.ts');
          st.shared.started = true;
          window.__game.launch('test-track', carId, { ai: 0, time: 12 });
          await new Promise(r => setTimeout(r, 4500));
          st.shared.paused = true;
          const car = st.game.car; car.vx = car.vy = 0;
          // landscape: the car points right; portrait: up
          car.heading = W > H ? 0 : -Math.PI / 2;
        }, [carId, W, H]);
        lastCar = carId;
      }
      const at = await p.evaluate(async ([size, deg, W, H]) => {
        const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
        const db = await import('/src/world/debris.ts'), cc = await import('/src/render/carcorners.ts');
        const rc = await import('/src/render/cars.ts'), car = st.game.car;
        dm.damageInit(car);
        cc.tuneRailBend(deg);
        // the front right (+y) wheel torn: the hit that throws what its size throws
        db.wheelBits(car, 1, size);
        car.wheelOff[1] = true;
        car.dmg[1] = 1; car.crushS[1] = 0.35; car.crushL[1] = 0.3;
        // the camera: the car about half the screen long, whatever the screen
        const target = (W > H ? W : H) * 0.5 / 4.2;
        for (let tries = 0; tries < 3; tries++) {
          const bounds = window.__game.renderer.viewBounds, ppm = (W > H ? W : H) / (W > H ? bounds[2] - bounds[0] : bounds[3] - bounds[1]);
          const zoom = (window.__game.renderer.pinnedZoom ?? 4) * target / ppm;
          window.__game.renderer.debugZoom(zoom); window.__game.renderer.pinnedZoom = zoom;
          await new Promise(r => setTimeout(r, 250));
        }
        const bounds = window.__game.renderer.viewBounds, ppm = W / (bounds[2] - bounds[0]);
        const spec = rc.drawnSpec(car.spec), half = (spec.trackWidth || 1.5) / 2;
        // the corner on the screen: forward lf, to the right half (landscape: down; portrait: right)
        return W > H ? { x: W / 2 + spec.lf * ppm, y: H / 2 + half * ppm, ppm }
          : { x: W / 2 + half * ppm, y: H / 2 - spec.lf * ppm, ppm };
      }, [size, deg, W, H]);
      await p.waitForTimeout(600);
      const box = Math.round(2.6 * at.ppm);
      const clip = { x: Math.max(0, Math.round(at.x - box / 2)), y: Math.max(0, Math.round(at.y - box / 2)), width: box, height: box };
      clip.width = Math.min(clip.width, W - clip.x); clip.height = Math.min(clip.height, H - clip.y);
      const buf = await p.screenshot({ clip });
      (shots[`${carId}-${name}-${W}x${H}`] ||= {})[label] = buf.toString('base64');
    }
    await p.context().close();
  }
}
// compose: title, TODAY | ON side by side, labelled
const page = await (await b.newContext()).newPage();
await page.goto('about:blank');
for (const [key, pair] of Object.entries(shots)) {
  const png = await page.evaluate(async ([key, left, right]) => {
    const load = (b64) => new Promise((res) => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/png;base64,' + b64; });
    const [one, two] = await Promise.all([load(left), load(right)]);
    const cv = document.createElement('canvas'), gap = 12, top = 56;
    cv.width = one.width + two.width + gap * 3; cv.height = Math.max(one.height, two.height) + top + gap;
    const g = cv.getContext('2d');
    g.fillStyle = '#16181d'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText(key, gap, 24);
    g.font = '20px sans-serif';
    g.fillStyle = '#9fd0ff'; g.fillText('TODAY', gap, 48);
    g.fillStyle = '#9fffb0'; g.fillText('?armsgone=1', one.width + gap * 2, 48);
    g.imageSmoothingEnabled = false;
    g.drawImage(one, gap, top); g.drawImage(two, one.width + gap * 2, top);
    return cv.toDataURL('image/png').split(',')[1];
  }, [key, pair.today, pair.on]);
  writeFileSync(`${out}/${key}.png`, Buffer.from(png, 'base64'));
}
console.log('wrote', Object.keys(shots).length, 'images to', out);
await b.close(); srv.stop();
