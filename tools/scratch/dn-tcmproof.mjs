// dn-tcmproof.mjs - PROOF of the Test Centre mission engine (?tcmissions) in the real game: a
// scripted driver passes each mission; a crash, RESET, a cone, a touch, off-road, speed, overrun
// and time fail it; the end sheet names the reason; a retry works three times without leaks.
// CHECK_PORT=8194 node tools/scratch/dn-tcmproof.mjs <outdir> [scenario,...] [size WxH]
// (needs a browser slot; writes pictures to <outdir>, never in git)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const want = (process.argv[3] || '').split(',').filter(Boolean);
const size = (process.argv[4] || '844x390').split('x').map(Number);
const TRAFFIC = process.env.CJ_TRAFFIC !== '0';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--js-flags=--expose-gc'] });
const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] },
  isMobile: size[0] < size[1], hasTouch: size[0] < size[1] })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
const query = '?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tclicence=1&tcpark=1&parkedsys=1'
  + (TRAFFIC ? '&tctraffic=1' : '') + '&level=testcentre';
await page.goto(srv.url + '/' + query);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);

// the in-page driver: pure pursuit to a point or along the ring, with a speed profile
await page.evaluate(() => {
  const game = window.__game, wrap = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
  window.__cj = { plan: { kind: 'idle' }, log: { maxKmh: 0 } };
  const steerTo = (car, tx, ty) => clamp(1.6 * wrap(Math.atan2(ty - car.y, tx - car.x)
    - car.heading), -1, 1);
  const speedCtl = (car, vWant) => {
    const speed = Math.hypot(car.vx, car.vy);
    return { throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: clamp((speed - vWant) * 0.7, 0, 1) };
  };
  game.input.update = () => {
    const car = game.car, plan = window.__cj.plan, base = { steer: 0, throttle: 0, brake: 0,
      handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
    const speed = Math.hypot(car.vx, car.vy);
    window.__cj.log.maxKmh = Math.max(window.__cj.log.maxKmh, speed * 3.6);
    if (plan.kind === 'goto') {   // to a point; stopAt: brake to stop on it
      const dist = Math.hypot(plan.tx - car.x, plan.ty - car.y);
      const vWant = plan.stopAt ? Math.min(plan.v, Math.sqrt(2 * 1.6 * Math.max(0, dist - plan.margin))) : plan.v;
      const ctl = speedCtl(car, vWant);
      return { ...base, steer: steerTo(car, plan.tx, plan.ty), ...ctl,
        brake: plan.stopAt && dist < plan.margin + 0.2 ? 0.5 : ctl.brake };
    }
    if (plan.kind === 'hold') return { ...base, brake: 1, handbrake: 1 };
    if (plan.kind === 'floor') return { ...base, throttle: 1, steer: steerTo(car, car.x + Math.cos(plan.h) * 50,
      car.y + Math.sin(plan.h) * 50) };
    if (plan.kind === 'ring') {   // along the ring, keeping left, at most plan.v m/s
      const pts = game.level.subtrack.pts, count = pts.length;
      let best = 0, bestD = Infinity;
      for (let i = 0; i < count; i += 2) {
        const dd = (pts[i].x - car.x) ** 2 + (pts[i].y - car.y) ** 2;
        if (dd < bestD) { bestD = dd; best = i; }
      }
      const look = Math.round((6 + speed * 0.9) / 1.5);
      const at = pts[(best + look) % count], far = pts[(best + look * 3) % count];
      const kappa = Math.abs(wrap(Math.atan2(far.y - at.y, far.x - at.x) - Math.atan2(at.y - pts[best].y, at.x - pts[best].x)))
        / Math.max(1, Math.hypot(far.x - pts[best].x, far.y - pts[best].y) / 2);
      const vWant = Math.min(plan.v, kappa > 0.002 ? Math.sqrt(1.6 / kappa) : plan.v);
      const lane = -2.4;   // m to the left of the middle (negative: to the right: a clockwise corner cuts the inside)
      const tx = at.x + Math.sin(Math.atan2(at.ny, at.nx) + Math.PI / 2) * 0 + (at.y !== undefined ? at.ny * lane * 0 : 0);
      void tx;
      const left = { x: at.x + at.ny * lane, y: at.y - at.nx * lane };
      window.__cj.log.dist = pts[best].dist;
      const ids = (car.wheelSurf || []).map((one) => one && one.id);
      if (ids.some((one) => one !== 'tarmac')) (window.__cj.log.off = window.__cj.log.off || []).length < 6
        && window.__cj.log.off.push({ x: +car.x.toFixed(1), y: +car.y.toFixed(1), d: +pts[best].dist.toFixed(0), ids });
      return { ...base, steer: steerTo(car, left.x, left.y), ...speedCtl(car, vWant) };
    }
    return base;
  };
  window.__cj.set = (plan) => { window.__cj.plan = plan; };
});

const results = [];
const sheetText = () => page.evaluate(() => {
  const root = document.querySelector('#menu');
  return root && root.className !== 'gone' ? root.innerText.replace(/\s+/g, ' ').trim() : '';
});
async function launch(mission) {
  await page.evaluate((missionId) => {
    window.__cj.set({ kind: 'idle' });
    const root = document.querySelector('#menu');
    root.className = 'gone'; root.innerHTML = '';   // as the menu's button does before it launches
    window.__game.launch('testcentre', 'kiya-pickanto', { mission: missionId });
  }, mission);
  await page.waitForTimeout(2500);
}
async function waitSheet(maxS, tag) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxS * 1000) {
    const text = await sheetText();
    if (/PASSED|FAILED/.test(text)) return text;
    await page.waitForTimeout(250);
  }
  return '';
}
async function shot(name) { await page.screenshot({ path: `${outDir}/cs-${name}-${size.join('x')}.png` }); }
async function scenario(name, expectText, run, maxS = 60) {
  if (want.length && !want.includes(name)) return;
  const t0 = Date.now();
  const mission = name.startsWith('m1') ? 'tc1' : 'tc2';
  await launch(mission);
  await run();
  const text = await waitSheet(maxS, name);
  await page.waitForTimeout(500);
  if (/PASSED|FAILED/.test(text)) await shot(name);
  const ok = expectText.test(text);
  if (!ok) console.log('  log', JSON.stringify(await page.evaluate(() => window.__cj.log)));
  results.push({ name, ok, secs: Math.round((Date.now() - t0) / 1000), text: text.slice(0, 230) });
  console.log((ok ? 'OK   ' : 'FAIL ') + name + ' (' + Math.round((Date.now() - t0) / 1000) + ' s): ' + text.slice(0, 230));
}
const BOX = { x: -125, y: -100 };
const set = (plan) => page.evaluate((one) => window.__cj.set(one), plan);

