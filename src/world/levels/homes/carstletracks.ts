// world/levels/homes/carstletracks.ts - THE CARSTLE'S THREE TRACKS (?carstle; docs/specs/home-
// scenes.md s. 3): one closed circuit round the castle each, as data - THE LONG WAY ROUND (fast,
// all outside the moat), THROUGH THE CASTLE (in over a north bridge, round the keep, out over a
// west bridge) and THE SNAKE (short, tight, two hairpins in the open ground north of the moat).
// A track is a list of control points; the scene builder turns it into the home scene with that
// road, its kerb lines, start line, bridges and gaps in the curtain wall, trees and props cleared
// off it, and the gate that shuts the lane out while the track is driven. Metres, y down.
import { castle, parkland, zones, lamps, trees, clearOfGrounds, COVERS, CAGE, LORRY_BAY,
  lorryBayPaint, carstleScene, garageProps, carstleYard } from './carstle.ts';
import { crossingsOf, deckProps, deckSectors, deckZones, ditchBump, moatCovers, RING,
  DITCH } from './carstlemoat.ts';
import { bankPaint, bedZones } from './carstlebank.ts';
import { SURFACES } from '../../surfaces.ts';
import { deckRailsFor, edgePaint, lampPlaceOk, railsFor, trapsFor } from './carstlerunoff.ts';
import { nearTrap } from '../../venueedge.ts';
import { rackCage, treesAt, edgeSpots } from './parts.ts';
import { CARSTLE_TRACKS } from '../../../story/homes.ts';
import { FIX } from '../../../core/fixes.ts';
import { dressTrack } from './carstledress.ts';
import type { Stretch, TrackDress } from './carstledress.ts';
import type { WallGaps } from './carstle.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import type { HomeScene } from './scene.ts';

/** The three tracks' keys, as the save keeps them. */
export type CarstleTrackKey = 'a' | 'b' | 'c';

/** The keys in the order the pick screen shows them. */
export const TRACK_KEYS = CARSTLE_TRACKS as CarstleTrackKey[];

/** One track. */
export interface TrackLayout {
  key: CarstleTrackKey;
  /** the name on the pick screen */
  name: string;
  /** the control points of the closed line, in driving order (the loop is closed by the curve) */
  points: Point[];
  /** where the start and finish line crosses the road (m) */
  start: Point;
  /** where the line goes through the curtain wall (m along it), none: it stays outside */
  gaps: WallGaps;
}

// the road's width (m): a test circuit's, as the old ring was
export const TRACK_WIDE_M = 9;
// the gap between the points of the road's own line, m (finer than a car, as the home roads)
const STEP_M = 2;
// m: a tree stands no nearer a road's edge than this; other props, this less
const TREE_ROOM_M = 6, PROP_ROOM_M = 2, KERB_ROOM_M = 2.4;
// the lake in the grounds, as the game's own standing water (the flat 'water' prop is left out)
const pondCovers = (): Cover[] => parkland().filter((prop) => prop.kind === 'water').map(
  (prop): Cover => ({ x: prop.x, y: prop.y, w: prop.w ?? 10, h: prop.h ?? 7, cover: 'wet',
    water: true, shape: 'ellipse' }));
// the castle's props a stray car would hit (not its bridges)
const STONE_KINDS = new Set(['stonewall', 'keep', 'roundtower']);
// m: and a tree's trunk stands no nearer the castle, moat, yard, bay, cage or lake than this
const TREE_GROUND_M = 5;

