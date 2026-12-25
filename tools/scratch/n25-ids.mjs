// n25-ids.mjs - the level ids in the list: with and without MOREDRIFT (the switch off must add none)
const { LEVELS } = await import('../../src/world/levels/index.ts');
console.log(process.env.MOREDRIFT === '1' ? 'on ' : 'off', LEVELS.length, LEVELS.filter((level) => /mayhem|slidden/.test(level.id)).map((level) => level.id).join(','));
