// world/levels/albertpark-venue.ts - ALBERT SPARK, a NEW venue (world/venue.ts; the world
// championship circuits): the Albert Park Grand Prix Circuit (Melbourne, Australia), the street
// circuit round the lake in the park (5.278 km, the 2022 layout), from OpenStreetMap
// (venues/albertpark.ts) at 1/2 of real length with the 12 m road. OSM maps it as the park's
// ordinary roads, not raceways (tools/venues/albertpark.json "roadRace", as Moanaco's): the pit
// straight on Aughtie Drive past the pits, the right-left of the first corners, the long run up
// the west of the lake, the Albert Road Drive and the hairpin at the lake's north end, down
// Lakeside Drive on the east shore, Ross Gregory Drive and the three right-left-right corners
// back onto the straight. Checked against Wikipedia (the 2022 layout 5.278 km, 14 corners; the
// OSM loop reads 5260 m). Albert Park Lake with its parks and the park's mapped trees, the map's
// stands and buildings; the pit lane, the pit building, the paddock, the temporary grandstands,
// the gravel traps and the walls and fences are laid (tools/scratch/fw-apextras.mjs). Flat: the
// lap's SRTM heights (3-16 m) are noise on buildings and trees, the real circuit is a few
// metres above the bay all round. North up.
import { ALBERTPARK_VENUE } from "./venues/albertpark.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Albert Park, one entry in NOTES.md's register), in one place
export const ALBERT_SPARK = 'Albert Spark';

export const ALBERTPARK_SPEC: VenueSpec = {
  id: 'albertpark',
  data: ALBERTPARK_VENUE,
  share: 0.5,
  // m: the real road (12-14 m: the park roads, widened for the race)
  realRoadM: 12,
  calibrate: { layout: 'gp', realLapM: 5278 },
  // the start line on the pit straight (Aughtie Drive), the grid behind it up the straight
  start: [102, 144],
  startOnLine: true,
  pitLane: 'Pit Lane',
  minR: 10,
  hills: [],
  banks: [],
  boards: [
    { at: [-26, 33], label: 'PIRRELLY' },
    { at: [-487, -605], label: 'FIRESTONED' },
    { at: [254, -967], label: 'GOOD YEAH' },
    { at: [191, -394], label: 'DUNFLOP' },
    { at: [732, -4], label: 'ALBERT SPARK' },
  ],
  // the first Australian Grand Prix here was 1996
  seed: 1996,
  // a street circuit: its walls stand close to the road (as Moanaco's)
  runoffM: 3,
  followRails: true,
  mixFences: true,
  trees: 1500,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const ALBERTPARK_LEVELS: Level[] = [
  { id: 'albertpark', name: ALBERT_SPARK, venue: ALBERT_SPARK,
    _lap: () => venueLap(ALBERTPARK_SPEC, 'gp'),
    _build: () => venueLevel(ALBERTPARK_SPEC, 'gp', 'albertpark', ALBERT_SPARK) } as Level,
];
