// _patchgrip.mjs - HOW THE AI DRIVES OVER A PATCH OF SNOW / ICE / WATER / OIL / MUD (?feltgrip).
// Node, no browser: one AI alone laps TWICE with a patch of LEN m laid across the road on its racing
// line (made first, as the weather arrives after it) at a PLACE: straight (the longest straight,
// the middle of it), brake (the patch ends 10 m past the braking point of the biggest braking
// zone), corner (the patch's middle on the apex of a corner of 20-35 m/s). Per run: lap times,
// the window (patch - 100 m .. patch + 100 m): min speed, mean speed, time, brake time, peak
// brake, hardest slowing (m/s2); seconds off the road and spins of the lap; a speed trace per 5 m.
// node tools/scratch/_patchgrip.mjs [level] [car] [diff] [tseeds] [kinds] [lens] [places]
//   (comma lists; FELTGRIP=1 in the environment is the switch on)
// Output: one JSON line per run on stdout.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { resetCoverField } from '../../src/world/coverfield.ts';
import { spillOil } from '../../src/world/oil.ts';
import { getCell } from '../../src/world/wear.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const [lv = 'thruston', carId = 'hatch-rwd', diff = '2', seedArg = '3,7,11',
  kindArg = 'none,snow,ice,wet,oil,mud', lenArg = '10,60', placeArg = 'straight,brake,corner'] =
  process.argv.slice(2);
const BIN = 5, WIN = 100, FLAT = 'FELTGRIP' in process.env;

/** The line's places: s (m along the line) of the straight's middle, the brake point, the apex. */
function places(line, spec) {
  const pts = line.pts, sp = line.sp, n = line.n, prof = profileOf(line, spec);
  let best = { len: 0, at: 0 }, run = 0;
  for (let i = 0; i < n; i++) {
    run = pts[i].R > 300 ? run + 1 : 0;
    if (run * sp > best.len) best = { len: run * sp, at: (i - run / 2) * sp };
  }
  let brake = { fall: 0, at: 0 }, apex = null;
  const reach = Math.round(80 / sp);
  for (let i = 0; i < n; i++) {
    const fall = prof[i] - prof[(i + reach) % n];
    if (fall > brake.fall && i * sp > 300 && i * sp < line.total - 300) brake = { fall, at: i * sp };
  }
  for (let i = 0; i < n; i++) {
    const near = prof[i] > 20 && prof[i] < 35 && pts[i].R < 120 && i * sp > 300
      && i * sp < line.total - 300;
    if (near && (!apex || prof[i] < apex.v)) apex = { v: prof[i], at: i * sp };
  }
  return { straight: best.at, brake: brake.at, corner: apex ? apex.at : brake.at + 200 };
}

/** The patch laid: covers (snow, ice, water), oil and mud cells across the road. */
function lay(kind, line, sub, from, to) {
  if (kind === 'none') return;
  const sp = line.sp, covers = [...(L.LEVEL.covers || [])];
  const spread = (put) => {
    for (let s = from; s <= to; s += 1) {
      const point = line.pts[Math.round(s / sp) % line.n], nx = -Math.sin(point.h),
        ny = Math.cos(point.h);
      for (let off = -sub.width / 2 - 1; off <= sub.width / 2 + 1; off += 1) {
        put(point.x + nx * off, point.y + ny * off, point);
      }
    }
  };
  if (kind === 'snow' || kind === 'ice' || kind === 'wet') {
    for (let s = from; s <= to; s += 2) {
      const point = line.pts[Math.round(s / sp) % line.n];
      covers.push({ x: point.x, y: point.y, w: 3, h: sub.width + 4, cover: kind, shape: 'rect',
        rot: point.h });
    }
    L.LEVEL.covers = covers; L.LEVEL._staticCovers = covers;
    resetCoverField();
  } else if (kind === 'oil') {
    spread((x, y) => spillOil(x, y, 1));
  } else if (kind === 'mud') {
    spread((x, y) => {
      const cell = getCell(Math.floor(x / 1.5), Math.floor(y / 1.5), true);
      if (cell) { cell.base = 'mud'; cell.cover = null; cell.orig = 'mud'; cell.current = 'mud'; }
    });
  }
}

