process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const terrain = await import('../../src/world/terrain.ts');
setLevel('turini');
const lv = world.LEVEL, pts = lv.subtrack.pts;
for (let d = 0; d < 2400; d += 15) { const p = pts.find((q) => q.dist >= d); terrain.bumpAt(p.x, p.y); }
const X = Number(process.env.X), Y = Number(process.env.Y), R = Number(process.env.R || 60), S = Number(process.env.STEP || 6);
let near = null; for (const p of pts) if (p.dist < 2400 && (!near || Math.hypot(p.x - X, p.y - Y) < near.d)) near = { d: Math.hypot(p.x - X, p.y - Y), dist: p.dist, x: p.x, y: p.y };
console.log('nearest road', JSON.stringify(near));
for (let y = Y - R; y <= Y + R; y += S) { let row = String(Math.round(y)).padStart(6) + ' '; for (let x = X - R; x <= X + R; x += S) row += terrain.bumpAt(x, y).toFixed(0).padStart(5); console.log(row); }
