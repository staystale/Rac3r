// world/levels/tcroads.ts - THE TEST CENTRE'S ROADS (testcentre.ts): the outer ring (the level's
// subtrack, driven clockwise: keep left, the island on the right) and every other road as a lane
// of tarmac, with the roundabouts as closed loops. Drive on the left. Everything is a number here.
import { SURFACES } from '../surfaces.ts';
import { FIX } from '../../core/fixes.ts';
import { arcPoints, circleLoop, hermiteCurve, lineSteps } from './tcgeo.ts';
import type { Lane, Point } from '../types.ts';

/** A roundabout: its centre and the radius of its road's middle, m. */
export interface Roundabout { name: string; at: Point; radiusM: number }

// m: the road widths (a road, a service road, a dual carriageway's carriageway)
export const ROAD_M = 8, SERVICE_M = 6, CARRIAGEWAY_M = 7.5;
// m: the ring's half sizes and its corner radius
const RING_HALF_X_M = 200, RING_HALF_Y_M = 165, RING_CORNER_M = 45;

export const RING_TOP: Roundabout = { name: 'ring top', at: [0, -165], radiusM: 14 };
export const RING_BOTTOM: Roundabout = { name: 'ring bottom', at: [0, 165], radiusM: 14 };
export const CENTRE_ROUND: Roundabout = { name: 'centre', at: [0, 0], radiusM: 17 };
export const RING_EAST: Roundabout = { name: 'ring east', at: [200, 0], radiusM: 14 };
export const RING_WEST: Roundabout = { name: 'ring west', at: [-200, 0], radiusM: 14 };
export const DUAL_NORTH: Roundabout = { name: 'dual north', at: [252, -175], radiusM: 19 };
export const DUAL_SOUTH: Roundabout = { name: 'dual south', at: [252, 175], radiusM: 19 };
// the mini roundabout where Oak Close, Elm Road and the feeder road meet
export const MINI: Roundabout = { name: 'mini', at: [-255, 0], radiusM: 5.5 };
// (?tclayout4: no mini roundabout: its four roads meet in a plain crossroads)
export const ROUNDABOUTS: Roundabout[] = [RING_TOP, RING_BOTTOM, CENTRE_ROUND, RING_EAST,
  RING_WEST, DUAL_NORTH, DUAL_SOUTH, ...(FIX.tclayout4 ? [] : [MINI])];
/** The seven big roundabouts (each has a raised island). */
export const BIG_ROUNDABOUTS = ROUNDABOUTS.filter((round) => round !== MINI);
/** The four the ring runs through. */
export const RING_ROUNDABOUTS = [RING_TOP, RING_BOTTOM, RING_EAST, RING_WEST];

// the ring's way round a roundabout, in the road's own frame (along it, across toward the island's
// far side): straight to FLARE_START_M before the centre, a smooth flare onto the roundabout's
// circle at ENTRY_DEG, the circle itself to EXIT_DEG (the same circle as the roundabout's lane, so
// their edges are one edge), a flare off, straight again. m, degrees
const LEAD_M = 110, FLARE_START_M = 60, ENTRY_DEG = 70, EXIT_DEG = 110, ARC_STEP_DEG = 2;
// m: the gap between the ring's points; the flares' tangents as a share of their chord (measured
// with the racing AI: the ring's flares stay on the road at 1.7, not at 1)
const RING_STEP_M = 1.5, FLARE_GAIN = 1.7;
// (?tclayout4) the ring comes straight at each roundabout (radial: along the line through its
// middle), turns left onto it in a short flare that starts FLARE_ON_M m short of the circle and
// meets the circle at ARRIVE_DEG degrees round from the arm (0 = the arm's own point), and
// leaves the same way: m, degrees (mine, measured on the road: tools/scratch/_tc4ring.mjs)
const FLARE_ON_M = 9, ARRIVE_DEG = 22, ARRIVE_GAIN = 1;

/**
 * The ring's points round one roundabout it passes through (one way on, over the island's far
 * side, one way off).
 * @param round the roundabout
 * @param headingDeg the way the ring runs there, degrees (clockwise on the screen)
 * @returns the points, from LEAD_M before the centre to LEAD_M after it
 */
