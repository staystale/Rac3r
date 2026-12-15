// ck_levels.mjs - list levels with category, lap length, car list (worker CK)
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456='1';
const { LEVELS } = await import('../../../src/world/levels/index.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const cat = await import('../../../src/world/levels/category.ts');
addStageLevels();
console.log(Object.keys(cat).join(' '));
for (const l of LEVELS) console.log(l.id, '|', l.name, '|', cat.categoryOf ? cat.categoryOf(l) : '', '|', Object.keys(l).filter(k=>/snow|cars|race|class|surface|weather|climate/i.test(k)).join(','));
for (const l of LEVELS) { const ks = Object.keys(l); if (l.id==='fafe') console.log(ks.join(',')); }
console.log(LEVELS.map(l=>l.id+':'+cat.catOf(l)+':'+Math.round(cat.lapOf(l))).join('\n'));
