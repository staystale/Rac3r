// world/levels/homes/carstlerunoff.ts - WHAT LIES BESIDE THE CARSTLE'S TRACKS (?carstle), found
// from the road's own line and the hard things near it: the road's edge lines as paint (a
// painted line, not a barrier: nothing to hit, none over a deck), a rail (armco) only along a
// stretch where a car that leaves the road would reach something hard - the castle's stone or the
// moat - before it stops, a gravel trap on the outside of a bend that needs a run-off and has
// none of that near. Everywhere else the verge is the lawn. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { DITCH, RING } from './carstlemoat.ts';
import { STACK_OUT_M, bendsOf } from './carstledress.ts';
import { nearTrap, outlineZone } from '../../venueedge.ts';
import type { Bend } from './carstledress.ts';
import type { Crossing } from './carstlemoat.ts';
import type { Barrier, Paint, Point, Prop, Zone } from '../../types.ts';

// m: the road's half width; a rail stands this far off its edge; the painted edge line's width
const ROAD_HALF_M = 4.5, RAIL_OFF_M = 1.7, EDGE_LW = 0.25, EDGE_INK = '#c8302c', EDGE_STEP_M = 0.25;
const EDGE_CHUNK_PTS = 100;
// m: a hard thing this close to the edge is reached by a car on a straight; on the outside of a
// bend the reach is a share of the radius plus a margin, to a cap
const STRAIGHT_REACH_M = 8, BEND_REACH_K = 0.6, BEND_REACH_PLUS_M = 12, BEND_REACH_CAP_M = 45;
// a rail run: joins gaps up to this many points, is at least this many points, reaches this many
// points past each end; a deck's rectangle is left clear by this much
const JOIN_POINTS = 6, MIN_POINTS = 5, PAD_POINTS = 3, DECK_CLEAR_M = 0.6;
// m: a deck's rail stands this far off the road's middle (inside the beams, 5.3 m out)
const DECK_RAIL_M = 5.0;
// m: the bend radius a trap serves (a bend tighter than this and the lawn outside it is free)
const TRAP_RADIUS_M = 45;
// m: the gravel starts this far past the road's edge (negative: tucked under the painted edge
// line, the road is drawn and drives on top) and is at most this deep; its outer edge stands no
// further than this from the road's middle (a metre before the bend's tyre stacks)
const TRAP_IN_M = -0.2, TRAP_DEPTH_M = 6.5, TRAP_MIN_DEPTH_M = 1.2;
const TRAP_OUT_M = STACK_OUT_M - 1;
// points: the depth eases in and out over this share of the bend, at most this many points; the
// shortest run that is a trap; road points this near along the road are the trap's own road
const TRAP_RAMP_K = 0.35, TRAP_RAMP_PTS = 8, TRAP_MIN_PTS = 5, TRAP_OWN_PTS = 30;
// points: a trap runs on this far past each end of its bend
const TRAP_EXTEND_PTS = 2;

/**
 * How far a place is from the ring's middle line (the water's), either side.
 * @param atX the place's x
 * @param atY its y
 * @returns the distance, m
 */
function ringGap(atX: number, atY: number): number {
  const gapX = Math.abs(atX) - RING.halfX, gapY = Math.abs(atY - (RING.north + RING.south) / 2)
    - (RING.south - RING.north) / 2;
  const outline = Math.hypot(Math.max(gapX, 0), Math.max(gapY, 0))
    + Math.min(Math.max(gapX, gapY), 0);
  return Math.abs(outline);
}

/**
 * Whether a place is something hard: the castle's stone or the moat's bank.
 * @param stone the castle's props
 * @param crossings the decks (the moat is not hard there)
 * @param atX the place's x
 * @param atY its y
 * @returns true when a car reaching it would hit stone or fall in the moat
 */
function isHard(stone: Prop[], crossings: Crossing[], atX: number, atY: number): boolean {
  for (const one of crossings) {
    if (Math.abs(atX - one.x) < one.halfX + DECK_CLEAR_M
      && Math.abs(atY - one.y) < one.halfY + DECK_CLEAR_M) return false;
  }
  if (ringGap(atX, atY) < DITCH.lipM) return true;
  return stone.some((prop) => {
    const dx = atX - prop.x, dy = atY - prop.y;
    if (prop.kind === 'roundtower') return Math.hypot(dx, dy) < (prop.s ?? 10) / 2;
    const cos = Math.cos(-(prop.rot ?? 0)), sin = Math.sin(-(prop.rot ?? 0));
    return Math.abs(dx * cos - dy * sin) < (prop.w ?? 1) / 2
      && Math.abs(dx * sin + dy * cos) < (prop.h ?? 1) / 2;
  });
}

