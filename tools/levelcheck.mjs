// levelcheck.mjs - NO STOCK LEVEL IS 10 (src/carlevels.ts; owner 12-01: "every stat has a little bit of
// room for upgrade"; owner 12-08 for the F1 teams: "Everything needs room to upgrade"). Every roster
// car's stock levels, and the F1 teams' spread table (?f1spread, which is merged over them when the
// switch is on), must be 1-9 on all five stats; the check fails on any 10 or any value out of range.
import { ROSTER } from '../src/cars.ts';
import { stockLevels, STAT_NAMES } from '../src/carlevels.ts';
import { F1_SPREAD_LEVELS } from '../src/newcars16.ts';

const bad = [];
for (const row of ROSTER) {
  const levels = stockLevels(row.id);
  if (!levels) continue;
  for (const stat of STAT_NAMES) {
    const level = levels[stat];
    if (!(level >= 1 && level <= 9)) bad.push(`${row.id} ${stat} ${level}`);
  }
}
for (const [id, levels] of Object.entries(F1_SPREAD_LEVELS)) {
  levels.forEach((level, at) => {
    if (!(level >= 1 && level <= 9)) bad.push(`${id} (the ?f1spread table) ${STAT_NAMES[at]} ${level}`);
  });
}
if (bad.length) {
  console.log(`stock levels: ${bad.length} outside 1-9 (no stock level is 10): ${bad.join('; ')}`);
  process.exit(1);
}
console.log(`stock levels: ${ROSTER.length} roster cars and ${Object.keys(F1_SPREAD_LEVELS).length} spread rows, all 1-9`);
