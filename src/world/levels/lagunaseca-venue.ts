// world/levels/lagunaseca-venue.ts - LAGUNA SEKA, a NEW venue (world/venue.ts; the world circuits):
// WeatherTech Raceway Laguna Seca (Monterey, California; the sponsor's name is not used), the
// 2.238 mile (3.602 km, READ: Wikipedia, racingcircuits.info) 11 turn circuit run ANTICLOCKWISE as
// OpenStreetMap maps it (venues/lagunaseca.ts, tools/venues/lagunaseca.json by tools/osmvenue.mjs: the
// lap measures 3605 m), at 1/2 of real length like the other world circuits, the road 12 m real
// (EST: no page gives it). The mapped pit lane runs beside the start straight; the Andretti
// Hairpin (Turn 2), the Rahal Straight, the Corkscrew (Turns 8 and 8A) and the Rainey Curve
// carry their mapped names; the mapped walls are the edge's rails and the three mapped
// footbridges and five stands stand where the map has them.
// THE HEIGHTS: USGS NED 10 m (Open Topo Data, tools/scratch/n27-elev-laguna.mjs), 301 samples
// a 12 m, a range of 58 m (READ: 180 ft = 55 m), fitted as 30 humps and dips (rms 0.5 m,
// tools/scratch/n27-fit-laguna.mjs). The Corkscrew's cells smooth its fall to 10 m, so the
// fit is deepened to the published 59 ft (18 m, over 450 ft: Turns 8 to 8A; READ: racingcircuits.info,
// Wikipedia), the 12 and 18 percent of its two apexes. Climb from Turn 6 to the top, the fall of the
// Corkscrew, then the long fall of the Rainey Curve to the line.
import { LAGUNASECA_VENUE } from "./venues/lagunaseca.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Laguna Seca: seca, dry, + seka), in one place
export const LAGUNA_SEKA = 'Laguna Seka';

export const LAGUNASECA_SPEC: VenueSpec = {
  id: 'lagunaseca',
  data: LAGUNASECA_VENUE,
  share: 0.5,
  // m: the real road (EST)
  realRoadM: 12,
  calibrate: { layout: 'gp', realLapM: 3602 },
  // the start line on the straight, opposite the pits
  start: [-215, -300],
  pitLane: 'Pit Lane',
  pitCuts: true,
  // real m (scaled with the map): NED heights fitted as 30 hills
  hills: [
    { kind: 'hump', x: 393, y: 57, r: 700, h: 51.2 },
    { kind: 'dip', x: -11, y: 87, r: 300, d: 18.3 },
    { kind: 'hump', x: -359, y: -75, r: 300, h: 19.9 },
    { kind: 'hump', x: -140, y: -430, r: 300, h: 6.6 },
    { kind: 'dip', x: 389, y: 273, r: 200, d: 9.8 },
    { kind: 'dip', x: 137, y: -267, r: 200, d: 6.2 },
    { kind: 'dip', x: -233, y: -81, r: 130, d: 11.6 },
    { kind: 'hump', x: 103, y: 465, r: 300, h: 5.3 },
    { kind: 'dip', x: -310, y: -6, r: 90, d: 13.4 },
    { kind: 'dip', x: 356, y: -182, r: 130, d: 2.6 },
    { kind: 'hump', x: -369, y: 163, r: 90, h: 5.4 },
    { kind: 'hump', x: -20, y: -394, r: 130, h: 5.7 },
    { kind: 'dip', x: -311, y: 77, r: 60, d: 6.7 },
    { kind: 'hump', x: 412, y: -60, r: 60, h: 7.5 },
    { kind: 'hump', x: 304, y: 432, r: 60, h: 6 },
    { kind: 'hump', x: 392, y: 22, r: 90, h: 7 },
    { kind: 'hump', x: -58, y: 459, r: 90, h: 3.7 },
    { kind: 'dip', x: -40, y: 310, r: 130, d: 3 },
    { kind: 'dip', x: -289, y: -74, r: 60, d: 6.1 },
    { kind: 'dip', x: -81, y: -44, r: 130, d: 3 },
    { kind: 'dip', x: -367, y: -52, r: 60, d: 4.3 },
    { kind: 'dip', x: 358, y: 376, r: 60, d: 2.1 },
    { kind: 'hump', x: -373, y: -4, r: 60, h: 1.9 },
    { kind: 'hump', x: -232, y: -305, r: 130, h: 1.5 },
    { kind: 'dip', x: -297, y: 135, r: 60, d: 1.7 },
    { kind: 'hump', x: 391, y: -82, r: 60, h: 3.9 },
    { kind: 'dip', x: 357, y: -122, r: 60, d: 2.5 },
    { kind: 'hump', x: -54, y: -458, r: 60, h: 1.9 },
    { kind: 'dip', x: -305, y: -195, r: 60, d: 1.7 },
    { kind: 'dip', x: 57, y: -259, r: 60, d: 1.6 },
  ],
  banks: [],
  boards: [
    { at: [-200, -330], label: 'GOOD YEAH' },
    { at: [400, 120], label: 'DUNFLOP' },
    { at: [-330, 40], label: 'KUM TYRES' },
  ],
  // the dry ground: short, sun-bleached grass
  base: 'grassShort',
  seed: 1957,
  followRails: true,
  mixFences: true,
  trees: 300,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const LAGUNASECA_LEVELS: Level[] = [
  { id: 'lagunaseca', name: LAGUNA_SEKA, venue: LAGUNA_SEKA,
    _lap: () => venueLap(LAGUNASECA_SPEC, 'gp'),
    _build: () => venueLevel(LAGUNASECA_SPEC, 'gp', 'lagunaseca', LAGUNA_SEKA) } as Level,
];
