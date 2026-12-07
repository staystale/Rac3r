// world/levels/sst-venues.ts - STADIUM SUPER TRUCKS TRACKS (?sst=1, docs/specs/sst.md): the
// series' courses as levels, mostly the venues we have with JUMP RAMPS laid on their laps (the
// terrain's ramp bump: no new physics - the suspension's own airtime and landings) and no joker
// (the series has none). The first: L.A. LIVELY SST, the X Gayms' streets and lots round the
// arena (the real series raced the X Games): the venue's 923 m figure of eight, its joker lane and
// gap jump dropped, three ramps on its straights - the south street after the north-west corner,
// the avenue past the bridge, the north lot's dirt straight - each PAINTED RED at its lip (the
// terrain's own drawing), announced by a JUMP board and a crowd before it, landing on clear road
// (venues/sst-lalively.ts: measured). The fairness rule (owner): nothing invisible or unavoidable -
// a ramp is 8 m across on a 13 m road, so a truck can drive past it.
import { LALIVELY_SPEC, LA_LIVELY } from './lalively-venue.ts';
import { NITROUS_NOOK, NITROUS_SPEC, nitrousLevelOf } from './nitrousnook-venue.ts';
import { WOBBLY_SPEC, WOBBLY_STADIUM } from './wobbly-venue.ts';
import { BIRDSMESS_SPEC, THE_BIRDS_MESS } from './birdsmess-venue.ts';
import { BRANDS_SPEC } from './brands-venue.ts';
import { SST_LALIVELY_JUMPS, SST_LALIVELY_LIPS } from './venues/sst-lalively.ts';
import { SST_NITROUS_JUMPS, SST_NITROUS_LIPS } from './venues/sst-nitrous.ts';
import { SST_WOBBLY_JUMPS, SST_WOBBLY_LIPS } from './venues/sst-wobbly.ts';
import { SST_BIRDSMESS_JUMPS, SST_BIRDSMESS_LIPS } from './venues/sst-birdsmess.ts';
import { SST_BRANDS_JUMPS, SST_BRANDS_LIPS } from './venues/sst-brandsindy.ts';
import { venueLap, venueLevel } from '../venue.ts';
import { prepBumps } from '../terrain.ts';
import { rallycrossLevel } from './rallycross-venue.ts';
import { solidsFromProps } from '../barriers.ts';
import { trackKit } from './kit.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { VenueSpec } from '../venue.ts';
import type { Bump, Level, Prop } from '../types.ts';

/** The course's name. */
export const SST_LALIVELY = `${LA_LIVELY} SST`;

// the event's name on the boards (the venue's X GAYMS boards read the trucks' own), in one place
const EVENT_BOARD = 'STADIUM TRUCKS';

// the venue with no joker (the series has none): its joker loop is not raced or built
const SST_LALIVELY_SPEC: VenueSpec = { ...LALIVELY_SPEC, id: 'sstlalively', joker: undefined,
  boards: LALIVELY_SPEC.boards.map((board) => board.label === 'X GAYMS'
    ? { ...board, label: EVENT_BOARD } : board) };

// THE DRESSING OF A RAMP: a JUMP board and a crowd. m before the lip the board first tries to stand
// (then further back, up to BOARD_LAST_BEFORE_M, where a bend or a barrier is in the way) and the
// crowd tries; m off the road's middle: the board (between the road's edge, 6.5 m, and the
// barrier, 10.7 m) and the crowd (behind the barrier, either side). A board is an 18 m solid
// (world/barriers.ts) - a SHORT_BOARD_M one where that fits nowhere - a crowd 16 x 4.
const BOARD_BEFORE_M = 26, BOARD_LAST_BEFORE_M = 110, BOARD_OFF_M = 8.5;
const BOARD_SIZE: [number, number] = [18, 1.2];
// the short board tried where the 18 m one fits nowhere (its width: Prop.signW)
const SHORT_BOARD_M = 7;
const CROWD_BEFORE_M = [8, 14, 20, 26, 34, 42], CROWD_OFFS_M = [15, -15, 17, -17, 13, -13, 20, -20];
const CROWD_SIZE: [number, number] = [16, 4];
// the small crowd tried where the full one fits nowhere: its size and its people
const SMALL_CROWD = { size: [9, 3] as [number, number], people: 12 };

/** The track kit, the level and what is placed so far, for placing. */
interface Placer { kit: ReturnType<typeof trackKit>; level: Level; placed: Prop[] }

