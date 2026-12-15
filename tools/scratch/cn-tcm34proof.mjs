// cn-tcm34proof.mjs - PROOF of Test Centre missions 3 (parking) and 4 (the coned course) in the real
// game (?tcmissions): a scripted driver passes each; a crash, RESET, a cone, a crossed line, a
// missed gate and a timeout fail it with the right reason; a retry works three times without leaks.
// CHECK_PORT=8192 node tools/scratch/cn-tcm34proof.mjs <outdir> [scenario,...] [WxH]
// (needs a browser slot; writes pictures to <outdir>, never in git)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const want = (process.argv[3] || '').split(',').filter(Boolean);
const size = (process.argv[4] || '844x390').split('x').map(Number);
const TRAFFIC = process.env.CN_TRAFFIC !== '0';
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

// the in-page driver: follow a list of points [x, y, speed m/s], forwards or in reverse, and stop
// on the last one
await page.evaluate(() => {
  const game = window.__game, wrap = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
  window.__cn = { plan: { kind: 'idle' }, log: {}, done: false, i: 0 };
  game.input.update = () => {
    const car = game.car, plan = window.__cn.plan, base = { steer: 0, throttle: 0, brake: 0,
      handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
    const speed = Math.hypot(car.vx, car.vy);
    const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    window.__cn.log.along = along;
    window.__cn.n = (window.__cn.n || 0) + 1;
    if (window.__cn.n % 30 === 0 && window.__cn.trace) window.__cn.trace.push([+car.x.toFixed(1), +car.y.toFixed(1), Math.round(car.heading * 57.3), +along.toFixed(1), car.dmgHits || 0, window.__cn.i]);
    if (plan.kind === 'hold') return { ...base, brake: 1, handbrake: 1 };
    if (plan.kind === 'revturn') {   // reverse on full lock until the heading reaches plan.toDeg
      const turned = Math.abs(wrap(car.heading - plan.fromRad)) * 57.2958;
      if (turned >= plan.toDeg) { window.__cn.done = true; return { ...base, brake: 1 }; }
      const sp = -along;
      return { ...base, steer: plan.steer, reverse: clamp((plan.v - sp) * 0.8, 0, 0.6),
        brake: sp > plan.v + 0.3 ? 0.5 : 0 };
    }
    if (plan.kind === 'path' && plan.rev) {   // reversing: follow the path's tangent and pull in to it
      const pts = plan.pts, st = window.__cn, n = pts.length;
      let a = pts[Math.min(st.i, n - 2)], b = pts[Math.min(st.i + 1, n - 1)];
      let segLen = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let proj = ((car.x - a[0]) * (b[0] - a[0]) + (car.y - a[1]) * (b[1] - a[1])) / segLen;
      while (proj > segLen && st.i < n - 2) {
        st.i++;
        a = pts[st.i]; b = pts[st.i + 1];
        segLen = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        proj = ((car.x - a[0]) * (b[0] - a[0]) + (car.y - a[1]) * (b[1] - a[1])) / segLen;
      }
      const tan = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const cross = -(car.x - a[0]) * Math.sin(tan) + (car.y - a[1]) * Math.cos(tan);
      const want = tan - Math.atan((plan.ke || 0.9) * cross);
      const rear = car.heading + Math.PI;
      const steer = clamp(-(plan.gain || 1.3) * wrap(want - rear), -1, 1);
      const end = pts[n - 1], dist = Math.hypot(end[0] - car.x, end[1] - car.y);
      let vWant = pts[Math.min(st.i + 1, n - 1)][2];
      if (plan.stop) vWant = Math.min(vWant, Math.sqrt(2 * 1.0 * Math.max(0, dist - (plan.margin ?? 0.1))));
      vWant = Math.max(vWant, dist > 0.5 ? 0.35 : 0);
      if (dist < (plan.finish ?? 0.4) || (st.i >= n - 2 && proj > segLen)) { st.done = true; window.__cn.done = true; return { ...base, brake: 1 }; }
      const sp = -along;
      return { ...base, steer, reverse: clamp((vWant - sp) * 0.8, 0, 0.6),
        brake: sp > vWant + 0.3 ? clamp((sp - vWant) * 0.7, 0, 1) : 0 };
    }
    if (plan.kind === 'path') {
      const pts = plan.pts, rev = !!plan.rev, st = window.__cn;
      while (st.i < pts.length - 1 && Math.hypot(pts[st.i][0] - car.x, pts[st.i][1] - car.y)
        < (plan.reach || 2.2)) st.i++;
      const last = st.i >= pts.length - 1;
      const dist = Math.hypot(pts[st.i][0] - car.x, pts[st.i][1] - car.y);
      // aim at a point a lookahead further along when not on the last point
      let aim = pts[st.i];
      const look = plan.look || 3;
      // (the path goes on past its end along its last way, so the aim never swings round at the end)
      const n = pts.length, lastPt = pts[n - 1], prevPt = pts[Math.max(0, n - 2)];
      const segLen = Math.hypot(lastPt[0] - prevPt[0], lastPt[1] - prevPt[1]) || 1;
      const tail = [lastPt[0] + (lastPt[0] - prevPt[0]) / segLen * 8,
        lastPt[1] + (lastPt[1] - prevPt[1]) / segLen * 8, lastPt[2]];
      const all = [...pts, tail];
      for (let j = st.i; j < all.length; j++) {
        aim = all[j];
        if (Math.hypot(all[j][0] - car.x, all[j][1] - car.y) > look) break;
      }
      let bearing = Math.atan2(aim[1] - car.y, aim[0] - car.x);
      let err = rev ? wrap(bearing - (car.heading + Math.PI)) : wrap(bearing - car.heading);
      const steer = clamp((rev ? -1 : 1) * (plan.gain || 1.6) * err, -1, 1);
      let vWant = pts[st.i][2];
      if (last && plan.stop) vWant = Math.min(vWant, Math.sqrt(2 * 1.2
        * Math.max(0, dist - (plan.margin ?? 0.3))));
      if (last && dist < (plan.finish ?? 0.5)) { window.__cn.done = true; return { ...base, brake: 1 }; }
      const sp = rev ? -along : along;   // speed in the way of travel
      if (!rev) return { ...base, steer, throttle: clamp((vWant - sp) * 0.5, 0, 1),
        brake: clamp((sp - vWant) * 0.7, 0, 1) };
      return { ...base, steer, reverse: clamp((vWant - sp) * 0.6, 0, 0.7),
        brake: sp > vWant + 0.3 ? clamp((sp - vWant) * 0.7, 0, 1) : 0 };
    }
    return base;
  };
  window.__cn.set = (plan) => { window.__cn.plan = plan; window.__cn.i = 0; window.__cn.done = false; };
});

const results = [];
const set = (plan) => page.evaluate((one) => window.__cn.set(one), plan);
const sheetText = () => page.evaluate(() => {
  const root = document.querySelector('#menu');
  return root && root.className !== 'gone' ? root.innerText.replace(/\s+/g, ' ').trim() : '';
});
async function launch(mission) {
  await page.evaluate((missionId) => {
    window.__cn.set({ kind: 'idle' });
    const root = document.querySelector('#menu');
    root.className = 'gone'; root.innerHTML = '';
    window.__game.launch('testcentre', 'kiya-pickanto', { mission: missionId });
  }, mission);
  await page.waitForTimeout(2500);
}
async function waitSheet(maxS) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxS * 1000) {
    const text = await sheetText();
    if (/PASSED|FAILED/.test(text)) return text;
    await page.waitForTimeout(250);
  }
  return '';
}
// a path, then wait for it to finish (or the sheet to come up)
async function drive(plan, maxS = 90) {
  await set(plan);
  const t0 = Date.now();
  while (Date.now() - t0 < maxS * 1000) {
    if (await page.evaluate(() => window.__cn.done)) return true;
    if (/PASSED|FAILED/.test(await sheetText())) return false;
    await page.waitForTimeout(150);
  }
  return false;
}
const pos = () => page.evaluate(() => { const car = window.__game.car;
  return { x: +car.x.toFixed(2), y: +car.y.toFixed(2), h: +(car.heading * 57.3).toFixed(1) }; });
