process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
setLevel('turini');
const lv = world.LEVEL, pts = lv.subtrack.pts, fin = lv.stage.finish;
const at = (d) => pts.find((p) => p.dist >= d);
const out = [];
for (let d = 10; d < fin; d += 6) {
  const a = at(d - 6), b = at(d), c = at(d + 6);
  const turn = Math.abs(Math.atan2(Math.sin(c.heading - a.heading), Math.cos(c.heading - a.heading)));
  const radius = 12 / Math.max(turn, 1e-3);
  if (radius < 9) out.push(`${Math.round(d)}:${radius.toFixed(1)}`);
}
console.log('stretches with radius under 9 m (dist:radius):', out.join(' '));
const near = [];
for (const d of [1000, 1047, 1100]) { const p = at(d); near.push(`${d}: ${p.x.toFixed(0)},${p.y.toFixed(0)}`); }
console.log(near.join(' | '));
