// a torn-off wheel's corner as drawn: for each car, the corner with its wheel on, the wheel torn
// off with nothing else thrown, and torn off with everything thrown (strut, wishbone, drive
// shaft, track rod: world/debris.ts SUSP_*). Photos into tools/scratch/out/<tag>-<car>-<state>-
// <W>x<H>.png, zoomed on the car's front right (+y) and rear right corners.
// node tools/scratch/_armsshots.mjs <tag> [cars]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const tag = process.argv[2] || 'before';
const CARS = (process.argv[3] || 'hatch-rwd,saloon-rwd,estate-4x4,lambo-awd,aerial-atomm,f2-rwd').split(',');
mkdirSync('tools/scratch/out', { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
const STATES = [['on', 0, false], ['tornkeep', 0, true], ['tornall', 1 | 2 | 4 | 8, true]];
for (const [W, H] of [[844, 390], [390, 844]]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1&skip=world,ground');
  await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500);
  for (const carId of CARS) {
    await p.evaluate(async (carId) => {
      const st = await import('/src/game/state.ts');
      st.shared.started = true; window.__game.launch('thruston', carId, { ai: 0 });
      await new Promise(r => setTimeout(r, 4500));
      st.shared.paused = true;
      const car = st.game.car; car.x = 0; car.y = 0; car.vx = car.vy = 0; car.heading = 0;
      window.__game.renderer.debugZoom(3);
    }, carId);
    for (const [name, bits, torn] of STATES) {
      const info = await p.evaluate(async ([bits, torn]) => {
        const st = await import('/src/game/state.ts'), car = st.game.car;
        car.wheelOff = [false, torn, false, torn]; car.suspOff = [0, bits, 0, bits];
        return JSON.stringify({ wheelOff: car.wheelOff, suspOff: car.suspOff, drive: car.spec.drive });
      }, [bits, torn]);
      await p.waitForTimeout(600);
      await p.screenshot({ path: `tools/scratch/out/${tag}-${carId}-${name}-${W}x${H}.png` });
      if (name === 'tornall') console.log(W + 'x' + H, carId, info);
    }
  }
  await p.context().close();
}
await b.close(); srv.stop();
