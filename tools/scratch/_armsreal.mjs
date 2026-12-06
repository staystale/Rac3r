// real crashes (damage.ts hit) until a front-right wheel tears off: its flags, then photos of it.
// node tools/scratch/_armsreal.mjs <tag> [cars]    (tools/scratch/out/<tag>-real-<car>-<W>x<H>.png)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const tag = process.argv[2] || 'before';
const CARS = (process.argv[3] || 'hatch-rwd,aerial-atomm,f2-rwd,estate-4x4').split(',');
mkdirSync('tools/scratch/out', { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
for (const [W, H] of [[844, 390], [390, 844]]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1&skip=world,ground');
  await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
  for (const carId of CARS) {
    const info = await p.evaluate(async (carId) => {
      const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
      st.shared.started = true; window.__game.launch('thruston', carId, { ai: 0 });
      await new Promise(r => setTimeout(r, 4500));
      st.shared.paused = true;
      const car = st.game.car; car.x = 0; car.y = 0; car.vx = car.vy = 0; car.heading = 0;
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const tries = [];
      for (let i = 0; i < 40 && !(car.wheelOff && car.wheelOff[1]); i++) {
        car.vx = 0; car.vy = 0;
        dm.hit(car, 9, 14, 1 / 120, rnd);
        tries.push(i);
      }
      window.__game.renderer.debugZoom(9);
      return JSON.stringify({ hits: tries.length, wheelOff: car.wheelOff, suspOff: car.suspOff, dmg: car.dmg && car.dmg.map(v => +v.toFixed(2)) });
    }, carId);
    await p.waitForTimeout(700);
    // the front right corner (+y, the screen's bottom at heading 0), clipped round
    const at = await p.evaluate(async () => {
      const st = await import('/src/game/state.ts'), rc = await import('/src/render/cars.ts');
      const bounds = window.__game.renderer.viewBounds, ppm = window.innerWidth / (bounds[2] - bounds[0]);
      const spec = rc.drawnSpec(st.game.car.spec);
      return { x: window.innerWidth / 2 + spec.lf * ppm, y: window.innerHeight / 2 + (spec.trackWidth || 1.5) / 2 * ppm };
    });
    const clip = { x: Math.max(0, Math.round(at.x - 140)), y: Math.max(0, Math.round(at.y - 110)), width: 280, height: 220 };
    clip.width = Math.min(clip.width, W - clip.x); clip.height = Math.min(clip.height, H - clip.y);
    await p.screenshot({ path: `tools/scratch/out/${tag}-real-${carId}-${W}x${H}.png`, clip });
    console.log(W + 'x' + H, carId, info);
  }
  await p.context().close();
}
await b.close(); srv.stop();
