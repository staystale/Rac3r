// ee-tcfault.mjs - PROOF of ?tcfault (contactfault.ts): who made a car contact on a Test Centre
// mission. Scripted runs in the real game:
//   rear      the player stopped, a learner drives into its tail: no fail, the note, it passes
//   rearmove  the player driving on at 3 m/s, a learner runs into its tail at 10 m/s
//   into      the player drives into a standing learner: FAILED: YOU HIT SOMETHING
//   nose-*    player and learner nose to nose at a junction, speeds (player, learner) m/s
//   lap       N runs of mission 2 (the lap) with the traffic at 100 % (?tcbusy): fails and why
// CHECK_PORT=8192 node tools/scratch/ee-tcfault.mjs <outdir> <scenario,...> [WxH] [fault=1|0] [runs]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const want = (process.argv[3] || '').split(',').filter(Boolean);
const size = (process.argv[4] || '844x390').split('x').map(Number);
const FAULT = process.argv[5] !== '0';
const RUNS = +(process.argv[6] || 10);
import fs from 'node:fs';
fs.mkdirSync(outDir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--js-flags=--expose-gc'] });
const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] },
  isMobile: size[0] < size[1], hasTouch: size[0] < size[1] })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
const query = '?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions2=1&tclicence=1&tcpark=1&parkedsys=1'
  + '&tctraffic=1&tcbusy=1' + (FAULT ? '&tcfault=1' : '') + '&level=testcentre';
await page.goto(srv.url + '/' + query);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);

await page.evaluate(() => {
  const game = window.__game, wrap = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
  const st = window.__ee = { plan: { kind: 'idle' }, done: false, n: 0, force: null, log: [] };
  game.input.update = () => {
    const car = game.car, plan = st.plan, base = { steer: 0, throttle: 0, brake: 0, handbrake: 0,
      reverse: 0, shiftUp: false, shiftDown: false };
    const speed = Math.hypot(car.vx, car.vy);
    st.n++;
    if ((car.dmgHits || 0) !== (st.lastHits ?? (car.dmgHits || 0))) {
      const near = game.traffic.roamWorld()?.cars.map((one) => one.car)
        .map((lc) => ({ d: Math.hypot(lc.x - car.x, lc.y - car.y), lc }))
        .sort((one, two) => one.d - two.d)[0];
      (st.hitLog ||= []).push(near ? 'dmgHits ' + car.dmgHits + ': nearest learner ' + near.d.toFixed(1) + ' m, it moves ' + Math.hypot(near.lc.vx, near.lc.vy).toFixed(1) + ' m/s, you ' + speed.toFixed(1) : 'dmgHits ' + car.dmgHits + ': no learner');
    }
    st.lastHits = car.dmgHits || 0;
    if (car._cfWith) {
      (st.cfs ||= []).push({ n: st.n, own: +car._cfOwn.toFixed(2), other: +car._cfOther.toFixed(2),
        staged: car._cfWith === st.learner });
      st.cf = st.cfs[0];
    }
    // a forced learner: its velocity is held each step until it has touched a car
    if (st.force) {
      const lc = st.force.car;
      if (lc._cfWith || (car.dmgHits || 0) > st.force.hits0) st.force = null;
      else {
        lc.vx = st.force.vx; lc.vy = st.force.vy;
        if (st.force.pin) { lc.x = st.force.pin.x; lc.y = st.force.pin.y; lc.heading = st.force.pin.h; }
      }
    }
    if (st.watch) {
      const lc = st.watch;
      st.along = Math.min(st.along ?? 0, lc.vx * Math.cos(lc.heading) + lc.vy * Math.sin(lc.heading));
    }
    if (plan.kind === 'steeroff') return { ...base, steer: plan.steer, throttle: clamp((plan.v - speed) * 0.5, 0, 1) };
    {
      const surfs = car.wheelSurf || [];
      if (surfs.some((one) => one && one.id !== undefined && one.id !== 'tarmac')) st.offFrames = (st.offFrames || 0) + 1;
      // settle: time from the first hit until the sideways speed and yaw rate are small again
      const sideV = Math.abs(-car.vx * Math.sin(car.heading) + car.vy * Math.cos(car.heading));
      if (st.hitAt && !st.settledAt && performance.now() - st.hitAt > 200 && sideV < 0.5 && Math.abs(car.yawRate) < 0.2) st.settledAt = performance.now();
      if (!st.hitAt && st.lastHits !== undefined && (car.dmgHits || 0) > st.h0Seen) st.hitAt = performance.now();
      st.h0Seen = st.h0Seen ?? (car.dmgHits || 0);
    }
    if (plan.kind === 'hold') return { ...base, brake: 1, handbrake: 1 };
    if (plan.kind === 'speed') return { ...base, throttle: clamp((plan.v - speed) * 0.5, 0, 1),
      brake: clamp((speed - plan.v) * 0.7, 0, 1) };
    if (plan.kind === 'ring') {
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
      const lane = plan.lane ?? -2.4;
      const left = { x: at.x + at.ny * lane, y: at.y - at.nx * lane };
      const steer = clamp(1.6 * wrap(Math.atan2(left.y - car.y, left.x - car.x) - car.heading), -1, 1);
      return { ...base, steer, throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: clamp((speed - vWant) * 0.7, 0, 1) };
    }
    if (plan.kind === 'goto') {
      const dist = Math.hypot(plan.tx - car.x, plan.ty - car.y);
      const vWant = plan.stopAt ? Math.min(plan.v, Math.sqrt(2 * 1.6 * Math.max(0, dist - plan.margin))) : plan.v;
      return { ...base, steer: clamp(1.6 * wrap(Math.atan2(plan.ty - car.y, plan.tx - car.x) - car.heading), -1, 1),
        throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: clamp((speed - vWant) * 0.7, 0, 1) };
    }
    return base;
  };
});

