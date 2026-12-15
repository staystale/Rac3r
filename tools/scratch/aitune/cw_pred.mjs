// cw_pred.mjs (worker CW): the stage time the GAME gives an AI that started before the player (lineRun
// prediction x STAGE_DRIVEN_RATIO) against what the driver drives. node cw_pred.mjs <level> <car> [diffs 0,2,4]
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const { makeCar } = await import('../../../src/vehicle.ts');
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { lineRun } = await import('../../../src/ai/line.ts');
const { aiTraits } = await import('../../../src/ai/traits.ts');
addStageLevels();
const [lv, carId, dArg = '0,1,2,3,4'] = process.argv.slice(2);
L.setLevel(lv);
const car = makeCar(carId), fin = L.LEVEL.stage ? L.LEVEL.stage.finish : Infinity;
for (const d of dArg.split(',').map(Number)) {
  const rows = [];
  for (let i = 0; i < 5; i++) { const tr = aiTraits(d, i, 5, 1); rows.push(lineRun(L.LEVEL, car.spec, tr.pace, Infinity, fin).t); }
  console.log(lv, carId, 'd' + d, 'predicted s', rows.map((x) => x.toFixed(1)).join(' '), 'x1.12 mean', (rows.reduce((a, b) => a + b) / 5 * 1.12).toFixed(1));
}