/** The edge of the road, a metre or so apart, offset to one side (+1 left of the way it runs). */
function sideLine(line: Point[], side: number, offsetM: number): Point[] {
  const count = line.length;
  return line.map(([x, y], i): Point => {
    const [backX, backY] = line[(i + count - 1) % count], [aheadX, aheadY] = line[(i + 1) % count];
    const length = Math.hypot(aheadX - backX, aheadY - backY) || 1;
    return [x - (aheadY - backY) / length * side * offsetM,
      y + (aheadX - backX) / length * side * offsetM];
  });
}

/**
 * The road's edge lines, painted, left out over the decks.
 * @param line the road's closed centre line
 * @returns the painted lines, both edges
 */
export function edgePaint(line: Point[]): Paint[] {
  const out: Paint[] = [];
  for (const side of [1, -1]) {
    const edge = sideLine(line, side, ROAD_HALF_M);
    let run: Point[] = [];
    // (in pieces: the renderer culls a painted line by its whole box)
    const flush = () => {
      for (let from = 0; from < run.length - 1; from += EDGE_CHUNK_PTS) {
        out.push({ kind: 'line', x: 0, y: 0, lw: EDGE_LW, ink: EDGE_INK,
          pts: run.slice(from, from + EDGE_CHUNK_PTS + 1) });
      }
      run = [];
    };
    // (a point every 0.25 m, so a line ends within that of the bank's lip: it stops at the moat's
    // bank, where a deck begins)
    [...edge, edge[0]].forEach((point, i, all) => {
      const last = all[i - 1] ?? point, steps = Math.max(1, Math.ceil(Math.hypot(point[0] - last[0],
        point[1] - last[1]) / EDGE_STEP_M));
      for (let step = 1; step <= steps; step++) {
        const spot: Point = [last[0] + (point[0] - last[0]) * step / steps,
          last[1] + (point[1] - last[1]) * step / steps];
        if (ringGap(spot[0], spot[1]) < DITCH.lipM) flush(); else run.push(spot);
      }
    });
    flush();
  }
  return out;
}

/** What each road point needs on each side: the radius and which side is the outside. */
function exposureOf(line: Point[], step: number): { radius: number; outside: number }[] {
  const out = line.map(() => ({ radius: Infinity, outside: 0 }));
  const count = line.length;
  for (const bend of bendsOf(line, step)) {
    for (let i = bend.start - 4; i <= bend.end + 4; i++) {
      out[(i + count) % count] = { radius: bend.radius, outside: bend.turn > 0 ? -1 : 1 };
    }
  }
  return out;
}

/** Whether a car leaving the road at a point on a side would reach something hard. */
function needsRail(line: Point[], i: number, side: number, radius: number, isOutside: boolean,
  hard: (atX: number, atY: number) => boolean): boolean {
  const reach = isOutside ? Math.min(BEND_REACH_CAP_M, BEND_REACH_K * radius + BEND_REACH_PLUS_M)
    : STRAIGHT_REACH_M;
  const edge = sideLine([line[(i + line.length - 1) % line.length], line[i],
    line[(i + 1) % line.length]], side, 1)[1];
  const dirX = edge[0] - line[i][0], dirY = edge[1] - line[i][1];
  for (let away = ROAD_HALF_M + 0.5; away < ROAD_HALF_M + reach; away += 1) {
    if (hard(line[i][0] + dirX * away, line[i][1] + dirY * away)) return true;
  }
  return false;
}

/**
 * The rails: along each stretch of the road's edge where a car leaving the road would reach the
 * castle's stone or the moat, as armco a little off the edge.
 * @param line the road's closed centre line
 * @param step m between points
 * @param stone the castle's props
 * @param crossings the decks
 * @returns the rails, and for each road point and side whether it is railed (for the gravel)
 */
