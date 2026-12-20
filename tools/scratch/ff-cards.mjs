const { LEVELS } = await import('../../src/world/levels/index.ts');
const { lapOf, menuLapOf, catOf, menuCatOf } = await import('../../src/world/levels/category.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
let n=0;
for (const l of LEVELS) { n++; const m = menuLapOf(l);
  if (!(m>0)) console.log('NOLEN', l.id, 'cat', catOf(l), menuCatOf(l), 'endless', !!l.endless, 'stage', !!l.stage, 'fixed', !!l.fixed, 'gen', !!l.gen, 'sub', l.subtrack?.totalDist, 'lap', !!l._lap, 'dakar', !!l.dakar); }
console.log('total', n);
process.exit(0);