await scenario('m1_pass', /PASSED/, () => set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 6, stopAt: true, margin: 0.4 }));
await scenario('m1_crash', /FAILED: YOU HIT SOMETHING/, () => set({ kind: 'goto', tx: -150, ty: -124, v: 8 }));
await scenario('m1_reset', /FAILED: YOU USED RESET/, async () => {
  await set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 5 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.__game.reset());
});
await scenario('m1_overrun', /FAILED: PAST THE END/, () => set({ kind: 'goto', tx: -95, ty: BOX.y, v: 5 }));
await scenario('m1_cone', /FAILED: YOU KNOCKED A CONE/, async () => {
  await set({ kind: 'goto', tx: -170, ty: BOX.y, v: 4 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const cone = window.__game.cones.list.find((one) => one.kind === 'cone'); cone.moved = true; cone.down = 1; });
});
// a brushed cone (moved, still standing, not shoved): the pass carries an advisory
await scenario('m1_brush', /PASSED, 1 ADVISORY.*A CONE BRUSHED/, async () => {
  await set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 6, stopAt: true, margin: 0.4 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const cone = window.__game.cones.list.find((one) => one.kind === 'cone'); cone.moved = true; });
});
// a light touch: a velocity change of 0.5 m/s through the damage hook's own count
await scenario('m1_touch', /PASSED, 1 ADVISORY.*A LIGHT TOUCH/, async () => {
  await set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 6, stopAt: true, margin: 0.4 });
  await page.waitForTimeout(2000);
  await page.evaluate(async () => { const car = window.__game.car; const dmg = await import('/src/damage.ts');
    const vx0 = car.vx + 0.5; dmg.hit(car, vx0, car.vy); });
});
// a car standing still at the start is hit (another car's doing): not a fail, an advisory
await scenario('m1_struck', /PASSED, 1 ADVISORY.*HIT WHILE STANDING STILL/, async () => {
  await page.waitForTimeout(500);
  await page.evaluate(async () => { const car = window.__game.car; const dmg = await import('/src/damage.ts');
    const vx0 = car.vx + 3; dmg.hit(car, vx0, car.vy); });
  await page.waitForTimeout(500);
  await set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 6, stopAt: true, margin: 0.4 });
});
// a nose a little over the stop line (0.3 m): an advisory, not a fail
await scenario('m1_nose', /PASSED, 1 ADVISORY.*NOSE OVER THE LINE/, () => set({ kind: 'goto', tx: BOX.x + 1.5, ty: BOX.y, v: 6, stopAt: true, margin: 0.02 }));
await scenario('m2_reset', /FAILED: YOU USED RESET/, async () => {
  await set({ kind: 'ring', v: 8 });
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.__game.reset());
});
await scenario('m2_speed', /FAILED: OVER THE SPEED LIMIT/, () => set({ kind: 'ring', v: 22 }));
// 31..34 mph: 14 m/s is 50 km/h (31 mph): the lap passes with the speed advisory
await scenario('m2_advise', /PASSED.*OVER 30 MPH/, () => set({ kind: 'ring', v: 14 }), 400);
await scenario('m2_road', /FAILED: OFF THE ROAD/, async () => {
  await set({ kind: 'goto', tx: -40, ty: -190, v: 3 });
});
await scenario('m2_touch', /FAILED: YOU HIT/, async () => {
  const target = await page.evaluate(() => {
    const game = window.__game, pts = game.level.subtrack.pts;
    let best = null, bestD = Infinity;
    for (const solid of game.level.solids) {
      if (solid.x < -80 || solid.x > 120 || solid.y > -150 || solid.y < -185) continue;
      let near = Infinity;
      for (let i = 0; i < pts.length; i += 4) near = Math.min(near, Math.hypot(pts[i].x - solid.x, pts[i].y - solid.y));
      if (near < bestD && solid.x > -60) { bestD = near; best = { x: solid.x, y: solid.y, near }; }
    }
    return best;
  });
  console.log('touch target', JSON.stringify(target));
  await set({ kind: 'ring', v: 10 });   // along the road, then straight at the solid from 14 m
  await page.waitForFunction((tx) => window.__game.car.x > tx - 14, target.x, { timeout: 60000 });
  await set({ kind: 'goto', tx: target.x, ty: target.y, v: 12 });
}, 90);
await scenario('m2_pass', /PASSED/, () => set({ kind: 'ring', v: 10 }), 400);

