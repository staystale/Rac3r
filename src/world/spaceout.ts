// world/spaceout.ts - NO DRESSING STANDS IN OTHER DRESSING. A level's bales, boards, tape, flags
// and stones are laid by passes that do not know each other's, so a tape post could stand in a bend
// board and a flag inside a rock. This moves the small ones the least
// that clears the big ones, never nearer the road: once, in tools/spaceoutbake.mjs, whose table
// the levels read (world/placespaced.ts), and as a stage is drawn from a seed (world/load.ts).
// What is left: tools/overlapcheck.mjs.
import { looseFootprint, looseRadius } from '../cones/looseradius.ts';
import type { Disc } from '../cones/looseradius.ts';
import { solidsFromProps } from './barriers.ts';
import { querySubtrack } from './tyrewall.ts';
import type { Cone, Level, Solid, Subtrack } from './types.ts';

// what moves, in turn (a board before the tape, whose line it would break); every other kind stays
// where it was laid
const MOVE_ORDER = ['stone', 'chevron', 'tapepost', 'flag', 'cone', 'tyre'];
// m two things may be into each other unmoved (it does not show); the clearance a moved one gets
const TOUCH_M = 0.25, CLEAR_M = 0.05;
// m: the farthest a thing moves (a bend board, 5 m wide, a little more), and the step of the
// search; places tried round each ring
const MOVE_MAX_M = 2.5, BOARD_MAX_M = 4, MOVE_STEP_M = 0.25, RING_PLACES = 16;
// m: the grid's cell (wider than the two largest radii together)
const CELL_M = 6;

/** What the pass works on. */
interface Laid {
  road: Subtrack; cells: Map<string, Cone[]>; boxes: Map<string, Solid[]>;
  isOnLane: (x: number, y: number) => boolean;
  tape: Map<string, [Cone, Cone][]>;   // each strung length, in the cells round its middle
}

/** The cell of a place. */
const cellOf = (x: number, y: number): string =>
  Math.floor(x / CELL_M) + ',' + Math.floor(y / CELL_M);

/** How early a kind moves: its place in MOVE_ORDER, past the end when it never does. */
function moveRank(kind: string | undefined): number {
  const name = /^stone/.test(kind || '') ? 'stone' : kind || 'cone';
  const rank = MOVE_ORDER.indexOf(name);
  return rank < 0 ? MOVE_ORDER.length : rank;
}

/** Puts a thing in its cell. */
function fileIn<Thing>(cells: Map<string, Thing[]>, key: string, thing: Thing): void {
  const held = cells.get(key);
  if (held) held.push(thing); else cells.set(key, [thing]);
}

/** Files a solid in every cell its box may reach. */
function fileBox(boxes: Map<string, Solid[]>, solid: Solid): void {
  const reach = Math.hypot(solid.w, solid.h) / 2 + 1;
  for (let x = Math.floor((solid.x - reach) / CELL_M); x <= (solid.x + reach) / CELL_M; x++) {
    for (let y = Math.floor((solid.y - reach) / CELL_M); y <= (solid.y + reach) / CELL_M; y++) {
      fileIn(boxes, x + ',' + y, solid);
    }
  }
}

/** Whether a place is inside a solid's box, or within gapM of it. */
function isInBox(solid: Solid, x: number, y: number, gapM: number): boolean {
  const cos = Math.cos(solid.rot || 0), sin = Math.sin(solid.rot || 0);
  const deltaX = x - solid.x, deltaY = y - solid.y;
  return Math.abs(deltaX * cos + deltaY * sin) < solid.w / 2 + gapM
    && Math.abs(deltaY * cos - deltaX * sin) < solid.h / 2 + gapM;
}

/** Files the strung lengths of tape: two posts next to each other on one run. */
function fileTape(things: Cone[]): Laid['tape'] {
  const tape: Laid['tape'] = new Map(), posts = things.filter((thing) => thing.kind === 'tapepost');
  for (let i = 1; i < posts.length; i++) {
    const from = posts[i - 1], till = posts[i];
    if (from.tape !== till.tape || till.idx !== (from.idx ?? 0) + 1) continue;
    const midX = (from.x + till.x) / 2, midY = (from.y + till.y) / 2;
    for (let col = -1; col <= 1; col++) for (let row = -1; row <= 1; row++) {
      fileIn(tape, cellOf(midX + col * CELL_M, midY + row * CELL_M), [from, till]);
    }
  }
  return tape;
}

/** Whether a strung tape passes within reachM of a place. */
function isOnTape(laid: Laid, x: number, y: number, reachM: number): boolean {
  return (laid.tape.get(cellOf(x, y)) ?? []).some(([from, till]) => {
    const runX = till.x - from.x, runY = till.y - from.y, lenSq = runX * runX + runY * runY || 1;
    const along = Math.max(0, Math.min(1, ((x - from.x) * runX + (y - from.y) * runY) / lenSq));
    return Math.hypot(x - from.x - along * runX, y - from.y - along * runY) < reachM;
  });
}

/** Whether one of a footprint's discs is within a gap of one of another's. */
const isTouching = (mine: Disc[], theirs: Disc[], slackM: number): boolean => mine.some((disc) =>
  theirs.some((other) => Math.hypot(other.x - disc.x, other.y - disc.y)
    < disc.radius + other.radius - slackM));

