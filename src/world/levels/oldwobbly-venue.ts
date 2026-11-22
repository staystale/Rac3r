// world/levels/oldwobbly-venue.ts - OLD WOBBLY (?oldwobbly; settled by the owner 11-22): the old
// Wembley's stock car and speedway track round the pitch, the 1963-on stadium (the twin towers),
// as a NEW venue (world/venue.ts) laid by hand (venues/oldwobbly.ts: tools/scratch/_rocdata.mjs
// oldwobbly). The real track: about 345 m round the 105 x 68 m pitch, its bends cutting the
// pitch's corners; here its shape at 1.6 times (straights 85 m, ends 61 m radius), a 553 m lap
// like our Stock Car oval's 551, counter-clockwise (turning left). TARMAC (the owner: like the
// Stock Car oval). NO ROOF (the owner: the whole track seen and played): the stands in two tiers
// round the bowl, open. The white safety fence round the outside with the boards on it; inside,
// a kerb and a white line and nothing else (tyres only in the pit and the infield). The pitch
// mown in stripes with its white lines; a small pit at the west end of the infield, bangers
// and transporters; floodlight pylons round the bowl for a night race. Raced as the Stock Car
// oval is: a rolling start, contact. What the player is meant to fail at: the bends' exits, with
// cars alongside and a fence a few metres out. North up.
import { OLDWOBBLY_DRESS, OLDWOBBLY_DRESS_LITTER, OLDWOBBLY_FLOODS, OLDWOBBLY_VENUE }
  from "./venues/oldwobbly.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level, Paint, Point } from "../types.ts";

// the venue's name, in one place
export const OLD_WOBBLY = 'Old Wobbly';

// m: the pitch (FIFA's 105 x 68), its middle at the oval's
const PITCH_HALF_L = 52.5, PITCH_HALF_W = 34;
// m: the penalty area 16.5 deep, 40.3 wide; the goal area 5.5 by 18.3; the goal 2.44 by 7.32;
// the penalty spot 11 m out; the circle and the arcs 9.15 m round
const BOX_DEEP = 16.5, BOX_WIDE = 40.3, SIX_DEEP = 5.5, SIX_WIDE = 18.3;
const GOAL_DEEP = 2.44, GOAL_WIDE = 7.32, SPOT_M = 11, CIRCLE_R = 9.15;
// the pitch's lines: m wide, how strongly painted (0-1)
const PITCH_LW = 0.15, PITCH_TONE = 0.85;

/**
 * A penalty arc: the part of the circle round the spot outside the penalty area.
 * @param end -1 the west end, +1 the east
 * @returns its painted line
 */
function penaltyArc(end: number): Paint {
  const spotX = end * (PITCH_HALF_L - SPOT_M), edgeX = end * (PITCH_HALF_L - BOX_DEEP);
  // the angle either side of the line toward the halfway line where the circle meets the area's
  // edge (5.5 m from the spot)
  const reach = Math.acos((BOX_DEEP - SPOT_M) / CIRCLE_R);
  const pts: Point[] = [];
  for (let i = 0; i <= 16; i++) {
    const angle = Math.PI - reach + 2 * reach * i / 16;
    pts.push([spotX + end * Math.cos(angle) * CIRCLE_R, Math.sin(angle) * CIRCLE_R]);
  }
  return { kind: 'line', x: edgeX, y: 0, pts, lw: PITCH_LW, tone: PITCH_TONE };
}

/**
 * The football pitch's white lines: the touchlines and goal lines, halfway, the centre circle
 * and spot, both ends' penalty and goal areas, spots and arcs, and the goals.
 * @returns the painted marks
 */