/** The tracks (the owner's three, picked at the buying; the names are working names). */
export const TRACKS: Record<CarstleTrackKey, TrackLayout> = {
  a: { key: 'a', name: 'THE LONG WAY ROUND', start: [-100, 100], gaps: {},
    points: [[-150, 100], [-70, 100], [-40, 100], [-22, 83], [8, 83], [26, 100],
      [60, 100], [120, 96], [172, 62], [196, 0], [192, -66], [168, -118], [128, -150], [92, -176],
      [56, -172], [48, -146], [78, -126], [118, -112], [104, -92], [50, -86], [-40, -92],
      [-96, -104], [-130, -126], [-160, -104], [-150, -60], [-176, -20], [-190, 38],
      [-186, 78]] },
  b: { key: 'b', name: 'THROUGH THE CASTLE', start: [0, 100], gaps: { north: -23.5, west: -11.5 },
    points: [[-110, 100], [-30, 100], [60, 100], [128, 90], [172, 46], [182, -26], [158, -96],
      [120, -124], [96, -142], [62, -122], [28, -142], [0, -122], [-12, -98], [-23.5, -88],
      [-23.5, -76], [-23.5, -66], [-23.5, -58], [-23.5, -50], [-23.5, -32], [-24, -23],
      [-27, -16], [-32, -12],
      [-38, -11.5], [-44, -11.5], [-50, -11.5], [-64, -11.5],
      [-110, -12], [-160, -8], [-192, 22], [-180, 58], [-146, 70]] },
  c: { key: 'c', name: 'THE SNAKE', start: [-25, -78], gaps: {},
    points: [[78, 40], [82, 10], [78, -20], [80, -45], [72, -66], [50, -78], [10, -78],
      [-25, -78], [-52, -79], [-70, -86], [-72, -100], [-56, -107], [-25, -106], [10, -104],
      [36, -108], [52, -114], [52, -126], [36, -134], [10, -134], [-30, -132], [-62, -130],
      [-88, -116], [-92, -82], [-86, -50], [-96, -20], [-92, 14], [-96, 44], [-82, 62],
      [-56, 70], [-30, 60], [-4, 70], [24, 62], [50, 70], [72, 60]] },
};

/**
 * What each track is, in the words and figures of its card: length (m, to 10) and corners (bends
 * tighter than a 60 m radius turning 25 degrees or more), both checked against the line by
 * tools/carstlecheck.mjs; the lap (s) is MEASURED by tools/scratch/_carstleai.mjs: the race AI at
 * the EXPERT rank (skill 0.785) in a hatch-rwd, the same car on all three, flying laps in the real
 * game (A 61.8-63.5, B 47.5-49.7, C 50.0-51.7); a few words.
 */
export const TRACK_FACTS: Record<CarstleTrackKey, { lengthM: number; corners: number;
  lapS: number; words: string }> = {
  a: { lengthM: 1330, corners: 8, lapS: 62, words: 'FAST AND FLOWING' },
  b: { lengthM: 1060, corners: 7, lapS: 48, words: 'ROUND THE KEEP' },
  c: { lengthM: 930, corners: 11, lapS: 50, words: 'TIGHT, TWO HAIRPINS' },
};

/**
 * A closed Catmull-Rom curve through the points, sampled every STEP_M metres: the road's own
 * centre line (the last point is not the first).
 * @param points the control points
 * @returns the line's points
 */
export function trackLine(points: Point[]): Point[] {
  const count = points.length, curve: Point[] = [];
  for (let i = 0; i < count; i++) {
    const [prior, here, next, after] = [points[(i + count - 1) % count], points[i],
      points[(i + 1) % count], points[(i + 2) % count]];
    const steps = Math.max(4, Math.round(Math.hypot(next[0] - here[0], next[1] - here[1])));
    for (let step = 0; step < steps; step++) {
      const frac = step / steps, square = frac * frac, cube = square * frac;
      const coord = (axis: number): number => 0.5 * ((2 * here[axis]) + (-prior[axis]
        + next[axis]) * frac + (2 * prior[axis] - 5 * here[axis] + 4 * next[axis] - after[axis])
        * square + (-prior[axis] + 3 * here[axis] - 3 * next[axis] + after[axis]) * cube);
      curve.push([coord(0), coord(1)]);
    }
  }
  return resampleEvery(curve, STEP_M);
}

/**
 * A closed line resampled so its points lie STEP apart along it.
 * @param line the closed line
 * @param gap the gap between points, m
 * @returns the new points
 */
