// ci-park2shots.mjs - REVERSE AND PARALLEL PARKING IN THE REAL GAME (?tcpark ?tctraffic): a learner
// car is forced to park in one named bay of each kind and photographed at 844x390 and 390x844:
// stopped past the bay, half way backing in, and parked, plus the cars parked.
// node tools/scratch/ci-park2shots.mjs <outdir> [maxSecondsPerPark]   (CHECK_PORT=...; one slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2], limitS = +(process.argv[3] || 150);
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tctraffic=1&lplates=1&lroof=1&level=testcentre';
const TARGETS = { reverse: { lot: 'B', index: 5 }, parallel: { lot: 'P', index: 3 } };

async function open(size) {
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 })).newPage();
  const errors = [];
  // (the minimap is off for these pictures: it covers the corner the bay is in)
  await page.addInitScript(() => { for (let mode = 0; mode < 5; mode++) localStorage.setItem('rac3r.minimap.v2.' + mode, '0'); });
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + BASE);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(size[0] / 2, size[1] / 2);
  await page.waitForTimeout(2000);
  return { page, errors };
}

/** Forces the first ring learner to park in a named free bay, starting 70 m before its turn. */
const force = (page, target) => page.evaluate(async ({ lot, index }) => {
  const { pickBayFor } = await import('/src/ai/parkPick.ts');
  const { planCarOf } = await import('/src/ai/parkPlan.ts');
  const { parkStateOf } = await import('/src/ai/driverPark.ts');
  const { reset } = await import('/src/vehicle.ts');
  const game = window.__game, world = game.traffic.roamWorld(), level = game.level;
  world.possessAt = 1e9;
  const lc = world.cars.find((c) => c.host), ring = lc.host.main;
  const kind = lot === 'B' ? 'reverse' : 'parallel';
  const bays = level.bays.filter((b) => b.kind === kind && b.lot === lot && !b.carId);
  const at0 = Math.floor(ring.n * 0.5);
  let bay = null, pick = null;
  for (let i = 0; i < bays.length && !pick; i++) {
    bay = bays[(index + i) % bays.length];
    pick = pickBayFor(level, { pts: ring.pts, spacingM: ring.sp, at: at0 }, planCarOf(lc.car.spec), bay);
  }
  if (!pick) return { error: 'no pick' };
  const back = Math.ceil(70 / ring.sp);
  const start = ((pick.exitIdx - back) % ring.n + ring.n) % ring.n;
  const pt = ring.pts[start];
  reset(lc.car, pt.x, pt.y, pt.h);
  lc.car.vx = Math.cos(pt.h) * 8; lc.car.vy = Math.sin(pt.h) * 8;
  lc.at = start; lc.host.state.i = start;
  pick = pickBayFor(level, { pts: ring.pts, spacingM: ring.sp, at: start }, planCarOf(lc.car.spec), bay) || pick;
  const park = parkStateOf(lc.host);
  park.pick = pick; park.phase = 'brake'; park.attempts++; park.startedAt = lc.host.state.t; lc.car._parkBay = bay;
  return { bay: { x: bay.x, y: bay.y, h: bay.heading }, kind, side: pick.side };
}, target);

const state = (page) => page.evaluate(async () => {
  const { parkStateOf } = await import('/src/ai/driverPark.ts');
  const world = window.__game.traffic.roamWorld(), lc = world.cars.find((c) => c.host && parkStateOf(c.host).pick);
  if (!lc) return null;
  const park = parkStateOf(lc.host), car = lc.car;
  return { phase: park.phase, x: car.x, y: car.y, v: Math.hypot(car.vx, car.vy), frac: park.course ? park.course.at / Math.max(1, park.course.count - 1) : 0,
    bay: { x: park.pick.bay.x, y: park.pick.bay.y, h: park.pick.bay.heading } };
});

