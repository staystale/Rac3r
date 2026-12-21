// _hubdata.mjs - the hub level as data: sizes, the lanes after prepare, the pitch against the longest rig.
// STORY=1 STORYHUB=1 node tools/scratch/_hubdata.mjs
import * as L from '../../src/lab.ts';
import { setLevel } from '../../src/world/load.ts';
import { longestVehicleM, pitchRoomM } from '../../src/story/homes.ts';
setLevel('storyhub');
const lv = L.LEVEL;
console.log('level', lv.id, 'lanes', lv.lanes.length, 'cones', lv.cones.length, 'props', lv.props.length,
  'zones', lv.zones.length, 'bays', lv.bays.length, 'lamps', lv.lamps.length);
for (const lane of lv.lanes) console.log('lane', lane.pts.length, lane.width, lane.surface.id,
  JSON.stringify(lane.pts[0]), '->', JSON.stringify(lane.pts.at(-1)), 'segs', !!lane._segs, 'bb', JSON.stringify(lane._bb));
console.log('longest vehicle m', longestVehicleM().toFixed(1), 'pitch room m', pitchRoomM());
