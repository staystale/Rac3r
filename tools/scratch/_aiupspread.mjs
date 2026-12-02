// _aiupspread.mjs - ?aiupgrades: the levels a field of AI cars draws (game/aiupgrades.ts
// aiLevelsFor) in an event with a spec, per stat the spread over its stock, for a few cars x seeds.
// AISPEC='{"engine":[4,7],"body":[3,6]}' the spec (default that). node tools/scratch/_aiupspread.mjs [cars]
const { aiLevelsFor } = await import('../../src/game/aiupgrades.ts');
const { stockLevels, levelMods, STAT_NAMES } = await import('../../src/carlevels.ts');
const SPEC = JSON.parse(process.env.AISPEC || '{"engine":[4,7],"body":[3,6]}');
const cars = (process.argv[2] || 'hatch-fwd,pugoat-205,em3-e46,flabia-r5,kit-2l,track-rwd').split(',');
for (const id of cars) {
  const anchor = stockLevels(id);
  if (!anchor) { console.log(`${id}: fixed spec (as built)`); continue; }
  const ups = Object.fromEntries(STAT_NAMES.map((s) => [s, Array(19).fill(0)]));
  const power = [];
  for (let seed = 1; seed <= 50; seed++) for (let i = 0; i < 19; i++) {
    const lv = aiLevelsFor(id, SPEC, seed * 7919, i);
    for (const s of STAT_NAMES) ups[s][lv[s] - anchor[s] + 9]++;
    power.push(levelMods(id, lv).power);
  }
  power.sort((a, b) => a - b);
  const n = power.length;
  console.log(`${id} anchor ${STAT_NAMES.map((s) => anchor[s]).join('/')} | ` + STAT_NAMES.map((s) => `${s} ` + ups[s].map((c, k) => (c ? `${k - 9 >= 0 ? '+' : ''}${k - 9}:${Math.round(100 * c / n)}%` : '')).filter(Boolean).join(' ')).join(' | ')
    + ` | power x${power[0].toFixed(2)}-${power[n - 1].toFixed(2)} (median ${power[n >> 1].toFixed(2)})`);
}