/**
 * Whether a point is on a kerb: the strip past the road's edge that the venue's curved kerbs
 * cover (the venue audit's own test).
 * @param level the level
 * @param point the point
 * @returns true on a kerb
 */
function onKerb(level: Level, point: number[]): boolean {
  const sub = level.subtrack!, hit = querySubtrack(sub, point[0], point[1]);
  if (!Number.isFinite(hit.dist) || hit.dist < sub.width / 2) return false;
  let width = 0;
  for (const kerb of sub.curvedKerbs || []) {
    if (kerb.side !== hit.side) continue;
    const isInside = kerb.startDist <= kerb.endDist
      ? hit.trackDist >= kerb.startDist && hit.trackDist <= kerb.endDist
      : hit.trackDist >= kerb.startDist || hit.trackDist <= kerb.endDist;
    if (isInside) width = Math.max(width, kerb.width || 0);
  }
  return width > 0 && hit.dist < sub.width / 2 + width + KERB_PAD_M;
}

// m of room kept past a kerb's edge
const KERB_PAD_M = 0.3;

/**
 * Whether a point is inside a row of garages (a prop drawn as a polygon from its front and back).
 * @param level the level
 * @param point the point
 * @returns true inside one
 */
function inGarages(level: Level, point: number[]): boolean {
  return (level.props || []).some((prop) => {
    if (!prop.front || !prop.back) return false;
    const poly = [...prop.front, ...prop.back.slice().reverse()];
    let isInside = false;
    for (let next = 0, prev = poly.length - 1; next < poly.length; prev = next++) {
      const [nextX, nextY] = poly[next], [prevX, prevY] = poly[prev];
      if ((nextY > point[1]) !== (prevY > point[1])
        && point[0] < (prevX - nextX) * (point[1] - nextY) / (prevY - nextY) + nextX) {
        isInside = !isInside;
      }
    }
    return isInside;
  });
}

/**
 * Whether a rectangle stands clear of the road, the barriers and the loose objects (the venue
 * audit's own rules: nothing on a barrier, no tyre in a prop).
 * @param placer the kit and level
 * @param spot its middle
 * @param rot its heading
 * @param size [along, across] m
 * @param padM m of room kept round it
 * @returns true when it is clear
 */
function fits(placer: Placer, spot: { x: number; y: number }, rot: number,
  size: [number, number], padM = 0.5): boolean {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const inside = (pointX: number, pointY: number, pad: number): boolean => {
    const alongM = (pointX - spot.x) * cos + (pointY - spot.y) * sin;
    const acrossM = -(pointX - spot.x) * sin + (pointY - spot.y) * cos;
    return Math.abs(alongM) < size[0] / 2 + pad && Math.abs(acrossM) < size[1] / 2 + pad;
  };
  const samples: [number, number][] = [];
  for (let along = -size[0] / 2; along <= size[0] / 2 + 1e-6; along += size[0] / 4) {
    for (const across of [-size[1] / 2, 0, size[1] / 2]) {
      samples.push([spot.x + cos * along - sin * across, spot.y + sin * along + cos * across]);
    }
  }
  const isOnRoad = samples.some((sample) => !placer.kit.clear(sample[0], sample[1], ROAD_PAD_M));
  if (isOnRoad) return false;
  const level = placer.level;
  for (const rail of level.barriers || []) {
    const isHit = rail.pts.some((point) => inside(point[0], point[1], 0.4));
    if (rail.kind !== 'building' && isHit) return false;
  }
  if ((level.cones || []).some((cone) => inside(cone.x, cone.y, 0.4))) return false;
  // (a floodlight pylon is no solid but is a prop: the audit counts a crowd over one)
  if ((level.props || []).some((prop) => prop.kind === 'pylon' && inside(prop.x, prop.y, 1.6))) {
    return false;
  }
  // (a kerb strip and a row of garages are no solids but are on the audit's list)
  if (samples.some((sample) => onKerb(level, sample) || inGarages(level, sample))) return false;
  // (no prop on a prop: the venue's solids, and what is placed already)
  const rects = [...(level.solids || []), ...placer.placed.map((prop) => ({ x: prop.x, y: prop.y,
    w: prop.kind === 'board' ? prop.signW ?? BOARD_SIZE[0] : prop.w ?? CROWD_SIZE[0],
    h: prop.kind === 'board' ? BOARD_SIZE[1] : prop.h ?? CROWD_SIZE[1], rot: prop.rot || 0 }))];
  return !rects.some((rect) => samples.some((sample) => {
    const deltaX = sample[0] - rect.x, deltaY = sample[1] - rect.y;
    const rectCos = Math.cos(rect.rot), rectSin = Math.sin(rect.rot);
    return Math.abs(deltaX * rectCos + deltaY * rectSin) < rect.w / 2 + padM
      && Math.abs(-deltaX * rectSin + deltaY * rectCos) < rect.h / 2 + padM;
  }));
}

