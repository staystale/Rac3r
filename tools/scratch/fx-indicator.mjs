// fx-indicator.mjs - the Mission 5 route driven by script (from eg-examiner.mjs) with a scripted
// SIGNALLING policy, counting the indicator's self-cancels per roundabout and the signal faults.
// FX_POLICY=plain|owner|reapply  FX_QUERY='&indcancel=1'  EG_MODE=drive
// node tools/scratch/fx-indicator.mjs <outdir>
// (needs a browser slot; writes pictures to <outdir>, never in git)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const want = (process.argv[3] || '').split(',').filter(Boolean);
const size = (process.argv.slice(3).find((one) => /^\d+x\d+$/.test(one)) || '844x390').split('x').map(Number);
const TRAFFIC = process.env.DX_TRAFFIC === '1';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--js-flags=--expose-gc'] });
const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] },
  isMobile: size[0] < size[1], hasTouch: true })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
const query = `?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tcmissions2=1&tclicence=1&tcpark=1&parkedsys=1&tcfault=1&tcexaminer=${process.env.EG_EXAMINER === '0' ? 0 : 1}`
  + (TRAFFIC ? '&tctraffic=1' : '') + (process.env.FX_QUERY || '') + '&level=testcentre';
await page.goto(srv.url + '/' + query);
if (process.env.FX_SEED) {
  await page.evaluate(() => localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: false,
    save: { v: 1, diff: 'game', money: 2200, rep: 0, licences: [], owned: [], done: ['tc1', 'tc2'],
      tried: true, started: true } })));
  await page.goto(srv.url + '/' + query);
}
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);