const set = (plan) => page.evaluate((one) => { window.__ee.plan = one; }, plan);
const sheetText = () => page.evaluate(() => {
  const root = document.querySelector('#menu');
  return root && root.className !== 'gone' ? root.innerText.replace(/\s+/g, ' ').trim() : '';
});
async function launch(mission, learners) {
  await page.evaluate(([missionId, share]) => {
    window.__ee.plan = { kind: 'hold' };
    window.__ee.force = null; window.__ee.watch = null; window.__ee.along = undefined; window.__ee.cf = null; window.__ee.cfs = []; window.__ee.hitLog = []; window.__ee.offFrames = 0; window.__ee.hitAt = 0; window.__ee.settledAt = 0; window.__ee.h0Seen = undefined; window.__ee.lastHits = undefined;
    const root = document.querySelector('#menu');
    root.className = 'gone'; root.innerHTML = '';
    window.__game.launch('testcentre', 'kiya-pickanto', { mission: missionId, learners: share });
  }, [mission, learners]);
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__ee.h0 = window.__game.car.dmgHits || 0; window.__ee.t0 = window.__game.car.dmgTouches || 0; });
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
// places the nearest learner at (dx, dy) from the player, heading h (rad, world), and drives it
// at (speed) along h until it touches a car
const stage = (dx, dy, heading, speed, pinned = false) => page.evaluate(async ([ox, oy, hh, vv, pinIt]) => {
  const { reset } = await import('/src/vehicle.ts');
  const game = window.__game, st = window.__ee, world = game.traffic.roamWorld();
  const learner = world.cars[0].car;
  reset(learner, game.car.x + ox, game.car.y + oy, hh);
  learner.vx = vv * Math.cos(hh); learner.vy = vv * Math.sin(hh);
  st.force = { car: learner, vx: learner.vx, vy: learner.vy, hits0: game.car.dmgHits || 0,
    pin: pinIt ? { x: learner.x, y: learner.y, h: hh } : null };
  st.watch = learner; st.along = 0; st.learner = learner;
  return { x: learner.x, y: learner.y };
}, [dx, dy, heading, speed, pinned]);
// the nearest learner placed (along, lat) from the player in its own frame, heading turned by
// turn rad from the player's, moving at speed along its heading until it touches a car
const stageRel = (along, lat, turn, speed) => page.evaluate(async ([al, la, tu, vv]) => {
  const { reset } = await import('/src/vehicle.ts');
  const game = window.__game, st = window.__ee, car = game.car;
  const learner = game.traffic.roamWorld().cars[0].car;
  const hh = car.heading + tu;
  reset(learner, car.x + al * Math.cos(car.heading) - la * Math.sin(car.heading),
    car.y + al * Math.sin(car.heading) + la * Math.cos(car.heading), hh);
  learner.vx = vv * Math.cos(hh); learner.vy = vv * Math.sin(hh);
  st.force = { car: learner, vx: learner.vx, vy: learner.vy, hits0: car.dmgHits || 0, pin: null };
  st.watch = learner; st.along = 0; st.learner = learner;
  st.hitAt = 0; st.settledAt = 0; st.h0Seen = car.dmgHits || 0; st.offFrames = 0;
}, [along, lat, turn, speed]);
const progress = () => page.evaluate(async () => (await import('/src/missions/engine.ts')).missionProgress());
const state = () => page.evaluate(() => {
  const car = window.__game.car, lc = window.__ee.learner;
  const world = window.__game.traffic.roamWorld(), roam = lc && world.cars.find((one) => one.car === lc);
  return { cfs: JSON.stringify(window.__ee.cfs.slice(0, 4)), yieldLeft: roam ? +(roam.yieldUntil - world.clock).toFixed(2) : null, hits: (car.dmgHits || 0) - window.__ee.h0, touches: (car.dmgTouches || 0) - window.__ee.t0, v: +Math.hypot(car.vx, car.vy).toFixed(2),
    x: +car.x.toFixed(1), y: +car.y.toFixed(1),
    learnerMinAlong: window.__ee.along === undefined ? null : +window.__ee.along.toFixed(2),
    learnerV: lc ? +Math.hypot(lc.vx, lc.vy).toFixed(2) : null, lc: lc ? { gear: lc.gear, eo: lc.engineOff, thr: lc.throttleUsed, h: +lc.heading.toFixed(2), lx: +lc.x.toFixed(1), thrIn: lc.rpm && Math.round(lc.rpm), seized: lc.seized, dead: lc.engineDead } : null };
});
// the learner's speed along its heading, every 0.5 s for 3.5 s (negative = backing)
const series = async () => {
  const out = [];
  for (let i = 0; i < 7; i++) {
    out.push(await page.evaluate(() => { const lc = window.__ee.learner;
      return +(lc.vx * Math.cos(lc.heading) + lc.vy * Math.sin(lc.heading)).toFixed(1); }));
    await page.waitForTimeout(500);
  }
  return out.join(' ');
};
const wanted = (name) => !want.length || want.includes(name);
const results = [];
const verdict = (name, ok, text) => { results.push({ name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + name + ': ' + text); };
const driveToBox = () => set({ kind: 'goto', tx: -125, ty: -100, v: 6, stopAt: true, margin: 1.5 });

if (wanted('rear')) {   // stopped at the start, hit from behind at 8 m/s
  await launch('tc1', 0.1);
  await set({ kind: 'goto', tx: -150, ty: -100, v: 5, stopAt: true, margin: 0.5 });
  await page.waitForTimeout(9000);
  await set({ kind: 'hold' });
  await page.waitForTimeout(1500);
  await stage(-9, 0, 0, 8);
  console.log('rear learner along-speed every 0.5 s from the stage:', await series());
  const mid = await state();
  const midProgress = await progress();
  const sheetEarly = await sheetText();
  await driveToBox();
  const text = await waitSheet(60);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${outDir}/ee-note-${size.join('x')}.png` });
  console.log('rear counters at the hit', JSON.stringify(midProgress));
  verdict('rear', mid.hits > 0 && !/FAILED/.test(sheetEarly) && /PASSED/.test(text)
    && /LEARNER HIT YOU/.test(text), `after the hit ${JSON.stringify(mid)}, sheet then "${sheetEarly}" -> ${text.slice(0, 300)}`);
}
if (wanted('rearmove')) {   // the player rolling on at 3 m/s, hit from behind at 10 m/s
  await launch('tc1', 0.1);
  await page.waitForTimeout(500);
  await set({ kind: 'speed', v: 3 });
  await page.waitForTimeout(2500);
  await stage(-6, 0, 0, 8);
  console.log('rearmove learner along-speed every 0.5 s from the stage:', await series());
  const mid = await state();
  const text = (await sheetText()) || 'no sheet yet (run goes on)';
  console.log('rearmove engine', JSON.stringify(await progress()));
  verdict('rearmove', FAULT ? /no sheet/.test(text) && mid.hits > 0 : /FAILED/.test(text),
    `${JSON.stringify(mid)} ${text.slice(0, 200)}`);
}
if (wanted('into')) {   // the player drives at 7 m/s into a learner standing in the lane
  await launch('tc1', 0.1);
  await page.waitForTimeout(500);
  await stage(25, 0, 0, 0, true);
  await set({ kind: 'speed', v: 7 });
  const text = await waitSheet(20);
  console.log('into engine', JSON.stringify(await progress()));
  verdict('into', /FAILED: YOU HIT SOMETHING/.test(text), `${JSON.stringify(await state())} ${text.slice(0, 200)}`);
}
// nose to nose: the player east at (pv), the learner west at (lv), 30 m apart closing
for (const [name, pv, lv] of [['nose-2-1', 2, 1], ['nose-1-2', 1, 2], ['nose-1.5-1.5', 1.5, 1.5],
  ['nose-5-2.5', 5, 2.5], ['nose-2.5-5', 2.5, 5]]) {
  if (!wanted(name)) continue;
  await launch('tc1', 0.1);
  await page.waitForTimeout(500);
  await set({ kind: 'speed', v: pv });
  await stage(20 + pv * 3, 0, Math.PI, lv);
  await page.evaluate((vv) => { window.__ee.plan = { kind: 'speed', v: vv }; }, pv);
  await page.waitForTimeout(8000);
  const text = (await sheetText()) || 'no sheet';
  console.log(`${name}: player ${pv} m/s, learner ${lv} m/s -> engine ${JSON.stringify(await progress())} | sheet: ${text.slice(0, 120)}`);
  results.push({ name, ok: true });
}
if (wanted('lap')) {   // RUNS laps with the traffic at 100 %
  const tally = {};
  for (let run = 0; run < RUNS; run++) {
    await launch('tc2', 1);
    await set({ kind: 'ring', v: 7 });
    const text = await waitSheet(240);
    const key = (text.match(/(PASSED|FAILED: [A-Z ]+?)( MISSION|,)/) || [text.slice(0, 40)])[1];
    tally[key] = (tally[key] || 0) + 1;
    const log = await page.evaluate(() => window.__ee.hitLog.join(' ; '));
    const prog = await progress();
    console.log(`run ${run + 1}: ${text.slice(0, 200)} | learnerHits ${prog ? prog.learnerHits : '?'} | last learner contact: ${prog ? prog.lastContact : '?'} | ${log}`);
  }
  console.log('TALLY (fault ' + (FAULT ? 'on' : 'off') + '): ' + JSON.stringify(tally));
}
// the shove: a learner hits the lapping player from the side (4.5 m/s on a player at 3.2 m/s) and
// pushes it toward the edge; side +1 / -1 is the player's left / right
for (const [name, side, hitSpeed, lane] of [['shove+', 1, 4.5, -2.4], ['shove-', -1, 4.5, -2.4],
  ['shoveB+', 1, 9, -3.2], ['shoveB-', -1, 9, -3.2]]) {
  if (!wanted(name)) continue;
  await launch('tc2', 0.1);
  await set({ kind: 'ring', v: 3.2, lane });
  await page.waitForTimeout(6000);
  await stageRel(4, side * 7, -side * Math.PI / 2, hitSpeed);
  await page.waitForTimeout(7000);
  const text = (await sheetText()) || 'no sheet (run goes on)';
  const info = await page.evaluate(() => ({ off: window.__ee.offFrames, settle: window.__ee.settledAt && window.__ee.hitAt ? +((window.__ee.settledAt - window.__ee.hitAt) / 1000).toFixed(2) : null }));
  console.log(`${name} ${FAULT ? 'on' : 'off'}: ${JSON.stringify(info)} engine ${JSON.stringify(await progress())} | ${text.slice(0, 200)}`);
}
// which lane is on the road by itself but goes off when shoved: per lane, no learner, then a learner
// at 9 m/s from each side
if (wanted('lanes')) {
  for (const lane of (process.env.EE_LANES || '-2.7,-2.9,-3.0').split(',').map(Number)) {
    for (const side of [0, 1, -1]) {
      await launch('tc2', 0.1);
      await set({ kind: 'ring', v: 3.2, lane });
      await page.waitForTimeout(6000);
      if (side) await stageRel(4, side * 7, -side * Math.PI / 2, +(process.env.EE_HIT || 9));
      await page.waitForTimeout(8000);
      const text = (await sheetText()) || 'no sheet (run goes on)';
      const off = await page.evaluate(() => window.__ee.offFrames);
      console.log(`lane ${lane} side ${side} ${FAULT ? 'on' : 'off'}: wheel-off frames ${off} | engine ${JSON.stringify(await progress())} | ${text.slice(0, 120)}`);
    }
  }
}
// the sheet of a shove that took the car off the road: up to 5 tries, then it steers off on its own
if (wanted('knock')) {
  for (let attempt = 0; attempt < 10; attempt++) {
    await launch('tc2', 0.1);
    await set({ kind: 'ring', v: 3.2, lane: -2.7 });
    await page.waitForTimeout(6000);
    await stageRel(4, -7, Math.PI / 2, 9);
    await page.waitForTimeout(5000);
    const info = await page.evaluate(() => ({ off: window.__ee.offFrames }));
    const prog = await progress();
    if (info.off < 20 || !prog.learnerHits) continue;
    await set({ kind: 'steeroff', steer: 1, v: 5 });
    const text = await waitSheet(25);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${outDir}/ee-knock-${size.join('x')}.png` });
    console.log('knock: attempt', attempt + 1, JSON.stringify(info), JSON.stringify(prog), '|', text.slice(0, 420));
    break;
  }
}
// own fault after the window: a rear-end hit on the lapping player, then 4.5 s later it steers off
if (wanted('ownoff')) {
  for (const side of [1, -1]) {
    await launch('tc2', 0.1);
    await set({ kind: 'ring', v: 3.2 });
    await page.waitForTimeout(6000);
    await stageRel(-8, 0, 0, 8);
    await page.waitForTimeout(4500);
    const before = (await sheetText()) || 'no sheet';
    await set({ kind: 'steeroff', steer: side, v: 5 });
    const text = (await waitSheet(25)) || 'no sheet';
    console.log(`ownoff side ${side}: before the steer: ${before.slice(0, 60)} | after: ${text.slice(0, 200)} | engine ${JSON.stringify(await progress())}`);
  }
}
console.log('errors:', errors.join(' | ') || 'none');
console.log('summary:', results.map((one) => (one.ok ? 'ok ' : 'FAIL ') + one.name).join(', '));
await browser.close();
srv.stop();
process.exit(0);
