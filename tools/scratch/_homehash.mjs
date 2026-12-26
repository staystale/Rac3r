// _homehash.mjs - a hash of the home level's data after setLevel, to prove a refactor left it as it was.
// STORY=1 STORYHUB=1 [FLYFIELDS=1 FLYLIVE=1] [HOMEFLAT=1] node tools/scratch/_homehash.mjs [level id]
import { createHash } from 'node:crypto';
import * as L from '../../src/lab.ts';
import { setLevel } from '../../src/world/load.ts';
const id = process.argv[2] || 'storyhub';
setLevel(id);
const seen = new WeakSet();
const text = JSON.stringify(L.LEVEL, (key, value) => {
  if (typeof value === 'function') return undefined;
  if (typeof value === 'number' && !Number.isFinite(value)) return String(value);
  if (value && typeof value === 'object') {
    if (seen.has(value)) return '[again]';
    seen.add(value);
  }
  return value;
});
console.log(id, 'bytes', text.length, 'sha', createHash('sha256').update(text).digest('hex').slice(0, 16));