export function resampleEvery(line: Point[], gap: number): Point[] {
  const out: Point[] = [line[0]];
  let carried = 0;
  for (let i = 0; i < line.length; i++) {
    const [fromX, fromY] = line[i], [toX, toY] = line[(i + 1) % line.length];
    const whole = Math.hypot(toX - fromX, toY - fromY);
    let rest = whole, along = 0;
    while (whole > 0 && carried + rest >= gap) {
      along += gap - carried;
      rest -= gap - carried;
      carried = 0;
      out.push([fromX + (toX - fromX) * along / whole, fromY + (toY - fromY) * along / whole]);
    }
    carried += rest;
  }
  return out;
}

/**
 * The line's two edges: the lines the road's kerbs run along.
 * @param line the road's centre line (closed)
 * @param offsetM the distance from the centre, m (positive: to the left of the way it runs)
 * @returns the edge's points, closed
 */
export function edgeLine(line: Point[], offsetM: number): Point[] {
  const count = line.length;
  const out = line.map(([x, y], i): Point => {
    const [backX, backY] = line[(i + count - 1) % count], [aheadX, aheadY] = line[(i + 1) % count];
    const length = Math.hypot(aheadX - backX, aheadY - backY) || 1;
    return [x - (aheadY - backY) / length * offsetM, y + (aheadX - backX) / length * offsetM];
  });
  return [...out, out[0]];
}

/**
 * The road's heading at a point of the line.
 * @param line the closed line
 * @param index the point
 * @returns radians, 0 = east, y down
 */
function headingAt(line: Point[], index: number): number {
  const [fromX, fromY] = line[index], [toX, toY] = line[(index + 1) % line.length];
  return Math.atan2(toY - fromY, toX - fromX);
}

/**
 * The index of the line's point nearest a place.
 * @param line the line
 * @param place the place
 * @returns the index
 */
function nearestIndex(line: Point[], place: Point): number {
  let best = 0, gap = Infinity;
  line.forEach(([x, y], i) => {
    const away = Math.hypot(x - place[0], y - place[1]);
    if (away < gap) [best, gap] = [i, away];
  });
  return best;
}

/**
 * Whether a place is clear of a line by more than a distance.
 * @param line the line
 * @param x the place's x, m
 * @param y its y, m
 * @param roomM the distance, m
 * @returns true when no point of the line is nearer
 */
function isClearOf(line: Point[], x: number, y: number, roomM: number): boolean {
  return line.every(([lineX, lineY]) => Math.hypot(lineX - x, lineY - y) > roomM);
}

/**
 * The props of the parkland and trees that stand clear of the road (the rest are dropped), and
 * a tree line a little outside the road's edge.
 * @param line the road's centre line
 * @returns the props
 */
function groundsFor(line: Point[], traps: Zone[]): Prop[] {
  const roadHalf = TRACK_WIDE_M / 2;
  const clear = parkland().filter((prop) => prop.kind !== 'water' && isClearOf(line, prop.x,
    prop.y,
    roadHalf + PROP_ROOM_M + Math.max(prop.w ?? 0, prop.h ?? 0) / 2));
  const spots: Point[] = [];
  for (let i = 0; i < line.length; i += 14) {
    const [x, y] = line[i], turn = headingAt(line, i);
    spots.push([x + Math.sin(turn) * (roadHalf + 16), y - Math.cos(turn) * (roadHalf + 16)]);
  }
  const planted = [...trees(), ...treesAt([...edgeSpots(-90), ...spots], 250, 8)];
  // (a trunk's room: the kerb's width, 3 m and the crown's radius, so no crown is over the tarmac)
  const room = (tree: Prop) => roadHalf
    + Math.max(TREE_ROOM_M, KERB_ROOM_M + (tree.s ?? 8) / 2 + 0.5);
  const inTrap = (tree: Prop) => nearTrap(traps, tree.x, tree.y, 4);
  const standing = clearOfGrounds(planted, TREE_GROUND_M).filter((tree) => isClearOf(line,
    tree.x, tree.y, room(tree)) && !inTrap(tree));
  return [...clearOfGrounds(clear, PROP_ROOM_M), ...standing];
}

