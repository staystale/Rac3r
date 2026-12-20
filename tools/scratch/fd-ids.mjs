const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
console.log(L.LEVELS.map((l) => l.id).join(' '));
process.exit(0);
