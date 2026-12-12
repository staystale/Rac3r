// highway stones over N km, the loose objects collected as the game would (worldhash's drive).
// node tools/scratch/_hwstones.mjs [km]  (MORESTONES=1)
import * as L from '../../src/lab.ts';
import { addHighwayLevel, resetHighway, stepHighway, roadPose } from '../../src/highway.ts';
addHighwayLevel();
const lv = L.LEVELS.find((level) => level.id === 'highway');
L.setLevel('highway');
resetHighway(lv);
const km = Number(process.argv[2] || 5);
const lane = lv._hw.geo.centres[0], car = { x: lv.spawn.x, y: lv.spawn.y };
const seen = new Set(), all = [];
const take = () => { for (const o of lv._hw.looseNew || []) if (!seen.has(o)) { seen.add(o); all.push(o); } for (const o of lv.cones) if (!seen.has(o)) { seen.add(o); all.push(o); } };
for (let dist = 300; dist <= 300 + km * 1000; dist += 4) {
  const pose = roadPose(lv, dist, lane);
  car.x = pose.x; car.y = pose.y;
  stepHighway(lv, car);
  take();
}
const stones = all.filter((c) => /^stone/.test(c.kind));
const by = {}; for (const c of stones) by[c.kind] = (by[c.kind] || 0) + 1;
console.log('km', km, 'loose objects seen', all.length, 'stones', stones.length, JSON.stringify(by), 'per km', (stones.length / km).toFixed(1));