function pitchLines(): Paint[] {
  const box = (x: number, wide: number, high: number): Paint => ({ kind: 'box', x, y: 0,
    w: wide, h: high, lw: PITCH_LW, tone: PITCH_TONE });
  const ring = (x: number, radius: number): Paint => ({ kind: 'ring', x, y: 0, r: radius,
    lw: radius < 1 ? radius : PITCH_LW, tone: PITCH_TONE });
  const ends = [-1, 1].flatMap((end) => [
    box(end * (PITCH_HALF_L - BOX_DEEP / 2), BOX_DEEP, BOX_WIDE),
    box(end * (PITCH_HALF_L - SIX_DEEP / 2), SIX_DEEP, SIX_WIDE),
    box(end * (PITCH_HALF_L + GOAL_DEEP / 2), GOAL_DEEP, GOAL_WIDE),
    ring(end * (PITCH_HALF_L - SPOT_M), 0.2),
    penaltyArc(end),
  ]);
  return [box(0, 2 * PITCH_HALF_L, 2 * PITCH_HALF_W),
    { kind: 'line', x: 0, y: 0, pts: [[0, -PITCH_HALF_W], [0, PITCH_HALF_W]], lw: PITCH_LW,
      tone: PITCH_TONE },
    ring(0, CIRCLE_R), ring(0, 0.2), ...ends];
}

export const OLDWOBBLY_SPEC: VenueSpec = {
  id: 'oldwobbly',
  data: OLDWOBBLY_VENUE,
  // (laid in game m: the path's own length calibrates it to itself)
  share: 1,
  realRoadM: 13,
  calibrate: { layout: 'oval', realLapM: 553 },
  // the start / finish line half way down the south straight (the royal box's side)
  start: [0, 61],
  rollingStart: true,
  minR: 10,
  // the data laid as arcs and straights: smoothed lightly
  trace: { oval: { passes: 2, kern: 2 } },
  hills: [],
  banks: [],
  // the white safety fence round the outside, 2 m past the road's edge (tools/barriercheck.mjs:
  // every barrier 2 m off the road) - the edge's own barriers kept off (followRails, no rails)
  ovalWall: { layout: 'oval', gapM: 2.05, kind: 'wall', col: '#eceae4' },
  followRails: true,
  // the kerb all round the inside, the white line 1 m in from the road's edge
  innerKerb: { width: 1.2, h: 0.1, lineM: 1 },
  // the boards on the safety fence (the register's brands; the stadium's name)
  boards: [
    { at: [0, 70], label: 'OLD WOBBLY', on: 'wall' },
    { at: [-45, 70], label: 'SPUM TYRES', on: 'wall' },
    { at: [45, 70], label: 'CREEM OIL', on: 'wall' },
    { at: [0, -70], label: 'SLAG HEAP SCRAP', on: 'wall' },
    { at: [-45, -70], label: 'DUNFLOP', on: 'wall' },
    { at: [45, -70], label: 'GOOD YEAH', on: 'wall' },
    { at: [113, 0], label: 'FIRESTONED', on: 'wall' },
    { at: [-113, 0], label: 'OLD WOBBLY', on: 'wall' },
  ],
  // the floodlight pylons round the bowl, every 55 m 16 m out from the lane's centre, behind the
  // fence (the generator's); its dressing (the generator's): the pit at the west end of the
  // infield - four bangers nose to tail, two transporters, a heap of tyres; THE TWIN TOWERS
  // behind the north stands, either side of the halfway line (render/props/structures.ts)
  landmarks: [...OLDWOBBLY_FLOODS, { at: [-26, -118], kind: 'twintower', size: 11 },
    { at: [26, -118], kind: 'twintower', size: 11 }],
  dress: { props: OLDWOBBLY_DRESS, litter: OLDWOBBLY_DRESS_LITTER },
  // the stadium opened in 1923; its stock cars from 1963
  seed: 1963,
  runoffM: 3,
  // a stadium: no trees, no bushes on its pitch
  trees: 0,
  bushless: true,
  // the pitch mown in stripes across it (7.5 m bands, 105 x 67.5 m), its white lines
  mown: [{ at: [0, 0], pxM: 7.5, rows: Array.from({ length: 9 }, () => '#.#.#.#.#.#.#.') }],
  paint: pitchLines(),
};

// the one layout - built on first use (world/load.ts buildLevel)
export const OLDWOBBLY_LEVELS: Level[] = [
  { id: 'oldwobbly', name: OLD_WOBBLY, venue: OLD_WOBBLY,
    _lap: () => venueLap(OLDWOBBLY_SPEC, 'oval'),
    _build: () => venueLevel(OLDWOBBLY_SPEC, 'oval', 'oldwobbly', OLD_WOBBLY) } as Level,
];
