// _rollspeed.mjs - MEASURE (owner 12-02: "upgraded cars on rolling starts can be quicker than
// their stock counterparts"): a rolling start with your car at a set of levels (the garage's: only
// your car has levels; the AI's power is its driver's), in the real game, deterministic, nothing
// drawn, AI of your class. Every frame from the launch to AFTER_S s past the green:
// - BEFORE THE GREEN: your car's widest gap off its slot (m; + = ahead of it), its speed over the
//   pole's at most (m/s); every car's widest gap off its slot; bumps (damage hits with a car within
//   6 m);
// - AT THE GREEN: the field's speed spread (max - min, m/s), your speed and the pole's, your gap
//   off your slot, the cars out of place (not at their slot's rank along the track), the time;
// - AFTER: bumps in the first AFTER_S s, your place then (1 = leading).
// ?rollgrid adds: the pole's real crossing of the line vs game.start.tGreen (poleCross / tGreenSet),
// the gantry's reds (START_LIGHTS) as [reds, game.start.t], and THE RELEASE: every car's speed change
// over the first 0.5 s after the green (dvMin / dvMax: a drop is a lurch), the most wheelSpin then,
// and the gear and revs at the green (gears, rpmMin / rpmMax).
// After the green your car is on ?autopilot (the AI drives it).
// [LEVEL=stock-car] [CAR=saloon-rwd] [CAR_LEVELS=engine=10,body=3 | stock] [AI=11] [SEED=1]
// [AFTER_S=10] [TRAFFIC=0] [CHECK_PORT] [RAC3R_QUERY]   (LEVEL=highway: by the road frames)
//   node tools/scratch/_rollspeed.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'stock-car', CAR = process.env.CAR || 'saloon-rwd';
const AI = Number(process.env.AI || 11), SEED = Number(process.env.SEED || 1);
const AFTER_S = Number(process.env.AFTER_S || 10);
const LEVELS = (process.env.CAR_LEVELS || 'stock') === 'stock' ? null : Object.fromEntries(
  process.env.CAR_LEVELS.split(',').map((pair) => pair.split('=')).map(([key, value]) => [key,
    Number(value)]));
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: the release - speed change per car over the first 0.5 s after the green. */
function releaseWatch(log, game, cars, green, speedOf) {
  if (!green) return;
  if (!log.rel) {
    log.rel = cars.map((one) => ({ v0: speedOf(one.car) }));
    log.tGreenSet = game.start.tGreen;
    log.tGreenReal = game.start.t;
    log.gears = cars.map((one) => one.car.gear).join('');
    const revs = cars.map((one) => one.car.rpm);
    log.rpmMin = Math.min(...revs);
    log.rpmMax = Math.max(...revs);
    log.dvMin = 0;
    log.dvMax = 0;
    log.spinMax = 0;
  }
  if (game.start.t - log.tGreenReal > 0.5) return;
  cars.forEach((one, i) => {
    const dv = speedOf(one.car) - log.rel[i].v0;
    log.dvMin = Math.min(log.dvMin, dv);
    log.dvMax = Math.max(log.dvMax, dv);
    if ((one.car.wheelSpin || 0) > log.spinMax) {
      log.spinMax = one.car.wheelSpin;
      log.spinWho = `slot${one.slot}:${String(one.car.spec.id).split('#')[0]}:thr${(one.car.throttleUsed ?? -1).toFixed(2)}:gear${one.car.gear}:t+${(game.start.t - log.tGreenReal).toFixed(2)}`;
    }
  });
}

/**
 * Page side: GOSTEP - the speed change of every car over one frame (one window.__rt.step(1)), for
 * the frame before the first green frame (k -1), the first frame with the green on (k 0: the step
 * the green comes on) and the next (k 1): v0, d (m/s), throttleUsed after.
 */
function goStep(log, game, cars, green, speedOf) {
  const now = cars.map((one) => speedOf(one.car));
  if (green && log.goK == null) log.goK = -1;
  if (log.goK != null && log.goK <= 1 && log.goPrev) {
    log.go = log.go || {};
    log.go[log.goK] = cars.map((one, i) => ({ me: one.me, v0: log.goPrev[i], v1: now[i],
      d: now[i] - log.goPrev[i], thr: one.car.throttleUsed }));
    log.goK++;
  }
  // (the first 30 frames, 0.5 s: each car's deepest speed loss since before the green, and when)
  if (green && log.goPrev) {
    if (!log.goV0) { log.goV0 = log.goPrev; log.goN = 0; log.goMin = now.map(() => 0); log.goAt = now.map(() => 0); }
    if (log.goN < 30) {
      log.goN++;
      now.forEach((speed, i) => {
        if (speed - log.goV0[i] < log.goMin[i]) { log.goMin[i] = speed - log.goV0[i]; log.goAt[i] = log.goN; }
      });
    }
  }
  log.goPrev = now;
}

