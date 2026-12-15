// cw_turini.mjs (worker CW): the solid props on the road of the old 'turini' level: kind, x, y, size, stage distance, metres from the road's middle.
process.env.TURINIPROPS = process.env.TURINIPROPS || '';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
addStageLevels();
L.setLevel(process.argv[2] || 'turini');
const st = L.LEVEL.subtrack, hw = st.width / 2;
console.log('level', L.LEVEL.id, 'road width', st.width, 'solids', (L.LEVEL.solids || []).length);
for (const b of L.LEVEL.solids || []) {
  if (b.kind === 'gantry' || b.kind === 'footbridge') continue;
  const c = Math.cos(b.rot), s = Math.sin(b.rot); let best = 1e9, at = null;
  for (let u = -b.w / 2; u <= b.w / 2 + 1e-6; u += Math.min(1, b.w / 2 || 1)) for (let v = -b.h / 2; v <= b.h / 2 + 1e-6; v += Math.min(1, b.h / 2 || 1)) {
    const q = L.onGroundQuery(() => L.querySubtrack(st, b.x + c * u - s * v, b.y + s * u + c * v)); if (q.dist < best) { best = q.dist; at = q.trackDist; }
  }
  if (best < hw - 0.5) console.log(b.kind.padEnd(8), 'x', b.x.toFixed(0), 'y', b.y.toFixed(0), 'w', b.w, 'h', b.h, 'stage s', Math.round(at), 'nearest point', best.toFixed(1), 'm from the middle (half road', hw + ')');
}