export function railsFor(line: Point[], step: number, stone: Prop[], crossings: Crossing[]):
  { rails: Barrier[]; railed: boolean[][] } {
  const hard = (atX: number, atY: number) => isHard(stone, crossings, atX, atY);
  const exposure = exposureOf(line, step), count = line.length;
  const railed = [new Array<boolean>(count).fill(false), new Array<boolean>(count).fill(false)];
  const rails: Barrier[] = [];
  [1, -1].forEach((side, sideIndex) => {
    const need = line.map((unused, i) => needsRail(line, i, side, exposure[i].radius,
      exposure[i].outside === side, hard));
    // joined and padded runs of need
    let runs: [number, number][] = [];
    need.forEach((flag, i) => {
      if (!flag) return;
      const last = runs[runs.length - 1];
      if (last && i - last[1] <= JOIN_POINTS) last[1] = i; else runs.push([i, i]);
    });
    runs = runs.filter(([first, last]) => last - first + 1 >= MIN_POINTS)
      .map(([first, last]): [number, number] => [first - PAD_POINTS, last + PAD_POINTS]);
    const rail = sideLine(line, side, ROAD_HALF_M + RAIL_OFF_M);
    for (const [first, last] of runs) {
      let pts: Point[] = [];
      for (let i = first; i <= last; i++) {
        const point = rail[(i + count) % count];
        // (no rail over the moat or the stone, or across a deck's width: it ends at the bank)
        const onDeck = crossings.some((one) => Math.abs(point[0] - one.x)
          < one.halfX + DECK_CLEAR_M && Math.abs(point[1] - one.y) < one.halfY + DECK_CLEAR_M);
        if (onDeck || hard(point[0], point[1])) {
          if (pts.length > 1) rails.push({ kind: 'armco', pts });
          pts = [];
        } else {
          pts.push(point);
          railed[sideIndex][(i + count) % count] = true;
        }
      }
      if (pts.length > 1) rails.push({ kind: 'armco', pts });
    }
  });
  return { rails, railed };
}

/** The point a distance off the road beside one road point (+1 left of the way it runs). */
function edgePoint(line: Point[], here: number, side: number, awayM: number): Point {
  const count = line.length;
  return sideLine([line[(here + count - 1) % count], line[here], line[(here + 1) % count]], side,
    awayM)[1];
}

/**
 * The depth of the trap beside one road point, m past its inner edge: the full depth in the
 * bend's middle, easing to nothing at its two ends (as the finished circuits' traps do), then
 * cut back until the whole width is clear of stone, the moat, the castle's ring and any other
 * stretch of road.
 * @param line the road's closed centre line
 * @param bend the bend
 * @param i the road point's index
 * @param side which side of the road (+1 left)
 * @param hard the test for stone and moat
 * @returns the depth, m (0: no trap here)
 */
function trapDepthAt(line: Point[], bend: Bend, i: number, side: number,
  hard: (atX: number, atY: number) => boolean): number {
  const count = line.length, here = (i + count) % count;
  const ramp = Math.min(TRAP_RAMP_PTS, Math.round((bend.end - bend.start) * TRAP_RAMP_K));
  const edgeK = Math.min(i - bend.start, bend.end - i) / Math.max(ramp, 1);
  const ease = edgeK >= 1 ? 1 : Math.sin(Math.max(edgeK, 0) * Math.PI / 2);
  let depth = Math.min(TRAP_DEPTH_M, TRAP_OUT_M - ROAD_HALF_M - TRAP_IN_M) * ease;
  const lean = (away: number): Point => edgePoint(line, here, side, away);
  const clear = (away: number): boolean => {
    const [x, y] = lean(away);
    if (Math.abs(x) < RING.halfX + 8 && y > RING.north - 8 && y < RING.south + 8) return false;
    if (hard(x, y)) return false;
    return line.every(([roadX, roadY], j) => {
      const apart = Math.min(Math.abs(j - here), count - Math.abs(j - here));
      return apart < TRAP_OWN_PTS || Math.hypot(roadX - x, roadY - y) >= ROAD_HALF_M + 0.6;
    });
  };
  while (depth > TRAP_MIN_DEPTH_M) {
    const inner = ROAD_HALF_M + TRAP_IN_M;
    if ([inner, inner + depth / 2, inner + depth, inner + depth + 1].every(clear)) return depth;
    depth -= 0.5;
  }
  return 0;
}

