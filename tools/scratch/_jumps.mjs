process.env.OUNINPOHJA = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { placeJumps } = await import('../../src/world/levels/ouninpohjadress.ts');
setLevel('ouninpohja');
const lv = world.LEVEL;
const jumps = placeJumps(lv.subtrack, lv.stage.finish);
for (const j of jumps) console.log(`jump at ${j.at} m: H ${j.height} L ${j.half} crest radius ${(2 * j.half * j.half / (j.height * Math.PI ** 2)).toFixed(0)} m, weightless above ${(Math.sqrt(9.81 * 2 * j.half * j.half / (j.height * Math.PI ** 2)) * 3.6).toFixed(0)} km/h`);
console.log(jumps.map((j) => `${j.at}-${j.at + 60}`).join(','));