/**
 * The gate across the lane out (shut while the track is driven): two stone posts and a barrier
 * between them.
 * @param exit the lane out
 * @param roadX where the lane crosses the road, m (the gate stands beyond it)
 * @returns the gate's barriers and posts
 */
function gateOf(exit: HomeScene['exit'], roadX: number): { barriers: Barrier[]; posts: Prop[] } {
  const gateX = roadX + 14, half = exit.widthM / 2 + 0.8;
  return { barriers: [{ kind: 'fence', pts: [[gateX, exit.y - half], [gateX, exit.y + half]] }],
    posts: [{ kind: 'pillar', x: gateX, y: exit.y - half, s: 1.2, w: 1.2, h: 1.2 },
      { kind: 'pillar', x: gateX, y: exit.y + half, s: 1.2, w: 1.2, h: 1.2 }] };
}

/**
 * The lane out's start: the road's east side where it crosses the lane's line.
 * @param line the road's centre line
 * @param laneY the lane's y, m
 * @returns the x, m
 */
function laneJoinX(line: Point[], laneY: number): number {
  let best = -Infinity;
  line.forEach(([x, y], i) => {
    const nextY = line[(i + 1) % line.length][1];
    if (x > 0 && y > laneY === nextY <= laneY) best = Math.max(best, x);
  });
  return best;
}

/** @returns the lane out: it leaves the lorry bay's east end and runs east, m */
function serviceRoad(): HomeScene['exit'] {
  return { fromX: LORRY_BAY.x + LORRY_BAY.w / 2, y: LORRY_BAY.y,
    widthM: carstleScene.exit.widthM };
}

/**
 * @returns the zones without the concrete strip that lay where the ditch is now, and the car
 *   yard's gravel starting at the ditch's front lip (it began 1.5 m inside the gatehouse's deck,
 *   and the gravel won over the wood there)
 */
const dryZones = (): Zone[] => zones().filter((zone) => !(zone.x === 0 && zone.y === 9)).map(
  (zone) => {
    const front = RING.south + DITCH.lipM, north = zone.y - zone.h / 2;
    return zone.surface === SURFACES.gravel && zone.w > 60 && north < front
      ? { ...zone, y: (front + zone.y + zone.h / 2) / 2, h: zone.y + zone.h / 2 - front } : zone;
  });

/** @returns the lamps without those that stood where the ditch is now */
const dryLamps = (): Prop[] => lamps().filter((lamp) => !(lamp.y > 0 && lamp.y < 11
  && Math.abs(lamp.x) < 50));

/**
 * The stretches of the road, as distances along it, that have a rail on each side.
 * @param line the road's closed centre line
 * @param railed from railsFor: which road points have a rail on a side (left, right)
 * @returns the stretches for the left side and for the right
 */
function railStretches(line: Point[], railed: boolean[][]): [Stretch[], Stretch[]] {
  const along: number[] = [0];
  line.forEach(([x, y], i) => {
    const [nextX, nextY] = line[(i + 1) % line.length];
    along.push(along[i] + Math.hypot(nextX - x, nextY - y));
  });
  const sides = railed.map((flags): Stretch[] => {
    const out: Stretch[] = [];
    flags.forEach((flag, i) => {
      if (!flag) return;
      const last = out[out.length - 1];
      if (last && last.endDist >= along[i - 1] - 0.01) last.endDist = along[i];
      else out.push({ startDist: along[i], endDist: along[i] });
    });
    return out;
  });
  return [sides[0], sides[1]];
}

/**
 * One track's home scene: the Carstle with this track as its road.
 * @param layout the track
 * @returns the scene (its drive extras: the lap line, the grid and the gate)
 */
