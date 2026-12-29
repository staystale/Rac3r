// world/levels/homes/carstlemoat.ts - THE CARSTLE'S MOAT AS GROUND (?carstle): one ring of water
// at the bottom of a steep ditch round the castle, as the game lays its own water and its own
// heights: the ditch is ONE terrain bump (world/terrain.ts 'ring', swept round the outline, flat
// floor, steep sin^2 walls up to a lip at ground level), the water is the game's standing water
// (covers with water: true - permanent, as the fords are), a stone bank is painted along each lip,
// and the crossings (bridge decks, the gatehouse's) are flat strips cut out of the ditch so a deck
// is level lip to lip. Metres, y down. Only the Carstle's own scenes use it, with ?carstle.
import { arcPoints } from '../tcgeo.ts';
import { SURFACES } from '../../surfaces.ts';
import type { Bump, Cover, Paint, Point, Prop, Sector, Zone } from '../../types.ts';

/** A crossing: the strip of ground a deck lies on (its middle and half sizes, m). */
export interface Crossing {
  x: number; y: number; halfX: number; halfY: number;
  /** the way a car crosses: along y (over the north or south side) or x (west or east) */
  travel: 'x' | 'y';
}

// the ring's outline (the water's middle line): x +-45, from y -63.5 to y 4.7 (the front is a band
// the gatehouse's bridge crosses, between the wall's foot, y 1.3, and the car yard's first row,
// whose noses reach y 8.1 and wonk: the lip is 3.4 m, so the band runs 1.3 to 8.1, the bridge's
// old length)
export const RING = { halfX: 45, north: -63.5, south: 4.7 };
// m: the floor's half width, the lip's half width (the bank), the depth (the steepest the system
// carries cleanly; tools/scratch tests set it), the water's half width on the floor
export const DITCH = { floorM: 1.6, lipM: 3.4, depthM: 1.5, waterHalfM: 2.0 };
// the water's cover
const WATER_COVER = 'wet';
// the stone bank: its colour and line width (m)
// (a stone FACING: it lies over the whole wall from the water to the lip, the terrain's own slope
// shading on it, so the wall reads as steep stone)
const BANK_INK = '#8d8a80', BANK_LW = 1.5;

const middleY = (RING.north + RING.south) / 2, highY = RING.south - RING.north;

// the ways OUT: in each stretch of the ditch a car can be in (between the decks, the corner
// towers that stand in the front's ditch, and the stretch's own ends) the floor rises to the
// ground over RAMP_EASE_M m each way, on a straight side (the walls elsewhere are too steep to
// climb; RESET works anywhere)
const RAMP_EASE_M = 18, TOWER_AT_X = 35, TOWER_HALF_M = 5.5, CORNER_MARGIN_M = 3;
const LOOP_M = 180 + 2 * highY;

/** A place on the ring's middle line, dist metres round from the south-east corner (west first). */
export function ringAt(dist: number): { x: number; y: number; isSide: boolean } {
  const wrapped = ((dist % LOOP_M) + LOOP_M) % LOOP_M;
  if (wrapped < 90) return { x: RING.halfX - wrapped, y: RING.south, isSide: false };
  if (wrapped < 90 + highY) return { x: -RING.halfX, y: RING.south - (wrapped - 90), isSide: true };
  if (wrapped < 180 + highY) {
    return { x: -RING.halfX + (wrapped - 90 - highY), y: RING.north, isSide: false };
  }
  return { x: RING.halfX, y: RING.north + (wrapped - 180 - highY), isSide: true };
}

/** @returns where a crossing lies on the loop: its first and last distance round */
export function loopSpan(one: Crossing): [number, number] {
  if (one.travel === 'y') {
    return one.y > middleY ? [RING.halfX - one.x - one.halfX, RING.halfX - one.x + one.halfX]
      : [90 + highY + one.x - one.halfX + RING.halfX, 90 + highY + one.x + one.halfX + RING.halfX];
  }
  return one.x < 0 ? [90 + RING.south - one.y - one.halfY, 90 + RING.south - one.y + one.halfY]
    : [180 + highY + one.y - one.halfY - RING.north, 180 + highY + one.y + one.halfY - RING.north];
}

