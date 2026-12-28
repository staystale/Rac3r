// _homehash.mjs - a hash of the home level's data after setLevel, whole and field by field, to prove
// a refactor left it as it was (or to say which fields changed).
// STORY=1 STORYHUB=1 [FLYFIELDS=1 FLYLIVE=1] [HOMEPASS=1] node tools/scratch/_homehash.mjs [level id]
import { createHash } from 'node:crypto';
import * as L from '../../src/lab.ts';
import { setLevel } from '../../src/world/load.ts';
const id = process.argv[2] || 'storyhub';
setLevel(id);
const hashOf = (value) => {
  const seen = new WeakSet();
  const text = JSON.stringify(value, (key, each) => {
    if (typeof each === 'function') return undefined;
    if (typeof each === 'number' && !Number.isFinite(each)) return String(each);
    if (each && typeof each === 'object') {
      if (seen.has(each)) return '[again]';
      seen.add(each);
    }
    return each;
  });
  return `${createHash('sha256').update(text ?? '').digest('hex').slice(0, 10)}/${(text ?? '').length}`;
};
console.log(id, 'whole', hashOf(L.LEVEL));
for (const key of Object.keys(L.LEVEL).sort()) console.log('  ', key, hashOf(L.LEVEL[key]));