/** One run: the lap tallies and the window's. */
function run(kind, len, place, seed) {
  L.setLevel(lv); L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist, line = racingLine(L.LEVEL);
  const car = makeCar(carId), centre = places(line, car.spec)[place];
  const from = place === 'brake' ? centre + 10 - len : centre - len / 2, to = from + len;
  reset(car, line.pts[0].x, line.pts[0].y, line.pts[0].h);
  lay(kind, line, sub, from, to);
  line.wetEpoch = -1;
  const drv = createAIDriver(L.LEVEL, aiTraits(+diff, 0, 1, seed));
  const w0 = Math.max(0, from - WIN), w1 = Math.min(total, to + WIN), bins = Math.ceil((w1 - w0) / BIN);
  const lapRes = [];
  let t = 0, lap = 0, lapT = 0, lastI = 0, off = 0, spins = 0, spinT = -9;
  let win = null;
  const fresh = () => ({ vMin: 1e9, vSum: 0, n: 0, brakeT: 0, brakePeak: 0, hard: 0, off: 0, spins: 0,
    trace: new Float64Array(bins), cnt: new Float64Array(bins), vPrev: 0 });
  win = fresh();
  while (lap < 2 && t < 400) {
    L.applyGround(car, DT);
    const u = drv.drive(car, DT, { cars: [], lap: lap + 1, laps: 9 });
    step(car, u, DT); L.barrierClamp(car);
    t += DT;
    const idx = drv.state.i ?? lastI, s = idx * line.sp, v = Math.hypot(car.vx, car.vy);
    if (idx < lastI - line.n / 2) {
      lapRes.push({ lapS: +(t - lapT).toFixed(2), win }); lapT = t; lap++; win = fresh();
    }
    lastI = idx;
    const q = L.querySubtrack(sub, car.x, car.y);
    if (q.dist > sub.width / 2 + 1) win.off += DT;
    const slipAng = Math.abs(Math.atan2(car.vy, car.vx) - car.heading) % (2 * Math.PI);
    if (v > 5 && Math.min(slipAng, 2 * Math.PI - slipAng) > 1.2 && t - spinT > 3) {
      win.spins++; spinT = t;
    }
    if (s >= w0 && s <= w1) {
      win.vMin = Math.min(win.vMin, v); win.vSum += v; win.n++;
      if (u.brake > 0.3) win.brakeT += DT;
      win.brakePeak = Math.max(win.brakePeak, u.brake);
      win.hard = Math.max(win.hard, (win.vPrev - v) / DT);
      const bin = Math.min(bins - 1, Math.floor((s - w0) / BIN));
      win.trace[bin] += v; win.cnt[bin]++;
    }
    win.vPrev = v;
  }
  return { lv, kind, len, place, seed, feltgrip: FLAT, from: Math.round(from), to: Math.round(to),
    laps: lapRes.map((lapRow) => {
      const w = lapRow.win;
      return { lapS: lapRow.lapS, vMin: +w.vMin.toFixed(1), vMean: +(w.vSum / Math.max(1, w.n)).toFixed(1),
        winS: +(w.n * DT).toFixed(2), brakeT: +w.brakeT.toFixed(2), brakePeak: +w.brakePeak.toFixed(2),
        hard: +w.hard.toFixed(1), off: +w.off.toFixed(1), spins: w.spins,
        trace: Array.from(w.trace, (sum, k) => w.cnt[k] ? +(sum / w.cnt[k]).toFixed(1) : null) };
    }) };
}

for (const place of placeArg.split(',')) {
  for (const len of lenArg.split(',')) {
    for (const kind of kindArg.split(',')) {
      for (const seed of seedArg.split(',')) {
        if (kind === 'none' && len !== lenArg.split(',')[0]) continue;
        console.log(JSON.stringify(run(kind, +len, place, +seed)));
      }
    }
  }
}
