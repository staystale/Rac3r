// _h_nose.mjs - where the old V bow wave started (front axle + 0.9 m, BOW_NOSE_M) against each car's
// real nose (half its length less lf), over every car: how far ahead of the nose the V started.
import { CAR_IDS, spec } from '../../src/cars.ts';
const rows = CAR_IDS.map((id) => { const s = spec(id);
  return { id, over: s.len / 2 - s.lf, ahead: 0.9 - (s.len / 2 - s.lf), half: s.wid / 2 }; })
  .filter((r) => Number.isFinite(r.over));
const ahead = rows.map((r) => r.ahead).sort((a, b) => a - b);
console.log(`cars ${rows.length}; old V start ahead of the nose (m): min ${ahead[0].toFixed(2)}, median ${ahead[ahead.length >> 1].toFixed(2)}, max ${ahead[ahead.length - 1].toFixed(2)}`);
console.log(`V arms' start half width 1.1 m vs half widths ${Math.min(...rows.map((r) => r.half)).toFixed(2)}..${Math.max(...rows.map((r) => r.half)).toFixed(2)}`);
for (const id of ['hatch-rwd', 'muscle-rwd', 'rally-4x4']) { const r = rows.find((x) => x.id === id); if (r) console.log(id, 'overhang', r.over.toFixed(2), 'V ahead of nose', r.ahead.toFixed(2)); }
