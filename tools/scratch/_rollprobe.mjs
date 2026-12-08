// _rollprobe.mjs - A ROLLING START, MEASURED (scratch, 12-08; owner: lorries' trailers are jerked off
// by a rolling start and the wait before the countdown is 10-15 s). The real game's sim stepped by
// hand (determinism.mjs), no loading cover: per frame (1/60 s) from the launch to AFTER_S s past
// the green - the clock (game.start.t), the gantry's reds, the green, the tractor's speed, the
// trailer's speed, its acceleration (|dv| / dt), the hitch force (trailer mass x that) and jerk
// (its change / dt), the pin (pinFree, pinGap), and the biggest one-frame speed jump of the
// tractor. Prints the phase times and, for the first FIRST_S s of the sim, the peaks.
// [LEVEL=stock-car] [CAR=scanyah-r450] [TRAILER=curtain|none|<cargo id>] [AI=3] [FIRST_S=3]
// [AFTER_S=2] [RAC3R_QUERY="&cargo=1&cargomore=1"] [CHECK_PORT]   node tools/scratch/_rollprobe.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'stock-car', CAR = process.env.CAR || 'scanyah-r450';
const TRAILER = process.env.TRAILER || 'curtain', AI = Number(process.env.AI || 3);
const PREROLL = process.env.PREROLL === '1', FIRST_S = Number(process.env.FIRST_S || 3), AFTER_S = Number(process.env.AFTER_S || 2);

