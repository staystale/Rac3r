// enginelevelcheck.mjs - COVERAGE of the ?enginelevel tables (CLAUDE.md sim rule 12): every roster
// car has a trim, every baked family variant has crank phases (one per rpm point, both loads) and
// a level curve (CURVE_NODES nodes, both loads), and every number is finite.
import { readFileSync } from 'node:fs';
import { CAR_IDS } from '../src/cars.ts';
import { CARS35_IDLE_TRIM, CARS35_TRIM } from '../src/enginelevel35.ts';
import { CARS36_IDLE_TRIM, CARS36_TRIM } from '../src/enginelevel36.ts';
import { CAR_IDLE_TRIM, CAR_TRIM, CURVE_NODES, LEVEL_CURVE, LEVEL_PHASE } from '../src/enginelevel-data.ts';

const manifest = JSON.parse(readFileSync(new URL('../assets/sound/manifest.json', import.meta.url)));
let bad = 0;
const fail = (text) => { bad++; console.log('FAIL', text); };
for (const id of CAR_IDS) {
  if (!Number.isFinite(CAR_TRIM[id] ?? CARS35_TRIM[id] ?? CARS36_TRIM[id])) fail('no trim: ' + id);
  if (!Number.isFinite(CAR_IDLE_TRIM[id] ?? CARS35_IDLE_TRIM[id] ?? CARS36_IDLE_TRIM[id])) fail('no idle trim: ' + id);
}
for (const id of Object.keys(CAR_TRIM)) if (!CAR_IDS.includes(id)) fail('trim of no car: ' + id);
for (const [fam, entry] of Object.entries(manifest.families)) {
  for (const variant of Object.keys(entry.variants)) {
    for (const load of ['on', 'off']) {
      const key = fam + variant + '.' + load, phase = LEVEL_PHASE[key], curve = LEVEL_CURVE[key];
      if (!phase || phase.length !== entry.points.length || !phase.every(Number.isFinite)) {
        fail('phases: ' + key);
      }
      if (!curve || curve.length !== CURVE_NODES || !curve.every(Number.isFinite)) {
        fail('curve: ' + key);
      }
    }
  }
}
console.log(`engine level tables: ${CAR_IDS.length} cars, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
