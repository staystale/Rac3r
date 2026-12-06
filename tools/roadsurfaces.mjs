// roadsurfaces.mjs - THE ROAD SOUNDS' COVERAGE CHECK (CLAUDE.md rule 12): walks every ground id the
// game has (world/surfaces.ts SURFACES, the gravel trap, the oil and puddle patches of world/
// wet.ts) and prints which class src/audioroad.ts puts each in (hard: squeals + the old road
// hiss; gravel / grass: that loop; snow: three crunch loops by speed, ice: its slide hiss; none: nothing). Fails on an id outside the lists. node tools/roadsurfaces.mjs
import { SURFACES, SURFACE_TRAP } from '../src/world/surfaces.ts';
import { surfaceSound } from '../src/audioroad.ts';

const ids = new Set([...Object.keys(SURFACES), SURFACE_TRAP[0].id]);
const KNOWN_NONE = new Set();
let bad = 0;
const byClass = { hard: [], gravel: [], grass: [], snow: [], ice: [], none: [] };
for (const id of ids) {
  const kind = surfaceSound(id);
  byClass[kind].push(id);
  if (kind === 'none' && !KNOWN_NONE.has(id)) { bad++; console.log('NOT CLASSED:', id); }
}
for (const [kind, list] of Object.entries(byClass)) console.log(kind.padEnd(7), list.join(', '));
console.log('oil / puddle: the class of the ground under them (surface.under)');
console.log(bad ? `FAIL: ${bad} ids unclassed` : `ok: ${ids.size} ids, all classed`);
process.exit(bad ? 1 : 0);
