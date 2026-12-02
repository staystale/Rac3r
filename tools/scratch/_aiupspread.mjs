// _aiupspread.mjs - ?aiupgrades: the levels a field of AI cars draws (game/aiupgrades.ts
// aiLevelsFor), per stat the spread over its anchor, for a few cars x seeds.
// AIUPGRADES=1 (and ROADVERSIONS=1 for the road versions' anchor). node tools/scratch/_aiupspread.mjs [cars]
const { aiLevelsFor } = await import('../../src/game/aiupgrades.ts');
const { rallyLevels, stockLevels, levelMods, STAT_NAMES } = await import('../../src/carlevels.ts');
const cars = (process.argv[2] || 'hatch-fwd,pugoat-205,em3-e46,flabia-r5,kit-2l,track-rwd').split(',');
for (const id of cars) {
  const anchor = rallyLevels(id) ?? stockLevels(id);
  if (!anchor) { console.log(`${id}: fixed spec (as built)`); continue; }
  const ups = Object.fromEntries(STAT_NAMES.map((s) => [s, [0, 0, 0, 0]]));
  const power = [];
  for (let seed = 1; seed <= 50; seed++) for (let i = 0; i < 19; i++) {
    const lv = aiLevelsFor(id, seed * 7919, i);
    for (const s of STAT_NAMES) ups[s][lv[s] - anchor[s]]++;
    power.push(levelMods(id, lv).power);
  }
  power.sort((a, b) => a - b);
  const n = power.length;
  console.log(`${id} anchor ${STAT_NAMES.map((s) => anchor[s]).join('/')} | ` + STAT_NAMES.map((s) => `${s} +0/+1/+2 ${ups[s].slice(0, 3).map((c) => Math.round(100 * c / n)).join('/')}%`).join(' | ')
    + ` | power x${power[0].toFixed(2)}-${power[n - 1].toFixed(2)} (median ${power[n >> 1].toFixed(2)})`);
}
