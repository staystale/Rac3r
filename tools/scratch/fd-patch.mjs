// fd-patch.mjs - PART C MEASUREMENT (no change): where the AI's harsh braking and swerving at a
// patch's edges comes from. Built on tools/scratch/_patchgrip.mjs (one AI laps twice, a patch of
// LEN m laid across the road at a PLACE). In the second lap, in +-EDGE_M of each patch edge, every
// step is tallied: the brake pedal, the decel, the lateral jerk, and BY SOURCE what the braking
// would not have happened without:
//   felt      - the felt grip (ai/driverFelt.ts): braking only because the target is x sqrt(felt)
//   patchPlan - the plan's share of the patch (ai/patchPlan.ts): only because the plan counted it
//   catch     - the understeer floor (ai/driverPedals.ts UNDER_BRAKE 0.35 exactly)
//   plan      - the rest (the corner / braking plan, traffic, mistakes)
// and the steering rate, by: catch (the slide - rear slip past its peak or the front pushing) or
// line (the line's own bend, the lateral target: ai/cornerLine.ts, the line's grip bias).
// node tools/scratch/fd-patch.mjs [level] [car] [diff] [tseeds] [kinds] [lens] [places]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { resetCoverField } from '../../src/world/coverfield.ts';
import { spillOil } from '../../src/world/oil.ts';
import { getCell } from '../../src/world/wear.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { bareMu } = await import('../../src/ai/patchPlan.ts');
const [lv = 'thruston', carId = 'hatch-rwd', diff = '2', seedArg = '3,7,11',
  kindArg = 'none,snow,ice,wet,oil,mud', lenArg = '10,60', placeArg = 'straight,brake,corner'] =
  process.argv.slice(2);
const EDGE_M = 30, FLAT = 'FELTGRIP' in process.env;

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

/** The plan with the patch share taken out: the profile the car would follow without patchPlan. */
function planWithoutPatches(line, spec, traits) {
  const real = profileOf(line, spec, line, traits.kBrake, traits.paceK);
  const saved = line.muPlan, savedProf = line.prof, savedEpoch = line.wetEpoch;
  // (the road's own grip where a patch lies on it: what the plan would use with no patch at all)
  line.muPlan = Float64Array.from(line.pts, (point) => {
    const base = bareMu(point.x, point.y) * (point.edge ?? 1);
    return point.mu < base * 0.95 ? base : point.mu;
  });
  line.prof = {};
  const alt = Float64Array.from(profileOf(line, spec, line, traits.kBrake, traits.paceK));
  line.muPlan = saved; line.prof = savedProf; line.wetEpoch = savedEpoch;
  return { real, alt };
}

/** One run: the second lap's tallies at the patch's two edges. */
function run(kind, len, place, seed) {
  L.setLevel(lv); L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist, line = racingLine(L.LEVEL);
  const car = makeCar(carId), centre = places(line, car.spec)[place];
  const from = place === 'brake' ? centre + 10 - len : centre - len / 2, to = from + len;
  reset(car, line.pts[0].x, line.pts[0].y, line.pts[0].h);
  lay(kind, line, sub, from, to);
  line.wetEpoch = -1;
  const traits = aiTraits(+diff, 0, 1, seed), drv = createAIDriver(L.LEVEL, traits);
  const edges = [from, to];
  const tally = () => ({ steps: 0, brakeS: 0, peakBrake: 0, peakDecel: 0, peakJerk: 0, byClass: {},
    steerCatch: 0, steerLine: 0, peakSteerRate: 0 });
  const rows = [tally(), tally()];
  const bump = (row, cls, brake, decel) => {
    const c = row.byClass[cls] ??= { s: 0, peakBrake: 0, peakDecel: 0 };
    c.s += DT; c.peakBrake = Math.max(c.peakBrake, brake); c.peakDecel = Math.max(c.peakDecel, decel);
  };
  let t = 0, lap = 0, lastI = 0, vPrev = 0, latPrev = 0, steerPrev = 0, planned = null;
  const hist = [];
  while (lap < 2 && t < 400) {
    L.applyGround(car, DT);
    const u = drv.drive(car, DT, { cars: [], lap: lap + 1, laps: 9 });
    step(car, u, DT); L.barrierClamp(car);
    t += DT;
    const idx = drv.state.i ?? lastI, s = idx * line.sp, v = Math.hypot(car.vx, car.vy);
    if (idx < lastI - line.n / 2) lap++;
    lastI = idx;
    if (!planned) planned = planWithoutPatches(line, car.spec, traits);
    const decel = (vPrev - v) / DT;
    const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
    // lateral accel from the velocity's turn: v x yaw rate of the velocity direction
    const course = Math.atan2(car.vy, car.vx);
    hist.push(course); if (hist.length > 12) hist.shift();
    let dCourse = hist.length === 12 ? hist[11] - hist[0] : 0;
    dCourse = Math.atan2(Math.sin(dCourse), Math.cos(dCourse));
    const lat = v * dCourse / (11 * DT), jerk = (lat - latPrev) / DT;
    const steerRate = Math.abs(u.steer - steerPrev) / DT;
    latPrev = lat; steerPrev = u.steer; vPrev = v;
    if (lap < 1) continue;
    edges.forEach((edge, which) => {
      if (Math.abs(s - edge) > EDGE_M) return;
      const row = rows[which], st = drv.state;
      row.steps++;
      row.peakBrake = Math.max(row.peakBrake, u.brake);
      row.peakDecel = Math.max(row.peakDecel, decel);
      row.peakJerk = Math.max(row.peakJerk, Math.abs(jerk));
      row.peakSteerRate = Math.max(row.peakSteerRate, steerRate);
      const slipOver = Math.abs(car.t.slipR || 0) > (car.t.aPeakR || 9) || Math.abs(car.t.slipF || 0) > 1.2 * (car.t.aPeakF || 9);
      if (steerRate > 1.5) { if (slipOver) row.steerCatch++; else row.steerLine++; }
      if (u.brake > 0.05) {
        row.brakeS += DT;
        const target = st.vT ?? 0, felt = st.feltGrip ?? 1;
        const withoutFelt = target / Math.sqrt(felt);
        const ratio = planned.real[idx] > 0 ? planned.alt[idx] / planned.real[idx] : 1;
        let cls = 'plan';
        if (Math.abs(u.brake - 0.35) < 1e-6) cls = 'catch';
        else if (felt < 0.97 && v <= withoutFelt) cls = 'felt';
        else if (ratio > 1.02 && v <= target * ratio) cls = 'patchPlan';
        bump(row, cls, u.brake, decel);
      }
    });
  }
  const fix = (row) => ({ ...row, brakeS: +row.brakeS.toFixed(2), peakBrake: +row.peakBrake.toFixed(2),
    peakDecel: +row.peakDecel.toFixed(1), peakJerk: +row.peakJerk.toFixed(1), peakSteerRate: +row.peakSteerRate.toFixed(1),
    byClass: Object.fromEntries(Object.entries(row.byClass).map(([k, c]) => [k, { s: +c.s.toFixed(2), peakBrake: +c.peakBrake.toFixed(2), peakDecel: +c.peakDecel.toFixed(1) }])) });
  return { lv, kind, len, place, seed, from: Math.round(from), to: Math.round(to), entry: fix(rows[0]), exit: fix(rows[1]) };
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