function detourAround(round: Roundabout, headingDeg: number): Point[] {
  const heading = (headingDeg * Math.PI) / 180, bulge = heading - Math.PI / 2;
  const frame = (along: number, across: number): Point => [
    round.at[0] + Math.cos(heading) * along + Math.cos(bulge) * across,
    round.at[1] + Math.sin(heading) * along + Math.sin(bulge) * across];
  const dir = (along: number, across: number): Point => [
    Math.cos(heading) * along + Math.cos(bulge) * across,
    Math.sin(heading) * along + Math.sin(bulge) * across];
  const onCircle = (deg: number): Point => frame(-round.radiusM * Math.cos((deg * Math.PI) / 180),
    round.radiusM * Math.sin((deg * Math.PI) / 180));
  // the way round the circle at an angle: clockwise on the screen
  const tangent = (deg: number): Point => dir(Math.sin((deg * Math.PI) / 180),
    Math.cos((deg * Math.PI) / 180));
  const head = FIX.tclayout4;
  const enter = head ? ARRIVE_DEG : ENTRY_DEG, leave = head ? 180 - ARRIVE_DEG : EXIT_DEG;
  const flare = head ? round.radiusM + FLARE_ON_M : FLARE_START_M;
  const gain = head ? ARRIVE_GAIN : FLARE_GAIN;
  const arc = arcAlong(round, enter, leave, onCircle);
  return [
    ...lineSteps(frame(-LEAD_M, 0), frame(-flare, 0), RING_STEP_M).slice(0, -1),
    ...hermiteCurve(frame(-flare, 0), dir(1, 0), onCircle(enter), tangent(enter),
      RING_STEP_M, gain).slice(0, -1),
    ...arc.slice(0, -1),
    ...hermiteCurve(onCircle(leave), tangent(leave), frame(flare, 0), dir(1, 0),
      RING_STEP_M, gain).slice(0, -1),
    ...lineSteps(frame(flare, 0), frame(LEAD_M, 0), RING_STEP_M).slice(0, -1),
  ];
}

/** The points of a roundabout's circle between two angles (in the road's frame). */
function arcAlong(round: Roundabout, fromDeg: number, toDeg: number,
  onCircle: (deg: number) => Point): Point[] {
  const parts = Math.ceil((toDeg - fromDeg) / ARC_STEP_DEG);
  const out: Point[] = [];
  for (let i = 0; i <= parts; i++) out.push(onCircle(fromDeg + ((toDeg - fromDeg) * i) / parts));
  return out;
}

/**
 * The ring's points: four rounded corners, the straights between them, and a detour round the
 * four roundabouts on its sides (top, east, bottom and west), a point every RING_STEP_M.
 * @returns the points, clockwise on the screen, for createSubtrack (dense)
 */
export function ringPoints(): Point[] {
  const halfX = RING_HALF_X_M, halfY = RING_HALF_Y_M, rad = RING_CORNER_M;
  const corner = (midX: number, midY: number, from: number): Point[] =>
    arcPoints([midX, midY], rad, from, from + 90, 3).slice(0, -1);
  const straight = (from: Point, end: Point): Point[] =>
    lineSteps(from, end, RING_STEP_M).slice(0, -1);
  return [
    ...corner(-halfX + rad, -halfY + rad, 180),
    ...straight([-halfX + rad, -halfY], [-LEAD_M, -halfY]),
    ...detourAround(RING_TOP, 0),
    ...straight([LEAD_M, -halfY], [halfX - rad, -halfY]),
    ...corner(halfX - rad, -halfY + rad, 270),
    ...straight([halfX, -halfY + rad], [halfX, -LEAD_M]),
    ...detourAround(RING_EAST, 90),
    ...straight([halfX, LEAD_M], [halfX, halfY - rad]),
    ...corner(halfX - rad, halfY - rad, 0),
    ...straight([halfX - rad, halfY], [LEAD_M, halfY]),
    ...detourAround(RING_BOTTOM, 180),
    ...straight([-LEAD_M, halfY], [-halfX + rad, halfY]),
    ...corner(-halfX + rad, halfY - rad, 90),
    ...straight([-halfX, halfY - rad], [-halfX, LEAD_M]),
    ...detourAround(RING_WEST, 270),
    ...straight([-halfX, -LEAD_M], [-halfX, -halfY + rad]),
  ];
}

