// _sstclass.mjs - the Super truck class: who is in it, what the AI grid deals from each way (SST1=1 SST2=1 for both trucks)
import { CAR_CLASSES, carClassOf, classMates } from '../../src/carclass.ts';
import { ROSTER } from '../../src/cars.ts';
const cls = CAR_CLASSES.find((entry) => entry.type === 'Super truck');
console.log('Super truck class:', cls ? cls.cars : 'none', '| first:', cls?.cars[0], '| in roster:', cls?.cars.map((id) => ROSTER.some((row) => row.id === id)));
for (const id of ['stadyum-sst1', 'stadyum-sst2', 'effing-tt', 'hatch-rwd']) {
  console.log(id.padEnd(14), 'class', JSON.stringify(carClassOf(id) && [carClassOf(id).family, carClassOf(id).type]), '| AI pool:', JSON.stringify(ROSTER.some((row) => row.id === id) ? classMates(id) : 'not in the roster'));
}
