// world/levels/storyhubmap.ts - THE HOLIDAY PARK'S LAYOUT (storyhub.ts; docs/specs/story-hub.md):
// every number is a place, in metres, y down. The site road is a rounded rectangle (the level's
// subtrack, keep left, clockwise); a short exit road leaves its south-east corner for the public
// road. Rows of pitches lie north and south of it and on its island; YOUR pitch is the south
// row's east end, sized from the longest vehicle you can buy (story/homes.ts).
import { pitchRoomM } from '../../story/homes.ts';
import { arcPoints, lineSteps } from './tcgeo.ts';
import type { KeepOut, Yard } from '../../story/yardpark.ts';
import type { Point, Rect } from '../types.ts';

// the site road: the centre line's rectangle (m), its corner radius and width, the point gap
export const SITE = { x0: -70, x1: 76, y0: -34, y1: 34, cornerM: 9, widthM: 5.5, stepM: 1.5 };
// the exit road (from the site road's south side to the public road) and the public road (x, its
// half length: it runs the floor's length, past the park both ways)
export const EXIT = { fromX: 66, toX: 190, y: 34, widthM: 5.5 };
export const PUBLIC = { x: 190, halfM: 690, widthM: 7 };
// m: the floor's half sizes (the public road runs along its east end; north-south it runs on
// well past the park: the Story fly comes down from the south over fields, and the camera starts
// its landing several hundred metres short of the home)
export const FLOOR_HALF_X_M = 230, FLOOR_HALF_Y_M = 700;
// ?flyfields: the endless fields come up to the park, so the floor is the park's own lawn, just
// past its tree line (m); there is no public road: the exit road runs on, m east (x), past
// what the fly's highest view shows on the widest phone, so its end never comes into view
export const PARK_FLOOR: Rect = { x0: -100, x1: 114, y0: -84, y1: 84 };
export const FAR_EXIT_X_M = 260;

// m: a pitch's rows. A front strip (the vehicle's) lies next to the road, the caravan behind it
export const FRONT_OFF_M = 7;   // the front strip's middle, off the road's centre line
export const CARAVAN_OFF_M = 13.5;   // the caravan's middle, off the road's centre line
export const PITCH_GAP_M = 18;   // the neighbours' pitch spacing along a row (11 m + 7 m)

/** The site road's centre line, clockwise, a point every SITE.stepM (not closed: its last point
 * is not its first). */
export function siteRoad(): Point[] {
  const { x0, x1, y0, y1, cornerM: rad, stepM } = SITE;
  const side = (from: Point, end: Point) => lineSteps(from, end, stepM).slice(0, -1);
  const corner = (centre: Point, fromDeg: number) =>
    arcPoints(centre, rad, fromDeg, fromDeg + 90, 6).slice(0, -1);
  return [
    ...side([x0 + rad, y0], [x1 - rad, y0]), ...corner([x1 - rad, y0 + rad], 270),
    ...side([x1, y0 + rad], [x1, y1 - rad]), ...corner([x1 - rad, y1 - rad], 0),
    ...side([x1 - rad, y1], [x0 + rad, y1]), ...corner([x0 + rad, y1 - rad], 90),
    ...side([x0, y1 - rad], [x0, y0 + rad]), ...corner([x0 + rad, y0 + rad], 180),
  ];
}

/** The vehicle's pitch: where the static stands, the hardstanding box and the car's spawn. */
export function myPitch() {
  const room = pitchRoomM();
  const caravanX = 30, startX = caravanX + 9;
  const endX = startX + room;
  return { caravan: { x: caravanX, y: SITE.y1 + CARAVAN_OFF_M }, startX, endX, room,
    // the vehicle's nose end: its front stops END_ROOM short of the pitch's end; the car's own
    // middle is placed by the hub (a rig's trailer lies west of it)
    noseX: endX - 2, y: SITE.y1 + FRONT_OFF_M,
    // the hardstanding (x, y, w, h): the static's end to the vehicle's end
    pad: { x: (caravanX - 7 + endX) / 2, y: SITE.y1 + 10.5, w: endX - caravanX + 7, h: 14 } };
}

// a static caravan: its length and width, m; the gap between two units along a row is 7 m
export const STATIC = { long: 11, wide: 3.8 };

/** The neighbours' pitches of the south row: east of yours, then west (x). */
export const southRowX = (): number[] => [75, ...Array.from({ length: 5 }, (unused, i) =>
  30 - PITCH_GAP_M * (i + 1))];
/** The neighbours' pitches of the north row, x. */
export const northRowX = (): number[] => Array.from({ length: 8 }, (unused, i) =>
  -60 + PITCH_GAP_M * i);