// the restart three times in a row, no leaks: pass mission 1, retry from the sheet, thrice
if (!want.length || want.includes('restart3')) {
  await launch('tc1');
  const rows = [];
  for (let round = 0; round < 4; round++) {
    await set({ kind: 'goto', tx: BOX.x, ty: BOX.y, v: 6, stopAt: true, margin: 0.4 });
    const text = await waitSheet(60, 'restart');
    const probe = await page.evaluate(async () => {
      const game = window.__game;
      if (window.gc) { window.gc(); await new Promise((resolve) => setTimeout(resolve, 200)); window.gc(); }
      return { heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e5) / 10 : null,
        cones: game.cones.list.length, traffic: game.traffic.cars.length, parked: game.traffic.parked.length,
        dom: document.querySelectorAll('*').length, ai: game.ai.length };
    });
    rows.push({ round, pass: /PASSED/.test(text), ...probe });
    if (round === 3) break;
    await page.waitForTimeout(800);
    await page.evaluate(() => { for (const b of document.querySelectorAll('#menu button')) if (/DO IT AGAIN|RETRY/.test(b.innerText)) b.click(); });
    await page.waitForTimeout(2500);
  }
  console.log('restart3 rows:\n' + rows.map((row) => JSON.stringify(row)).join('\n'));
  results.push({ name: 'restart3', ok: rows.every((row) => row.pass) && rows.every((row) => row.cones === rows[0].cones && row.dom === rows[0].dom) });
}
console.log('SUMMARY', results.map((one) => one.name + ':' + (one.ok ? 'ok' : 'FAIL')).join(' '));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
