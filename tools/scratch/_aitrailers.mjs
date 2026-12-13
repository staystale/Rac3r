// _aitrailers.mjs - THE AI RIGS' TRAILERS, MEASURED (scratch, ?aitrailers). The player's Scanyah and
// its trailer against AI lorries of its class, the real game's sim stepped by hand with the demo
// driver on the player (?autopilot), nothing drawn. Per run (a level, a trailer, the switch, a
// seed) one JSON line: the grid (each slot's distance back, the overlaps, the corners off the road),
// then per AI rig after the green: the biggest trailer angle (in the first FIRST_S s and overall),
// its laps and lap times, seconds off the road, resets (jumps of 3 m or more in a step), damage
// hits and rolls, the gain over its worst 10 s.
// LEVELS=thruston,stock-car TRAILERS=curtain,box SWITCH=on,off SEEDS=1,2 AI=5 RUN_S=120 GRID_ONLY=1
//   CHECK_PORT=8094 node tools/scratch/_aitrailers.mjs
// SHOT=dir writes screenshots (the grid before the green and one mid-race) at both phone sizes.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const list = (name, fallback) => (process.env[name] || fallback).split(',');
const RUN_S = Number(process.env.RUN_S || 120), FIRST_S = 20, AI = Number(process.env.AI || 5);
const SHOT = process.env.SHOT || '';
const QUERY = '&skip=world,ground,car&autopilot=1'
  + (process.env.EXTRA || '');

/** Page side: every body's box and the grid's slot distances (m back of the pole car). */
async function gridReport() {
  const game = window.__game;
  const querySub = (await import('/src/world/tyrewall.ts')).querySubtrack;
  const sub = game.level.subtrack, total = sub.totalDist;
  const slotBackM = (await import('/src/game/gridlen.ts')).slotBackM;
  const along = (car) => querySub(sub, car.x, car.y).trackDist;
  const rigs = [game.car, ...game.ai.map((entry) => entry.car)];
  const bodies = [];
  rigs.forEach((car, who) => {
    bodies.push({ who, part: 'cab', body: car });
    if (car.trailer) bodies.push({ who, part: 'trailer', body: car.trailer });
  });
  const corners = (body) => {
    const cos = Math.cos(body.heading), sin = Math.sin(body.heading);
    const half = body.spec.len / 2, side = body.spec.wid / 2;
    return [[half, side], [half, -side], [-half, -side], [-half, side]]
      .map(([fore, left]) => ({ x: body.x + cos * fore - sin * left,
        y: body.y + sin * fore + cos * left }));
  };
  const axes = (poly) => poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length];
    return { x: q.y - p.y, y: p.x - q.x };
  });
  const span = (poly, axis) => {
    const dots = poly.map((p) => p.x * axis.x + p.y * axis.y);
    return [Math.min(...dots), Math.max(...dots)];
  };
  const overlap = (a, b) => {
    const pa = corners(a), pb = corners(b);
    let least = Infinity;
    for (const axis of [...axes(pa), ...axes(pb)]) {
      const norm = Math.hypot(axis.x, axis.y);
      const [a0, a1] = span(pa, axis), [b0, b1] = span(pb, axis);
      const depth = (Math.min(a1, b1) - Math.max(a0, b0)) / norm;
      if (depth <= 0) return 0;
      least = Math.min(least, depth);
    }
    return least;
  };
  const pairs = [];
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    if (bodies[i].who === bodies[j].who) continue;
    const depth = overlap(bodies[i].body, bodies[j].body);
    if (depth > 0) pairs.push(`${bodies[i].who}${bodies[i].part[0]}-${bodies[j].who}${bodies[j].part[0]}:${depth.toFixed(2)}`);
  }
  const pole = game.poleCar || rigs[0];
  const rows = rigs.map((car, who) => {
    const back = (((along(pole) - along(car)) % total) + total) % total;
    return { who: who === 0 ? 'player' : 'ai' + (who - 1), id: String(car.spec.id).split('#')[0],
      backM: +back.toFixed(2), slot: car._slot, designedM: +slotBackM(car._slot, 0).toFixed(2), trailer: car.trailer ? (car.trailer.spec.cargo || 'curtain') : null,
      tailBackM: car.trailer ? +((((along(pole) - along(car.trailer)) % total) + total) % total
        + car.trailer.spec.len / 2).toFixed(2) : null,
      hitchDeg: car.trailer ? +(Math.abs(Math.atan2(Math.sin(car.trailer.heading - car.heading),
        Math.cos(car.trailer.heading - car.heading))) * 180 / Math.PI).toFixed(1) : null };
  });
  const edge = Math.max(...bodies.flatMap((entry) => corners(entry.body)
    .map((point) => querySub(sub, point.x, point.y).dist)));
  return { rows, overlaps: pairs, cornerMaxFromCentreM: +edge.toFixed(2),
    roadHalfWidthM: sub.width / 2 };
}

