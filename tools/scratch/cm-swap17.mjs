// cm-swap17.mjs: the Fiester's ENGINE climb power multipliers by level (run with and without FIESTAR4=1)
const { levelMods, levelsOf } = await import('../../src/carlevels.ts');
const out = [];
for (let engine = 1; engine <= 10; engine++) {
  out.push(engine + ':' + levelMods('fiester-mk7', levelsOf('fiester-mk7', { engine })).power.toFixed(3));
}
console.log(out.join(' '));
