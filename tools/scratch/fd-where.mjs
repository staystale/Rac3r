const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
L.setLevel(process.argv[2]);
const sub = L.LEVEL.subtrack; let best = sub.pts[0];
for (const p of sub.pts) if (Math.abs(p.dist - +process.argv[3]) < Math.abs(best.dist - +process.argv[3])) best = p;
console.log(Math.round(best.x), Math.round(best.y));
process.exit(0);
