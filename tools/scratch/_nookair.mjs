// _nookair.mjs: which levels with a joker (the rallycross tracks) have a kicker with a landing table
// the speed plan counts as flight (ai/airSpan.ts), and how many points of the main line it marks.
import { LEVELS } from '../../src/world/levels/index.ts';
import * as L from '../../src/lab.ts';
const lineMod = await import('../../src/ai/line.ts'), { airFlags } = await import('../../src/ai/airSpan.ts');
for (const level of ['slidden-hill', 'knobhill', 'xgayms', 'holyjeez', 'pembreezyrx', 'nitrousnook'].map((id) => ({ id }))) {
  L.setLevel(level.id);
  const main = lineMod.racingLine(L.LEVEL, null), flags = airFlags(main.pts, L.LEVEL.bumps);
  console.log(level.id, 'ramps', L.LEVEL.bumps.filter((bump) => bump.kind === 'ramp').length,
    'tables', L.LEVEL.bumps.filter((bump) => bump.kind === 'table').length,
    'air points', flags ? flags.reduce((sum, flag) => sum + flag, 0) : 0, 'of', main.n);
}
// the joker branch too
for (const id of ['xgayms', 'nitrousnook']) {
  L.setLevel(id);
  const main = lineMod.racingLine(L.LEVEL, null), joker = lineMod.branchesOf(L.LEVEL, main).joker;
  const flags = airFlags(joker.pts, L.LEVEL.bumps);
  console.log(id, 'joker branch air points', flags ? flags.reduce((sum, flag) => sum + flag, 0) : 0, 'of', joker.n);
}
