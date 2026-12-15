// cu-spread.mjs - UPGRADE VARIETY step 4: the all-10 spread per class, today's rules (?upvariety off)
// vs the profiles (on), and the zero-step test, by the game's own levelMods (FIX.upvariety flipped).
//   UPVARIETY=1 node tools/scratch/upvariety/cu-spread.mjs [out.json]
import fs from 'node:fs';
import { FIX } from '../../../src/core/fixes.ts';
import { ROSTER } from '../../../src/cars.ts';
import { levelMods, levelsOf, rallyBuildSpec, stockLevels, STAT_NAMES } from '../../../src/carlevels.ts';
import { measureLaunchNow } from '../../../src/carmeasure.ts';
import { carClassOf, classLabel } from '../../../src/carclass.ts';
import { ASSIGNED } from '../../../src/upgradeprofiles.ts';
const all10 = Object.fromEntries(STAT_NAMES.map((s) => [s, 10]));
const figs = (id, lv) => {
  const levels = levelsOf(id, lv), mods = levelMods(id, levels), build = rallyBuildSpec(id, levels);
  const f = measureLaunchNow(id, mods, build);
  return { top: f.topKph, z100: f.zeroTo100, power: mods.power, mass: mods.mass, grip: mods.gripLat, shift: mods.shiftTime };
};
const rec = [];
for (const row of ROSTER) {
  const id = row.id, stock = stockLevels(id);
  FIX.upvariety = false;
  const s = figs(id, stock), today = figs(id, all10);
  FIX.upvariety = true;
  const nu = figs(id, all10);
  // zero-step test: each stat's levels stock..10, strictly better each level?
  const zero = [];
  for (const [stat, key, dir] of [['engine', 'power', 1], ['body', 'mass', -1], ['suspension', 'grip', 1], ['drivetrain', 'shift', -1]]) {
    const prev = { ...stock };
    for (let l = stock[stat] + 1; l <= 10; l++) {
      const a = levelMods(id, levelsOf(id, { ...stock, [stat]: l - 1 })), b = levelMods(id, levelsOf(id, { ...stock, [stat]: l }));
      const ka = key === 'grip' ? 'gripLat' : key === 'shift' ? 'shiftTime' : key;
      if (!((b[ka] - a[ka]) * dir > 1e-9)) zero.push(`${stat}${l}`);
    }
  }
  rec.push({ id, name: row.name, cls: classLabel(carClassOf(id)), arch: ASSIGNED[id] || '-', stock, s, today, nu, zero });
}
fs.writeFileSync(process.argv[2] || 'cu-spread.json', JSON.stringify(rec));
console.log('cars', rec.length, 'with zero steps:', rec.filter((r) => r.zero.length).length);
for (const r of rec.filter((x) => x.zero.length)) console.log(' ', r.id, r.arch, JSON.stringify(r.stock), r.zero.join(','));