// m: the least the middle of a board's or a crowd's samples stand beyond the road's edge
const ROAD_PAD_M = 0.5;

/**
 * A JUMP board before a ramp: as near as BOARD_BEFORE_M, further back where something is in
 * the way.
 * @param placer the kit and level
 * @param lip the ramp's lip, m along the lap
 * @returns the board, or null when no place before the ramp is clear
 */
function boardBefore(placer: Placer, lip: number): Prop | null {
  for (const width of [BOARD_SIZE[0], SHORT_BOARD_M]) {
    for (let back = BOARD_BEFORE_M; back <= BOARD_LAST_BEFORE_M; back += 4) {
      for (const side of [1, -1]) {
        const spot = placer.kit.at(lip - back, side * BOARD_OFF_M);
        if (!fits(placer, spot, placer.kit.rot(lip - back), [width, BOARD_SIZE[1]], 0.2)) continue;
        const board = placer.kit.prop(lip - back, side * BOARD_OFF_M,
          { kind: 'board', label: 'JUMP', ...(width === BOARD_SIZE[0] ? {} : { signW: width }) });
        placer.placed.push(board);
        return board;
      }
    }
  }
  return null;
}

// the fallback where no board fits: red flags either side of the road, m before the lip, m off the
// road's middle
const FLAG_BEFORE_M = [10, 16], FLAG_OFF_M = 8.4, FLAG_RED = '#e23b2e';

/**
 * Red flags either side of the road before a ramp, where no board fits.
 * @param placer the kit and level
 * @param lip the ramp's lip, m along the lap
 * @returns the flags (two or four)
 */
function flagsBefore(placer: Placer, lip: number): Prop[] {
  const flags: Prop[] = [];
  for (const back of FLAG_BEFORE_M) {
    for (const side of [-1, 1]) {
      const spot = placer.kit.at(lip - back, side * FLAG_OFF_M);
      if (fits(placer, spot, 0, [0.7, 0.7], 0.1)) {
        flags.push(placer.kit.prop(lip - back, side * FLAG_OFF_M, { kind: 'flag', col: FLAG_RED }));
      }
    }
  }
  return flags;
}

/**
 * A crowd by a ramp's take-off, on whichever side has room.
 * @param placer the kit and level
 * @param lip the ramp's lip, m along the lap
 * @param seed the crowd's seed
 * @returns the crowd, or null when no place is clear
 */
function crowdBy(placer: Placer, lip: number, seed: number): Prop | null {
  const sizes: { size: [number, number]; people: number }[] = [{ size: CROWD_SIZE, people: 22 },
    SMALL_CROWD];
  for (const { size, people } of sizes) {
    for (const before of CROWD_BEFORE_M) {
      for (const off of CROWD_OFFS_M) {
        const spot = placer.kit.at(lip - before, off), rot = placer.kit.rot(lip - before);
        if (!fits(placer, spot, rot, size)) continue;
        const crowd = placer.kit.prop(lip - before, off,
          { kind: 'crowd', w: size[0], h: size[1], n: people, seed });
        placer.placed.push(crowd);
        return crowd;
      }
    }
  }
  return null;
}

/**
 * The dressing of the ramps: a JUMP board before each, a crowd by its take-off.
 * @param level the built level
 * @param lips each ramp's lip, m along the lap
 * @returns the props
 */
function rampDress(level: Level, lips: number[]): Prop[] {
  const placer: Placer = { kit: trackKit(level.subtrack!, 31, level.lanes || []), level,
    placed: [] };
  const props: Prop[] = [];
  lips.forEach((lip, index) => {
    const board = boardBefore(placer, lip), crowd = crowdBy(placer, lip, 40 + index);
    if (board) props.push(board);
    else props.push(...flagsBefore(placer, lip));
    if (crowd) props.push(crowd);
  });
  return props;
}

/**
 * A venue's level with the series' ramps laid on it and dressed.
 * @param level the venue's level (no joker)
 * @param jumps the ramps
 * @param lips each ramp's lip, m along the lap
 * @returns the level
 */
