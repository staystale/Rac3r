import type { Barrier, Board, Prop } from "../types.ts";

// =============================================================================================
// THE PROP YARD of the Surface Bowling Alley (?testgrounds2): every SOLID kind a car can drive
// into that is not a loose object, each at its own spot on the lab floor south of the lanes, with
// its name on a board above it. Rows: small props, big props, barriers. Data only:
// tools/testgroundscheck.mjs walks every kind table and fails on a kind that is neither here, in
// a lane (testgrounds-alley.ts) nor in YARD_EXEMPT.
// =============================================================================================
// m: the rows' centre lines, and the gap between spots in each
export const YARD_SMALL_Y = 612, YARD_BIG_Y = 676, YARD_WALL_Y = 736;
const SMALL_STEP = 34, BIG_STEP = 62, WALL_STEP = 50, YARD_X0 = -240;
// m a board stands north of the thing it names (a big prop's board clears its footprint)
const SMALL_LABEL_M = 9, BIG_LABEL_M = 20, WALL_LABEL_M = 6;
// m: how long each barrier run is
const WALL_RUN_M = 32;

type PropSpec = Omit<Prop, 'x' | 'y'>;
// the small solids, west to east
const SMALL_PROPS: PropSpec[] = [
  { kind: 'tree', s: 5, seed: 3 }, { kind: 'rock', s: 4 }, { kind: 'block', w: 4, h: 4, rot: 0.3 },
  { kind: 'tower', size: 6 }, { kind: 'sculpture', size: 4.5 }, { kind: 'gate' },
  { kind: 'marshal' }, { kind: 'windsock', size: 1 }, { kind: 'parkedcar', col: '#2a4d7a' },
  { kind: 'truck', col: '#c8302c' }, { kind: 'board', label: 'BOARD', signW: 6 },
  { kind: 'pylon' }, { kind: 'footbridge', wid: 14 }, { kind: 'gantry', wid: 14 },
];
// the big solids, west to east
const BIG_PROPS: PropSpec[] = [
  { kind: 'plane', size: 14, col: '#d6a21e' }, { kind: 'hangar', w: 30, h: 18 },
  { kind: 'grandstand', w: 30, h: 7, rot: 0 }, { kind: 'wreck', seed: 5 }, { kind: 'shack' },
  { kind: 'gasstation' }, { kind: 'butte', s: 12 }, { kind: 'hoodoo', s: 10 },
  { kind: 'arch', s: 14 },
];
// lamps the lamp system lights (Level.lamps)
const LAMP_SPECS: PropSpec[] = [{ kind: 'streetlight', rot: 0 }, { kind: 'floodlight', rot: 0 }];
// the barrier kinds, each a straight run
const WALL_KINDS: Barrier['kind'][] = ['armco', 'wall', 'pitwall', 'fence', 'building', 'line',
  'catchfence', 'rock', 'jersey', 'woodfence'];

// what a kind is called on its board
const BOARD_NAME: Record<string, string> = { sculpture: 'SCULPT.', gasstation: 'GAS STN',
  parkedcar: 'PARKED CAR', footbridge: 'FOOTBRIDGE', grandstand: 'STAND' };
const nameOf = (kind: string): string => BOARD_NAME[kind] ?? kind.toUpperCase();

// kinds in the tables a car can hit that the yard leaves out, and why
export const YARD_EXEMPT: Record<string, string> = {
  car: 'the player and the traffic cars are not placed things',
  bridge: 'a drivable crossing: needs a road to carry (world/crossings.ts)',
  tunnel: 'a drivable crossing: needs a road to run through (world/crossings.ts)',
  slat: 'a tunnel cover slat over a road: only exists over a road (world/venuecross.ts)',
  yacht: 'moored on water: a harbour venue only',
  services: 'a motorway services hall: the endless road only (highway/stations.ts)',
  canopy: 'the gas station\'s own canopy: placed with it',
  garagerow: 'a pit garage outline: a venue\'s pit lane only (world/load.ts garagePass)',
  lamp: 'the solid every lamp makes: the street and flood lights stand in the yard',
  straw: 'what a burst bale leaves: a flat patch, made by the bale lane',
  splinters: 'what a pallet, crate, wooden rail or post breaks into',
  cardboard: 'what a box breaks into',
  sand: 'what a sandbag breaks into',
  fluff: 'what a sheep breaks into',
  pulp: 'what a cactus breaks into',
  bones: 'what a skull breaks into',
  cushionpop: 'what a crash cushion breaks into',
};

/**
 * The yard's props, each with the board that names it.
 * @return props (solid things), lamps and boards, as laid out
 */
export function yardLayout(): { props: Prop[]; lamps: Prop[]; boards: Board[] } {
  const props: Prop[] = [], lamps: Prop[] = [], boards: Board[] = [];
  const place = (specs: PropSpec[], y: number, step: number, labelM: number, into: Prop[]) =>
    specs.forEach((spec, i) => {
      const x = YARD_X0 + i * step;
      into.push({ ...spec, x, y });
      boards.push({ x, y: y - labelM, label: nameOf(spec.kind) });
    });
  place(SMALL_PROPS, YARD_SMALL_Y, SMALL_STEP, SMALL_LABEL_M, props);
  place(BIG_PROPS, YARD_BIG_Y, BIG_STEP, BIG_LABEL_M, props);
  place(LAMP_SPECS, YARD_SMALL_Y + 22, SMALL_STEP, SMALL_LABEL_M, lamps);
  return { props, lamps, boards };
}

/**
 * The yard's barrier runs and their boards.
 * @return the barriers and the boards naming them
 */
export function yardWalls(): { barriers: Barrier[]; boards: Board[] } {
  const barriers: Barrier[] = [], boards: Board[] = [];
  WALL_KINDS.forEach((kind, i) => {
    const x = YARD_X0 + i * WALL_STEP;
    barriers.push({ kind, pts: [[x, YARD_WALL_Y], [x + WALL_RUN_M, YARD_WALL_Y]] });
    boards.push({ x: x + WALL_RUN_M / 2, y: YARD_WALL_Y - WALL_LABEL_M, label: nameOf(kind) });
  });
  return { barriers, boards };
}

/** Every solid kind the yard lays out (the coverage tool reads it). */
export const YARD_KINDS: string[] = [...SMALL_PROPS, ...BIG_PROPS, ...LAMP_SPECS]
  .map((spec) => spec.kind).concat(WALL_KINDS);
