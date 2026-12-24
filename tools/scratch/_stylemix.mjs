// _stylemix.mjs - THE VEHICLE CLASS SHARES OF THE TRAFFIC'S PICK, per style preset: draws N cars as
// ai/trafficSpawn.ts newTrafficVehicle does (the rig is dealt apart, ai/trafficRig.ts) and prints
// the van, bus, quick-car and other shares of the picks. [STYLEMIX=1] sets ?stylemix.
// node tools/scratch/_stylemix.mjs [cars, 40000]
import { newTrafficVehicle } from '../../src/ai/trafficSpawn.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { lcg } from '../../src/core/random.ts';

const COUNT = +(process.argv[2] || 40000);
const CLASSES = {
  van: ['transfit-van', 'transfit-lwb', 'transfit-swb', 'transfit-custom', 'sprintah-w906'],
  bus: ['routemonster', 'skool-bus', 'adl-enviro400'],
  quick: ['lambo-awd', 'muscle-rwd', 'focust-st', 'em3-e46', 'lanced-evo6', 'civvic-fk8'],
};
for (const preset of ['', 'Mvan', 'Mrig', 'Mbus', 'Mquick']) {
  const ctx = { rnd: lcg(1), style: trafficStyleOf(preset) };
  const got = { van: 0, bus: 0, quick: 0, other: 0 };
  for (let i = 0; i < COUNT; i++) {
    const id = String(newTrafficVehicle(ctx).spec.id).split('#')[0];
    const name = Object.keys(CLASSES).find((key) => CLASSES[key].includes(id)) || 'other';
    got[name]++;
  }
  console.log((preset || 'none').padEnd(7), Object.entries(got)
    .map(([key, num]) => `${key} ${(100 * num / COUNT).toFixed(1)}%`).join('  '));
}