/**
 * The ramps out of the ditch: one on a straight side in each stretch a car can be shut into.
 * @param crossings the decks (the gatehouse's included)
 * @returns each ramp's place, and how far it eases each way
 */
export function rampsFor(crossings: Crossing[]): { x: number; y: number; isSide: boolean;
  dist: number; ease: number; pocket: [number, number] }[] {
  const blocks = crossings.map(loopSpan);
  for (const tower of [-TOWER_AT_X, TOWER_AT_X]) {
    blocks.push([RING.halfX - tower - TOWER_HALF_M, RING.halfX - tower + TOWER_HALF_M]);
  }
  blocks.sort((one, two) => one[0] - two[0]);
  const sides: [number, number][] = [[0, 90], [90, 90 + highY], [90 + highY, 180 + highY],
    [180 + highY, LOOP_M]];
  const out: { x: number; y: number; isSide: boolean; dist: number; ease: number;
    pocket: [number, number] }[] = [];
  blocks.forEach(([, end], i) => {
    const next = blocks[(i + 1) % blocks.length];
    const stop = next[0] + (i + 1 < blocks.length ? 0 : LOOP_M);
    let best: [number, number] = [0, 0];
    for (const [from, upTo] of sides) for (const shift of [0, LOOP_M]) {
      const low = Math.max(end, from + shift + CORNER_MARGIN_M);
      const high = Math.min(stop, upTo + shift - CORNER_MARGIN_M);
      if (high - low > best[1] - best[0]) best = [low, high];
    }
    if (best[1] - best[0] < 4) return;
    const dist = (best[0] + best[1]) / 2;
    out.push({ ...ringAt(dist), dist, ease: Math.min(RAMP_EASE_M, (best[1] - best[0]) / 2),
      pocket: [end, stop] });
  });
  return out;
}

/**
 * The ditch as one bump.
 * @param crossings the flat strips (decks) cut out of it
 * @returns the bump
 */
export function ditchBump(crossings: Crossing[]): Bump {
  const ramps = rampsFor(crossings).map((one) => (one.isSide
    ? [one.x, one.y - middleY, DITCH.lipM + 1, 0.5, one.ease]
    : [one.x, one.y - middleY, 0.5, DITCH.lipM + 1, one.ease]));
  return { kind: 'ring', x: 0, y: middleY, len: 2 * RING.halfX, wid: highY, r0: DITCH.floorM,
    R: DITCH.lipM, h: DITCH.depthM, rot: 0,
    cuts: [...crossings.map((one) => [one.x, one.y - middleY, one.halfX, one.halfY]), ...ramps] };
}

/**
 * Splits a long thin rectangle where crossings lie across it.
 * @param rect the piece: its middle and size (m)
 * @param isAlongX whether its long side runs along x
 * @param crossings the strips to leave out
 * @returns the pieces that remain
 */
function splitAround(rect: { x: number; y: number; w: number; h: number }, isAlongX: boolean,
  crossings: Crossing[]): { x: number; y: number; w: number; h: number }[] {
  const from = isAlongX ? rect.x - rect.w / 2 : rect.y - rect.h / 2;
  const stop = isAlongX ? rect.x + rect.w / 2 : rect.y + rect.h / 2;
  const holes = crossings.filter((one) => Math.abs(isAlongX ? one.y - rect.y : one.x - rect.x)
    < (isAlongX ? rect.h : rect.w) / 2 + (isAlongX ? one.halfY : one.halfX))
    .map((one) => isAlongX ? [one.x - one.halfX, one.x + one.halfX]
      : [one.y - one.halfY, one.y + one.halfY]).sort((one, two) => one[0] - two[0]);
  const pieces: { x: number; y: number; w: number; h: number }[] = [];
  let cursor = from;
  for (const [start, end] of [...holes, [stop, stop]]) {
    if (start - cursor > 0.2) {
      pieces.push(isAlongX ? { x: (cursor + start) / 2, y: rect.y, w: start - cursor, h: rect.h }
        : { x: rect.x, y: (cursor + start) / 2, w: rect.w, h: start - cursor });
    }
    cursor = Math.max(cursor, end);
  }
  return pieces;
}

