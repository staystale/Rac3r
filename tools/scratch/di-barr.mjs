process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const level = L.LEVEL, cx = +process.argv[2], cy = +process.argv[3], reach = +(process.argv[4] || 8);
for (const key of ['props', 'solids', 'cones', 'lamps']) for (const o of level[key] ?? []) if (Math.hypot(o.x - cx, o.y - cy) < reach + (o.r ?? 0)) console.log(key, JSON.stringify(o).slice(0, 160));
console.log('beds', JSON.stringify(level.bushes?.beds ?? []).slice(0, 400));
for (const b of level.barriers ?? []) console.log('barrier', Object.keys(b).join(','), JSON.stringify(b).slice(0, 150));
