// world/levels/nitrousnook-venue.ts - NITROUS NOOK (the name approved by the owner
// 11-22), the outdoor Nitro-style rallycross after Glen Helen, a NEW venue (world/venue.ts) laid by
// hand (venues/nitrousnook.ts: tools/scratch/_nitrousdata.mjs, L.A. Lively's generator laid
// again). The owner's brief: the real gap jump over the track, about 1.3 km, about half dirt,
// banked dirt turns, the joker lane round one banked turn, floodlit, under RALLYCROSS. ONE path
// crossing itself TWICE: a figure of eight over the CROSSOVER BRIDGE at its middle (Snoozuka's
// crossover system), and on the east lobe a curl whose long north straight takes THE GAP JUMP
// (the terrain's ramp and table, as L.A. Lively's) OVER the lobe's own first straight - the lower
// road runs on under it at ground level, and a car in the air passes over the cars on it
// (contact.ts apartInAir: more than a car's height apart, no contact). Tarmac on the figure of
// eight's diagonals and the west lobe, dirt over the east lobe (the curl, the jump, the north
// loop and the long east side); the corners banked (VenueSpec.camber, the venues' corner banking
// steepened); the JOKER a dirt lane round the outside of the west lobe's north-west corner (the
// shared joker rule: once a race). Floodlight pylons round the lap and the joker, stands by the
// jump, the north loop, the start and the joker, the paddock off the east side. What the player
// is meant to fail at: carrying the speed out of the hairpin to clear the jump, and the joker's
// timing. North up.
import { NITROUS_DRESS, NITROUS_DRESS_LITTER, NITROUS_FLAGS, NITROUS_FLOODS, NITROUS_JUMP,
  NITROUS_LAP_M, NITROUS_LITTER, NITROUS_VENUE } from "./venues/nitrousnook.ts";
import { venueLap } from "../venue.ts";
import { prepBumps } from "../terrain.ts";
import { gradeCrossingsOf } from "../gradecross.ts";
import { rallycrossLevel } from "./rallycross-venue.ts";
import { tidyNitrousBarriers } from "./nitrousarmco.ts";
import type { VenueSpec } from "../venue.ts";
import type { Camber, Level } from "../types.ts";

// the course's name (approved by the owner 11-22), in one place
export const NITROUS_NOOK = 'Nitrous Nook';

// THE BANKING: the venues' corner camber (world/terrain.ts camberTable) steepened - up to 12 deg
// at a 30 m radius or tighter (every corner of the lap: the dirt hairpins and the joker's corner
// its steepest)
const BANKING: Camber = { maxDeg: 12, refR: 30, crown: 0.02, edge: 6, sections: [] };

export const NITROUS_SPEC: VenueSpec = {
  id: 'nitrousnook',
  data: NITROUS_VENUE,
  // (laid in game m: the lap's own length calibrates it to itself)
  share: 1,
  realRoadM: 13,
  calibrate: { layout: 'rx', realLapM: NITROUS_LAP_M },
  // the start line on the south-west diagonal, the grid back toward the west lobe's south-west
  // corner; the first run north-east over the crossover bridge
  start: [-40, 40],
  startOnLine: true,
  // the lap laid as arcs and straights: smoothed lightly (as L.A. Lively's)
  trace: { rx: { passes: 2, kern: 2 }, joker: { passes: 2, kern: 2 } },
  minR: 10,
  camber: { rx: BANKING, joker: BANKING },
  hills: [],
  banks: [],
  // the boards (the register's brands; the venue's): on the barriers by the stands, the jump's
  boards: [
    { at: [-90, 75], label: 'NITROUS NOOK', on: 'catchfence' },
    { at: [-60, 75], label: 'PIRRELLY', on: 'catchfence' },
    { at: [130, -165], label: 'NITROUS NOOK', on: 'catchfence' },
    { at: [110, -15], label: 'GOOD YEAH' },
    { at: [-95, -90], label: 'DUNFLOP' },
    { at: [190, 0], label: 'KUM' },
  ],
  seed: 2211,
  // m past the road's edge the barriers stand
  runoffM: 3,
  // THE BARRIERS: Armco and blocks both sides of every road, a line 10 m off each side (the
  // generator's rails, none near another road - the crossings stay open), a catch fence by the
  // stands
  followRails: true,
  tidyEdge: 'fences',
  evenEdge: true,
  // the crossover: the second diagonal under the first, its cut and lintels given L.A. Lively's
  // room
  crossover: { under: 'Crossover under', spareM: 1.5, clearM: 3.5 },
  // the joker: the joker loop's way round the west lobe's north-west corner
  // joker cost, MEASURED (tools/jokercostall.mjs: a lone rally-4x4, 16 seeds per difficulty, the
  // joker lap minus its own normal laps): d1 9.23, d2 7.82 s (d2 six of 16 cars, d3 none: the AI
  // wedges in the lane at 983 m or 547 m). The 6-car field gave 9.5 at d1 only
  joker: { layout: 'rx', loop: 'joker', near: [-167, -40] },
  jokerCost: 8.5,
  landmarks: [...NITROUS_FLOODS, ...NITROUS_FLAGS],
  dress: { props: NITROUS_DRESS, litter: NITROUS_DRESS_LITTER },
  litter: NITROUS_LITTER,
  // no kerbs (a course laid for the event, edged by its barriers)
  kerbless: true,
};

/**
 * The course as a level: the venue's rallycross layout (the joker rule, the bales) with the gap
 * jump laid over the track.
 * @returns the level
 */
function nitrousLevel(): Level {
  return nitrousLevelOf(NITROUS_SPEC, 'nitrousnook', NITROUS_NOOK);
}

/**
 * The venue's level under a spec (the Stadium Super Trucks' own: no joker) with the gap jump.
 * @param spec the venue
 * @param levelId the level id
 * @param name the level's name
 * @returns the level
 */
export function nitrousLevelOf(spec: VenueSpec, levelId: string, name: string): Level {
  const level = rallycrossLevel(spec, 'rx', levelId, name);
  // (where the jump's straight crosses the lap below on the ground: the lap progress held there -
  // world/gradecross.ts)
  // (its barriers tidied - world/levels/nitrousarmco.ts)
  const barriers = tidyNitrousBarriers(level.barriers || [], level.lanes || []);
  return { ...level, barriers, bumps: prepBumps([...(level.bumps || []), ...NITROUS_JUMP]),
    gradeCrossings: gradeCrossingsOf(level.subtrack!) };
}

// the one layout - built on first use (world/load.ts buildLevel)
export const NITROUS_LEVELS: Level[] = [
  { id: 'nitrousnook', name: NITROUS_NOOK, venue: NITROUS_NOOK,
    _lap: () => venueLap(NITROUS_SPEC, 'rx'), _build: nitrousLevel } as Level,
];