/** Page side: one frame's reading. */
function tick() {
  const log = window.__rp, game = window.__game, car = game.car, trailer = car.trailer;
  const speed = Math.hypot(car.vx, car.vy), start = game.start;
  const dt = start.t - (log.prevT ?? -1);
  log.prevT = start.t;
  if (!(dt > 0 && dt < 0.1)) return;
  const row = { t: start.t, reds: log.lights.reds, green: !!start.green || start.t >= start.tGreen,
    on: start.on, speed, pre: !!log.inPre, placed: !!start.placed, x: car.x, y: car.y, hd: car.heading, gap: trailer ? trailer.pinGap : 0, free: trailer ? !!trailer.pinFree : 0, roll: car.roll ? car.roll.phase : 0, hit: car.dmgHits || 0, latG: trailer && trailer.t && trailer.t.ay ? Math.abs(trailer.t.ay) / 9.81 : 0, pullShare: trailer && trailer._tipPull && log.tipPoint ? Math.abs(trailer._tipPull) / log.tipPoint(trailer) : 0, cabLatG: car.t && car.t.ay ? Math.abs(car.t.ay) / 9.81 : 0, thd: trailer ? trailer.heading : 0, tyaw: trailer ? trailer.yawRate : 0, tx: trailer ? trailer.x : 0, ty: trailer ? trailer.y : 0 };
  if (trailer) {
    const tspeed = Math.hypot(trailer.vx, trailer.vy);
    if (log.prev) {
      const accel = Math.hypot(trailer.vx - log.prev.vx, trailer.vy - log.prev.vy) / dt;
      row.accel = accel;
      row.force = accel * (trailer.spec.mass || 0);
      if (log.prevAccel !== undefined) row.jerk = (accel - log.prevAccel) / dt;
      log.prevAccel = accel;
      row.dvTractor = Math.abs(speed - log.prev.speed);
    }
    log.prev = { vx: trailer.vx, vy: trailer.vy, speed };
    row.tspeed = tspeed;
    row.pinFree = !!trailer.pinFree;
    row.pinGap = trailer.pinGap || 0;
    row.mass = trailer.spec.mass;
  } else if (log.prev) {
    row.dvTractor = Math.abs(speed - log.prev.speed);
    log.prev = { speed };
  } else log.prev = { speed };
  if (log.rows.length < 6 && trailer) row.snap = { c: [car.x, car.y, car.vx, car.vy, car.heading].map((v) => +v.toFixed(2)),
    t: [trailer.x, trailer.y, trailer.vx, trailer.vy, trailer.heading].map((v) => +v.toFixed(2)), free: !!trailer.pinFree, towed: !!trailer.towedBy };
  log.rows.push(row);
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL_ID, errors, '&skip=world,ground,car' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 1);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: CAR, ai: AI, diff: 2, aiCars: 'class', traffic: 0,
    ...(TRAILER === 'none' ? { trailer: 'none' } : TRAILER === 'curtain' ? {} : { trailer: TRAILER }) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(async () => {
    const lamps = await import('/src/world/startlights.ts');
    const tip = await import('/src/physics/tip.ts');
    window.__rp = { lights: lamps.START_LIGHTS, rows: [], tipPoint: tip.tipPoint };
  });
  await page.evaluate(`window.__rpTick = ${tick.toString()};`);
  if (PREROLL) await page.evaluate(async () => {
    const loop = await import('/src/game/loop.ts'), pre = await import('/src/game/rollpreroll.ts');
    pre.registerWorldStep((inp) => { const ok = loop.stepWorld(inp); window.__rpTick(); return ok; });
    window.__rp.inPre = true;
    let slices = 0;
    while (pre.prerollLeft() && slices < 5000) { pre.prerollSlice(); slices++; }
    window.__rp.inPre = false;
    pre.registerWorldStep(loop.stepWorld);
    window.__rp.preSlices = slices;
  });
  for (let chunk = 0; chunk < 60; chunk++) {
    const done = await page.evaluate((afterS) => {
      for (let i = 0; i < 300; i++) {
        window.__rt.step(1); window.__rpTick();
        const rows = window.__rp.rows, last = rows[rows.length - 1];
        const greenAt = rows.findIndex((row) => row.green && row.on);
        if (greenAt >= 0 && last.t - rows[greenAt].t > afterS) return true;
      }
      return false;
    }, AFTER_S);
    if (done) break;
  }
  const rows = await page.evaluate(() => window.__rp.rows);
  const greenAt = rows.findIndex((row) => row.green && row.on);
  const firstRed = rows.findIndex((row) => row.reds > 0);
  const t0 = rows.findIndex((row) => row.on && !row.pre);
  const cut = (set) => { const bad = set.findIndex((row) => row.pinFree || (row.roll && row.roll !== 0)); return (bad < 0 ? set : set.slice(0, bad)).slice(2); };
  const preRows = cut(rows.filter((row) => row.pre));
  const f = (v, d = 2) => (Number.isFinite(v) ? +v.toFixed(d) : v);
  // (the peaks: the first FIRST_S s of the shown sim, the two steps a trailer is lined up in left out, and up to the
  // first roll or broken pin - a rolled rig's numbers are the roll's, reported on their own)
  const early = cut(rows.filter((row) => !row.pre).slice(0, Math.round(FIRST_S * 60)));
  const peak = (key, set = early) => Math.max(0, ...set.map((row) => Math.abs(row[key] ?? 0)));
  const speedAtGreen = rows[greenAt]?.speed, mass = rows.find((row) => row.mass)?.mass;
  console.log('RESULT ' + JSON.stringify({ level: LEVEL_ID, car: CAR, trailer: TRAILER, ai: AI,
    mass, startsAtFrame: t0, tGreenS: f(rows[greenAt]?.t, 2), firstRedAtS: f(rows[firstRed]?.t, 2),
    redsToGreenS: f(rows[greenAt]?.t - rows[firstRed]?.t, 2), speedAtGreen: f(speedAtGreen),
    peakTrailerAccel: f(peak('accel')), peakHitchForceN: f(peak('force'), 0), peakJerk: f(peak('jerk'), 0),
    biggestTractorDvFrame: f(peak('dvTractor'), 3), prerolledRows: preRows.length, prerollEndS: f(preRows[preRows.length - 1]?.t, 2), preSpeedEnd: f(preRows[preRows.length - 1]?.speed), prePeakForceN: f(peak('force', preRows), 0), prePeakJerk: f(peak('jerk', preRows), 0), prePinFree: preRows.some((row) => row.pinFree),
    peakTipShare: f(Math.max(0, ...rows.map((row) => row.pullShare ?? 0)), 3), peakLatG: f(Math.max(0, ...rows.map((row) => row.latG ?? 0)), 3), rolledAtS: f(rows.find((row) => row.roll && row.roll !== 0)?.t, 2),
    pinFreeEver: rows.some((row) => row.pinFree), pinFreeAtS: f(rows.find((row) => row.pinFree)?.t, 2),
    pinGapMax: f(Math.max(0, ...rows.map((row) => row.pinGap)), 3), errors: errors.slice(0, 2).join(' | ') || 'none' }));
  if (process.env.WIN) { const [a, b] = process.env.WIN.split(',').map(Number); for (let i = a; i < b; i++) { const r = rows[i]; console.log('WIN ' + i + ' t' + r.t.toFixed(3) + ' pl' + (r.placed ? 1 : 0) + ' v' + r.speed.toFixed(2) + ' tv' + (r.tspeed ?? 0).toFixed(2) + ' gap' + (r.gap ?? 0).toFixed(3) + ' x' + r.x.toFixed(1) + ' y' + r.y.toFixed(1) + ' h' + r.hd.toFixed(3) + ' roll' + r.roll + ' hits' + r.hit + ' free' + (r.free ? 1 : 0) + ' thd' + r.thd.toFixed(4) + ' tyaw' + r.tyaw.toFixed(4) + ' tx' + r.tx.toFixed(2) + ' ty' + r.ty.toFixed(2)); } }
  if (process.env.SPIKES) rows.map((row, i) => [i, row]).filter(([, row]) => (row.accel ?? 0) > 20 || (row.dvTractor ?? 0) > 0.3).slice(0, 12).forEach(([i, row]) => console.log('SPIKE ' + i + ' ' + JSON.stringify({ ...row, snap: undefined, mass: undefined, pinGap: undefined })));
  if (process.env.DEBUG) [690, 693, 694, 695, 696, 697, 698, 699, 700, 701].forEach((i) => console.log('ROW ' + i + ' ' + JSON.stringify({ ...rows[i], snap: undefined, mass: undefined, pinGap: undefined })));
  if (process.env.DEBUG) rows.slice(0, 6).forEach((row) => console.log('SNAP ' + JSON.stringify(row.snap)));
  console.log('LIGHTS ' + JSON.stringify(rows.reduce((out, row, i) => {
    if (i === 0 || row.reds !== rows[i - 1].reds || row.green !== rows[i - 1].green) out.push([row.reds, row.green ? 1 : 0, f(row.t, 2)]);
    return out;
  }, [])));
  const secs = [0, 0.5, 1, 2, 3, 5, 8, 10].map((s) => rows[t0 + Math.round(s * 60)]).filter(Boolean);
  console.log('SPEEDS(t,tractor,trailer) ' + secs.map((row) => `${f(row.t, 1)}:${f(row.speed, 1)}:${f(row.tspeed ?? NaN, 1)}`).join(' '));
} finally {
  await browser.close();
  server.stop();
}
