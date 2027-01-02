// hwnamecheck.mjs - the endless highway is named by its scenery (HIGHWAY TO HULL, DEAF VALLEY,
// GETAWAY STOCKHOLM), its id stays "highway" (saved records are by id), and a level changed from
// one scenery to another takes the new name. node tools/hwnamecheck.mjs
import { createHighway, setHighwayPreset } from '../src/highway.ts';
import { HW_LEVEL_NAMES, HW_SCENERY } from '../src/highway/presets.ts';

let failed = 0;
const check = (what, ok) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what);
  if (!ok) failed++;
};
check('every scenery has a level name', Object.keys(HW_SCENERY).every((key) => HW_LEVEL_NAMES[key]));
for (const [scenery, name] of Object.entries(HW_LEVEL_NAMES)) {
  const level = createHighway(4242, 'motorway');
  setHighwayPreset(level, 'motorway', scenery);
  check(scenery + ': named ' + name + ', id highway', level.name === name && level.id === 'highway');
  setHighwayPreset(level, 'interstate', 'countryside');
  check(scenery + ' then countryside: named ' + HW_LEVEL_NAMES.countryside,
    level.name === HW_LEVEL_NAMES.countryside && level.id === 'highway');
}
const direct = createHighway(4242, 'twisty');
check('a new level starts named by its own scenery (countryside: Hull)',
  direct.name === HW_LEVEL_NAMES.countryside);
check('the three names differ', new Set(Object.values(HW_LEVEL_NAMES)).size === 3);
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