// the in-page driver: follow a list of points [x, y, speed m/s], forwards or in reverse, and stop
// on the last one
await page.evaluate(() => {
  const game = window.__game, wrap = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
  const wobble = () => { const tt = (window.__cn.n || 0) / 120; return 0.6 * Math.sin(0.9 * tt + 1.3) + 0.4 * Math.sin(2.3 * tt + 0.4); };
  window.__cn = { plan: { kind: 'idle' }, log: {}, done: false, i: 0 };
  game.input.update = () => {
    const car = game.car, plan = window.__cn.plan, base = { steer: 0, throttle: 0, brake: 0,
      handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
    const speed = Math.hypot(car.vx, car.vy);
    const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    window.__cn.log.along = along;
    window.__cn.n = (window.__cn.n || 0) + 1;
    if (window.__fxPolicy) window.__fxPolicy(car, speed);
    if (window.__cn.n % 30 === 0 && window.__cn.trace) window.__cn.trace.push([+car.x.toFixed(1), +car.y.toFixed(1), Math.round(car.heading * 57.3), +along.toFixed(1), car.dmgHits || 0, window.__cn.i]);
    if (plan.kind === 'hold') return { ...base, brake: 1, handbrake: 1 };
    if (plan.kind === 'revturn') {   // reverse on full lock until the heading reaches plan.toDeg
      const turned = Math.abs(wrap(car.heading - plan.fromRad)) * 57.2958;
      if (turned >= plan.toDeg) { window.__cn.done = true; return { ...base, brake: 1 }; }
      const sp = -along;
      return { ...base, steer: plan.steer, reverse: clamp((plan.v - sp) * 0.8, 0, 0.6),
        brake: sp > plan.v + 0.3 ? 0.5 : 0 };
    }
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
      const lane = -2.4;
      const left = { x: at.x + at.ny * lane, y: at.y - at.nx * lane };
      const steer = clamp(1.6 * wrap(Math.atan2(left.y - car.y, left.x - car.x) - car.heading), -1, 1);
      return { ...base, steer, throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: clamp((speed - vWant) * 0.7, 0, 1) };
    }
    if (plan.kind === 'goto') {   // to a point; stopAt: brake to stop on it
      const dist = Math.hypot(plan.tx - car.x, plan.ty - car.y);
      const vWant = plan.stopAt ? Math.min(plan.v, Math.sqrt(2 * 1.6 * Math.max(0, dist - plan.margin))) : plan.v;
      const ctl = { throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: clamp((speed - vWant) * 0.7, 0, 1) };
      return { ...base, steer: clamp(1.6 * wrap(Math.atan2(plan.ty - car.y, plan.tx - car.x) - car.heading), -1, 1), ...ctl };
    }
    if (plan.kind === 'revalign') {   // reverse on a lock until the heading is within tolDeg of toRad
      const err = Math.abs(wrap(car.heading - plan.toRad)) * 57.2958;
      if (err <= plan.tolDeg) { window.__cn.done = true; return { ...base, brake: 1 }; }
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
      const steer = clamp(-(plan.gain || 1.3) * wrap(want - rear) + (plan.wob || 0) * wobble(), -1, 1);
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
      const steer = clamp((rev ? -1 : 1) * (plan.gain || 1.6) * err + (plan.wob || 0) * wobble(), -1, 1);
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
await page.evaluate((policy) => {
  const SPOTS = [['tee', -150, -4, -1, 'near'], ['round2', 17, -3, -1, 'near', 0, 0, 17],
    ['hillstop', 57.5, -2, -1, 'near'], ['hillgo', 57.5, -2, 1, 'hill'],
    ['round3', 203, 14, -1, 'near', 200, 0, 14], ['park', 201, 62, 1, 'near'],
    ['baystop', 128.9, 66.4, -1, 'near'], ['baygo', 128.9, 66.4, 1, 'hill'],
    ['spine', 0, 62, 1, 'near'], ['round1', -17, 2, -1, 'near'],
    ['service', -150, 0, 1, 'near'], ['office', -150, -92, 1, 'near']]
    .map(([id, x, y, side, kind, rx, ry, rr]) => ({ id, x, y, side, kind, rx, ry, rr, sig: false,
      entered: false }));
  const st = window.__fx = { k: 0, prev: 0, setAt: 0, cancels: [], reapply: 0, sets: 0 };
  const where = (car) => Math.abs(Math.hypot(car.x, car.y) - 17) < 6 ? 'centre-ring'
    : Math.abs(Math.hypot(car.x - 200, car.y) - 14) < 6 ? 'east-ring' : 'road';
  const setInd = (car, side) => { car.indicator = side; car.indT = 0; car.indTurned = false;
    car.indRad = 0; car.indHead = undefined; st.prev = side; st.setAt = performance.now(); st.sets++; };
  window.__fxPolicy = (car, speed) => {
    const ind = car.indicator || 0;
    if (st.prev !== 0 && ind === 0) {
      st.cancels.push({ spot: SPOTS[st.k] ? SPOTS[st.k].id : 'end', where: where(car), side: st.prev,
        afterS: +((performance.now() - st.setAt) / 1000).toFixed(1), x: +car.x.toFixed(1),
        y: +car.y.toFixed(1) });
      st.prev = 0;
    }
    const spot = SPOTS[st.k];
    if (!spot) return;
    const dist = Math.hypot(car.x - spot.x, car.y - spot.y);
    const isRound = spot.rr && policy !== 'plain';
    if (isRound && !spot.entered && !spot.sig
      && Math.hypot(car.x - spot.rx, car.y - spot.ry) < spot.rr + 16) {
      spot.entered = true;
      setInd(car, 1);
    }
    if (isRound && policy === 'reapply' && spot.entered && !spot.sig && ind === 0
      && where(car) !== 'road') { setInd(car, 1); st.reapply++; }
    if (spot.kind === 'near' && !spot.sig && dist < 28) { spot.sig = true; setInd(car, spot.side); }
    if (spot.kind === 'hill' && !spot.sig && dist < 5 && speed < 0.8) {
      spot.sig = true;
      setInd(car, spot.side);
    }
    if (spot.kind === 'near' && spot.sig && dist < 5) st.k++;
    else if (spot.kind === 'hill' && spot.sig && speed > 1.5) st.k++;
  };
}, process.env.FX_POLICY || 'plain');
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
    if (process.env.DX_LOG && (tick = (tick || 0) + 1) % 8 === 0) {
      console.log('   ~', JSON.stringify(await page.evaluate(() => { const car = window.__game.car;
        return [+car.x.toFixed(1), +car.y.toFixed(1), +(car.heading * 57.3).toFixed(0),
          +Math.hypot(car.vx, car.vy).toFixed(1), (car.wheelSurf || []).map((one) => one && one.id)]; })));
    }
  }
  return false;
}
let tick = 0;
const pos = () => page.evaluate(() => { const car = window.__game.car;
  return { x: +car.x.toFixed(2), y: +car.y.toFixed(2), h: +(car.heading * 57.3).toFixed(1),
    v: +Math.hypot(car.vx, car.vy).toFixed(2) }; });
async function shot(name) { await page.screenshot({ path: `${outDir}/eg-${name}-${size.join('x')}.png` }); }
const wanted = (name) => !want.length || want.includes(name);
// no sheet text overlaps another or runs off the screen (the mission sheet's own boxes)
const overlapCheck = () => page.evaluate(() => {
  const root = document.querySelector('#menu');
  const boxes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (rect.width > 0 && rect.height > 0) boxes.push({ text: node.textContent.trim().slice(0, 30),
        l: rect.left, t: rect.top, r: rect.right, b: rect.bottom });
    }
  }
  const bad = [];
  boxes.forEach((one, i) => {
    if (one.l < -1 || one.t < -1 || one.r > innerWidth + 1 || one.b > innerHeight + 1) {
      bad.push('OFFSCREEN ' + one.text + ' ' + JSON.stringify([one.l, one.t, one.r, one.b]));
    }
    for (let j = i + 1; j < boxes.length; j++) {
      const two = boxes[j];
      const wide = Math.min(one.r, two.r) - Math.max(one.l, two.l);
      const high = Math.min(one.b, two.b) - Math.max(one.t, two.t);
      if (wide > 1.5 && high > 1.5) bad.push('OVERLAP ' + one.text + ' / ' + two.text);
    }
  });
  return { count: boxes.length, bad };
});
async function scenario(mission, name, expectText, run, maxS = 60) {
  if (!wanted(name)) return;
  const t0 = Date.now();
  await launch(mission);
  await run();
  const text = await waitSheet(maxS);
  await page.waitForTimeout(600);
  let overlap = { bad: ['no sheet'] };
  if (/PASSED|FAILED/.test(text)) { await shot(name); overlap = await overlapCheck(); }
  const ok = expectText.test(text) && overlap.bad.length === 0;
  if (!ok) console.log('  at', JSON.stringify(await pos()), 'progress', JSON.stringify(await progress()),
    'overlap', JSON.stringify(overlap.bad));
  results.push({ name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + name + ' (' + Math.round((Date.now() - t0) / 1000) + ' s): ' + text.slice(0, 420));
}
const place = (x, y, h) => page.evaluate(async ([px, py, ph]) => {
  (await import('/src/vehicle.ts')).reset(window.__game.car, px, py, ph);
}, [x, y, h]);
const P = (pts, extra = {}) => ({ kind: 'path', pts, reach: 2.5, look: 4, ...extra });
const progress = () => page.evaluate(async () => (await import('/src/missions/engine.ts'))
  .missionProgress());
// mission 3: car park A's aisle (one way east, y -40.55), the marked bay north of it at x -112.2
// (nose north)
const intoA = [[-136, -37.8, 4], [-126, -37.8, 3.5], [-120, -37.8, 2.5], [-117.5, -38.1, 2.2],
  [-115.1, -38.8, 2], [-113.4, -40.5, 2], [-112.4, -42.5, 1.8], [-112.2, -44.5, 1.5],
  [-112.2, -46.9, 1]];
const state = () => page.evaluate(() => { const g = window.__game; return { x: +g.car.x.toFixed(2),
  y: +g.car.y.toFixed(2), h: +(g.car.heading * 57.3).toFixed(1), v: +Math.hypot(g.car.vx, g.car.vy).toFixed(2),
  }; });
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

const idle = (ms) => page.waitForTimeout(ms);
const sheetLive = async () => /PASSED|FAILED/.test(await sheetText());

// ---- mission 3 (the cone slalom): the line y 100, five cones at 50 + 14 i, the box at x 135
const weaveY = (px, shift = 0, flat = null) => (flat !== null ? flat
  : (px < 43 || px > 113 ? 100 : 100 - 2.5 * Math.cos(Math.PI * (px - 50) / 14)) + shift);
const slalomPts = (v, flat = null) => withV(Array.from({ length: 48 }, (unused, n) =>
  [34 + 2 * n, weaveY(34 + 2 * n, 0, flat)]), v);
const toBox = (v) => withV([[128, 100], [133, 100, 2.5], [135.5, 100, 1.2]], v);
async function slalomDrive(flat = null, stopInBox = true) {
  await drive(P(slalomPts(4, flat), { reach: 2.5, look: 4 }), 60);
  if (!stopInBox) return;
  await drive(P(toBox(3), { stop: true, margin: 0.2, finish: 0.4, reach: 2, look: 3 }), 40);
  await set({ kind: 'hold' });
}

// ---- mission 5 (the test): the legs, in world metres [x, y, m/s]
const legOut = [[-185, -100, 5], [-165, -100, 5], [-156, -100, 3.2], [-151.5, -98.5, 2.8],
  [-149, -94, 3], [-148.5, -86, 5], [-148.5, -60, 7], [-149.2, -25, 6], [-149.5, -14, 4.5],
  [-149.5, -8, 3.2], ...arc(-145, -5.5, 4.5, 180, 90, 6).map((pt) => [pt[0], pt[1], 3.2]),
  [-140, -2, 4.5], [-132, -2, 6], [-100, -2, 7], [-70, -2, 7]];
// m/s: round a roundabout's circle (the entry may be faster, to earn a minor)
const ARC_MPS = 5;
const arcSpeed = (entryMps) => (entryMps > 6 ? 6.5 : ARC_MPS);
const legToHill = (zebraMps, roundMps) => [[-64, -2, zebraMps], [-56, -2, zebraMps],
  [-40, -2, 5], [-27, -1.6, roundMps], [-24, -1.3, arcSpeed(roundMps)],
  [-20, -2.6, arcSpeed(roundMps)],
  ...arc(0, 0, 17, 195, 343, 16).map((pt) => [pt[0], pt[1], arcSpeed(roundMps)]),
  [19.8, -2.6, 4.5], [23, -2, 5], [27, -2, 5], [40, -2, 6], [51, -2, 2.5],
  [57.5, -2, 1]];
const legHillOn = withV([[57.5, -2, 3], [64, -2, 4], [80, -2, 6], [120, -2, 7], [165, -2, 6]], 6);
const legEastRound = (roundMps) => [[165, -2, 6], [172, -2, roundMps], [178, -2, roundMps],
  [181, -1.5, arcSpeed(roundMps)], [183.5, -2.5, arcSpeed(roundMps)],
  ...arc(200, 0, 14, 200, 430, 24).map((pt) => [pt[0], pt[1], arcSpeed(roundMps)]),
  [206.5, 20, 5], [205, 29, 5.5], [203.6, 36, 5.5], [202.3, 48, 5], [201.8, 56, 4], [199.5, 61.5, 3.5],
  [196, 63.3, 3.2], [190, 63.8, 3.5],
  [170, 63.8, 6], [150, 63.8, 5], [140, 63.8, 3]];
const legApproach = [[140, 63.8, 3], [132, 63.8, 2.5], [123.3, 63.8, 1.2]];
const PARK_DEG = Number(process.env.DX_PARKDEG || 49);
// the parallel park: reverse on full lock to PARK_DEG degrees, then on the other lock to straight
async function parallelPark(deg = PARK_DEG) {
  await drive({ kind: 'revturn', steer: -1, fromRad: Math.PI, toDeg: deg, v: 0.9 }, 30);
  await drive({ kind: 'revalign', steer: 1, toRad: Math.PI, tolDeg: 3, v: 0.9 }, 30);
}
const legRevIn = withV([[126, 63.8], [127, 63.9], [128, 64.5], [129, 65.5], [129.6, 66.3],
  [130.2, 66.4]], 0.9);
const legPullOut = (roundMps) => withV([[130.2, 66.4, 1.5], [128, 65.8, 2], [125.5, 64.6, 2.5], [122, 63.8, 3],
  [115, 63.8, 4], [100, 63.8, 6], [60, 63.8, 7], [20, 63.8, 7], [10, 63.8, 4], [5, 63.7, 3.5],
  [1, 63.4, 3], [-1.2, 61, 3], [-2, 57, 4], [-2, 45, 6], [-2, 34, 6], [-2, 30, roundMps], [-2.3, 25, roundMps]], 5);
const legBack = (zebraMps, roundMps) => [
  [-3, 20.5, arcSpeed(roundMps)],
  ...arc(0, 0, 17, 105, 160, 8).map((pt) => [pt[0], pt[1], arcSpeed(roundMps)]),
  [-22, 3.5, 4.5], [-26, 2.4, 5], [-34, 2, 5], [-40, 2, 5], [-54, 2, zebraMps], [-66, 2, zebraMps], [-80, 2, 6], [-130, 2, 7],
  [-140, 2, 5], [-146, 1.5, 3.5], [-150, -2, 3], [-151.5, -8, 4], [-151.5, -30, 7],
  [-151.5, -70, 7], [-151.3, -90, 5], [-149, -97, 3.5], [-143, -100, 3], [-135, -100, 2.5],
  [-125, -100, 1.2]];
const stopLeg = (pts) => P(pts, { stop: true, margin: 0.2, finish: 0.4, reach: 2, look: 3 });
async function testDrive(opts = {}) {
  const zebra = opts.zebra ?? 4, round = opts.round ?? 4.5, speedLeg = opts.speedLeg;
  const legs = [
    ['out', P(speedLeg ? withV(legOut, speedLeg) : legOut, { reach: 3, look: 5 }), 60],
    ['toHill', stopLeg(withV(legToHill(zebra, round), 5)), 60], ['holdHill', null, 2800],
    ['hillOn', P(legHillOn, { reach: 3, look: 5 }), 40],
    ['eastRound', P(legEastRound(opts.round2 ?? round), { reach: 3, look: 5 }), 70],
    ['approach', stopLeg(legApproach), 40], ['holdPark', null, 1200],
    ['revIn', { kind: 'park' }, 0],
    ['holdPark2', null, 2500], ['pullOut', P(legPullOut(opts.round3 ?? round), { reach: 2.5, look: 4 }), 60],
    ['back', stopLeg(legBack(opts.zebra2 ?? zebra, opts.round3 ?? round)), 90],
    ['holdEnd', null, 1500],
  ];
  const upTo = opts.upTo ?? legs.length;
  for (const [name, plan, maxS] of legs.slice(opts.from ?? 0, upTo)) {
    if (opts.skip && opts.skip.includes(name)) continue;
    if (!plan) { await set({ kind: 'hold' }); await idle(maxS); continue; }
    if (plan.kind === 'park') { await parallelPark(); continue; }
    const ok = await drive(plan, maxS);
    if (process.env.DX_LOG) console.log('  leg', name, ok, JSON.stringify(await pos()), JSON.stringify(await progress()));
    if (await sheetLive()) return false;
  }
  return true;
}

// ---- worker EG: the examiner and keeping left
// one failing part must not stop the others
async function attempt(name, body) {
  try { await body(); } catch (err) { console.log('PART FAILED', name, String(err).slice(0, 300)); }
}
const mode = process.env.EG_MODE || 'all';
// jump the car across each checkpoint in turn: the quick way to a later step of the test
async function walkTo(stepCount) {
  const H = Math.PI / 2;
  const hops = [[-150, -90, H, -150, -82], [-124, -2, 0, -116, -2], [-64, -2, 0, -56, -2],
    [-27, -2, 0, -19, -2], [19, -2, 0, 27, -2], 'hill', [176, -2, 0, 184, -2],
    [201, 26, H, 201, 34], [192, 63.8, Math.PI, 184, 63.8]];
  for (const hop of hops.slice(0, stepCount)) {
    if (hop === 'hill') {
      await set({ kind: 'hold' });
      await place(57.5, -2, 0);
      await idle(2200);
      await place(72, -2, 0);
      await idle(400);
      await set({ kind: 'idle' });
      continue;
    }
    await place(hop[0], hop[1], hop[2]);
    await idle(400);
    await place(hop[3], hop[4], hop[2]);
    await idle(200);
  }
}
// the recorder: every change of what the examiner says, where the car was and the step
async function startRecorder() {
  await page.evaluate(async () => {
    const mod = await import('/src/missions/engine.ts');
    const game = window.__game;
    clearInterval(window.__egTimer);
    window.__eg = { log: [], last: undefined, over: false, spells: [] };
    window.__egTimer = setInterval(() => {
      const say = mod.examinerLine(), prog = mod.missionProgress(), keep = mod.keepProgress();
      const over = !!keep && keep.judged && keep.left < 0;
      if (over !== !!window.__eg.over) {
        window.__eg.over = over;
        window.__eg.spells.push({ over, left: keep ? +keep.left.toFixed(2) : 0, x: +game.car.x.toFixed(1),
          y: +game.car.y.toFixed(1), step: prog ? prog.step : -1 });
      }
      if (say !== window.__eg.last) {
        window.__eg.last = say;
        window.__eg.log.push({ say, step: prog ? prog.step : -1, x: +game.car.x.toFixed(1),
          y: +game.car.y.toFixed(1), v: +Math.hypot(game.car.vx, game.car.vy).toFixed(1) });
      }
    }, 40);
  });
}
const recorded = () => page.evaluate(() => window.__eg.log);
const spells = () => page.evaluate(() => window.__eg.spells);
// the box on screen: its rect and a check that it clears every HUD piece and the screen's edge
const boxCheck = () => page.evaluate(async () => {
  const mod = await import('/src/guideexaminer.ts');
  const state = await import('/src/game/state.ts');
  const box = mod.examinerRect();
  if (!box) return { box: null };
  const view = state.shared.renderer, game = state.game;
  const pieces = state.shared.hud.keepout(game, view.W, view.H).filter((one) => one !== box);
  const hits = pieces.filter((one) => box.x < one.x + one.w && one.x < box.x + box.w
    && box.y < one.y + one.h && one.y < box.y + box.h).map((one) => JSON.stringify(one));
  const ctx = view.ctx;
  ctx.font = '16px R3Small, monospace';
  return { box, hits, inside: box.x >= 0 && box.y >= 0 && box.x + box.w <= view.W
    && box.y + box.h <= view.H, W: view.W, H: view.H };
});
// canvas text: each line of the box fits inside it (the fonts of guidestyle.ts)
const textFits = (text) => page.evaluate(async (words) => {
  const mod = await import('/src/guideexaminer.ts');
  const box = mod.examinerRect();
  const canvas = document.createElement('canvas').getContext('2d');
  canvas.font = '16px R3Small, monospace';
  const maxLine = words.split(' ').reduce((acc, word) => Math.max(acc, canvas.measureText(word).width), 0);
  return { boxW: box && box.w, widestWord: Math.round(maxLine) };
}, text);

await attempt('drive', async () => { if (!(mode === 'drive' || mode === 'all')) return;
  await launch('tc5');
  await startRecorder();
  const t0 = Date.now();
  await testDrive();
  await idle(3500);
  console.log('FX', process.env.FX_POLICY || 'plain', process.env.FX_QUERY || '', JSON.stringify(await page.evaluate(() => ({ cancels: window.__fx.cancels, reapply: window.__fx.reapply, sets: window.__fx.sets, k: window.__fx.k }))));
  const sheet = (await sheetText()).slice(0, 700);
  console.log('SCRIPTED TEST DRIVE', Math.round((Date.now() - t0) / 1000), 's:', sheet,
    'overlap', JSON.stringify(await overlapCheck()));
  for (const row of await recorded()) console.log('  say', JSON.stringify(row));
  for (const row of await spells()) console.log('  centre-line', JSON.stringify(row));
  await shot('drive-sheet');
  if (process.env.FX_SEED) {
    console.log('STORE', await page.evaluate(() => localStorage.getItem('carsim.story.v1')));
    await page.locator('#menu button', { hasText: 'MISSIONS' }).first().click();
    await page.waitForTimeout(800);
    await shot('missionlist-after-pass');
  }
});
await attempt('pics', async () => { if (!(mode === 'pics' || mode === 'all')) return;
  const H = Math.PI / 2;
  const stops = [['1-start', 0, -185, -100, 0, 1500], ['2-turnright', 0, -165, -100, 0, 0],
    ['3-turnleft', 1, -148.5, -30, H, 0], ['4-roundabout', 2, -62, -2, 0, 0],
    ['5-hill', 5, 20, -2, 0, 0], ['6-eastround', 6, 140, -2, 0, 0],
    ['7-parkst', 8, 202, 40, H, 0]];
  for (const [name, walk, px, py, ph, wait] of stops) {
    await launch('tc5');
    await startRecorder();
    await walkTo(walk);
    await place(px, py, ph);
    await idle(2200 + wait);
    const where = await recorded();
    const words = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    console.log('pic', name, 'text fits:', JSON.stringify(words && await textFits(words)),
      'says:', JSON.stringify(where.map((one) => one.say).slice(-2)),
      JSON.stringify(await boxCheck()));
    await shot('says-' + name);
  }
});
await attempt('paint', async () => { if (!(mode === 'paint' || mode === 'all')) return;
  const H = Math.PI / 2;
  const stops = [['roundabout-entry', -42, -2, 0], ['roundabout-entry-2', -2, 36, -H],
    ['t-junction', -148.5, -27, H], ['t-junction-2', -100, 28, -H], ['splitter-east', 168, -2, 0],
    ['t-junction-3', 28, 64, Math.PI]];
  for (const [name, px, py, ph] of stops) {
    await launch('tc5');
    await place(px, py, ph);
    await set({ kind: 'hold' });
    await idle(1800);
    console.log('paint', name, 'car at', JSON.stringify(await pos()));
    await shot('paint-' + name);
  }
});
await attempt('keep', async () => { if (!(mode === 'keep' || mode === 'all')) return;
  const keep = () => page.evaluate(async () => (await import('/src/missions/engine.ts')).keepProgress());
  // 1. a minor: eastbound on the cross road, 2 s over the centre line, then back, then a hit
  await launch('tc5');
  await place(-132, -2, 0);
  await drive(P([[-132, -2, 6], [-118, 0.9, 6], [-100, 0.9, 6], [-90, -2, 6]], { reach: 2, look: 4 }), 12);
  console.log('keep minor spell:', JSON.stringify(await keep()), JSON.stringify(await progress()));
  await set({ kind: 'idle' });
  await page.evaluate(() => window.__game.reset());
  const minorSheet = await waitSheet(10);
  await idle(600);
  console.log('minor sheet:', minorSheet.slice(0, 500), 'overlap', JSON.stringify(await overlapCheck()));
  await shot('minor-sheet');
  // 2. the wrong side for over 3 s (the whole car in the other lane)
  await launch('tc5');
  await place(-132, 3, 0);
  await drive(P([[-132, 3, 6], [-60, 3, 6]], { reach: 2, look: 4 }), 15);
  console.log('wrong side:', (await waitSheet(12)).slice(0, 400), JSON.stringify(await keep()),
    'overlap', JSON.stringify(await overlapCheck()));
  await shot('wrongside-sheet');
  // 3. the wrong way round the centre roundabout (anticlockwise: west along its top)
  await launch('tc5');
  await place(0, -17, Math.PI);
  await page.evaluate(() => { window.__game.car.vx = -5; });
  await drive(P(arc(0, 0, 17, 270, 150, 12).map((pt) => [pt[0], pt[1], 5]), { reach: 2, look: 4 }), 14);
  console.log('wrong way:', (await waitSheet(10)).slice(0, 400), JSON.stringify(await keep()));
  await shot('wrongway-sheet');
  // 4. an overtake of a parked car: a parked car stands in the left lane at x -100, y -2
  for (const withCar of [true, false]) {
    await launch('tc5');
    await page.evaluate((flag) => {
      const parked = window.__game.traffic.parked;
      const car = parked[0].car;
      car.x = flag ? -62 : 900; car.y = flag ? -2 : 900; car.heading = 0;
      car.vx = car.vy = car.yawRate = 0;
      parked[0].asleep = true; parked[0].homeX = car.x; parked[0].homeY = car.y;
    }, withCar);
    await place(-84, -2, 0);
    await drive(P([[-84, -2, 5], [-76, -2, 5], [-72, 0.6, 5], [-66, 1.4, 5], [-58, 1.4, 5],
      [-52, 0.6, 5], [-46, -2, 5], [-40, -2, 5]], { reach: 2, look: 4 }), 20);
    const prog = await keep();
    console.log('overtake', withCar ? 'WITH a parked car' : 'no car (control)', JSON.stringify(prog),
      'minors listed:', prog.minors.length);
  }
  results.push({ name: 'keep', ok: true });
});

console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
await srv.close?.();
process.exit(0);
