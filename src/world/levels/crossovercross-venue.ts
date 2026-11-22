// world/levels/crossovercross-venue.ts - CROSSOVER CROSS (?crossovercross; the name approved by the
// owner 11-22): the HEAD-TO-HEADBUTT swap-over OUTDOORS, a NEW venue (world/venue.ts) laid by hand
// (venues/crossovercross.ts: tools/scratch/_rocdata.mjs crossovercross, the stadiums' generator in
// its open-air mode). The owner's brief: outdoors, about 1.2 km, two lanes swapping over on a
// bridge, tarmac with some gravel the same on both lanes, no joker, floodlit, under RALLYCROSS. As
// the stadiums, ONE path crossing itself once - round the outer lane, over the crossover bridge
// onto the inner lane, round it inside, under the bridge back out (Snoozuka's crossover system) -
// the two cars head to head on the two lanes (Level.splitStart); 1189 m. Freer than a bowl allows:
// a long south straight with the crossover, a tight east hairpin, the east side bowed out, a
// sweeping north-east, the north side pinched in to an S (the one bend the other way round, where
// the lanes swap which is inside), a north-west hairpin, the west side bowed, a south-west
// hairpin. TARMAC, gravel on both lanes' north side. No bowl, no roof: grandstands along the
// south straights and the east and west sides (behind the catch fence), the barriers both sides of
// both lanes as the stadiums', floodlight pylons round both lanes, the paddock and transporters,
// a TV platform, a motorhome, a podium, show cars, fans, cones and litter, the grass infield with
// its bushes. What the player is meant to fail at: the hairpins side by side with the rival, and
// the gravel's S. North up.
import { CROSSOVERCROSS_DRESS, CROSSOVERCROSS_DRESS_LITTER, CROSSOVERCROSS_FLOODS,
  CROSSOVERCROSS_LITTER, CROSSOVERCROSS_VENUE } from "./venues/crossovercross.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (approved by the owner 11-22), in one place
export const CROSSOVER_CROSS = 'Crossover Cross';

export const CROSSOVERCROSS_SPEC: VenueSpec = {
  id: 'crossovercross',
  data: CROSSOVERCROSS_VENUE,
  // (laid in game m: the path's own length calibrates it to itself)
  share: 1,
  realRoadM: 13,
  calibrate: { layout: 'roc', realLapM: 1189 },
  // the start line on the outer lane's east side, the grid back toward the east hairpin; the inner
  // lane's alongside, 20 m in, the same way (Level.splitStart)
  start: [113, 37],
  startOnLine: true,
  splitStart: true,
  minR: 10,
  // the trace smoothed lightly (the data laid as arcs and straights, as the stadiums')
  trace: { roc: { passes: 2, kern: 2 } },
  hills: [],
  banks: [],
  // the boards (the register's brands; the event's name - HEAD-TO-HEADBUTT, approved 11-10 - and
  // the venue's): on the catch fence by the grandstands, and on the infield's Armco
  boards: [
    { at: [20, 80], label: 'CROSSOVER CROSS', on: 'catchfence' },
    { at: [80, 80], label: 'HEAD-TO-HEADBUTT', on: 'catchfence' },
    { at: [-60, 80], label: 'GOOD YEAH', on: 'catchfence' },
    { at: [127, 20], label: 'KUM', on: 'catchfence' },
    { at: [-116, 10], label: 'HEAD-TO-HEADBUTT', on: 'catchfence' },
    { at: [0, 0], label: 'CROSSOVER CROSS' },
    { at: [40, -20], label: 'DUNFLOP' },
    { at: [-40, 10], label: 'PIRRELLY' },
  ],
  seed: 2211,
  // m past the road's edge the barriers stand (laid round the lanes, no run-off)
  runoffM: 3,
  // THE BARRIERS (as the stadiums': a line 10 m off each side of every lane but the crossover),
  // followed as rails - the edge's Armco at its run-off's rim, a catch fence by the grandstands
  followRails: true,
  // tidied and made even as the stadiums' (world/venuetidy.ts, world/stadiumtidy.ts)
  tidyEdge: 'fences',
  evenEdge: true,
  // the crossover as the stadiums' (the generator's CUT_SPARE, LINTEL_EXTRA)
  crossover: { under: 'Crossover under', spareM: 1.5, clearM: 2.4 },
  // the floodlight pylons round both lanes, every 55 m 16 m off the lane's centre (the
  // generator's); its dressing and litter (the generator's)
  landmarks: [...CROSSOVERCROSS_FLOODS],
  dress: { props: CROSSOVERCROSS_DRESS, litter: CROSSOVERCROSS_DRESS_LITTER },
  litter: CROSSOVERCROSS_LITTER,
  // no kerbs (the lanes edged by the barriers, as the stadiums')
  kerbless: true,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const CROSSOVERCROSS_LEVELS: Level[] = [
  { id: 'crossovercross', name: CROSSOVER_CROSS, venue: CROSSOVER_CROSS,
    _lap: () => venueLap(CROSSOVERCROSS_SPEC, 'roc'),
    _build: () => venueLevel(CROSSOVERCROSS_SPEC, 'roc', 'crossovercross', CROSSOVER_CROSS),
  } as Level,
];
