// _n54cmpl.mjs <level> <from> <to> <step> - the pack line against the quick line (share 1) along a stretch: offsets, radii, the limits the line was given
import { L, prepLevel } from './_n37lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
const [level, from, to, step] = process.argv.slice(2);
prepLevel(level);
const a = racingLine(L.LEVEL), b = racingLine(L.LEVEL, null, 1), half = L.LEVEL.subtrack.width / 2;
console.log('half width', half, 'kerbs', (L.LEVEL.subtrack.curvedKerbs || []).filter((k) => k.endDist > +from - 50 && k.startDist < +to + 50).map((k) => `${k.side} ${Math.round(k.startDist)}-${Math.round(k.endDist)}`).join(' | '));
for (let d = +from; d <= +to; d += +step) { const i = Math.round(d / a.sp);
  console.log(String(d).padStart(5), 'pack off', a.pts[i].off.toFixed(1).padStart(5), 'R', Math.round(a.pts[i].R).toString().padStart(5), '| quick off', b.pts[i].off.toFixed(1).padStart(5), 'R', Math.round(b.pts[i].R).toString().padStart(5), '| room to edge pack', (half - Math.abs(a.pts[i].off)).toFixed(1), 'quick', (half - Math.abs(b.pts[i].off)).toFixed(1)); }
