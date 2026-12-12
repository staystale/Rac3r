// world/levels/spikesdress.ts - SPIKES PEAK'S STONES (world/levels/spikes.ts): the scenery stones
// on its verges and hillside (owner 11-22: "little stones and bits placed around" -
// rock props, small, not solid), and the MOVABLE stones on its edges and the insides of its tight
// corners (cones/stones.ts - loose objects, at most SPIKE_ROCKS_MAX). Both seeded,
// the same every build, never on any part of the road.
import { FIX } from '../../core/fixes.ts';
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// m along the road between two tries at a scenery stone; the chance a try places one each side;
// the band past the road's edge they lie in; their size (s, m): the smallest, and the most more
const STONES_EVERY_M = 6, STONES_CHANCE = 0.5, STONES_FROM_M = 1.2, STONES_BAND_M = 14,
  STONES_MIN_S = 0.25, STONES_MORE_S = 1.1;
// the most movable stones on the road; m along between two tries; a try's chance on a tight
// corner's inside (turning past ROCKS_TIGHT_DEG in ROCKS_SPAN_M) and anywhere else
const SPIKE_ROCKS_MAX = 160, ROCKS_EVERY_M = 2, ROCKS_TIGHT_DEG = 35, ROCKS_SPAN_M = 12,
  ROCKS_TIGHT_CHANCE = 0.22, ROCKS_EDGE_CHANCE = 0.006;
// m: a movable stone lies this far either side of the road's edge (inside it to just past it);
// with the FAIR rule (owner 12-07: on wherever there are loose stones) a stone bigger than
// a pebble lies at least ROCKS_BIG_GAP_M past the edge (a car that takes a hairpin wide at 6-13
// km/h stops dead on a heavy stone: the demo driver stalled on one at Turini's m 1049 and Spikes
// Peak's m 3588), and so does every drop post (POSTS_FAIR_OUT_M)
const ROCKS_IN_M = 0.6, ROCKS_OUT_M = 1.4, ROCKS_BIG_GAP_M = 1.2;
// a movable stone's size by chance: a pebble, a rock, a small boulder (cones/stones.ts)
const ROCK_SIZES: [string, number][] = [['stone', 0.6], ['stonemid', 0.3], ['stonebig', 0.1]];
// (?pebblefix) a pebble that would lie on the road is moved to PEBBLE_OUT_M past the edge (then
// further out in PEBBLE_STEP_M steps, up to PEBBLE_TRIES, where another leg of the road is
// near); a pebble less than PEBBLE_ROAD_M past the edge counts as on the road (the stone check's
// rule); the few left on the road lie on road turning under PEBBLE_KEEP_DEG in ROCKS_SPAN_M
// (never the racing line's tight points) and at least PEBBLE_KEEP_APART_M of road apart
const PEBBLE_OUT_M = 0.5, PEBBLE_STEP_M = 0.4, PEBBLE_TRIES = 6, PEBBLE_ROAD_M = 0.3,
  PEBBLE_KEEP_DEG = 15, PEBBLE_KEEP_APART_M = 500;

/**
 * Whether a spot is clear of every part of the road (by `gap` m past its edge).
 * @param sub the road
 * @param x world x, m
 * @param y world y, m
 * @param gap m past the edge
 * @returns it is
 */
const offRoad = (sub: Subtrack, x: number, y: number, gap: number) =>
  querySubtrack(sub, x, y).dist > sub.width / 2 + gap;

/**
 * The scenery stones: small rock props scattered over the verges and the hillside beside the
 * course, never on the road.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the props
 */
export function spikeStones(sub: Subtrack, endDist: number): Prop[] {
  const rand = lcg(0x5e1ce5), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += STONES_EVERY_M) {
    const spot = pointAtDist(sub, dist);
    for (const side of [-1, 1]) {
      if (rand() >= STONES_CHANCE) continue;
      const off = side * (half + STONES_FROM_M + rand() * STONES_BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (!offRoad(sub, x, y, STONES_FROM_M)) continue;
      const size = STONES_MIN_S + rand() * rand() * STONES_MORE_S;
      out.push({ kind: 'rock', x, y, s: size, seed: 1 + Math.floor(rand() * 9999) });
    }
  }
  return out;
}

/**
 * A movable stone's kind by chance (a pebble, a rock, a small boulder): the one mix of every
 * stone scatter.
 * @param rand the stream (0..1)
 * @returns stone, stonemid or stonebig
 */
export function rollStoneKind(rand: () => number): string {
  let pick = rand(), kind = ROCK_SIZES[0][0];
  for (const [size, share] of ROCK_SIZES) {
    kind = size;
    if ((pick -= share) <= 0) break;
  }
  return kind;
}

