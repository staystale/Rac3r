// venues/grassgeo.ts - THE LAPS OF THE TWO GRASS OVALS (?grassovals), laid as closed lines in game
// m (share 1): a plain oval (the speedway) and a kidney (the grass meeting), both anticlockwise on
// the screen (south, then east, then north, as Old Wobbly's), and what the dressing needs of a
// lap: points at a share of its length, offset to the outside or the inside.
import type { VenueData } from '../../venue.ts';
import type { Point } from '../../types.ts';

/** A point on a lap: where it is, which way the lap runs there, which way is out. */
export interface LapSpot { x: number; y: number; rot: number; outX: number; outY: number }

// m between the points of a laid line
const STEP_M = 3;

/**
 * An oval: two straights joined by two half circles, the south straight first, anticlockwise.
 * @param half half the straights' length, m
 * @param radius the ends' radius at the lap's centre line, m
 * @returns the closed line (its first point not repeated)
 */
export function ovalLoop(half: number, radius: number): Point[] {
  const pts: Point[] = [];
  const along = (from: number, until: number, y: number): void => {
    const count = Math.round(Math.abs(until - from) / STEP_M);
    for (let i = 0; i < count; i++) pts.push([from + (until - from) * i / count, y]);
  };
  const arc = (centreX: number, from: number): void => {
    const count = Math.round(Math.PI * radius / STEP_M);
    for (let i = 0; i < count; i++) {
      const angle = from + Math.PI * i / count;
      pts.push([centreX + radius * Math.sin(angle), radius * Math.cos(angle)]);
    }
  };
  along(-half, half, radius);
  arc(half, 0);
  along(half, -half, -radius);
  arc(-half, Math.PI);
  return pts;
}

/**
 * A kidney: an ellipse skewed wider at its south end, tilted, with its north side pushed in by
 * a smooth dent; anticlockwise, the south first.
 * @param shape its half length and half width (m), the dent's depth (m) and width (rad), the
 * skew and the tilt (rad)
 * @param shape.halfLength half the length, m
 * @param shape.halfWidth half the width, m
 * @param shape.dent how far the north side is pushed in, m
 * @param shape.dentWidth the dent's width, rad round the lap
 * @param shape.skew the share the ends differ by
 * @param shape.tilt the turn of the whole shape, rad
 * @returns the closed line
 */
export function kidneyLoop(shape: { halfLength: number; halfWidth: number; dent: number;
  dentWidth: number; skew: number; tilt: number }): Point[] {
  const pts: Point[] = [], count = 720, cosT = Math.cos(shape.tilt), sinT = Math.sin(shape.tilt);
  for (let i = 0; i < count; i++) {
    const phase = 2 * Math.PI * i / count;
    const away = Math.atan2(Math.sin(phase - Math.PI), Math.cos(phase - Math.PI));
    const dentShare = Math.exp(-((away / shape.dentWidth) ** 2)) * (1 - Math.cos(phase)) / 2;
    const push = shape.dent * dentShare;
    const x = shape.halfLength * Math.sin(phase) * (1 + shape.skew * Math.cos(phase));
    const y = shape.halfWidth * Math.cos(phase) + push;
    pts.push([x * cosT - y * sinT, x * sinT + y * cosT]);
  }
  return pts;
}

/**
 * A closed line's length.
 * @param loop the line
 * @returns metres
 */
export function loopLengthM(loop: Point[]): number {
  let total = 0;
  loop.forEach(([x, y], i) => {
    const next = loop[(i + 1) % loop.length];
    total += Math.hypot(next[0] - x, next[1] - y);
  });
  return total;
}

/**
 * A closed line as the venue data's four road pieces (a quarter of its points each, joined end
 * to end) and the one layout that races them.
 * @param loop the line
 * @param layout the layout's id
 * @param surface the pieces' surface (none: the venue's race tarmac)
 * @returns the data's pieces and layouts
 */
export function loopData(loop: Point[], layout: string,
  surface?: NonNullable<VenueData['pieces'][number]['surface']>):
  Pick<VenueData, 'pieces' | 'layouts'> {
  const quarter = Math.floor(loop.length / 4), pieces: VenueData['pieces'] = [];
  for (let part = 0; part < 4; part++) {
    const from = part * quarter, until = part === 3 ? loop.length : (part + 1) * quarter;
    const pts = loop.slice(from, until);
    pts.push(part === 3 ? loop[0] : loop[until]);
    pieces.push({ name: `Lap ${part + 1}`, ...(surface ? { surface } : {}),
      pts: pts.map(([x, y]): Point => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]) });
  }
  return { pieces, layouts: { [layout]: pieces.map((piece): [string, number] =>
    [piece.name, 1]) } };
}

/**
 * Where a share of the lap is, and which way is out of it (away from the lap's middle).
 * @param loop the line
 * @param share 0..1 of its length from its first point
 * @returns the spot
 */
export function spotAt(loop: Point[], share: number): LapSpot {
  const total = loopLengthM(loop);
  let want = ((share % 1) + 1) % 1 * total;
  for (let i = 0; i < loop.length; i++) {
    const [x, y] = loop[i], [toX, toY] = loop[(i + 1) % loop.length];
    const len = Math.hypot(toX - x, toY - y);
    if (want > len) { want -= len; continue; }
    const frac = want / len, rot = Math.atan2(toY - y, toX - x);
    // the left of the way of travel is the inside for an anticlockwise lap on the screen's
    // y-down axes: the right-hand normal (sin, -cos) faces out
    return { x: x + (toX - x) * frac, y: y + (toY - y) * frac, rot,
      outX: Math.sin(rot) * -1, outY: Math.cos(rot) };
  }
  return { x: loop[0][0], y: loop[0][1], rot: 0, outX: 0, outY: 1 };
}

/**
 * A point of a lap moved off it, sideways: positive to the outside, negative to the inside.
 * @param loop the line
 * @param share 0..1 of its length
 * @param offsetM m off the line
 * @returns the point and the way the lap runs there
 */
export function offsetAt(loop: Point[], share: number, offsetM: number):
  { at: Point; rot: number } {
  const spot = spotAt(loop, share);
  return { at: [Math.round((spot.x + spot.outX * offsetM) * 10) / 10,
    Math.round((spot.y + spot.outY * offsetM) * 10) / 10], rot: spot.rot };
}