/**
 * The water: the ring's four sides and its four rounded corners, as the game's scenery water
 * (permanent), left out under the crossings.
 * @param crossings the decks
 * @returns the covers
 */
export function moatCovers(crossings: Crossing[]): Cover[] {
  const wide = 2 * DITCH.waterHalfM, long = 2 * RING.halfX;
  const sides = [
    { x: 0, y: RING.north, w: long, h: wide, along: true },
    { x: 0, y: RING.south, w: long, h: wide, along: true },
    { x: -RING.halfX, y: middleY, w: wide, h: highY, along: false },
    { x: RING.halfX, y: middleY, w: wide, h: highY, along: false },
  ];
  const covers: Cover[] = [];
  for (const side of sides) {
    for (const piece of splitAround(side, side.along, crossings)) {
      covers.push({ ...piece, cover: WATER_COVER, water: true, shape: 'rect' });
    }
  }
  for (const x of [-RING.halfX, RING.halfX]) for (const y of [RING.north, RING.south]) {
    covers.push({ x, y, w: wide, h: wide, cover: WATER_COVER, water: true, shape: 'ellipse' });
  }
  return covers;
}

/**
 * The stone bank: a line along the outer lip (rounded at the corners) and one along the inner lip,
 * left out where a crossing lies.
 * @param crossings the decks
 * @returns the painted lines
 */
export function bankPaint(crossings: Crossing[]): Paint[] {
  const outer: Point[] = [];
  const reach = (DITCH.waterHalfM + DITCH.lipM) / 2, corner = (centre: Point, from: number) =>
    outer.push(...arcPoints(centre, reach, from, from + 90, 10));
  corner([RING.halfX, RING.north], 270);
  corner([RING.halfX, RING.south], 0);
  corner([-RING.halfX, RING.south], 90);
  corner([-RING.halfX, RING.north], 180);
  // (the loop starts mid-side: a start at a corner leaves a notch where its two ends meet)
  const inner: Point[] = [[0, RING.north + reach],
    [RING.halfX - reach, RING.north + reach], [RING.halfX - reach, RING.south - reach],
    [-RING.halfX + reach, RING.south - reach], [-RING.halfX + reach, RING.north + reach]];
  const lines: Paint[] = [];
  for (const loop of [outer, inner]) {
    const dense = denseLoop(loop);
    let run: Point[] = [];
    for (const point of dense) {
      const isCut = crossings.some((one) => Math.abs(point[0] - one.x) < one.halfX
        && Math.abs(point[1] - one.y) < one.halfY);
      if (isCut) {
        if (run.length > 1) lines.push(bankLine(run));
        run = [];
      } else run.push(point);
    }
    if (run.length > 1) lines.push(bankLine(run));
  }
  return lines;
}

/** @returns a painted line through the points */
const bankLine = (pts: Point[]): Paint => ({ kind: 'line', x: 0, y: 0, lw: BANK_LW,
  ink: BANK_INK, pts });

/**
 * A closed outline with a point every metre or so.
 * @param loop the corners
 * @returns the points, ending where it began
 */
function denseLoop(loop: Point[]): Point[] {
  const out: Point[] = [];
  loop.forEach(([fromX, fromY], i) => {
    const [toX, toY] = loop[(i + 1) % loop.length];
    const steps = Math.max(1, Math.round(Math.hypot(toX - fromX, toY - fromY)));
    for (let step = 0; step < steps; step++) {
      out.push([fromX + (toX - fromX) * step / steps, fromY + (toY - fromY) * step / steps]);
    }
  });
  return [...out, out[0]];
}

/**
 * The decks' ground: wood over each crossing's strip, its boards across the way a car goes (the
 * ground's own art, so tyre marks, wet and snow lie on it).
 * @param crossings the crossings
 * @returns the zones
 */
export function deckZones(crossings: Crossing[]): Zone[] {
  return crossings.map((one): Zone => ({ x: one.x, y: one.y, w: 2 * one.halfX, h: 2 * one.halfY,
    surface: SURFACES.wood, art: one.travel === 'y' ? 'woodY' : 'woodX', wear: 0,
    // (a rotated zone is painted with its own art id: the boards' direction)
    rot: 1e-6 }));
}

