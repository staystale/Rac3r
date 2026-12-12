// _dakarstonecheck.mjs: Dakar stones' least gap to gates (m from the gate line), villages, wells, camp,
// start, finish and to the landmarks' centres, and their count (MORESTONES=1 DAKAR=1)
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
const segDist = (px, py, a, b, c, d) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((px - a) * dx + (py - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a - dx * t, py - b - dy * t); };
for (const id of ['dakar-1', 'dakar-2', 'dakar-3']) {
  L.setLevel(id);
  const lv = S.LEVEL, dk = lv.dakar;
  const stones = lv.cones.filter((c) => /^stone/.test(c.kind));
  let gate = 1e9, vil = 1e9, well = 1e9, camp = 1e9;
  for (const s of stones) {
    for (const g of dk.gates) { const nx = -Math.sin(g.heading), ny = Math.cos(g.heading); gate = Math.min(gate, segDist(s.x, s.y, g.x - nx * g.half, g.y - ny * g.half, g.x + nx * g.half, g.y + ny * g.half)); }
    for (const m of dk.landmarks) {
      const d = Math.hypot(s.x - m.x, s.y - m.y);
      if (m.kind === 'village') vil = Math.min(vil, d - m.size / 2);
      if (m.kind === 'well') well = Math.min(well, d - m.size / 2);
      if (m.kind === 'camp' || m.kind === 'finish') camp = Math.min(camp, d - m.size / 2);
    }
  }
  console.log(id, 'stones', stones.length, 'least gap: gate line', gate.toFixed(1), 'village edge', vil.toFixed(1), 'well', well.toFixed(1), 'camp/finish edge', camp.toFixed(1));
}