function withRamps(level: Level, jumps: Bump[], lips: number[]): Level {
  const dress = rampDress(level, lips), props = [...(level.props || []), ...dress];
  return { ...level, props, solids: [...(level.solids || []), ...solidsFromProps(dress)],
    bumps: prepBumps([...(level.bumps || []), ...jumps]) };
}

/**
 * L.A. Lively SST: the venue's lap with no joker and the series' ramps laid on it.
 * @returns the level
 */
function sstLalivelyLevel(): Level {
  const level = rallycrossLevel(SST_LALIVELY_SPEC, 'rx', 'sst-lalively', SST_LALIVELY);
  return { ...withRamps(level, SST_LALIVELY_JUMPS, SST_LALIVELY_LIPS), streetLamps: true };
}

/** Nitrous Nook SST: no joker; the venue's own gap jump kept, ramps added. */
function sstNitrousLevel(): Level {
  return withRamps(nitrousLevelOf(SST_NITROUS_SPEC, 'sst-nitrousnook', SST_NITROUS),
    SST_NITROUS_JUMPS, SST_NITROUS_LIPS);
}

/** Brands Snatch Indy SST: the real venue's Indy loop, ramps added (the series raced circuits). */
function sstBrandsLevel(): Level {
  return withRamps(venueLevel(BRANDS_SPEC, 'indy', 'sst-brands-indy', SST_BRANDS),
    SST_BRANDS_JUMPS, SST_BRANDS_LIPS);
}

/** The Bird's Mess SST: the stadium's lap as one file of trucks (no split start), ramps added. */
function sstBirdsmessLevel(): Level {
  return withRamps(venueLevel(SST_BIRDSMESS_SPEC, 'roc', 'sst-birdsmess', SST_BIRDSMESS),
    SST_BIRDSMESS_JUMPS, SST_BIRDSMESS_LIPS);
}

/** Wobbly Stadium SST: the stadium's lap as one file of trucks (no split start), ramps added. */
function sstWobblyLevel(): Level {
  return withRamps(venueLevel(SST_WOBBLY_SPEC, 'roc', 'sst-wobbly', SST_WOBBLY),
    SST_WOBBLY_JUMPS, SST_WOBBLY_LIPS);
}

/** Brands Snatch Indy SST's name. */
export const SST_BRANDS = 'Brands Snatch Indy SST';
/** The Bird's Mess SST's name. */
export const SST_BIRDSMESS = `${THE_BIRDS_MESS} SST`;
/** Nitrous Nook SST's name. */
export const SST_NITROUS = `${NITROUS_NOOK} SST`;
/** Wobbly Stadium SST's name. */
export const SST_WOBBLY = `${WOBBLY_STADIUM} SST`;

// Nitrous Nook with no joker (the series has none); its gap jump is part of the lap, kept
const SST_NITROUS_SPEC: VenueSpec = { ...NITROUS_SPEC, id: 'sstnitrous', joker: undefined };
// Wobbly Stadium as a single file of trucks on the one path: not the two-lane head-to-head start
const SST_WOBBLY_SPEC: VenueSpec = { ...WOBBLY_SPEC, id: 'sstwobbly', splitStart: undefined };

// The Bird's Mess as a single file of trucks on the one path, as Wobbly's
const SST_BIRDSMESS_SPEC: VenueSpec = { ...BIRDSMESS_SPEC, id: 'sstbirdsmess',
  splitStart: undefined };

// built on first use (world/load.ts buildLevel)
export const SST_LEVELS: Level[] = [
  { id: 'sst-lalively', name: SST_LALIVELY, venue: LA_LIVELY,
    _lap: () => venueLap(SST_LALIVELY_SPEC, 'rx'), _build: sstLalivelyLevel } as Level,
  { id: 'sst-nitrousnook', name: SST_NITROUS, venue: NITROUS_NOOK,
    _lap: () => venueLap(SST_NITROUS_SPEC, 'rx'), _build: sstNitrousLevel } as Level,
  { id: 'sst-brands-indy', name: SST_BRANDS, venue: 'Brands Snatch',
    _lap: () => venueLap(BRANDS_SPEC, 'indy'), _build: sstBrandsLevel } as Level,
  { id: 'sst-birdsmess', name: SST_BIRDSMESS, venue: THE_BIRDS_MESS,
    _lap: () => venueLap(SST_BIRDSMESS_SPEC, 'roc'), _build: sstBirdsmessLevel } as Level,
  { id: 'sst-wobbly', name: SST_WOBBLY, venue: WOBBLY_STADIUM,
    _lap: () => venueLap(SST_WOBBLY_SPEC, 'roc'), _build: sstWobblyLevel } as Level,
];
