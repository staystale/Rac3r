process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
setLevel('turini');
const lv = world.LEVEL, pts = lv.subtrack.pts, fin = lv.stage.finish;
const at = (d) => pts.find((p) => p.dist >= d);
const hair = [];
for (let d = 12; d < fin - 12; d += 4) { const a = at(d - 12), b = at(d + 12); const t = Math.abs(Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading))); if (t > 2.2 && (!hair.length || d - hair[hair.length - 1] > 60)) hair.push(d); }
console.log('hairpins', hair.length, hair.map(Math.round).join(' '));
for (const from of [0, 1500, 2230, 3000]) console.log('from', from, 'm: length', ((fin - from) / 1000).toFixed(2), 'km, hairpins', hair.filter((h) => h > from).length, 'est AI-line min', (6.85 * (fin - from) / fin).toFixed(1));
