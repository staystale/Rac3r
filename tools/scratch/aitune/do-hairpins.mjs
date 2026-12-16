// do-hairpins.mjs (worker DO, ?aihandbrake step 1): the tight bends of a level's racing line, with what
// the car can do through them. node tools/scratch/aitune/do-hairpins.mjs <level> <car> [maxR 40]
// per corner: s (m), apex R, total turn (deg), plan speed at the apex (km/h), the steering angle the
// kinematic turn needs there against the car's lock, the grip-plan's lock-limited speed, and the
// current rule's flag (R < 25, turn > 1.4 rad)
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
addStageLevels();
const { racingLine, profileOf, carGrip } = await import('../../../src/ai/line.ts');
const { makeCar } = await import('../../../src/vehicle.ts');
const [lv, carId, maxRArg = '40'] = process.argv.slice(2);
L.setLevel(lv);
const car = makeCar(carId), spec = car.spec;
const line = racingLine(L.LEVEL), pts = line.pts, n = line.n, sp = line.sp;
const prof = profileOf(line, spec, undefined, undefined, 1);
const g = carGrip(spec), LOCK = spec.steerMax || 0.56;
const rows = [];
line.corners.forEach((c, id) => {
  let sum = 0, len = 0;
  for (let i = c.start; line.cid[i] === id; i = (i + 1) % n) {
    const d = pts[(i + 1) % n].h - pts[i].h; sum += Math.atan2(Math.sin(d), Math.cos(d)); len += sp;
  }
  const R = pts[c.apex].R, v = prof[c.apex];
  rows.push({ s: Math.round(c.apex * sp), R: +R.toFixed(1), turn: +(Math.abs(sum) * 57.3).toFixed(0), len: Math.round(len),
    vApex: +(v * 3.6).toFixed(0), needDelta: +(Math.atan(spec.L / R)).toFixed(2), lock: LOCK, mu: +(pts[c.apex].mu || 0).toFixed(2),
    hp: Math.abs(sum) > 1.75 && v < 11.5, old: R < 25 + 8 * Math.max(0, Math.min(1, (1 - (pts[c.apex].mu || 1)) / 0.5)) && Math.abs(sum) > 1.4 });
});
console.log(lv, carId, 'L', spec.L, 'lock', LOCK, 'gripG', g.gripG.toFixed(2), 'corners', rows.length, 'total m', Math.round(n * sp));
const maxR = +maxRArg;
for (const r of rows.filter((x) => x.R <= maxR && x.turn > 60)) console.log(JSON.stringify(r));