/**
 * The road's wood sectors: the stretch of its distance that lies on each deck the road crosses.
 * @param line the road's centre line (closed), a point every few m
 * @param crossings the crossings
 * @returns the sectors (art says which way the boards lie)
 */
export function deckSectors(line: Point[], crossings: Crossing[]): Sector[] {
  // the road's own distance is the sum of its chords (a curve's chords are a little under the step);
  // a deck's ends lie on road points (crossingsOf), so its wood is from the first to the last
  const along: number[] = [0];
  line.forEach((point, i) => {
    const next = line[(i + 1) % line.length];
    along.push(along[i] + Math.hypot(next[0] - point[0], next[1] - point[1]));
  });
  const sectors: Sector[] = [];
  for (const one of crossings) {
    const inside = line.map(([x, y], i) => (Math.abs(x - one.x) <= one.halfX
      && Math.abs(y - one.y) <= one.halfY ? i : -1)).filter((i) => i >= 0);
    if (!inside.length) continue;
    sectors.push({ startDist: along[inside[0]], endDist: along[inside[inside.length - 1]],
      surface: SURFACES.wood, art: one.travel === 'y' ? 'woodY' : 'woodX' } as Sector);
  }
  return sectors.sort((one, two) => one.startDist - two.startDist);   // (sectorAt reads in order)
}

/**
 * The bridge decks as props (their planks and side beams): one for each crossing.
 * @param crossings the crossings
 * @returns the props (the side beams only: the planks are the ground under them)
 */
export function deckProps(crossings: Crossing[]): Prop[] {
  return crossings.map((one): Prop => (one.travel === 'y'
    ? { kind: 'drawbridge', look: 'beams', x: one.x, y: one.y, w: 2 * one.halfX,
      h: 2 * one.halfY }
    : { kind: 'drawbridge', look: 'beams', x: one.x, y: one.y, w: 2 * one.halfY,
      h: 2 * one.halfX, rot: Math.PI / 2 }));
}

// m: a deck is this wide across the road (the road's width and a little)
const DECK_WIDE_M = 10.6;

/**
 * The crossings of a track: where its road crosses the ring's outline (a deck there), and the
 * gatehouse's bridge over the front.
 * @param line the road's centre line (closed)
 * @returns the crossings
 */
export function crossingsOf(line: Point[]): Crossing[] {
  const across = DECK_WIDE_M / 2;
  const found: Crossing[] = [{ x: 0, y: RING.south, halfX: 3.5, halfY: DITCH.lipM, travel: 'y' }];
  const count = line.length;
  const inside = (pointX: number, pointY: number) => Math.abs(pointX) < RING.halfX
    && pointY > RING.north && pointY < RING.south;
  line.forEach(([x, y], i) => {
    const [nextX, nextY] = line[(i + 1) % count];
    if (inside(x, y) === inside(nextX, nextY)) return;
    const isSide = Math.abs(Math.abs(x) - RING.halfX) < Math.abs(Math.abs(y - middleY) - highY / 2);
    // the deck runs from the last road point short of the lip on one side to the first beyond it
    // on the other: its ends lie ON road points, so the road's wood (sectors, whole segments)
    // begins and ends exactly where the deck does
    const ringLine = isSide ? Math.sign(x) * RING.halfX : (y < middleY ? RING.north : RING.south);
    const gap = (index: number) => Math.abs(line[(index + count) % count][isSide ? 0 : 1]
      - ringLine);
    let before = i, after = i + 1;
    for (let guard = 0; guard < 20 && gap(before) < DITCH.lipM; guard++) before--;
    for (let guard = 0; guard < 20 && gap(after) < DITCH.lipM; guard++) after++;
    const [startX, startY] = line[(before + count) % count], [stopX, stopY] = line[after % count];
    const reach = (isSide ? Math.abs(stopX - startX) : Math.abs(stopY - startY)) / 2 + 0.001;
    found.push(isSide ? { x: (startX + stopX) / 2, y, halfX: reach, halfY: across, travel: 'x' }
      : { x, y: (startY + stopY) / 2, halfX: across, halfY: reach, travel: 'y' });
  });
  return found;
}
