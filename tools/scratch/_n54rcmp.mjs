// _n54rcmp.mjs <level> <share> - the line's radius under the share against the plain one: tightest points
import { L, prepLevel } from './_n37lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
prepLevel(process.argv[2]);
const plain = racingLine(L.LEVEL), mixed = racingLine(L.LEVEL, null, +process.argv[3]);
const sp = plain.sp; const rows = [];
for (let i = 0; i < plain.n; i++) rows.push([i, plain.pts[i].R, mixed.pts[i].R]);
let minPlain = 1e9, minMix = 1e9; let jag = 0;
for (const [i, a, b] of rows) { minPlain = Math.min(minPlain, a); minMix = Math.min(minMix, b); }
console.log('n', plain.n, 'min R plain', minPlain.toFixed(1), 'mixed', minMix.toFixed(1));
// lap-time proxy: sum sp / sqrt(11 R) capped
const proxy = (line) => line.pts.reduce((s, p) => s + line.sp / Math.min(55, Math.sqrt(11 * p.R)), 0);
const plen = (line) => line.pts.reduce((s, p, i, a) => s + Math.hypot(p.x - a[(i + 1) % a.length].x, p.y - a[(i + 1) % a.length].y), 0);
console.log('proxy s plain', proxy(plain).toFixed(2), 'mixed', proxy(mixed).toFixed(2), 'length', plen(plain).toFixed(0), plen(mixed).toFixed(0));
const worse = rows.filter(([i, a, b]) => b < 0.6 * a && b < 60).slice(0, 25);
console.log('points where mixed R < 0.6 plain:', worse.map(([i, a, b]) => `${Math.round(i * sp)}m ${a.toFixed(0)}->${b.toFixed(0)}`).join(' | '));
