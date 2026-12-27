// n28-ardsclass.mjs - the ARDS traffic's models at their steps: do they stay in the lent car's class?
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { ARDS_LEGS } = await import('../../src/missions/ardsdata.ts');
const { racingClassOf, classMates, classLabel, canBeRival } = await import('../../src/carclass.ts');
const { stepUp: plain, heldInClass } = await import('../../src/game/aiupgrades.ts');
const stepUp = (id, steps) => heldInClass(id, plain(id, steps));
const { stockLevels } = await import('../../src/carlevels.ts');
const { specAt } = await import('../../src/seriesspec.ts');
for (const leg of ARDS_LEGS) {
  const home = classLabel(racingClassOf(leg.car, leg.levels)), mates = classMates(leg.car, leg.levels).filter(canBeRival);
  console.log(leg.car, home, mates.length, 'models, lent', specAt(leg.car, leg.levels).kwPerTonne.toFixed(0), 'kW/t');
  for (const steps of [0, 1, 2, 3]) {
    const kw = mates.map((id) => specAt(id, steps ? stepUp(id, steps) : stockLevels(id)).kwPerTonne).sort((a, b) => a - b);
    const out = mates.filter((id) => steps && classLabel(racingClassOf(id, stepUp(id, steps))) !== home);
    console.log('  steps', steps, 'kW/t', kw[0].toFixed(0), 'to', kw.at(-1).toFixed(0), 'mean', (kw.reduce((a, b) => a + b, 0) / kw.length).toFixed(0), '| leaving the class:', out.map((id) => id + '>' + classLabel(racingClassOf(id, stepUp(id, steps)))).join(', ') || 'none');
  }
}