/**
 * The movable stones: on the inside edge of each tight corner, now and then on any edge - at most
 * SPIKE_ROCKS_MAX, the first ones up the road kept.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the loose objects
 */
export function spikeRocks(sub: Subtrack, endDist: number): Cone[] {
  const rand = lcg(0x50c4), out: Cone[] = [], half = sub.width / 2;
  const kept = { dist: -Infinity };
  for (let dist = ROCKS_SPAN_M; dist < endDist - ROCKS_SPAN_M && out.length < SPIKE_ROCKS_MAX;
    dist += ROCKS_EVERY_M) {
    const turn = turnAt(sub, dist), tight = Math.abs(turn) > ROCKS_TIGHT_DEG * Math.PI / 180;
    if (rand() >= (tight ? ROCKS_TIGHT_CHANCE : ROCKS_EDGE_CHANCE)) continue;
    // (the inside of a tight corner: the side it turns toward - subtrack normals point left)
    const side = tight ? (turn > 0 ? 1 : -1) : (rand() < 0.5 ? -1 : 1);
    const spot = pointAtDist(sub, dist), off = side * (half - ROCKS_IN_M + rand()
      * (ROCKS_IN_M + ROCKS_OUT_M));
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    const kind = rollStoneKind(rand);
    if (kind === 'stone') {
      const lies = FIX.pebblefix ? pebbleSpot(sub, kept, { dist, turn, side, spot, x, y })
        : { x, y };
      const rot = rand() * Math.PI * 2;
      if (lies) out.push({ kind, x: lies.x, y: lies.y, rot });
    } else {
      // (a stone bigger than a pebble is moved out to ROCKS_BIG_GAP_M past the edge)
      const outOff = side * (half + ROCKS_BIG_GAP_M + rand() * 0.6);
      out.push({ kind, x: spot.x + spot.nx * outOff, y: spot.y + spot.ny * outOff,
        rot: rand() * Math.PI * 2 });
    }
  }
  return keepBigStonesOff(out, sub);
}

/** A pebble rolled for a spot of the road (spikeRocks). */
interface PebbleRoll {
  /** road distance, m */
  dist: number;
  /** the road's turn there, rad */
  turn: number;
  /** -1 or 1: the side of the road */
  side: number;
  /** the road's point at dist */
  spot: { x: number; y: number; nx: number; ny: number };
  /** the rolled place, world m */
  x: number;
  y: number;
}

/**
 * (?pebblefix) Where a rolled pebble lies: where it was rolled when that is off the road, or on
 * the road when the road is straight there and far from the last pebble left on it; else moved
 * out past the edge on its own side.
 * @param sub the road
 * @param kept the road distance of the last pebble left on the road (changed)
 * @param roll the pebble
 * @returns the place, or null when no free one is found
 */
function pebbleSpot(sub: Subtrack, kept: { dist: number }, roll: PebbleRoll):
  { x: number; y: number } | null {
  if (querySubtrack(sub, roll.x, roll.y).dist - sub.width / 2 >= PEBBLE_ROAD_M) return roll;
  const straight = Math.abs(roll.turn) < PEBBLE_KEEP_DEG * Math.PI / 180;
  if (straight && roll.dist - kept.dist >= PEBBLE_KEEP_APART_M) {
    kept.dist = roll.dist;
    return roll;
  }
  for (let step = 0; step < PEBBLE_TRIES; step++) {
    const off = roll.side * (sub.width / 2 + PEBBLE_OUT_M + step * PEBBLE_STEP_M);
    const outX = roll.spot.x + roll.spot.nx * off, outY = roll.spot.y + roll.spot.ny * off;
    if (offRoad(sub, outX, outY, PEBBLE_ROAD_M)) return { x: outX, y: outY };
  }
  return null;
}

/**
 * The road's point and its normal at a road distance (the nearest laid point).
 * @param sub the road
 * @param dist road distance, m
 * @returns the point
 */
function pointAtDist(sub: Subtrack, dist: number) {
  const pts = sub.pts;
  let low = 0, high = pts.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (pts[mid].dist < dist) low = mid + 1; else high = mid;
  }
  return pts[low];
}

/**
 * The road's turn over ROCKS_SPAN_M centred on a road distance (rad, + toward its normal's side).
 * @param sub the road
 * @param dist road distance, m
 * @returns rad
 */
