// _n33list.mjs - lists every bridge, footbridge, tunnel, crossing and deck of each level
// ONLY=a,b node tools/scratch/_n33list.mjs
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const lv of LEVELS) {
  if (only && !only.includes(lv.id)) continue;
  let level;
  try { level = buildLevel(lv); } catch (e) { console.log(lv.id, 'ERR', String(e).slice(0, 80)); continue; }
  const p = (level.props || []).filter((q) => /bridge|tunnel|deck|cross|rail/i.test(q.kind));
  const c = level.crossings || [];
  if (!p.length && !c.length) continue;
  const n = {};
  for (const q of p) n[q.kind] = (n[q.kind] || 0) + 1;
  console.log(lv.id, JSON.stringify(n), 'crossings', c.map((x) => `${x.kind}@${Math.round(x.ax)},${Math.round(x.ay)}L${Math.round(x.length)}`).join(' '));
  if (only) for (const q of p) console.log('  ', q.kind, Math.round(q.x), Math.round(q.y), 'w', q.w, 'h', q.h, q.look || '');
}
