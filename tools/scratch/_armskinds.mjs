// _armskinds.mjs - the arms of every kind in the traffic mix, torn by real damage.ts hit()s
// (hard, from the front corner) then drawn upright and rolled, dsf 3. Logs per car its spec kind,
// dmg, wheelOff, suspOff, tearSize, bits flags and the draw bend numbers.
// CARS env list. node tools/scratch/_armskinds.mjs [outdir]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/armskinds';
mkdirSync(out, { recursive: true });
const CARS = (process.env.CARS || 'hatch-fwd,saloon-rwd,estate-4x4,mini-fwd,hatch-rwd,muscle-rwd,transfit-van,transfit-lwb,defunder-110,routemonster,skool-bus,tesla-m3,scanyah-r450').split(',');
const W = 844, H = 390, PHIS = (process.env.PHIS || '0,2.4').split(',').map(Number);
const SPEED = Number(process.env.SPEED || 16);
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3 })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + (process.env.QUERY || ''));
await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
for (const carId of CARS) {
  const log = await page.evaluate(async ([id, speed, zoom, angleText]) => {
    const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
    const bits = await import('/src/carbits.ts'), cc = await import('/src/render/carcorners.ts');
    st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12 });
    await new Promise((r) => setTimeout(r, 3500));
    st.shared.paused = true;
    const car = st.game.car; car.vx = car.vy = 0; car.heading = Math.PI; car.roll = null;
    window.__game.renderer.debugZoom(zoom);
    dm.damageInit(car);
    let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const angles = JSON.parse(angleText);
    let hits = 0;
    for (const a of angles) {
      const v0x = Math.cos(car.heading + a) * speed, v0y = Math.sin(car.heading + a) * speed;
      car.vx = 0; car.vy = 0; dm.hit(car, v0x, v0y, 1 / 120, rnd); hits++;
      if (car.wheelOff.filter(Boolean).length >= 2) break;
    }
    car.vx = car.vy = 0;
    const b = bits.bitsOf(String(car.spec.id));
    return { id, kind: car.spec.kind, mass: car.spec.mass, drive: car.spec.drive, hits,
      dmg: car.dmg.map((v) => +v.toFixed(2)), wheelOff: car.wheelOff, suspOff: car.suspOff,
      tearSize: (car.tearSize || []).map((v) => +(v || 0).toFixed(2)),
      kinkPx: car.dmg.map((v) => cc.armKinkPx(v)),
      bendShare: (car.tearSize || [0, 0, 0, 0]).map((v) => +cc.armBendShare(v || 0).toFixed(2)),
      towed: !!b.towed, inboard: !!b.inboardSprings, trailer: !!car.trailer };
  }, [carId, SPEED, Number(process.env.ZOOM || 4), process.env.ANGLES || '[0.5,-0.5,0.9,-0.9,0.2,-0.2,0.5,-0.5]']);
  console.log(JSON.stringify(log));
  for (const phi of PHIS) {
    await page.evaluate((phi) => {
      import('/src/game/state.ts').then((st) => {
        st.game.car.roll = phi ? { phase: 'rolling', phi, w: 0, still: 0 } : null;
      });
    }, phi);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/${carId}-p${phi}.png`, clip: { x: 0, y: 0, width: 844, height: 390 } });
  }
}
await browser.close(); srv.stop();
