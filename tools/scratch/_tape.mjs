// _tape.mjs: tape posts round a road stretch: LV=turini FROM=1000 TO=1100 (env TURINI=1 set by the caller)
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel(process.env.LV);
const lv = world.LEVEL, half = lv.subtrack.width / 2, from = Number(process.env.FROM), to = Number(process.env.TO);
const pts = lv.subtrack.pts, at = (d) => pts.find((p) => p.dist >= d);
for (let d = from; d <= to; d += 10) {
  const a = at(d - 6), b = at(d + 6), turn = Math.abs(Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading)));
  console.log('road m', d, 'radius', (12 / Math.max(turn, 1e-3)).toFixed(1));
}
const posts = lv.cones.filter((c) => c.kind === 'tapepost');
let n = 0;
for (const c of posts) { const q = querySubtrack(lv.subtrack, c.x, c.y); if (q.trackDist >= from && q.trackDist <= to) { n++; console.log('post run', c.tape, 'at road m', q.trackDist.toFixed(0), 'edge gap', (q.dist - half).toFixed(1), q.side); } }
console.log('tape posts in the stretch:', n, 'of', posts.length);