/** The island's rows (y of the statics), their x. */
export const ISLAND_Y = { north: -SITE.y1 + CARAVAN_OFF_M, south: SITE.y1 - CARAVAN_OFF_M };
export const islandRowX = (): number[] => Array.from({ length: 7 }, (unused, i) =>
  -56 + PITCH_GAP_M * i);


// m: the tyre rack's stacks stand on a grid this far apart (a stack is 0.96 m across: a gap
// this wide lets each read as its own stack from the home's height), the first row this far
// south of the vehicle's line (clear of its sides and doors), the first column this far back from
// the vehicle's nose end (level with the parked vehicle) and the last column this far east of the
// static's middle (clear of its end and the bin beside it)
const RACK = { gapM: 1.5, firstRowM: 3.8, nearNoseM: 1.5, lastColM: 8.5 };

/**
 * Where the rack's stacks stand: tidy rows on your pitch's hardstanding, in the gap between the
 * parked vehicle and the static, the first stack by the vehicle's nose end and the rows running
 * toward the house, one stack to a set. The rows are as long as the gap allows and the sets are
 * shared out evenly between the rows (20 sets: two rows of ten); a rack bigger than the pad
 * holds runs on south.
 * @param count how many sets the rack holds
 * @returns the stacks' places in rack order (row by row, from the vehicle's end), m
 */
export function rackSpots(count: number): Point[] {
  const mine = myPitch();
  const startX = mine.noseX - RACK.nearNoseM, houseX = mine.caravan.x + RACK.lastColM;
  const padCols = Math.floor((startX - houseX) / RACK.gapM) + 1;
  const rows = Math.ceil(count / padCols), cols = Math.ceil(count / Math.max(1, rows));
  return Array.from({ length: count }, (unused, i) => [startX - (i % cols) * RACK.gapM,
    mine.y + RACK.firstRowM + Math.floor(i / cols) * RACK.gapM]);
}

// m: the yard the cars stand in: a row along the hardstanding's north edge, this deep (the
// longest car that stands nose out, with its slack), the cars' tails on the row's south line
// (clear of the rack stacks' first row); a car stands this far in from the pad's ends
const YARD = { deepM: 6.7, endGapM: 0.5 };
// m: your caravan's decking and steps as drawn (render/props/parkbits.ts drawStatic: boards 4.8 m
// wide, 2.4 m out from the door wall, steps another 0.7 m on its middle 1.4 m), the door side north
const DECK = { halfWideM: 2.4, outM: 3.1 };

/**
 * What the cars must keep clear of on your pitch: the caravan and its decking and steps.
 * @returns the boxes, m
 */
function pitchKeepOut(): KeepOut[] {
  const { x, y } = myPitch().caravan;
  return [{ x0: x - STATIC.long / 2, x1: x + STATIC.long / 2, y0: y - STATIC.wide / 2,
    y1: y + STATIC.wide / 2 },
  { x0: x - DECK.halfWideM, x1: x + DECK.halfWideM, y0: y - STATIC.wide / 2 - DECK.outM,
    y1: y - STATIC.wide / 2 }];
}

/**
 * The yard the cars outside your home stand in: where its row runs, where the cars' tails line
 * up and what they keep clear of. A home with another plot gives its own (story/yardpark.ts
 * parks the cars in it).
 * @returns the yard
 */
export function homeYard(): Yard {
  const pad = myPitch().pad;
  return { eastX: pad.x + pad.w / 2 - YARD.endGapM, westX: pad.x - pad.w / 2 + YARD.endGapM,
    rearY: pad.y - pad.h / 2 + YARD.deepM, rowDeepM: YARD.deepM, rows: 1,
    keepOut: pitchKeepOut() };
}

// m: the trophies stand on the lawn south of the hardstanding, in rows this far apart each way
// (a trophy is about a metre across), TROPHY_COLS to a row, the first row this far south of the
// pad's south edge and the first column this far in from the pad's east end; clear of the rack
// (which never runs past the pad), the caravan, its bin, bench and decking, and the drive
const TROPHIES = { gapM: 1.5, cols: 10, firstRowM: 3.2, eastInM: 2 };

/**
 * Where the trophies stand: tidy rows on the lawn south of your pad, the first by its east end and
 * the rows running west, then south. Ten to a row, so sixteen events fill two rows with room for
 * four more, and a third row opens beyond that.
 * @param count how many trophies stand
 * @returns the trophies' places in order (row by row), m
 */
export function trophySpots(count: number): Point[] {
  const pad = myPitch().pad;
  const eastX = pad.x + pad.w / 2 - TROPHIES.eastInM;
  const firstY = pad.y + pad.h / 2 + TROPHIES.firstRowM;
  return Array.from({ length: count }, (unused, i) => [eastX - (i % TROPHIES.cols) * TROPHIES.gapM,
    firstY + Math.floor(i / TROPHIES.cols) * TROPHIES.gapM]);
}
