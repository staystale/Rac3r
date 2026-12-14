// _loosemass.mjs (scratch): a hatch and a lorry into each loose kind at 30 and 60 km/h, head-on
// and glancing, headless. node tools/scratch/_loosemass.mjs [json]  (LOOSEMASS=1 for the switch)
const ROOT = new URL('../../src/', import.meta.url).href;
const L = await import(ROOT + 'lab.ts');
const { createCones } = await import(ROOT + 'cones.ts');
const { DEBRIS, TOPPLES } = await import(ROOT + 'cones/coneConsts.ts');

const DT = 1 / 120;
const CARS = {
  hatch: { mass: 1100, len: 4.0, wid: 1.7, lf: 1.1, lr: 1.4 },
  lorry: { mass: 18000, len: 9.0, wid: 2.5, lf: 1.5, lr: 5.0 },
};
const EXTRA = {
  cone: [2, 0.27], tyre: [12, 0.42], tyrestack: [38, 0.48], bale: [250, 0.8], sheep: [12, 0.55],
  cow: [250, 1.0], banger: [1400, 2.1], caravan: [1800, 2.4], podium: [900, 1.7], chevron: [45, 1.1], flag: [12, 0.35], tapepost: [4, 0.15],
};
const SKIP = new Set(['splinters', 'cardboard', 'sand', 'fluff', 'pulp', 'twigs', 'bones',
  'cushionpop', 'tarp']);
const kinds = [...Object.keys(EXTRA), ...Object.keys(DEBRIS).filter((k) => !SKIP.has(k)
  && !EXTRA[k])];

function makeObj(kind, x, y) {
  const [mass, r] = EXTRA[kind] || [DEBRIS[kind].mass, DEBRIS[kind].r];
  return { kind, mode: kind === 'tyrestack' ? 'stack' : kind === 'tyre' ? 'flat'
    : TOPPLES.has(kind) ? 'cone' : kind, x, y, hx: x, hy: y, vx: 0, vy: 0, ang: 0, spin: 0,
  down: 0, moved: false, mass, r, hitCount: 0, rollDist: 0, flipPhase: 0, flipSpeed: 0,
  wobblePhase: 0, wobbleAmp: 0 };
}

L.setLevel('naffcar');
function run(carName, kind, kmh, glance) {
  const spec = CARS[carName];
  const c = createCones(); c.list.length = 0;
  const v0 = kmh / 3.6;
  const car = { x: -(spec.len / 2 + (kind === 'container' ? 6.5 : 0.5) + 6), y: 0, vx: v0, vy: 0, heading: 0, yawRate: 0, spec };
  const half = spec.wid / 2;
  const obj0 = makeObj(kind, 0, glance ? half + 0.7 * makeObj(kind, 0, 0).r : 0);
  c.list.push(obj0); c.rebuildGrid();
  const obj = c.list[0], obj0mass = obj.mass;
  let steps = 0, contactAt = -1, endAt = -1, passed = false, nan = false, maxObjV = 0;
  let prevCarV = v0, lastChange = -9;
  for (steps = 0; steps < 600; steps++) {
    car.x += car.vx * DT; car.y += car.vy * DT;
    c.step(car, DT);
    if (![car.vx, car.vy, car.yawRate, obj.x, obj.y, obj.vx, obj.vy].every(Number.isFinite)) {
      nan = true; break;
    }
    { const lx = obj.x - car.x, ly = obj.y - car.y;
      if (contactAt >= 0 && Math.abs(lx) < spec.len / 2 - 0.3 && Math.abs(ly) < half - 0.1
        && obj.kind === kind && !obj.flat) passed = true; }
    if (contactAt < 0 && (car.vx !== v0 || car.vy !== 0 || obj.moved)) contactAt = steps;
    if (car.vx !== prevCarV) lastChange = steps;
    maxObjV = Math.max(maxObjV, Math.hypot(obj.vx, obj.vy));
    if (contactAt >= 0 && endAt < 0 && steps > contactAt + 3 && steps - lastChange > 3) endAt = steps;
    prevCarV = car.vx;
    if (endAt >= 0) break;
  }
  let objLocalX = obj.x - car.x;
  for (let more = 0; more < 30 && !nan; more++) {
    car.x += car.vx * DT; car.y += car.vy * DT;
    c.step(car, DT);
    const lx = obj.x - car.x, ly = obj.y - car.y;
    if (Math.abs(lx) < spec.len / 2 - 0.3 && Math.abs(ly) < half - 0.1 && obj.kind === kind
      && !obj.flat) passed = true;
    objLocalX = lx;
    if (!Number.isFinite(obj.x)) nan = true;
  }
  const pCar = spec.mass * Math.hypot(car.vx - v0, car.vy);
  return { carName, kind, kmh, glance, mass: obj0mass, loss: v0 - car.vx, lossPct:
    100 * (v0 - car.vx) / v0, objV: maxObjV, pCar, pObj: obj0mass * maxObjV,
  ratio: pCar > 1e-9 ? obj0mass * maxObjV / pCar : NaN, hit: contactAt >= 0, passed, nan,
  yaw: car.yawRate, spin: obj.spin, behind: objLocalX < 0, list: c.list.length };
}
const rows = [];
for (const carName of ['hatch', 'lorry']) for (const kind of kinds)
  for (const kmh of [30, 60]) for (const glance of [false, true])
    rows.push(run(carName, kind, kmh, glance));
if (process.argv[2] === 'json') console.log(JSON.stringify(rows));
else for (const r of rows) console.log([r.carName, r.kind.padEnd(12), r.kmh,
  r.glance ? 'glan' : 'head', String(r.mass).padStart(5), 'hit', r.hit ? 1 : 0, 'loss m/s',
  r.loss.toFixed(2), `(${r.lossPct.toFixed(1)}%)`, 'objV', r.objV.toFixed(2), 'p_obj/p_car',
  r.ratio.toFixed(2), 'pass', r.passed ? 'YES' : '-', r.nan ? 'NAN' : '', 'n', r.list].join(' '));
