// treadcheck.mjs - every tyre of the tyre table (cars.ts TYRES) and the tread it is drawn with
// (render/treadlook.ts): a tyre with no row of its own is drawn as a road tyre, so list them.
// node tools/treadcheck.mjs
import { TYRES } from '../src/cars.ts';
import { TREAD_IDS, treadOf } from '../src/render/treadlook.ts';

const byKind = {};
for (const tyre of TYRES) (byKind[treadOf(tyre)] ||= []).push(tyre.id);
for (const [kind, ids] of Object.entries(byKind)) console.log(kind.padEnd(6), ids.length, ids.join(' '));
const unknown = TREAD_IDS.filter((id) => !TYRES.some((tyre) => tyre.id === id));
const plain = TYRES.filter((tyre) => !TREAD_IDS.includes(tyre.id)).map((tyre) => tyre.id);
console.log('tyres drawn as road by default (no row):', plain.join(' ') || 'none');
console.log(unknown.length ? 'FAILED: rows for tyres that do not exist: ' + unknown.join(' ')
  : 'treads: every row names a tyre of the table');
process.exit(unknown.length ? 1 : 0);