/**
 * Where the player's car stands so the view holds the whole move and the car is never in its way:
 * a parallel bay: on the kerb side, level with the middle of the move; a reverse bay: wide
 * screens, past the end of the aisle the learner stops at (it comes from the other end); tall
 * screens, behind the bay row.
 */
const standOf = (bay, kind, side, wide) => {
  const alongX = kind === 'reverse' ? Math.sin(bay.h) : Math.cos(bay.h);
  const alongY = kind === 'reverse' ? -Math.cos(bay.h) : Math.sin(bay.h);
  const stop = -side;
  if (kind === 'parallel') {
    // (across the road, in the lane nobody here drives)
    return [stop * alongX * 4 - Math.sin(bay.h) * 7.5, stop * alongY * 4 + Math.cos(bay.h) * 7.5];
  }
  if (wide) {
    return [stop * alongX * 15 + Math.cos(bay.h) * 6.05, stop * alongY * 15 + Math.sin(bay.h) * 6.05];
  }
  return [stop * alongX * 4 - Math.cos(bay.h) * 5, stop * alongY * 4 - Math.sin(bay.h) * 5];
};
const look = (page, x, y, offX, offY) => page.evaluate(([px, py]) => {
  const car = window.__game.car; car.x = px; car.y = py; car.vx = car.vy = 0; car.heading = 0; window.__game.renderer.snap(car);
}, [x + offX, y + offY]);

for (const size of [[844, 390], [390, 844]].filter((one) => !process.env.ONLY || process.env.ONLY.split(',').includes(one[0] + 'x' + one[1]))) {
  const tag = `${size[0]}x${size[1]}`;
  for (const kind of (process.env.KINDS || 'reverse,parallel').split(',')) {
    const { page, errors } = await open(size);
    const info = await force(page, TARGETS[kind]);
    console.log(tag, kind, JSON.stringify(info));
    if (info.error) { await page.context().close(); continue; }
    // the player's car stands 9 m off the bay on the side away from the aisle / road, out of the way
    const taken = new Set(); const t0 = Date.now();
    while (Date.now() - t0 < limitS * 1000 && taken.size < 3) {
      const st = await state(page);
      if (st) {
        const near = Math.hypot(st.x - st.bay.x, st.y - st.bay.y) < 30;
        let name = null;
        if (st.phase === 'backin' && st.frac < 0.12) name = '1-stopped';
        else if (st.phase === 'backin' && st.frac > 0.45 && st.frac < 0.65) name = '2-backing';
        else if (st.phase === 'stand' && st.v < 0.05) name = '3-parked';
        if (name && !taken.has(name)) {
          taken.add(name);
          const [offX, offY] = standOf(st.bay, kind, info.side, size[0] > size[1]);
          await look(page, st.bay.x, st.bay.y, offX, offY);
          await page.waitForTimeout(250);
          await page.screenshot({ path: `${out}/${tag}-${kind}-${name}.png` });
          console.log('shot', tag, kind, name, JSON.stringify({ x: +st.x.toFixed(1), y: +st.y.toFixed(1), frac: +st.frac.toFixed(2) }));
        }
      }
      await page.waitForTimeout(150);
    }
    console.log('seen', tag, kind, [...taken].join(','), 'page errors', errors.length);
    if (kind === 'parallel') {
      const st = await state(page);
      if (st) { const [offX, offY] = standOf(st.bay, 'parallel', info.side, size[0] > size[1]); await look(page, st.bay.x, st.bay.y, offX, offY); await page.waitForTimeout(250); await page.screenshot({ path: `${out}/${tag}-parallel-4-street.png` }); }
    }
    await page.context().close();
  }
  // the cars parked: a look at car park B and Park Street with their bay cars
  const { page, errors } = await open(size);
  for (const [name, x, y] of [['lotB', 56, -125], ['street', 100, 62]]) {
    await look(page, x, y, 0, 0);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${tag}-parked-${name}.png` });
  }
  console.log('parked views', tag, 'page errors', errors.length);
  await page.context().close();
}
await browser.close();
srv.stop();
