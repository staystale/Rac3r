// tools/scratch/_tclamps.mjs - the lamps the lamp plan gives the TEST CENTRE: node ...
process.env.TCMAP = '1';
const L = await import('../../src/lab.ts');
const { planLamps } = await import('../../src/world/lampplan.ts');
L.setLevel('testcentre');
const own = L.LEVEL.lamps.length, all = planLamps(L.LEVEL);
console.log('own', own, 'planned', all.length, 'floor', L.FLOOR);
const extra = all.filter((lamp) => !L.LEVEL.lamps.includes(lamp));
for (const lamp of extra) console.log(lamp.kind, lamp.x.toFixed(0), lamp.y.toFixed(0));