/** Page side: run frames, sampling every AI rig each frame; returns the run's rows. */
async function raceRun([frames, firstFrames]) {
  const game = window.__game;
  const querySub = (await import('/src/world/tyrewall.ts')).querySubtrack;
  const sub = game.level.subtrack, total = sub.totalDist;
  const cars = () => [game.car, ...game.ai.map((entry) => entry.car)];
  const stat = new Map();
  const angle = (car) => car.trailer ? Math.abs(Math.atan2(
    Math.sin(car.trailer.heading - car.heading), Math.cos(car.trailer.heading - car.heading))) : 0;
  let greenAt = -1;
  for (const car of cars()) {
    stat.set(car, { first: 0, peak: 0, offF: 0, resets: 0, hits0: car.dmgHits || 0, rolls: 0,
      wasRoll: false, last: { x: car.x, y: car.y }, ev: [], lapAt: [], lap: 0, prog: [], tr: 0 });
  }
  for (let frame = 0; frame < frames; frame++) {
    window.__rt.step(1);
    if (greenAt < 0 && game.start && game.start.green) greenAt = frame;
    for (const car of cars()) {
      const s = stat.get(car);
      const jump = Math.hypot(car.x - s.last.x, car.y - s.last.y);
      const note = (what) => { if (s.ev.length < 12) s.ev.push(`${what}@${((frame - greenAt) / 60).toFixed(1)}s p${Math.round(car._prog ?? 0)} v${Math.hypot(car.vx, car.vy).toFixed(1)} h${(angle(car) * 57.3).toFixed(0)}`); };
      if (jump > 3) { s.resets++; note('jump'); }
      s.last = { x: car.x, y: car.y };
      const roll = !!(car.roll && car.roll.phase !== 'none' && car.roll.phase !== undefined);
      if (roll && !s.wasRoll) { s.rolls++; note('roll'); }
      s.wasRoll = roll;
      if (greenAt >= 0) {
        const hitch = angle(car);
        if (hitch > 1.0 && s.peak <= 1.0) note('fold');
        s.peak = Math.max(s.peak, hitch);
        if (frame - greenAt < firstFrames) s.first = Math.max(s.first, hitch);
        const near = querySub(sub, car.x, car.y);
        if (near && near.dist > sub.width / 2) { if (!s.wasOff) note('off'); s.offF++; s.wasOff = true; } else s.wasOff = false;
        const lap = Math.floor((car._prog ?? 0) / total);
        if (lap > s.lap) { s.lap = lap; s.lapAt.push(frame - greenAt); }
        if ((frame - greenAt) % 600 === 0) s.prog.push(car._prog ?? 0);
      }
    }
  }
  const deg = (rad) => +(rad * 180 / Math.PI).toFixed(1);
  return { greenAt, total, rows: cars().map((car, who) => {
    const s = stat.get(car), gains = s.prog.slice(1).map((p, i) => p - s.prog[i]);
    const laps = s.lapAt.map((f, i) => +((f - (i ? s.lapAt[i - 1] : 0)) / 60).toFixed(1));
    return { who: who === 0 ? 'player' : 'ai' + (who - 1), trailer: !!car.trailer,
      firstPeakDeg: deg(s.first), peakDeg: deg(s.peak), lapsDone: s.lap, lapS: laps,
      offS: +(s.offF / 60).toFixed(1), resets: s.resets, hits: (car.dmgHits || 0) - s.hits0,
      rolls: s.rolls, ev: s.ev.join(' '), progM: Math.round(car._prog ?? 0),
      worst10sM: gains.length ? Math.round(Math.min(...gains)) : null };
  }) };
}

const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const level of list('LEVELS', 'thruston')) for (const trailer of list('TRAILERS', 'curtain'))
    for (const seed of list('SEEDS', '1')) for (const sw of list('SWITCH', 'on')) {
      const page = await openPage(browser, server.url, level, errors,
        QUERY + (sw === 'on' ? '&aitrailers=1' : ''));
      if (process.env.DBG) await page.evaluate((values) => Object.assign(globalThis, values), Object.fromEntries(process.env.DBG.split(',').map((pair) => { const [key, value] = pair.split('='); return ['__' + key, Number(value)]; })));
      await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
      await page.evaluate((value) => window.__rt.seed(value), Number(seed));
      await page.evaluate(launchLevel, [level, { car: process.env.CAR || 'scanyah-r450', ai: AI,
        diff: 2, aiCars: process.env.AICARS || 'class', traffic: 0,
        ...(trailer !== 'curtain' ? { trailer } : {}) }]);
      await page.waitForTimeout(SETTLE_MS);
      await page.evaluate(() => window.__rt.step(5));
      const tag = { level, trailer, seed: Number(seed), sw };
      console.log('GRID ' + JSON.stringify({ ...tag, ...(await page.evaluate(gridReport)) }));
      if (process.env.GRID_ONLY) { await page.context().close(); continue; }
      const run = await page.evaluate(raceRun, [RUN_S * 60, FIRST_S * 60]);
      console.log('RACE ' + JSON.stringify({ ...tag, greenAt: run.greenAt, total: run.total }));
      for (const row of run.rows) console.log('  ' + JSON.stringify(row));
      await page.context().close();
    }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
