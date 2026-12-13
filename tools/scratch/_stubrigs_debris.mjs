// _stubtuck_debris.mjs - where a torn wheel's thrown suspension bits (wishbone, shaft, rod, strut)
// start and come to rest relative to the car: closed car, hit sizes 0.7 / 0.9 / 1, upright and
// rolled on its side, at 0 / 30 / 60 km/h. Spawn: relative speed and angle to the car; rest: the
// distance of the piece's centre from the body edge (m, car frame: across beyond wid/2, along).
// CHECK_PORT=8186 RAC3R_QUERY=stubtuck=1 node tools/scratch/_stubtuck_debris.mjs [carId]
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const carId = process.argv[2] || 'hatch-fwd';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const rows = await page.evaluate(async ([id, corner]) => {
  const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
  const db = await import('/src/world/debris.ts');
  st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12 });
  await new Promise((r) => setTimeout(r, 3500));
  const car = st.game.car, out = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const BITS = new Set(['wishbone', 'shaft', 'rod', 'strut']);
  for (const rolled of [false]) for (const kmh of [0, 30, 90]) for (const size of [0.2, 0.5, 1]) {
    st.shared.paused = true; await wait(100);
    st.game.cones.list.length = 0;
    dm.damageInit(car);
    car.x = 0; car.y = 0; car.heading = 0; car.vy = 0; car.vx = kmh / 3.6; car.yawRate = 0;
    car.wheelOff = [false, false, false, false]; car.suspOff = [0, 0, 0, 0];
    car.tearSize = [0, 0, 0, 0]; car.dmg = [0, 0, 0, 0]; car.partSpawn = [];
    car.roll = rolled ? { phase: 'side', phi: Math.PI / 2, w: 0, still: 0 } : null;
    const x0 = car.x, y0 = car.y;
    const cn = corner; car.wheelOff[cn] = true; db.wheelBits(car, cn, size);
    st.shared.paused = false; await wait(120);
    const frame = () => {
      const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
      return st.game.cones.list.filter((o) => o.part && BITS.has(o.kind)).map((o) => {
        const dx = o.x - car.x, dy = o.y - car.y;
        return { kind: o.kind, along: dx * cos + dy * sin, across: -dx * sin + dy * cos,
          relSpeed: Math.hypot(o.vx - car.vx, o.vy - car.vy), relAng: ((o.ang - car.heading) % 6.2832).toFixed(2),
          spin: (o.spin || 0).toFixed(1) };
      });
    };
    const spawn = frame();
    await wait(5000);
    const rest = frame(), half = car.spec.wid / 2, hl = car.spec.len / 2;
    out.push({ rolled, kmh, size, hub: [car.spec.lf, (car.spec.trackWidth || 1.5) / 2], half, hl, carSpeed: Math.hypot(car.vx, car.vy).toFixed(1),
      spawn, rest });
  }
  return out;
}, [carId, Number(process.env.CORNER || 1)]);
for (const r of rows) {
  const fmt = (list) => list.map((p) => `${p.kind}(al ${p.along.toFixed(2)}, ac ${p.across.toFixed(2)}, rel ${p.relSpeed.toFixed(1)}, ang ${p.relAng}, spin ${p.spin})`).join(' ');
  console.log(`${r.rolled ? 'side ' : 'up   '} ${String(r.kmh).padStart(2)} km/h hit ${r.size}  body half ${r.half.toFixed(2)} hub ${r.hub.map((n) => n.toFixed(2))} carNow ${r.carSpeed}`);
  console.log('   spawn:', fmt(r.spawn)); console.log('   rest :', fmt(r.rest));
}
await browser.close(); srv.stop();