export function carstleTrackScene(layout: TrackLayout): HomeScene {
  const line = trackLine(layout.points);
  const startAt = nearestIndex(line, layout.start), turn = headingAt(line, startAt);
  // (the lane out is a service road from the lorry bay's east end, through the road)
  const exit = serviceRoad();
  const gate = gateOf(exit, laneJoinX(line, exit.y)), allX = line.map((point) => point[0]);
  const allY = line.map((point) => point[1]);
  const grid = line[(startAt + line.length - 6) % line.length];
  const paint = (): Paint[] => [...lorryBayPaint(), { kind: 'chequered', x: line[startAt][0],
    y: line[startAt][1], len: 1.6, wid: TRACK_WIDE_M, rot: turn, tone: 1 }];
  const crossings = crossingsOf(line), sectors = deckSectors(line, crossings);
  // what lies beside the road (rails where a stray car reaches stone or the moat, gravel traps
  // outside the bends that need one), found once, when first asked
  const stone = castle(layout.gaps, true).filter((prop) => STONE_KINDS.has(prop.kind));
  let beside: { rails: Barrier[]; traps: Zone[]; railed: boolean[][] } | null = null;
  const aside = () => (beside ??= (() => {
    const { rails, railed } = railsFor(line, STEP_M, stone, crossings);
    return { rails: [...rails, ...deckRailsFor(line, crossings)],
      traps: trapsFor(line, STEP_M, railed, stone, crossings), railed };
  })());
  let dress: TrackDress | null = null;
  return { ...carstleScene, id: 'carstle', levelId: 'storyhub-carstle-' + layout.key,
    yard: () => carstleYard(layout.key),
    road: { pts: () => line, widthM: TRACK_WIDE_M }, exit,
    floor: { x0: Math.min(-110, ...allX) - 30, x1: Math.max(124, ...allX) + 40,
      y0: Math.min(-100, ...allY) - 30, y1: Math.max(100, ...allY) + 30 },
    zones: () => [...dryZones(), ...aside().traps, ...bedZones(crossings), ...deckZones(crossings)],
    paint: () => [...paint(), ...bankPaint(crossings), ...edgePaint(line)],
    covers: [...COVERS, ...moatCovers(crossings), ...pondCovers()],
    bumps: () => [ditchBump(crossings)],
    props: () => [...deckProps(crossings), ...castle(layout.gaps, true),
      ...garageProps(), ...groundsFor(line, aside().traps)],
    barriers: () => [...cageOf(), ...aside().rails], lamps: dryLamps,
    track: { key: layout.key, lengthM: line.length * STEP_M, lapLine: line[startAt],
      grid: { x: grid[0], y: grid[1], heading: turn }, gateBarriers: gate.barriers,
      gatePosts: gate.posts, get dress() {
        return (dress ??= dressTrack(line, STEP_M, startAt, sectors,
          railStretches(line, aside().railed)));
      }, sectors,
      lampOk: (atX, atY) => lampPlaceOk(stone, crossings, aside().traps)(atX, atY) } };
}

/**
 * The Carstle before the pick (VIEW): the grounds with no road of its own (a stub loop far south,
 * out of frame): no track lines, none can cross the moat where there is no deck.
 * @returns the scene
 */
export function carstleViewScene(): HomeScene {
  const stub: Point[] = trackLine([[-12, 380], [12, 380], [12, 404], [-12, 404]]);
  const crossings = crossingsOf([]);
  return { ...carstleScene, road: { pts: () => stub, widthM: TRACK_WIDE_M },
    exit: serviceRoad(),
    floor: { x0: -226, x1: 236, y0: -206, y1: 130 }, barriers: () => cageOf(),
    zones: () => [...dryZones(), ...bedZones(crossings), ...deckZones(crossings)],
    covers: [...COVERS, ...moatCovers(crossings), ...pondCovers()],
    bumps: () => [ditchBump(crossings)], lamps: dryLamps,
    props: () => [...deckProps(crossings), ...castle({}, true),
      ...parkland().filter((prop) => prop.kind !== 'water'), ...garageProps(),
      ...clearOfGrounds(trees(), TREE_GROUND_M)],
    paint: () => [...lorryBayPaint(), ...bankPaint(crossings)] };
}

/** @returns the bailey's tyre cage (none with ?homegarage: the sets are in the garage) */
const cageOf = (): Barrier[] => (FIX.homegarage ? [] : rackCage(CAGE, 3.2));

/** Every track's scene, by key. */
export const trackScenes = (): HomeScene[] => TRACK_KEYS.map((key) => carstleTrackScene(
  TRACKS[key]));
