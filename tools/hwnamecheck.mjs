// hwnamecheck.mjs - the endless highway is named by its scenery (HIGHWAY TO HULL, DEAF VALLEY,
// GETAWAY STOCKHOLM), its id stays "highway" (saved records are by id), and the level changed from
// one scenery to another takes the new name. node tools/hwnamecheck.mjs
import * as L from '../src/lab.ts';
import { addHighwayLevel, setHighwayPreset } from '../src/highway.ts';
import { HW_LEVEL_NAMES, HW_SCENERY } from '../src/highway/presets.ts';

addHighwayLevel();
L.setLevel('highway');
const level = L.LEVEL;
let failed = 0;
const check = (what, ok) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what);
  if (!ok) failed++;
};
check('every scenery has a level name', Object.keys(HW_SCENERY).every((key) => HW_LEVEL_NAMES[key]));
check('the three names differ', new Set(Object.values(HW_LEVEL_NAMES)).size === 3);
check('the level starts as Highway to Hull (countryside)', level.name === HW_LEVEL_NAMES.countryside
  && level.id === 'highway');
for (const scenery of ['canyon', 'stockholm', 'countryside', 'stockholm']) {
  setHighwayPreset(level, 'motorway', scenery);
  check(scenery + ': named ' + HW_LEVEL_NAMES[scenery] + ', id highway',
    level.name === HW_LEVEL_NAMES[scenery] && level.id === 'highway');
}
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
