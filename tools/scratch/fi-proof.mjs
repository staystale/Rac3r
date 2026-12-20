// fi-proof.mjs - PROOF of Test Centre round 3 (worker FI): the zebra and roundabouts carry no hidden
// speed, the 30 limit is signed and said, the instruction cards silence the sound, every mission
// starts on a road, at a junction or in a bay (the driver is worker FB's, trimmed).
// FI_MODE=starts|zebra|speed|audio  FI_SEED=n  FI_RULES=1 (cards on)
// CHECK_PORT=8195 node tools/scratch/fi-proof.mjs <outdir> [WxH]
// (needs a browser: the PC; B64=1 prints each picture as a "PNG name data" line, see fh-unpack.mjs)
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
const query = `?pc=1&guide=0&rules=${process.env.FI_RULES === '1' ? 1 : 0}&menu=1&tcmap=1&tcmissions=1&tcmissions2=1&tclicence=1&tcpark=1&parkedsys=1&tcexaminer=${process.env.EG_EXAMINER === '0' ? 0 : 1}`
  + (TRAFFIC ? '&tctraffic=1' : '') + (process.env.FI_SEED ? '&seed=' + process.env.FI_SEED : '') + '&level=testcentre';
await page.goto(srv.url + '/' + query);
await page.waitForFunction('window.__game', null, { timeout: 150000 });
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
async function shot(name) {
  const file = `fi-${name}-${size.join('x')}.png`;
  if (process.env.B64) console.log('PNG ' + file + ' ' + (await page.screenshot()).toString('base64'));
  else await page.screenshot({ path: `${outDir}/${file}` });
}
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
const legOut = [[-148.3, -34, 5], [-148.5, -25, 6], [-149.5, -14, 4.5],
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
  const hops = [[-150, -24, H, -150, -12], [-124, -2, 0, -116, -2], [-64, -2, 0, -56, -2],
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


const tc5 = () => page.evaluate(async () => (await import('/src/missions/testcentre.ts'))
  .TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc5'));
// the in-page signaller: the spots in order (place, trigger radius, side, optional stopped-only)
const SPOTS = [
  ['tee', -150, -4, 28, -1], ['round2', 17, -3, 30, -1],
  ['hillstop', 57.5, -2, 30, -1], ['hillgo', 57.5, -2, 6, 1, 'stopped'],
  ['round3', 203, 14, 20, -1], ['park', 201, 62, 30, 1], ['baystop', 128.9, 66.4, 30, -1],
  ['baygo', 128.9, 66.4, 12, 1, 'stopped', 10], ['spine', 0, 62, 30, 1],
  ['round1', -17, 2, 30, -1], ['service', -150, 0, 30, 1], ['office', -150, -92, 30, 1]];
async function armSignaller(spots, flip) {
  await page.evaluate(async ([list, flipSide]) => {
    const eng = await import('/src/missions/engine.ts');
    const game = window.__game, base = game.input.update;
    window.__fb = { next: 0, set: [] };
    game.input.update = (...args) => {
      const out = base.apply(game.input, args);
      const spot = list[window.__fb.next];
      if (!spot) return out;
      const [name, px, py, rad, side, cond, minStep] = spot;
      const car = game.car, dist = Math.hypot(car.x - px, car.y - py);
      const stopped = Math.hypot(car.vx, car.vy) < 0.4;
      const prog = eng.missionProgress();
      if (dist < rad && (cond !== 'stopped' || stopped) && (!minStep || (prog && prog.step >= minStep))) {
        car.indicator = flipSide ? -side : side;
        car.indT = 0; car.indTurned = false;
        window.__fb.set.push(name);
        window.__fb.next++;
      }
      return out;
    };
  }, [spots, !!flip]);
}
const minorsList = async (text) => (text.match(/(NO SIGNAL|WRONG SIGNAL)[A-Z0-9 ()]+/g) || []);
async function report(tag, t0) {
  const sheet = (await sheetText()).slice(0, 1400);
  console.log(tag, Math.round((Date.now() - t0) / 1000), 's SHEET:', sheet);
  console.log(tag, 'signal faults:', JSON.stringify(await minorsList(sheet)));
  let last = null;
  for (const row of await recorded()) {
    if (row.say !== last) console.log(tag, '  say', JSON.stringify(row));
    last = row.say;
  }
}

// ---- worker FI
const fiMode = process.env.FI_MODE || 'zebra';
const audioNow = () => page.evaluate(async () => {
  const { shared, game } = await import('/src/game/state.ts');
  return { paused: shared.audio.isPaused, ctx: shared.audio.state,
    raceBus: +(shared.audio.groupGains.raceBus ?? -1).toFixed(3), guide: shared.guide.active,
    x: +game.car.x.toFixed(2) };
});
const surfaces = () => page.evaluate(() => (window.__game.car.wheelSurf || []).map((one) => one && one.id));

// 1. where each mission starts (picture of each at this size)
async function starts() {
  for (const id of ['tc1', 'tc2', 'tc6', 'tc3', 'tc5']) {
    await launch(id);
    await page.waitForTimeout(1500);
    console.log('START', id, JSON.stringify(await pos()), 'wheels', JSON.stringify(await surfaces()),
      'audio', JSON.stringify(await audioNow()));
    await shot('start-' + id);
  }
}

// 2. a slow pass over the zebra (and a quick one over the roundabouts) earns nothing; the limit's
// own fault and reminder stay
async function zebra() {
  const t0 = Date.now();
  await launch('tc5');
  await startRecorder();
  await armSignaller(SPOTS, false);
  const zebraMps = Number(process.env.FI_ZEBRA || 3), roundMps = Number(process.env.FI_ROUND || 4.5);
  console.log('ZEBRA pass at', zebraMps, 'm/s =', Math.round(zebraMps * 3.6 / 1.609344), 'mph; roundabouts', roundMps, 'm/s');
  await testDrive({ zebra: zebraMps, round: roundMps });
  await idle(3500);
  await report('ZEBRA', t0);
  console.log('ZEBRA advice', JSON.stringify((await progress()) && (await progress()).advice));
  await shot('zebra-sheet');
}
async function speed() {
  const t0 = Date.now();
  await launch('tc5');
  await startRecorder();
  await page.evaluate(async () => { (await import('/src/missions/testcentre.ts'))
    .TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc5').rules.minors = 99; });
  await walkTo(2);
  await place(-125, -2, 0);
  await page.evaluate(() => { window.__game.car.vx = 12; });
  await drive(P([[-125, -2, 14.5], [-98, -2, 14.5], [-92, -2, 7], [-78, -2, 7], [-70, -2, 14.5],
    [-36, -2, 14.5], [-30, -2, 5]], { reach: 3, look: 6 }), 40);
  await shot('speed-over');
  await report('SPEED', t0);
  console.log('SPEED sheet-less advice', JSON.stringify((await progress()).advice));
}

// 3. the instruction cards (rules=1): the sound is quiet while a card is up and the car stands
async function audio() {
  await launch('tc5');
  await page.waitForTimeout(800);
  console.log('AUDIO first card (the test\'s rules)', JSON.stringify(await audioNow()));
  await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.close());
  await idle(600);
  console.log('AUDIO card closed', JSON.stringify(await audioNow()));
  await walkTo(5);
  await place(12, -2, 0);
  await idle(1200);
  const during = await audioNow();
  await idle(800);
  const later = await audioNow();
  console.log('AUDIO hill card up', JSON.stringify(during), 'later', JSON.stringify(later),
    'car moved', +(later.x - during.x).toFixed(2), 'm');
  await shot('audio-hill-card');
  await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.close());
  await idle(800);
  console.log('AUDIO hill card closed', JSON.stringify(await audioNow()));
  await page.evaluate(async () => { const { shared } = await import('/src/game/state.ts');
    shared.audio.setPaused(false); });
}
await attempt('fi-' + fiMode, async () => {
  if (fiMode === 'starts') await starts();
  else if (fiMode === 'zebra') await zebra();
  else if (fiMode === 'speed') await speed();
  else if (fiMode === 'audio') await audio();
});
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
process.exit(0);