/** Page side: one frame. */
function tickRoll() {
  const log = window.__rs, game = window.__game, frameS = 1 / 60;
  log.t += frameS;
  const cars = [{ car: game.car, slot: log.mySlot, me: true },
    ...game.ai.map((entry) => ({ car: entry.car, slot: entry.car._slot || 0, me: false }))];
  const pole = game.poleCar || game.car, sub = log.sub, total = log.hw ? Infinity : sub.totalDist;
  // (the highway: up the road by its road frame - highwayrace.ts hwSlot)
  const distOf = (car) => (log.hw ? (car._hwf ? car._hwf.s : NaN)
    : log.query(sub, car.x, car.y).trackDist);
  const poleD = distOf(pole);
  const offSlot = (one) => {
    let gap = distOf(one.car) - (poleD - log.backM(one.slot, log.step));
    if (!log.hw) gap -= Math.round(gap / total) * total;
    return gap;
  };
  const speedOf = (car) => Math.hypot(car.vx, car.vy);
  const green = game.start.green || game.start.t >= game.start.tGreen;
  window.goStep(log, game, cars, green, speedOf);
  if (!log.hw && log.prevPoleD != null && log.prevPoleD > total - 60 && poleD < 60
    && log.poleCross == null) log.poleCross = game.start.t;
  log.prevPoleD = poleD;
  // (the highway: the pole's road distance past the marker's start + the line, HW_LINE_M)
  if (log.hw && log.poleCross == null && game.start.markerS0 !== undefined && pole._hwf
    && pole._hwf.s >= game.start.markerS0 + log.lineM) log.poleCross = game.start.t;
  if (log.lights.reds !== log.lastReds || log.lights.green !== log.lastGreen) {
    log.lightLog.push([log.lights.reds, log.lights.green ? 1 : 0, +game.start.t.toFixed(3)]);
    log.lastReds = log.lights.reds;
    log.lastGreen = log.lights.green;
  }
  releaseWatch(log, game, cars, green, speedOf);
  // bumps (a racer hit with another racer within 6 m; with a traffic car within 6 m, apart)
  const traffic = game.traffic && game.traffic.cars ? game.traffic.cars : [];
  for (const one of cars) {
    const hits = one.car.dmgHits || 0, was = log.hits.get(one.car) ?? hits;
    log.hits.set(one.car, hits);
    if (hits > was && traffic.some((other) => Math.hypot(other.x - one.car.x,
      other.y - one.car.y) < 6)) {
      if (!green) log.trafficBefore++;
      else if (log.tGreen != null && log.t - log.tGreen < log.afterS) log.trafficAfter++;
    }
    if (hits > was && cars.some((other) => other !== one && Math.hypot(other.car.x - one.car.x,
      other.car.y - one.car.y) < 6)) {
      if (!green) log.bumpsBefore++;
      else if (log.tGreen != null && log.t - log.tGreen < log.afterS) log.bumpsAfter++;
    }
  }
  if (!green) {
    if (!game.start.on) return;
    for (const one of cars) {
      const gap = offSlot(one);
      if (one.me) {
        if (Math.abs(gap) > Math.abs(log.myOff)) log.myOff = gap;
        log.myOver = Math.max(log.myOver, speedOf(one.car) - speedOf(pole));
      }
      if (Math.abs(gap) > Math.abs(log.fieldOff)) log.fieldOff = gap;
    }
    return;
  }
  if (log.tGreen == null) {
    log.tGreen = log.t;
    const speeds = cars.map((one) => speedOf(one.car));
    log.spread = Math.max(...speeds) - Math.min(...speeds);
    log.mySpeed = speedOf(game.car);
    log.poleSpeed = speedOf(pole);
    log.myOffGreen = offSlot(cars[0]);
    const bySlot = [...cars].sort((one, two) => one.slot - two.slot);
    const byTrack = [...cars].sort((one, two) => {
      let gap = distOf(two.car) - distOf(one.car);
      if (!log.hw) gap -= Math.round(gap / total) * total;
      return gap;
    });
    log.outOfPlace = bySlot.filter((one, rank) => byTrack[rank] !== one).length;
    log.myRankGreen = byTrack.indexOf(cars[0]) + 1;
    log.rankGreen = byTrack;
    log.fieldOffGreen = Math.max(...cars.map((one) => Math.abs(offSlot(one))));
  }
  if (log.placeAfter == null && log.t - log.tGreen >= log.afterS) {
    const byProg = [...cars].sort((one, two) => (log.hw ? distOf(two.car) - distOf(one.car)
      : (two.car._prog ?? 0) - (one.car._prog ?? 0)));
    log.placeAfter = byProg.indexOf(cars[0]) + 1;
    log.heldAfter = byProg.filter((one, rank) => log.rankGreen[rank].car === one.car).length;
    log.done = true;
  }
}