/**
 * The gravel traps: on the outside of each bend that has no rail there, ONE outlined patch (as the
 * finished circuits' traps are) that starts just off the road's edge, follows the bend, is deepest
 * in its middle and eases to nothing at both ends, kept off the castle, the moat, the other
 * stretches of road and the tyre stacks behind it. A scrap too short to be a trap is left out.
 * @param line the road's closed centre line
 * @param step m between points
 * @param railed from railsFor: which road points have a rail on a side
 * @param stone the castle's props
 * @param crossings the decks
 * @returns the zones
 */
export function trapsFor(line: Point[], step: number, railed: boolean[][], stone: Prop[],
  crossings: Crossing[]): Zone[] {
  const zones: Zone[] = [], count = line.length;
  const hard = (atX: number, atY: number) => isHard(stone, crossings, atX, atY);
  const bends: Bend[] = bendsOf(line, step).filter((bend) => bend.radius < TRAP_RADIUS_M)
    .map((bend) => ({ ...bend, start: bend.start - TRAP_EXTEND_PTS,
      end: bend.end + TRAP_EXTEND_PTS }));
  for (const bend of bends) {
    const side = bend.turn > 0 ? -1 : 1, sideIndex = side === 1 ? 0 : 1;
    const depths: number[] = [];
    for (let i = bend.start; i <= bend.end; i++) {
      depths.push(railed[sideIndex][(i + count) % count] ? 0
        : trapDepthAt(line, bend, i, side, hard));
    }
    const inner = sideLine(line, side, ROAD_HALF_M + TRAP_IN_M);
    let from = 0;
    while (from < depths.length) {
      if (depths[from] <= 0) { from++; continue; }
      let last = from;
      while (last + 1 < depths.length && depths[last + 1] > 0) last++;
      if (last - from + 1 >= TRAP_MIN_PTS) {
        const run = depths.slice(from, last + 1).map((unused, offset) => (bend.start + from
          + offset + count) % count);
        const outer = run.map((here, offset) => edgePoint(line, here, side, ROAD_HALF_M
          + TRAP_IN_M + depths[from + offset]));
        zones.push({ ...outlineZone([...run.map((here) => inner[here]), ...outer.reverse()],
          SURFACES.gravel), wear: 0 });
      }
      from = last + 1;
    }
  }
  return zones;
}

/**
 * Where a lap lamp may stand: not on the castle's stone, in the moat or on a deck, nor on or by a
 * gravel trap.
 * @param stone the castle's props
 * @param crossings the decks
 * @param traps the gravel traps
 * @returns the test
 */
export function lampPlaceOk(stone: Prop[], crossings: Crossing[], traps: Zone[]):
  (atX: number, atY: number) => boolean {
  return (atX, atY) => !isHard(stone, crossings, atX, atY)
    && !crossings.some((one) => Math.abs(atX - one.x) < one.halfX + DECK_CLEAR_M
      && Math.abs(atY - one.y) < one.halfY + DECK_CLEAR_M)
    && !nearTrap(traps, atX, atY, 1);
}

/**
 * The rails along a deck's two sides, on the deck (a car cannot be pushed off it into the moat):
 * armco just inside the beams, for the stretch of the road that lies on the deck.
 * @param line the road's closed centre line
 * @param crossings the decks (the gatehouse's, with no road on it, has none)
 * @returns the rails
 */
export function deckRailsFor(line: Point[], crossings: Crossing[]): Barrier[] {
  const rails: Barrier[] = [];
  for (const one of crossings) {
    const first = line.findIndex(([x, y]) => Math.abs(x - one.x) <= one.halfX
      && Math.abs(y - one.y) <= one.halfY);
    if (first < 0) continue;
    for (const side of [1, -1]) {
      const edge = sideLine(line, side, DECK_RAIL_M), pts: Point[] = [];
      line.forEach(([x, y], i) => {
        if (Math.abs(x - one.x) <= one.halfX && Math.abs(y - one.y) <= one.halfY) pts.push(edge[i]);
      });
      if (pts.length > 1) rails.push({ kind: 'armco', pts });
    }
  }
  return rails;
}
