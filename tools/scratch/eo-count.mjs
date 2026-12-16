process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const lv = L.LEVEL;
const free = lv.bays.filter(b => !b.carId && !b.reserved);
console.log('bays', lv.bays.length, 'free', free.length, 'carIds', lv.learners.carIds.length, JSON.stringify(lv.learners.carIds), 'lots', new Set(lv.bays.map(b=>b.lot)).size);
process.exit(0);
