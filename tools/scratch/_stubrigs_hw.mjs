// _stubrigs_hw.mjs - the owner's scene: a lorry at rest on the highway, its LEFT wheels torn off
// (tractor corners 0+2 and the trailer's rear axles' left side: wheelOff + wheelBits at the hit's
// size, as damage.ts hardHitCorners does), the sim running a moment (the bits are thrown), then
// held. Pictures at 844x390 (the whole view and a close crop), upright or rolled.
// CHECK_PORT=8180 [RAC3R_QUERY=stubtuck=1] node tools/scratch/_stubrigs_hw.mjs <out prefix>
// TRAILER=curtain TEAR=0.7 ROLL=0 (phi: 1.57 side, 3.14 roof) ROAD=motorway SIDE=-1 (-1 left)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const prefix = process.argv[2];
const E = process.env;
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 3 })).newPage();
page.on('console', (m) => { if (m.text().startsWith('DBG')) console.log(m.text()); });
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const info = await page.evaluate(async (opt) => {
  const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
  const db = await import('/src/world/debris.ts');
  st.shared.started = true;
  window.__game.launch('highway', opt.tractor, { ai: 0, traffic: 0, road: opt.road,
    trailer: opt.trailer });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(4000);
  const car = st.game.car, rig = car.trailer;
  // HITS: the real damage path - a sideways velocity change on each body, as a wall on the left
  // would give it (dm.hit), instead of tearing the wheels directly
  if (opt.hits > 0) {
    for (let n = 0; n < opt.hits; n++) for (const body of (opt.rigOnly ? [rig] : [car, rig])) {
      if (!body) continue;
      const cos = Math.cos(body.heading), sin = Math.sin(body.heading);
      dm.hit(body, body.vx + opt.dv * sin, body.vy - opt.dv * cos, 1 / 120, () => 0.01);
    }
    console.log("DBG", JSON.stringify([car.wheelOff, car.tearSize, car.suspOff, rig && rig.wheelOff, rig && rig.tearSize, rig && rig.suspOff]));
  }
  const left = opt.side < 0 ? [0, 2] : [1, 3];
  for (const body of [car, rig]) {
    if (!body) continue;
    dm.damageInit(body);
    if (opt.tear < 0 || opt.hits > 0) continue;
    for (const corner of body === rig ? left.filter((c) => c >= 2) : left) {
      body.dmg[corner] = 1; if (opt.crush) body.crushS[corner] = opt.crush; body.wheelOff[corner] = true; db.wheelBits(body, corner, opt.tear);
      body.wheelOff[corner] = true;
    }
    if (opt.roll) body.roll = { phase: 'rolling', phi: opt.roll, w: 0, still: 0 };
  }
  await wait(1200);
  car.vx = car.vy = 0; if (rig) rig.vx = rig.vy = 0;
  st.shared.paused = true;
  await wait(400);
  return { tractor: [car.x, car.y, car.heading], trailer: rig ? [rig.x, rig.y, rig.heading] : null };
}, { tractor: E.TRACTOR || 'scanyah-r450', trailer: E.TRAILER || 'curtain', road: E.ROAD || 'motorway',
  tear: Number(E.TEAR || 0.7), roll: Number(E.ROLL || 0), side: Number(E.SIDE || -1), hits: Number(E.HITS || 0), crush: Number(E.CRUSH || 0), rigOnly: !!E.RIGONLY, dv: Number(E.DV || 14) });
console.log(JSON.stringify(info));
await page.screenshot({ path: prefix + '.png' });
await browser.close(); srv.stop();