function turnAt(sub: Subtrack, dist: number): number {
  const before = pointAtDist(sub, dist - ROCKS_SPAN_M / 2), after = pointAtDist(sub, dist
    + ROCKS_SPAN_M / 2);
  const headBefore = Math.atan2(before.dirY, before.dirX), headAfter = Math.atan2(after.dirY,
    after.dirX);
  return Math.atan2(Math.sin(headAfter - headBefore), Math.cos(headAfter - headBefore));
}

// (?dropposts) m along the road between two posts on a drop's edge; m past the road's edge they
// stand; a drop must fall this far, m, POSTS_TEST_M past the edge, to be marked; every how many
// posts a boulder sits beside one instead; a boulder's size (s, m), the least and the most more
const POSTS_EVERY_M = 14, POSTS_OUT_M = 1.6, POSTS_TEST_M = 5,
  POSTS_DROP_M = 5,
  BOULDER_EVERY = 4, BOULDER_MIN_S = 0.9, BOULDER_MORE_S = 0.8;

/**
 * Posts and boulders along the drops' edges (?dropposts): a post (the rally stake, alone - no
 * tape) every POSTS_EVERY_M on the verge where the ground beyond falls away, now and then a
 * boulder (a rock prop) in its place.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param dropAt the ground's fall beside the road (m, negative down) at a road distance and an
 *   offset across it (+ the left)
 * @returns the posts (loose objects) and the boulders (props)
 */
export function spikeDropPosts(sub: Subtrack, endDist: number,
  dropAt: (dist: number, offset: number) => number): { posts: Cone[]; boulders: Prop[] } {
  const rand = lcg(0xd205), posts: Cone[] = [], boulders: Prop[] = [], half = sub.width / 2;
  let count = 0;
  for (let dist = POSTS_EVERY_M; dist < endDist; dist += POSTS_EVERY_M) {
    const spot = pointAtDist(sub, dist);
    // (none through a tight bend: a car that takes it wide drives into a cluster of posts and
    // stops dead - the demo driver stalled there at Turini's m 1045 and Spikes Peak's m 3588)
    if (Math.abs(turnAt(sub, dist)) > ROCKS_TIGHT_DEG * Math.PI / 180) continue;
    for (const side of [-1, 1]) {
      if (dropAt(spot.dist, side * (half + POSTS_TEST_M)) > -POSTS_DROP_M) continue;
      const off = side * (half + POSTS_OUT_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (!offRoad(sub, x, y, POSTS_OUT_M * 0.5)) continue;
      if (++count % BOULDER_EVERY === 0) boulders.push({ kind: 'rock', x, y,
        s: BOULDER_MIN_S + rand() * BOULDER_MORE_S, seed: 1 + Math.floor(rand() * 9999) });
      else posts.push({ kind: 'tapepost', x, y });
    }
  }
  return { posts, boulders };
}

// (?stonesolid) m: a rock prop this size or more becomes the middle stone, and this size or more
// the boulder (cones/stones.ts STONE_KINDS: 0.4, 0.6 and 0.9 m across)
const LOOSE_MID_S = 0.5, LOOSE_BIG_S = 0.9;

/**
 * The loose stone kind of a rock of a size (the one size rule: world/looserocks.ts too).
 * @param size the rock's size, m
 * @returns stone, stonemid or stonebig
 */
export function stoneKindOf(size: number): string {
  return size >= LOOSE_BIG_S ? 'stonebig' : size >= LOOSE_MID_S ? 'stonemid' : 'stone';
}

/**
 * (?stonesolid) The rock props as loose stones (cones/stones.ts): each by its size the small, the
 * middle or the boulder kind, where it lay - shoved when hit (the heavier barely), asleep when
 * untouched.
 * @param props the props (only the rocks are taken)
 * @param sub the road
 * @returns the loose stones
 */
export function looseStones(props: Prop[], sub: Subtrack): Cone[] {
  const stones = props.filter((prop) => prop.kind === 'rock').map((rock) => {
    return { kind: stoneKindOf(rock.s || 0), x: rock.x, y: rock.y,
      rot: ((rock.seed || 0) % 628) / 100 };
  });
  return keepBigStonesOff(stones, sub);
}

/**
 * The loose stones without any bigger than a pebble nearer than ROCKS_BIG_GAP_M to the edge of any
 * part of the road (a hairpin's other leg included): the one rule for every stage with loose
 * stones (Col de Turini, Spikes Peak).
 * @param stones the loose stones
 * @param sub the road
 * @returns the fair ones
 */
export function keepBigStonesOff(stones: Cone[], sub: Subtrack): Cone[] {
  return stones.filter((stone) => stone.kind === 'stone' || querySubtrack(sub, stone.x,
    stone.y).dist - sub.width / 2 >= ROCKS_BIG_GAP_M);
}