/** Page side: step frames until done or the frame budget is spent. */
function stepRoll(count) {
  for (let frame = 0; frame < count && !window.__rs.done; frame++) {
    window.__rt.step(1);
    window.__rsTick();
  }
  return window.__rs.done;
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL_ID, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: CAR, ai: AI, diff: 2, aiCars: 'class',
    traffic: Number(process.env.TRAFFIC || 0), ...(LEVELS ? { levels: LEVELS } : {}), }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(async (afterS) => {
    const world = await import('/src/world/state.ts'), wall = await import('/src/world/tyrewall.ts');
    const gridlen = await import('/src/game/gridlen.ts'), grid = await import('/src/game/grid.ts');
    const lamps = await import('/src/world/startlights.ts');
    const state = await import('/src/game/state.ts'), shared = state.shared;
    const hwRace = world.LEVEL.endless ? await import('/src/highwayrace.ts') : null;
    window.__rs = { lineM: hwRace ? hwRace.HW_LINE_M : 0, lights: lamps.START_LIGHTS, lightLog: [], lastReds: -1, lastGreen: null,
      poleCross: null, prevPoleD: null, t: 0, sub: world.LEVEL.subtrack, query: wall.querySubtrack, hw: !!hwRace,
      backM: hwRace ? (slot) => hwRace.hwSlot(state.hwLevel(), slot).backM : gridlen.slotBackM,
      step: grid.GRID_STEP, mySlot: shared.gridSlot || 0,
      hits: new Map(), bumpsBefore: 0, bumpsAfter: 0, trafficBefore: 0, trafficAfter: 0, myOff: 0, myOver: -Infinity, fieldOff: 0,
      tGreen: null, placeAfter: null, done: false, afterS };
  }, AFTER_S);
  await page.evaluate(`window.__rsTick = ${tickRoll.toString()}; window.releaseWatch = ${releaseWatch.toString()}; window.goStep = ${goStep.toString()};`);
  for (let chunk = 0; chunk < 40; chunk++) {
    if (await page.evaluate(stepRoll, 600)) break;
  }
  const out = await page.evaluate(() => ({ ...window.__rs, sub: undefined, query: undefined,
    backM: undefined, hits: undefined, rankGreen: undefined, lights: undefined, rel: undefined, cars: window.__game.ai.length + 1,
    mods: { ...window.__game.car.mods } }));
  const fix = (value, places = 2) => (Number.isFinite(value) ? +value.toFixed(places) : value);
  for (const frame of ['-1', '0', '1']) {
    const rows = (out.go || {})[frame] || [];
    const ai = rows.filter((row) => !row.me), me = rows.find((row) => row.me);
    const ds = ai.map((row) => row.d);
    console.log('GOSTEP ' + JSON.stringify({ level: LEVEL_ID, seed: SEED, k: Number(frame),
      aiMin: fix(Math.min(...ds), 3), aiMax: fix(Math.max(...ds), 3), me: me && fix(me.d, 3),
      aiLosing: ai.filter((row) => row.d < -0.01).length,
      aiThr: ai.map((row) => fix(row.thr ?? -1, 2)).join(','), meThr: me && fix(me.thr ?? -1, 2),
      v0: ai.map((row) => fix(row.v0, 2)).join(',') }));
  }
  const mins = out.goMin || [], ats = out.goAt || [];
  const aiIdx = mins.map((_, i) => i).filter((i) => i > 0);
  const worst = aiIdx.reduce((best, i) => (mins[i] < mins[best] ? i : best), aiIdx[0]);
  console.log('GOLOSS ' + JSON.stringify({ level: LEVEL_ID, seed: SEED,
    aiWorstLoss05s: fix(mins[worst], 3), atFrame: ats[worst], meLoss05s: fix(mins[0], 3),
    meAtFrame: ats[0], aiLosingCars: aiIdx.filter((i) => mins[i] < mins[0] - 0.02).length }));
  console.log('RESULT ' + JSON.stringify({ level: LEVEL_ID, car: CAR, levels: process.env
    .CAR_LEVELS || 'stock', seed: SEED, switches: process.env.RAC3R_QUERY || '-',
  power: fix(out.mods.power, 3), mySlot: out.mySlot, greenS: fix(out.tGreen, 1),
  myOffMax: fix(out.myOff), myOverPoleMax: fix(out.myOver), fieldOffMax: fix(out.fieldOff),
  spreadGreen: fix(out.spread), mySpeedGreen: fix(out.mySpeed), poleSpeedGreen: fix(out.poleSpeed),
  myOffGreen: fix(out.myOffGreen), outOfPlace: out.outOfPlace, myRankGreen: out.myRankGreen,
  bumpsBefore: out.bumpsBefore, bumpsAfter: out.bumpsAfter, placeAfter: out.placeAfter,
  fieldOffGreen: fix(out.fieldOffGreen), heldAfter: out.heldAfter, cars: out.cars,
  trafficBefore: out.trafficBefore, trafficAfter: out.trafficAfter,
  tGreenSet: fix(out.tGreenSet, 3), tGreenReal: fix(out.tGreenReal, 3),
  poleCross: fix(out.poleCross, 3), dvMin: fix(out.dvMin), dvMax: fix(out.dvMax),
  spinMax: fix(out.spinMax), spinWho: out.spinWho, gears: out.gears, rpmMin: fix(out.rpmMin, 0),
  rpmMax: fix(out.rpmMax, 0), lights: JSON.stringify(out.lightLog),
  errors: errors.slice(0, 2).join(' | ') || 'none' }));
} finally {
  await browser.close();
  server.stop();
}
