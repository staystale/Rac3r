// world/levels/montreal-venue.ts - NOTRE-DAM, a NEW venue (world/venue.ts; the world championship
// circuits): the Circuit Gilles Villeneuve (Ile Notre-Dame, Montreal, Canada), the current Grand
// Prix layout (4.361 km, clockwise, 14 corners), a semi-street circuit on the flat island of the
// 1967 world fair, from OpenStreetMap (venues/montreal.ts) at 1/2 of real length with the 12 m
// road. OSM maps the whole lap as ONE raceway way (the corners carry no names) and the pit lane
// as another: the pit straight past the pits, the Senna S and the first corners, the L'Epingle
// hairpin, the long run of the Droit du Casino beside the Olympic Basin, the final chicane and
// the Wall of Champions on its exit. Checked against Wikipedia (4.361 km; the OSM loop reads
// 4367 m). The map's stands, pavilions and paddocks, the circuit's jersey barriers, walls and
// fences (the walls stand close, as Albert Spark's), the Olympic Basin and the St Lawrence round
// the island (relation 1775822 cut to the lap's surroundings, tools/scratch/gn-config.mjs);
// every other road is left out. Flat: the island is man-made and level, the SRTM heights along
// the lap (5-14 m) are noise on trees and buildings. North up.
import { MONTREAL_VENUE } from "./venues/montreal.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Notre-Dame: the island, and a beaver's dam), in one place
export const NOTRE_DAM = 'Notre-Dam';

export const MONTREAL_SPEC: VenueSpec = {
  id: 'montreal',
  data: MONTREAL_VENUE,
  share: 0.5,
  // m: the real road (about 12 m; the map says 8)
  realRoadM: 12,
  calibrate: { layout: 'gp', realLapM: 4361 },
  // the start line on the pit straight (620 real m after the pit entry), the grid behind it
  start: [267.3, 723.7],
  startOnLine: true,
  pitLane: 'Pit Lane',
  // the pit lane's exit lies inside the first corner after the straight (the road's measure
  // folds there)
  pitCuts: true,
  // L'Epingle's legs lie 18 game m apart: at 10 the trace cut the hairpin off (75 m short, a lap
  // of 2026 m for 2180); at 9.5 and below the mapped hairpin stays (tools/scratch/gn-trace.mjs)
  minR: 9,
  hills: [],
  banks: [],
  boards: [
    { at: [211.3, 409.3], label: 'PIRRELLY' },
    { at: [-120.6, 594.4], label: 'FIRESTONED' },
    { at: [-304.8, 98.1], label: 'GOOD YEAH' },
    { at: [-25.2, -711.9], label: 'DUNFLOP' },
    { at: [267.3, 723.7], label: 'NOTRE DAM' },
  ],
  // the long pit building (mapped as a hangar) stood on the pit lane's edge: moved 4 m off it
  finish: { move: [{ at: [139, 239], by: [4, 0] }] },
  // the first Canadian Grand Prix on the island was 1978
  seed: 1978,
  // a semi-street circuit: its walls stand close to the road (as Albert Spark's)
  runoffM: 3,
  followRails: true,
  mixFences: true,
  trees: 1000,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const MONTREAL_LEVELS: Level[] = [
  { id: 'montreal', name: NOTRE_DAM, venue: NOTRE_DAM,
    _lap: () => venueLap(MONTREAL_SPEC, 'gp'),
    _build: () => venueLevel(MONTREAL_SPEC, 'gp', 'montreal', NOTRE_DAM) } as Level,
];
