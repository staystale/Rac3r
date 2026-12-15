// cw_line.mjs (worker CW): the AI's line and plan along a stretch: node cw_line.mjs <level> <car> <s0> <s1> [step m]
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const { makeCar } = await import('../../../src/vehicle.ts');
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { racingLine, profileOf, carGrip, planGrips } = await import('../../../src/ai/line.ts');
addStageLevels();
const [lv, carId, a, b, st = '10'] = process.argv.slice(2);
L.setLevel(lv);
const car = makeCar(carId), line = racingLine(L.LEVEL), g = carGrip(car.spec), gr = planGrips(car.spec, undefined, 1);
console.log('gripG', g.gripG.toFixed(2), 'brakeG', g.brakeG.toFixed(2), 'kCorner', gr.kCorner, 'kBrake', gr.kBrake, 'width', L.LEVEL.subtrack.width, 'sp', line.sp);
const prof = profileOf(line, car.spec, line);
for (let i = 0; i < line.n; i++) {
  const p = line.pts[i];
  if (p.dist < +a || p.dist > +b || Math.round(p.dist / line.sp) % Math.max(1, Math.round(+st / line.sp)) !== 0) continue;
  const steady = Math.sqrt(p.mu * g.gripG * 9.81 * Math.min(p.R, 1e4));
  console.log(String(Math.round(p.dist)).padStart(5), 'R', String(Math.round(Math.min(p.R, 9999))).padStart(5), 'mu', p.mu.toFixed(2), 'plan', (prof[i] * 3.6).toFixed(0).padStart(4), 'steadyLim', (steady * 3.6).toFixed(0).padStart(4), 'lat', (p.lat ?? p.off ?? '').toString().slice(0, 6));
}