/** A lane of tarmac. */
const road = (pts: Point[], width: number): Lane => ({ pts, width, surface: SURFACES.tarmac });

/** A one-way lane of tarmac: cars drive it the way its points run. */
const oneWay = (pts: Point[], width: number): Lane => ({ ...road(pts, width), oneWay: true });

// degrees: a roundabout's lane is a polygon with a point every this many degrees (a coarse one
// shows its corners at the road's edge)
const CIRCLE_STEP_DEG = 4;

/** A roundabout's road: a closed loop. */
const loopOf = (round: Roundabout, width = ROAD_M): Lane =>
  road(circleLoop(round.at, round.radiusM, CIRCLE_STEP_DEG), width);

// the dual carriageway's two carriageways (x of each one's middle) and the ends' limits
export const NORTHBOUND_X_M = 244, SOUTHBOUND_X_M = 260, DUAL_END_Y_M = 155;

/** The roads inside the ring, across it, and the service roads to the car parks and the pan. */
function innerRoads(): Lane[] {
  return [
    // the spine and the cross road, through CENTRE_ROUND
    road([[0, -147], [0, -17]], ROAD_M), road([[0, 17], [0, 147]], ROAD_M),
    road([[-184, 0], [-17, 0]], ROAD_M), road([[17, 0], [184, 0]], ROAD_M),
    // the forecourt's roads: north to the ring, south to the cross road (a turn-in-the-road
    // stub and its T-head off it), and car park A's entrance
    road([[-100, -110], [-100, -161]], SERVICE_M),
    road([[-150, -80], [-150, 0]], SERVICE_M),
    road([[-150, -14], [-176, -14]], SERVICE_M), road([[-176, -24], [-176, -4]], SERVICE_M),
    road([[-150, -40.55], [-130, -40.55]], SERVICE_M),
    // the skid pan's access road off the cross road
    road([[-100, 0], [-100, 48]], SERVICE_M),
    // car park B's entrance off the spine, the supermarket's off the ring's east side
    road([[0, -133.5], [32, -133.5]], SERVICE_M),
    road([[200, -90.55], [178, -90.55]], SERVICE_M),
    // Park Street (parallel bays both sides: 6.6 m of carriageway and two 2.2 m bays), its
    // side street to the coned course
    road([[0, 62], [200, 62]], 11), road([[84, 62], [84, 84]], SERVICE_M),
  ];
}

/** The roads outside the ring: the feeder to the houses, Oak Close, Elm Road. */
function westRoads(): Lane[] {
  if (FIX.tclayout4) return westRoads4();
  const loop: Point[] = [[-268, -180], [-244, -180], [-232, -168], [-232, -78], [-244, -66],
    [-268, -66], [-280, -78], [-280, -168], [-268, -180]];
  return [
    road([[-212, 0], [-250, 0]], 7), road([[-260.5, 0], [-285, 0]], SERVICE_M),
    // Oak Close up to its loop (a T), the loop, and the cul-de-sac off the loop (a T)
    road([[-255, -6], [-255, -66]], SERVICE_M), road(loop, SERVICE_M),
    road([[-232, -120], [-216, -120]], SERVICE_M), road([[-216, -127], [-216, -113]], SERVICE_M),
    // Elm Road: 6.4 m of carriageway and two 2.2 m bays, to its turning circle
    road([[-255, 6], [-255, 168]], 10.8), road(circleLoop([-255, 175], 9, 30), SERVICE_M),
  ];
}

// (?tclayout4) the west knot without its mini roundabout: the feeder (from the east), the west road
// and Oak Close / Elm Road (north and south) meet at one point, x -255, y 0: a plain crossroads
const CROSS_X_M = -255;

