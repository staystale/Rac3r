// world/levels/lagunaseca-venue.ts - LAGUNA SEKA, a NEW venue (world/venue.ts; the world circuits):
// WeatherTech Raceway Laguna Seca (Monterey, California; the sponsor's name is not used), the
// 2.238 mile (3.602 km, READ: Wikipedia, racingcircuits.info) 11 turn circuit run ANTICLOCKWISE as
// OpenStreetMap maps it (venues/lagunaseca.ts, tools/venues/lagunaseca.json by
// tools/osmvenue.mjs: the
// lap measures 3605 m), at 1/2 of real length like the other world circuits, the road 12 m real
// (EST: no page gives it). The mapped pit lane runs beside the start straight; the Andretti
// Hairpin (Turn 2), the Rahal Straight, the Corkscrew (Turns 8 and 8A) and the Rainey Curve
// carry their mapped names; the mapped walls are the edge's rails and the three mapped
// footbridges and five stands stand where the map has them.
// THE HEIGHTS: USGS NED 10 m (Open Topo Data, tools/scratch/n27-elev-laguna.mjs), 301 samples
// a 12 m, a range of 58 m (READ: 180 ft = 55 m), fitted as 24 humps and dips (rms 0.8 m,
// tools/scratch/n27-fit-laguna.mjs). The Corkscrew's cells smooth its fall to 10 m, so the
// fit is deepened to the published 59 ft (18 m, over 450 ft: Turns 8 to 8A; READ:
// racingcircuits.info, Wikipedia), the 12 and 18 percent of its two apexes. Climb from Turn 6
// to the top, the fall of the Corkscrew, then the long fall of the Rainey Curve to the line.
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
  // real m (scaled with the map): NED heights fitted as 24 hills
  hills: [
    { kind: 'hump', x: 393, y: 57, r: 700, h: 50.9 },
    { kind: 'dip', x: -11, y: 87, r: 300, d: 18.1 },
    { kind: 'hump', x: -359, y: -75, r: 300, h: 18.8 },
    { kind: 'hump', x: -140, y: -430, r: 300, h: 7.2 },
    { kind: 'dip', x: 389, y: 273, r: 200, d: 9.4 },
    { kind: 'dip', x: 149, y: -270, r: 200, d: 5.4 },
    { kind: 'dip', x: -233, y: -81, r: 130, d: 11 },
    { kind: 'hump', x: 103, y: 465, r: 300, h: 5.3 },
    { kind: 'dip', x: -310, y: -6, r: 90, d: 11 },
    { kind: 'dip', x: 356, y: -182, r: 130, d: 3.1 },
    { kind: 'hump', x: -369, y: 163, r: 90, h: 5.2 },
    { kind: 'hump', x: -26, y: -404, r: 90, h: 6.3 },
    { kind: 'hump', x: 409, y: -48, r: 90, h: 9.1 },
    { kind: 'dip', x: -310, y: 89, r: 90, d: 5.9 },
    { kind: 'dip', x: -40, y: 310, r: 130, d: 3 },
    { kind: 'hump', x: -58, y: 459, r: 90, h: 3.6 },
    { kind: 'hump', x: 304, y: 432, r: 90, h: 4.7 },
    { kind: 'dip', x: -69, y: -42, r: 130, d: 3 },
    { kind: 'hump', x: 392, y: 34, r: 90, h: 5.3 },
    { kind: 'dip', x: -297, y: -65, r: 90, d: 4.9 },
    { kind: 'dip', x: 68, y: -254, r: 90, d: 2.3 },
    { kind: 'dip', x: 358, y: 376, r: 90, d: 1.9 },
    { kind: 'hump', x: -372, y: 91, r: 90, h: 1.8 },
    { kind: 'hump', x: -239, y: -295, r: 130, h: 1.3 },
  ],
  banks: [],
  boards: [
    { at: [-200, -330], label: 'GOOD YEAH' },
    { at: [400, 120], label: 'DUNFLOP' },
    { at: [-330, 40], label: 'KUM TYRES' },
  ],
  // the dry ground: short grass over the floor drawn in the ripe gold of the wheat look
  // (California in summer; render/ground/art.ts), the same grass to drive on
  base: 'grassShort',
  groundArt: 'wheat',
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