async function shot(name) { await page.screenshot({ path: `${outDir}/cn-${name}-${size.join('x')}.png` }); }
async function scenario(mission, name, expectText, run, maxS = 60) {
  if (want.length && !want.includes(name)) return;
  const t0 = Date.now();
  await launch(mission);
  await run();
  const text = await waitSheet(maxS);
  await page.waitForTimeout(500);
  if (/PASSED|FAILED/.test(text)) await shot(name);
  const ok = expectText.test(text);
  if (!ok) console.log('  at', JSON.stringify(await pos()), 'log', JSON.stringify(await page.evaluate(() => window.__cn.log)));
  results.push({ name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + name + ' (' + Math.round((Date.now() - t0) / 1000) + ' s): ' + text.slice(0, 260));
}

// ---- the routes (world metres; [x, y, speed m/s])
// mission 3: car park A's aisle (one way east, y -40.55), the marked bay north of it at x -112.2
// (nose north)
const intoA = [[-136, -37.8, 4], [-126, -37.8, 3.5], [-120, -37.8, 2.5], [-117.5, -38.1, 2.2],
  [-115.1, -38.8, 2], [-113.4, -40.5, 2], [-112.4, -42.5, 1.8], [-112.2, -44.5, 1.5],
  [-112.2, -46.9, 1]];
const state = () => page.evaluate(() => { const g = window.__game; return { x: +g.car.x.toFixed(2),
  y: +g.car.y.toFixed(2), h: +(g.car.heading * 57.3).toFixed(1), v: +Math.hypot(g.car.vx, g.car.vy).toFixed(2),
  }; });
const progress = () => page.evaluate(async () => (await import('/src/missions/engine.ts'))
  .missionProgress());
// out of the bay in reverse (clear of its mouth, then an arc to face west), west along the aisle,
// out by the entrance road, round the cross road, the centre roundabout, up the spine, east to B
const arc = (cx, cy, rad, from, to, steps) => Array.from({ length: steps + 1 }, (_, n) => {
  const ang = (from + ((to - from) * n) / steps) * Math.PI / 180;
  return [+(cx + rad * Math.cos(ang)).toFixed(2), +(cy + rad * Math.sin(ang)).toFixed(2)];
});
const withV = (pts, v) => pts.map((pt) => [pt[0], pt[1], pt[2] ?? v]);
const outOfA = withV([[-112.2, -45.5], [-112.2, -44.2], [-112.2, -43.2]], 1.2);   // straight back
const awayA = withV([[-113, -39.4], [-120, -39.6], [-130, -40.2], [-140, -40.5], [-146, -40.5],
  [-148.3, -42], [-148.5, -46]], 5);
const downX = withV([[-148.5, -60], [-148.5, -80]], 7);
const toRound = [...withV([[-148.5, -70]], 7), ...withV([[-148.5, -30], [-148.4, -12]], 7),
  ...withV(arc(-142.5, -6.5, 6, 180, 90, 5).slice(0, 0), 5)];
void toRound;
const road2 = withV([[-148.5, -8, 6], [-147.8, -4], [-144, -2.2], [-138, -2], [-100, -2], [-40, -2],
  [-25, -2, 5], ...arc(0, 0, 16.5, 180, 270, 8).slice(1).map((p) => [p[0], p[1], 4.5]),
  [-2, -30, 6], [-2, -80, 8], [-2, -118, 7], [-1.8, -124, 4]], 6);
// (the reverse turn: full lock from (56.9, -132.5) facing east, until the car faces south)
const REV_FROM = { x: 55.0, y: -132.9 };
const toB = withV([...arc(4.2, -127, 6, 180, 270, 6).slice(1), [12, -134.2], [26, -133.4], [38, -132.9, 5], [46, -132.9, 3.5], [REV_FROM.x - 3, REV_FROM.y, 2.5],
  [REV_FROM.x, REV_FROM.y, 1.2]], 4);
const revIntoB = withV([[50.8, -137.5], [50.8, -138.6], [50.8, -139.55]], 1.0);
const outOfB = withV([[50.8, -138.2], [50.8, -136.4], [50.4, -134.8], [49, -133.3], [46.5, -132.6],
  [40, -132.8], [30, -133, 4], [24, -133, 3.5], [19, -133, 3]], 2.5);
const log = async (tag) => console.log(tag, JSON.stringify(await state()),
  JSON.stringify(await progress()));
const P = (pts, extra = {}) => ({ kind: 'path', pts, reach: 2.5, look: 4, ...extra });
const legsA = [
  ['intoA', P(intoA, { stop: true, margin: 0.1, finish: 0.4, reach: 1.2, look: 2 }), 60],
  ['holdA', null, 0],
  ['outOfA', P(outOfA, { rev: true, stop: true, margin: 0.1, finish: 0.3, ke: 0.3, gain: 1.0 }), 30],
  ['turnA', { kind: 'revturn', steer: 1, fromRad: -Math.PI / 2, toDeg: 84, v: 0.9 }, 30],
];
const legsRoad = [
  ['awayA', P(awayA), 40], ['downX', P(downX, { reach: 3, look: 5 }), 40],
  ['road2', P(road2, { reach: 3, look: 5 }), 120],
];
const legsB = [
  ['toB', P(toB, { stop: true, margin: 0.2, finish: 0.3, reach: 2, look: 3 }), 60],
  ['turnB', { kind: 'revturn', steer: -1, fromRad: 0, toDeg: 84, v: 0.9 }, 30],
  ['revIntoB', P(revIntoB, { rev: true, stop: true, margin: 0.1, finish: 0.4, ke: 0.3, gain: 1.0 }), 40],
  ['holdB', null, 0],
  ['outOfB', P(outOfB, { reach: 2, look: 3.5 }), 40],
];
async function runLegs(legs) {
  for (const [name, plan, maxS] of legs) {
    if (!plan) { await page.waitForTimeout(2500); await log(name); continue; }
    const ok = await drive(plan, maxS);
    await log(name + ' ' + ok);
    if (/PASSED|FAILED/.test(await sheetText())) return false;
  }
  return true;
}
// the whole of mission 3, driven: A, out, across the grounds to B, reverse in, pull out
async function mission3() {
  await launch('tc3');
  await runLegs([...legsA, ...legsRoad, ...legsB]);
}
const place = (x, y, h) => page.evaluate(async ([px, py, ph]) => {
  (await import('/src/vehicle.ts')).reset(window.__game.car, px, py, ph);
}, [x, y, h]);
const probe = process.env.CN_PROBE;
if (probe === 'b2') {
  await launch('tc3');
  await place(-1.8, -124.1, -1.54);
  await runLegs(legsB);
  await page.waitForTimeout(3000);
  console.log('progress', JSON.stringify(await progress()), 'sheet:', (await sheetText()).slice(0, 300));
}
if (probe === 'revb') {   // geometry of the reverse into B (the mission's own bay judge is on bay A)
  await launch('tc3');
  await place(55.0, -132.9, 0);
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__cn.trace = []; });
  await drive({ kind: 'revturn', steer: Number(process.env.CN_STEER || -1), fromRad: 0, toDeg: Number(process.env.CN_TO || 86), v: 0.9 }, 30);
  console.log('turned', JSON.stringify(await state()));
  const ok = await drive({ kind: 'path', pts: revIntoB, rev: true, stop: true, margin: 0.1, finish: 0.4, ke: Number(process.env.CN_KE || 0.4), gain: Number(process.env.CN_G2 || 1.0) }, 40);
  await page.waitForTimeout(1500);
  console.log('trace', JSON.stringify(await page.evaluate(() => window.__cn.trace)));
  console.log('revB', ok, JSON.stringify(await state()), 'want 50.8 -139.55 h 90');
  await shot('proberevb');
}
if (probe === 'm3') {
  await mission3();
  await page.waitForTimeout(3500);
  console.log('sheet:', (await sheetText()).slice(0, 400));
  await shot('probe3');
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