/** The west roads with a plain crossroads in place of the mini roundabout. */
function westRoads4(): Lane[] {
  const loop: Point[] = [[-268, -180], [-244, -180], [-232, -168], [-232, -78], [-244, -66],
    [-268, -66], [-280, -78], [-280, -168], [-268, -180]];
  return [
    road([[-212, 0], [CROSS_X_M, 0]], 7), road([[CROSS_X_M, 0], [-285, 0]], SERVICE_M),
    // the west road's end: a hammerhead (a bar across its end, to back into and turn)
    road([[-285, -9], [-285, 9]], SERVICE_M),
    // Oak Close up to its loop (a T), the loop, and the cul-de-sac off the loop (a hammerhead)
    road([[CROSS_X_M, 0], [CROSS_X_M, -66]], SERVICE_M), road(loop, SERVICE_M),
    road([[-232, -120], [-216, -120]], SERVICE_M), road([[-216, -127], [-216, -113]], SERVICE_M),
    // Elm Road: 6.4 m of carriageway and two 2.2 m bays, to its turning circle
    road([[CROSS_X_M, 0], [CROSS_X_M, 168]], 10.8), road(circleLoop([-255, 175], 9, 30), SERVICE_M),
  ];
}

/** The dual carriageway on the east with its slip roads and its two turn-round roundabouts. */
function dualCarriageway(): Lane[] {
  const slipM = 5.5;
  return [
    oneWay([[NORTHBOUND_X_M, DUAL_END_Y_M], [NORTHBOUND_X_M, -DUAL_END_Y_M]], CARRIAGEWAY_M),
    oneWay([[SOUTHBOUND_X_M, -DUAL_END_Y_M], [SOUTHBOUND_X_M, DUAL_END_Y_M]], CARRIAGEWAY_M),
    // the feeder from RING_EAST to the slip roads' fork
    road([[212, 0], [226, 0]], SERVICE_M),
    // the exit slip off the northbound side, and the slip road to join it (an acceleration lane
    // beside it, then the merge)
    oneWay([[244, 70], [240, 55], [233, 35], [228, 15], [226, 3]], slipM),
    oneWay([[226, 0], [228, -12], [232, -28], [236, -48], [238, -70], [238.5, -95], [241, -108],
      [244, -118]], slipM),
  ];
}

// m: a turning head's middle line radius (a road's own width round it); the points' angle step
const HEAD_RADIUS_M = 7, HEAD_STEP_DEG = 15;
// where each dead-end road stops (x, y) and the way it points there (dx, dy): a turning head is a
// small one-way loop beyond the end (round the end when it has no way), so a car that drives to
// the end turns round (the roads that end in a car park's aisle have none: the car park is where
// they lead)
const HEAD_ENDS: [Point, Point][] = [
  [[-100, -110], [0, 1]], [[-150, -80], [0, -1]], [[-176, -24], [0, -1]], [[-100, 48], [0, 1]],
  [[84, 84], [0, 1]],
  // (the west road stops 7 m inside the boundary fence: its loop is round the road's end)
  [[-285, 0], [1, 0]],
  // (Oak Close's cul-de-sac has houses at both ends of its T: the loop is round the T's middle)
  [[-216, -120], [0, 0]],
];

/** The turning heads: a closed loop one radius beyond each dead end (a one-way roundabout). */
function turningHeads(): Lane[] {
  // (?tclayout4: none: cars turn in the open tarmac, and the three dead ends that need one are
  // hammerheads, in westRoads4 and innerRoads)
  if (FIX.tclayout4) return [];
  return HEAD_ENDS.map(([end, way]) => road(circleLoop([end[0] + way[0] * HEAD_RADIUS_M,
    end[1] + way[1] * HEAD_RADIUS_M], HEAD_RADIUS_M, HEAD_STEP_DEG), SERVICE_M));
}

/**
 * Every lane of the level (the ring is the subtrack, not a lane).
 * @returns the lanes
 */
export function allLanes(): Lane[] {
  return [
    ...BIG_ROUNDABOUTS.map((round) => loopOf(round)),
    ...(FIX.tclayout4 ? [] : [loopOf(MINI, 7)]),
    ...innerRoads(), ...westRoads(), ...dualCarriageway(), ...turningHeads(),
  ];
}
