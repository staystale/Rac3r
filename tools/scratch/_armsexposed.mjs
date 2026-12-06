// a crushed FRONT with every wheel still on (the owner's phone shot: HUD wheels all there): the
// exposed corners' arms and shafts as drawn. node tools/scratch/_armsexposed.mjs <tag> [cars]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const tag = process.argv[2] || 'before';
const CARS = (process.argv[3] || 'estate-4x4,hatch-rwd,aerial-atomm').split(',');
mkdirSync('tools/scratch/out', { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1&skip=world,ground');
await p.mouse.click(420, 200); await p.waitForTimeout(500);
for (const carId of CARS) {
  for (const [name, crush] of [['clean', 0], ['crush05', 0.5], ['crush10', 1]]) {
    const info = await p.evaluate(async ([carId, crush]) => {
      const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
      st.shared.started = true; window.__game.launch('thruston', carId, { ai: 0 });
      await new Promise(r => setTimeout(r, 4000));
      st.shared.paused = true;
      const car = st.game.car; car.x = 0; car.y = 0; car.vx = car.vy = 0; car.heading = 0;
      dm.damageInit(car);
      car.dmg = [crush, crush, 0, 0]; car.crushL = [crush, crush, 0, 0]; car.crushS = [crush * 0.7, crush * 0.7, 0, 0];
      window.__game.renderer.debugZoom(5);
      return JSON.stringify({ wheelOff: car.wheelOff, suspOff: car.suspOff });
    }, [carId, crush]);
    await p.waitForTimeout(700);
    await p.screenshot({ path: `tools/scratch/out/${tag}-exposed-${carId}-${name}.png` });
    console.log(carId, name, info);
  }
}
await b.close(); srv.stop();