/**
 * Whether a thing at a place stands in another: one of another kind, a solid, or (a board) a tape.
 * @param laid what is laid
 * @param thing the thing
 * @param x the place, m
 * @param y the place, m
 * @param slackM m it may be into another loose thing (below 0: a gap is asked for)
 * @param isMove a new place for it: clear of its own kind too, and of a solid's edge
 * @returns true when it does
 */
function isStandingIn(laid: Laid, thing: Cone, x: number, y: number, slackM: number,
  isMove: boolean): boolean {
  const mine = looseFootprint(thing.kind, x, y, thing.rot);
  // (any crossing of the tape shows: no slack)
  if (thing.kind === 'chevron' && mine.some((disc) =>
    isOnTape(laid, disc.x, disc.y, disc.radius - Math.min(0, slackM)))) return true;
  const boxGapM = isMove ? Math.min(looseRadius(thing.kind), 0.5) : 0;
  if (laid.boxes.get(cellOf(x, y))?.some((solid) => isInBox(solid, x, y, boxGapM))) return true;
  // (standing where it was laid, only what does not move before it is in its way)
  const isInWay = (other: Cone): boolean => other !== thing && (isMove
    || (other.kind !== thing.kind && moveRank(other.kind) >= moveRank(thing.kind)));
  for (let col = -CELL_M; col <= CELL_M; col += CELL_M) {
    for (let row = -CELL_M; row <= CELL_M; row += CELL_M) {
      const near = laid.cells.get(cellOf(x + col, y + row));
      if (near?.some((other) => isInWay(other) && isTouching(mine,
        looseFootprint(other.kind, other.x, other.y, other.rot), slackM))) return true;
    }
  }
  return false;
}

/**
 * The nearest place a thing stands clear, no nearer the road (nor a lane) than it was.
 * @param laid what is laid
 * @param thing the thing
 * @returns the place, or null with none near enough
 */
function clearPlace(laid: Laid, thing: Cone): { x: number; y: number } | null {
  const wasOff = querySubtrack(laid.road, thing.x, thing.y).dist;
  const farthest = thing.kind === 'chevron' ? BOARD_MAX_M : MOVE_MAX_M;
  for (let ring = MOVE_STEP_M; ring <= farthest; ring += MOVE_STEP_M) {
    for (let place = 0; place < RING_PLACES; place++) {
      const angle = place * 2 * Math.PI / RING_PLACES;
      const x = thing.x + Math.cos(angle) * ring, y = thing.y + Math.sin(angle) * ring;
      if (isStandingIn(laid, thing, x, y, -CLEAR_M, true)) continue;
      if (querySubtrack(laid.road, x, y).dist >= wasOff && !laid.isOnLane(x, y)) return { x, y };
    }
  }
  return null;
}

/** Takes a thing out of its cell. */
function takeOut(laid: Laid, thing: Cone): void {
  const cell = laid.cells.get(cellOf(thing.x, thing.y))!;
  cell.splice(cell.indexOf(thing), 1);
}

/** The level's things and solids in their cells. */
function layOut(level: Level, things: Cone[], isOnLane: Laid['isOnLane']): Laid {
  const laid: Laid = { road: level.subtrack!, cells: new Map(), boxes: new Map(), isOnLane,
    tape: fileTape(things) };
  for (const thing of things) fileIn(laid.cells, cellOf(thing.x, thing.y), thing);
  for (const solid of [...(level.solids || []), ...solidsFromProps(level.props || [])]) {
    fileBox(laid.boxes, solid);
  }
  return laid;
}

/**
 * Moves a level's small dressing out of its other dressing; a stone with nowhere to go is dropped.
 * @param level the level (its cones change)
 * @param isOnLane whether a place is on one of its lanes
 * @returns how many moved, were dropped, and stay as they were with no place found
 */
export function spaceOutDressing(level: Level, isOnLane: (x: number, y: number) => boolean):
  { moved: number; dropped: number; left: number } {
  const sum = { moved: 0, dropped: 0, left: 0 };
  if (level.endless || !level.subtrack || !level.cones?.length) return sum;
  // (copies: a level's own lists are shared with its source file)
  const things = level.cones.map((cone) => ({ ...cone }));
  const laid = layOut(level, things, isOnLane), dropped = new Set<Cone>();
  const movers = things.filter((thing) => moveRank(thing.kind) < MOVE_ORDER.length)
    .sort((one, two) => moveRank(one.kind) - moveRank(two.kind));
  for (const thing of movers) {
    if (!isStandingIn(laid, thing, thing.x, thing.y, TOUCH_M, false)) continue;
    const spot = clearPlace(laid, thing);
    if (spot) {
      takeOut(laid, thing);
      Object.assign(thing, spot);
      fileIn(laid.cells, cellOf(thing.x, thing.y), thing);
      sum.moved++;
    } else if (/^stone/.test(thing.kind || '')) {
      takeOut(laid, thing);
      dropped.add(thing);
      sum.dropped++;
    } else sum.left++;
  }
  if (sum.moved || sum.dropped) level.cones = things.filter((thing) => !dropped.has(thing));
  return sum;
}
