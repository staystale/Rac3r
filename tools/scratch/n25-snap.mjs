// n25-snap.mjs - prints a drift level's built data as JSON (proof that a refactor changed nothing):
// LEVEL=ebisoo node tools/scratch/n25-snap.mjs
process.env.MOREDRIFT = '1';
const L = await import('../../src/lab.ts');
L.setLevel(process.env.LEVEL || 'ebisoo');
const lv = L.LEVEL;
console.log(JSON.stringify({ barriers: lv.barriers, cones: lv.cones, paint: lv.paint,
  drift: { ...lv.drift, profile: undefined, mistakes: undefined }, spawn: lv.spawn,
  total: lv.subtrack.totalDist }));
