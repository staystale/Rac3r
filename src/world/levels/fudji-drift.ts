import { FUJIDRIFT_VENUE } from "./venues/fujidrift.ts";
import { venueLap } from "../venue.ts";
import { venueDriftLevel } from "./venuedrift.ts";
import type { VenueSpec } from "../venue.ts";
import type { VenueDrift } from "./venuedrift.ts";
import type { Level } from "../types.ts";
// =============================================================================================
// FUDJI DRIFT REVERSE - a NEW venue (world/venue.ts): a parody of Fuji Speedway (Oyama, Shizuoka),
// its Grand Prix circuit part-reversed as the drift course: from the 300R, the Dunlop corner and
// the Hairpin, through the 100R to past the Coca-Cola corner, all driven the reverse of the
// racing way (READ, the course as a fan wiki gives it: "starts from the 300R section, slide
// through the hairpin, then through 100R and ends past the Coca Cola curve"). The road is
// OpenStreetMap's, its heights SRTM (venues/fujidrift.ts, tools/venues/fujidrift.json by
// tools/osmvenue.mjs) at 1/2
// of real length with the 15 m road; the rest of the circuit stands closed off beside it. The
// lap closes with a RETURN ROAD laid by hand through the infield (the map has none from the
// Coca-Cola corner back to the 300R); the line stands on it, so the run starts with the road's
// run-up and the 300R is the first scored bend. Scored bends: the 300R, the Dunlop corner, the
// Hairpin, the 100R and the Coca-Cola corner, each with a ring, three cones and an outer zone.
// INTENDED FAILURE: the 100R is a long left that closes the angle, the Hairpin almost doubles
// back, Coca-Cola drops away downhill (reversed it climbs).
// =============================================================================================
export const FUDJI_DRIFT_NAME = 'Fudji Drift Reverse';
const FUDJI_DRIFT_ID = 'fudji-drift';

export const FUDJI_SPEC: VenueSpec = {
  id: 'fudji',
  data: FUJIDRIFT_VENUE,
  share: 0.5,
  // m: the real road (the Grand Prix circuit is 15 m wide)
  realRoadM: 15,
  // (the drift lap's own length, so the scale is the share exactly)
  calibrate: { layout: 'drift', realLapM: 2566.27 },
  // the line on the return road, 180 m of lap before the 300R
  start: [-215, 350],
  // real m (scaled with the map): SRTM 30 m heights of the lap fitted as 9 humps and dips (rms
  // 2 m on the lap, which spans 37 m; a small hump on the hand-laid return road left out: the
  // return road falls from the infield's plateau to the
  // 300R, the route climbs to Dunlop, falls to the 100R's foot and climbs past Coca-Cola)
  // m (game): the tightest radius the road keeps: the real Hairpin and the Coca-Cola corner eased
  // wider at 1/2 scale (MEASURED: tools/scratch/n25-drift-table.mjs, the AI field's finished runs
  // of 48 at difficulty 2: 6 at the default 15.5, 14 at 25)
  minR: 25,
  hills: [
    { kind: 'hump', x: -7, y: 72, r: 600, h: 32.8 },
    { kind: 'hump', x: 241, y: -95, r: 250, h: 18.8 },
    { kind: 'dip', x: 146, y: 160, r: 250, d: 16.8 },
    { kind: 'hump', x: -233, y: 448, r: 400, h: 13.8 },
    { kind: 'dip', x: 336, y: 282, r: 150, d: 7.2 },
    { kind: 'dip', x: 51, y: 287, r: 150, d: 6 },
    { kind: 'hump', x: 423, y: 122, r: 100, h: 7.3 },
    { kind: 'dip', x: 73, y: 142, r: 100, d: 5.5 },
    { kind: 'hump', x: 175, y: 201, r: 150, h: 4.3 },
  ],
  banks: [],
  boards: [
    { at: [370, -100], label: 'DUNFLOP' },
    { at: [60, 300], label: 'GOOD YEAH' },
    { at: [-60, 560], label: 'KUM TYRES' },
  ],
  seed: 2005,
};

const FUDJI_DRIFT: VenueDrift = {
  spec: FUDJI_SPEC, layout: 'drift', id: FUDJI_DRIFT_ID, name: FUDJI_DRIFT_NAME,
  // the 300R's first point to the straight past the Coca-Cola corner (venues/fujidrift.ts)
  sectionFrom: [-75.3, 638.4], sectionTo: [362.2, -59.4],
  // (the 300R's bend begins on the return road, before the section's first point)
  leadM: 25,
  // the 300R is a bend of a 150 m radius at the game's scale
  kerbOpts: { maxR: 170, exitR: 0, width: 2.0, minTurn: 20, mergeGap: 12 },
};

export const FUDJI_DRIFT_LEVELS: Level[] = [
  ({ id: FUDJI_DRIFT_ID, name: FUDJI_DRIFT_NAME, venue: 'Fudji',
    _lap: () => venueLap(FUDJI_SPEC, 'drift'),
    _build: () => venueDriftLevel(FUDJI_DRIFT) } as Level),
];
