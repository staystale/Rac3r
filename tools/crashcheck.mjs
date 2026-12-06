// crashcheck.mjs - COVERAGE of the crash sounds' data (CLAUDE.md sim rule 12): every thing a car
// can hit (physics/punctures.ts kinds, world/types.ts BarrierKind, the lamp post) is in exactly
// one of the scrape table's HARD or SOFT lists (src/crashtable.ts), the weight tiers cover sizes
// without a gap, and every file key they use is in the baked manifest. Fails on a gap.
import { readFileSync } from 'node:fs';
import { BIG_HIT_CHANCE } from '../src/physics/punctures.ts';
import { CRASH_TIERS, CRASH_TYRE, CRASH_SCRAPE, SCRAPE_HARD_KINDS,
  SCRAPE_SOFT_KINDS } from '../src/crashtable.ts';

const types = readFileSync(new URL('../src/world/types.ts', import.meta.url), 'utf8');
const barrierKinds = [...(/export type BarrierKind = ([^;]*);/.exec(types)?.[1] ?? '')
  .matchAll(/'([a-z]+)'/g)].map((match) => match[1]);
const universe = new Set([...Object.keys(BIG_HIT_CHANCE), ...barrierKinds, 'lamp']);
const manifest = JSON.parse(readFileSync(new URL('../assets/sound/manifest.json',
  import.meta.url), 'utf8'));
let bad = 0;
const fail = (what) => { bad++; console.log('FAIL', what); };
for (const kind of universe) {
  const isHard = SCRAPE_HARD_KINDS.includes(kind), isSoft = SCRAPE_SOFT_KINDS.includes(kind);
  if (!isHard && !isSoft) fail('kind in neither the hard nor the soft list: ' + kind);
  if (isHard && isSoft) fail('kind in both lists: ' + kind);
}
for (let i = 1; i < CRASH_TIERS.length; i++) {
  if (CRASH_TIERS[i].from !== CRASH_TIERS[i - 1].to) fail('gap between tiers ' + i);
}
for (const key of [...CRASH_TIERS.map((tier) => tier.key), CRASH_TYRE.key, CRASH_SCRAPE.key]) {
  if (!manifest.crash?.[key]) fail('no baked file for key ' + key);
}
console.log(`crash data: ${universe.size} kinds (${SCRAPE_HARD_KINDS.length} hard), `
  + `${CRASH_TIERS.length} tiers, ${Object.keys(manifest.crash ?? {}).length} files`);
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
