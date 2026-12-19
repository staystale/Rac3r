// ai/linechoice.ts - EACH DRIVER'S OWN LINE CHOICE (?linevary; owner 12-17: "on Dakar it seems a
// lot of the drivers take the same route ... some subtle variation in their choice of line. If
// there are 20 AI, they shouldn't all drive the exact same road. Close is fine, overlapping most
// of the time is fine").
// A smooth lateral preference off the racing line, seeded per driver (its traits' seed): a base
// side it likes, a long wave and a short one (wavelengths made to fit the lap, so the seam is
// smooth). Its size is the ROOM there: the road's half width less EDGE_KEEP_M and the line's own
// place, on the side it leans to, x ROOM_SHARE, x the ground's share (loose ground 1, tarmac,
// broken tarmac and grass LOW_SHARE) - open ground gives metres, a narrow road or tarmac a little.
// Into a corner it converges on the line (the apex is where the line demands it): its size falls
// to 1 - converge over CORNER_FADE_M before and after a corner, the faster driver converging
// more (CONVERGE_SLOW .. CONVERGE_FAST). One rule for every level and category (HEY-CLAUDE.md:
// ONE AI SYSTEM): only the level's width, the line and the surface enter. The laid tracks of the
// cars already through (game/stagetracks.ts) read the same function, so the tracks match the
// driver.
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import type { Level } from '../world/types.ts';
import type { RacingLine } from './types.ts';
import type { Drv } from './driverCtx.ts';

// m kept from either edge (the line's own LINE_MARGIN is 1.6)
const EDGE_KEEP_M = 1.8;
// the share of the room on its side a driver's choice reaches at the most
const ROOM_SHARE = 0.5;
// the share a driver of top skill gives up of it (a faster driver sits closer to the line: MEASURED
// at the hardest difficulty a stage ran +2..3 % slower with the whole share)
const FAST_GIVES = 0.4;
// the same on tarmac, broken tarmac and grass (a narrow, grippy road: next to nothing)
const LOW_SHARE = 0.1;
// m before and after a corner the choice fades out over, and how much of it the slowest and the
// fastest driver give up at the corner
const CORNER_FADE_M = 120, CONVERGE_SLOW = 0.6, CONVERGE_FAST = 1;
// m: the ground's share is blended over this far along the line (no jump at a sector's edge)
const BLEND_M = 30;
// m: the wavelengths of the long and the short wave (made to fit the lap)
const LONG_WAVE_M = 240, SHORT_WAVE_M = 70;
// the grip a driver keeps of what the line has: it goes only where the ground across the road is at
// least this share of the grip under the line (the line sits on the best ground it found: MEASURED,
// Dakar-1 d4 stage time +3.4 % with the room alone)
const GRIP_KEEP = 0.95;
// the weight of the base side, the long and the short wave (they add to 1)
const BASE_W = 0.55, LONG_W = 0.3, SHORT_W = 0.15;
// the skill range the field spans (ai/traits.ts: 0.3 .. 1)
const SKILL_LOW = 0.3, SKILL_SPAN = 0.7;

/** What a line's points give a choice: per point the room each way and the share kept. */
interface LineRoom {
  plus: Float32Array;
  minus: Float32Array;
  ground: Float32Array;
  fade: Float32Array;
}

const rooms = new WeakMap<RacingLine, LineRoom>();

/**
 * Whether a surface is tarmac, broken tarmac or grass (little room to play with).
 * @param surfaceId the surface's id
 * @returns true when so
 */
const isTight = (surfaceId?: string) => !surfaceId || /tarmac|broken|grass/.test(surfaceId);

/**
 * Smooths a ring of values with a moving average.
 * @param values the values (changed)
 * @param half points either side
 */
function blurRing(values: Float32Array, half: number) {
  const count = values.length, copy = Float32Array.from(values);
  if (half < 1 || count < 2 * half + 1) return;
  let sum = 0;
  for (let off = -half; off <= half; off++) sum += copy[(off + count) % count];
  for (let i = 0; i < count; i++) {
    values[i] = sum / (2 * half + 1);
    sum += copy[(i + half + 1) % count] - copy[(i - half + count) % count];
  }
}

/**
 * The ground's share at each point of a line, blended along it.
 * @param level the level
 * @param line the racing line
 * @returns per point, LOW_SHARE .. 1
 */
function groundShares(level: Level, line: RacingLine): Float32Array {
  const sectors = level.subtrack!.sectors, ground = new Float32Array(line.n);
  let sector = 0;
  for (let i = 0; i < line.n; i++) {
    const dist = line.pts[i].dist;
    while (sector > 0 && dist < sectors[sector].startDist) sector--;
    while (sector < sectors.length - 1 && dist >= sectors[sector].endDist) sector++;
    ground[i] = isTight(sectors[sector]?.surface?.id) ? LOW_SHARE : 1;
  }
  blurRing(ground, Math.round(BLEND_M / Math.max(0.5, line.sp)));
  return ground;
}

/**
 * How far each point is from a corner, as a share of CORNER_FADE_M (0 in a corner, 1 from the
 * fade's length), round the ring.
 * @param line the racing line
 * @returns per point, 0..1
 */
function cornerFades(line: RacingLine): Float32Array {
  const count = line.n, step = Math.max(0.5, line.sp), far = new Float32Array(count).fill(1e9);
  for (let i = 0; i < count; i++) if (line.cid[i] >= 0) far[i] = 0;
  // (two sweeps each way: round the ring's seam)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < 2 * count; i++) {
      const here = i % count;
      far[here] = Math.min(far[here], far[(i - 1) % count] + step);
    }
    for (let i = 2 * count - 2; i >= 0; i--) {
      const here = i % count;
      far[here] = Math.min(far[here], far[(i + 1) % count] + step);
    }
  }
  return far.map((metres) => Math.min(1, metres / CORNER_FADE_M));
}

/**
 * How far across the road from the line each way the grip holds (GRIP_KEEP of what is under the
 * line), read from the line's own grip map.
 * @param line the racing line
 * @param index the point
 * @returns m each way
 */
function gripReach(line: RacingLine, index: number): { plus: number; minus: number } {
  const row = line.mu[index], lat = line.lat, off = line.pts[index].off;
  let near = 0;
  for (let col = 1; col < lat.length; col++) {
    if (Math.abs(lat[col] - off) < Math.abs(lat[near] - off)) near = col;
  }
  const floor = GRIP_KEEP * row[near];
  let high = near, low = near;
  while (high + 1 < lat.length && row[high + 1] >= floor) high++;
  while (low > 0 && row[low - 1] >= floor) low--;
  return { plus: lat[high] - off, minus: off - lat[low] };
}

/**
 * A line's room per point (made once a line): the room each side of the line inside the edge, the
 * ground's share and how far from a corner it is.
 * @param level the level
 * @param line the racing line
 * @returns the room
 */
function roomOf(level: Level, line: RacingLine): LineRoom {
  let made = rooms.get(line);
  if (made) return made;
  const count = line.n, reach = Math.max(0, line.hw - EDGE_KEEP_M);
  const plus = new Float32Array(count), minus = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const off = line.pts[i].off, held = gripReach(line, i);
    plus[i] = Math.max(0, Math.min(reach - off, held.plus));
    minus[i] = Math.max(0, Math.min(reach + off, held.minus));
  }
  blurRing(plus, Math.round(BLEND_M / Math.max(0.5, line.sp)));
  blurRing(minus, Math.round(BLEND_M / Math.max(0.5, line.sp)));
  made = { plus, minus, ground: groundShares(level, line), fade: cornerFades(line) };
  rooms.set(line, made);
  return made;
}

/**
 * A driver's line choice along a line: its metres off the racing line at a point.
 * @param level the level
 * @param line the racing line
 * @param seed the driver's seed (its traits')
 * @param skill the driver's skill, 0..1
 * @returns m off the line (+ the line's normal side) at a point index
 */
export function lineChoiceOf(level: Level, line: RacingLine, seed: number,
  skill: number): (index: number) => number {
  const room = roomOf(level, line), total = line.total;
  // (a few draws of the seed: a mix, not the seed's low bits)
  let state = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0;
  const draw = () => {
    state = (Math.imul(state ^ (state >>> 15), 0x85ebca6b) + 0x7f4a7c15) >>> 0;
    state = Math.imul(state ^ (state >>> 13), 0xc2b2ae35) >>> 0;
    return ((state ^ (state >>> 16)) >>> 0) / 4294967296;
  };
  // the base: two draws added, so most drivers sit near the line and a few are out to the side
  const base = draw() + draw() - 1, phaseLong = draw() * Math.PI * 2,
    phaseShort = draw() * Math.PI * 2;
  const long = total / Math.max(1, Math.round(total / LONG_WAVE_M)),
    short = total / Math.max(1, Math.round(total / SHORT_WAVE_M));
  const share = Math.max(0, Math.min(1, (skill - SKILL_LOW) / SKILL_SPAN));
  const converge = CONVERGE_SLOW + (CONVERGE_FAST - CONVERGE_SLOW) * share;
  const pts = line.pts, reach = ROOM_SHARE * (1 - FAST_GIVES * share);
  return (index) => {
    const dist = pts[index].dist;
    const waves = debugValue('LV_NOWAVE') ? 0 : 1;
    const lean = (debugValue('LV_NOWAVE') ? base : BASE_W * base) + waves *( LONG_W * Math.sin(dist / long * Math.PI * 2 + phaseLong)
      + SHORT_W * Math.sin(dist / short * Math.PI * 2 + phaseShort));
    const size = room.ground[index] * (1 - converge * (1 - room.fade[index]));
    return lean * (lean > 0 ? room.plus[index] : room.minus[index]) * reach * size;
  };
}

const drivers = new WeakMap<object, (index: number) => number>();

/**
 * A circuit driver's line choice at a point of its racing line (made once a driver).
 * @param drv the driver context (level, traits, line)
 * @param index the line's point
 * @returns m off the line, 0 on the highway (its lanes are the choice)
 */
export function driverChoice(drv: Drv, index: number): number {
  if (drv.level.endless || !drv.level.subtrack) return 0;
  let choice = drivers.get(drv);
  if (!choice) {
    choice = lineChoiceOf(drv.level, drv.main, drv.traits.seed, drv.traits.skill);
    drivers.set(drv, choice);
  }
  return choice(index);
}

/**
 * The line choice a driver adds to its lateral target this step (0 with the switch off, off its
 * line, on a line with lanes, and from the grid lane's hold).
 * @param drv the driver context
 * @param onMain whether it is on the racing line
 * @param nearIdx its place on the line
 * @param startK how much of the grid lane it still holds, 1..0
 * @returns m
 */
export function choiceStep(drv: Drv, onMain: boolean, nearIdx: number, startK: number): number {
  if (!FIX.linevary || !onMain || drv.line.lanes) return 0;
  return driverChoice(drv, nearIdx) * (1 - startK);
}

/**
 * The line choice at any point, for the speed plan to read the bends ahead from where the driver
 * will be there (it converges into them), not from the line it holds now.
 * @param drv the driver context
 * @param onMain whether it is on the racing line
 * @returns the choice by point index, or null (switch off, off its line, lanes)
 */
export function choiceAhead(drv: Drv, onMain: boolean): ((index: number) => number) | null {
  if (!FIX.linevary || !onMain || drv.line.lanes) return null;
  return (index) => driverChoice(drv, index);
}

// THE INCIDENTS of the laid tracks (owner 12-19: real runs have incidents, so a few earlier cars'
// passes include an off, a wide moment or a cut corner). MEASURED (tools/scratch/es-linevary.mjs,
// real AI, Dakar stages and a tarmac circuit, difficulties 0 and 4 the same within noise): an
// excursion over 3.5 m off the line 2.0 a km, its peak median 5.5 m / 90th percentile 13 m, its
// length median 50 m / 90th percentile 200 m; about 55 % of them past the road's edge. A car's
// passes here: the same kind of events, drawn from its own seed along the stage.
const INCIDENT_PER_KM = 2, INCIDENT_MIN_M = 3.5, INCIDENT_PEAK_M = 2, INCIDENT_PEAK_K = 1.22;
const INCIDENT_LEN_M = 50, INCIDENT_LEN_K = 1.1, INCIDENT_LEN_RANGE = [25, 250];

/**
 * A car's incidents along a stage: its metres off the line (sign: its side), a smooth bump for
 * each excursion, at the measured rate, size and length.
 * @param seed the driver's seed (its traits')
 * @param stageM the stage's length, m
 * @returns m off the line at a stage distance
 */
export function incidentsOf(seed: number, stageM: number): (dist: number) => number {
  let state = (Math.imul(seed | 0, 1597334677) ^ 0x2545f491) >>> 0;
  const draw = () => {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
    state = Math.imul(state ^ (state >>> 12), 0x297a2d39) >>> 0;
    return (((state ^ (state >>> 15)) >>> 0) + 0.5) / 4294967296;
  };
  // (a normal draw from two uniforms)
  const normal = () => Math.sqrt(-2 * Math.log(draw())) * Math.cos(2 * Math.PI * draw());
  const events: { from: number; length: number; peak: number }[] = [];
  for (let spot = -Math.log(draw()) / INCIDENT_PER_KM * 1000; spot < stageM;
    spot += -Math.log(draw()) / INCIDENT_PER_KM * 1000) {
    const length = Math.max(INCIDENT_LEN_RANGE[0], Math.min(INCIDENT_LEN_RANGE[1],
      INCIDENT_LEN_M * Math.exp(INCIDENT_LEN_K * normal())));
    const peak = INCIDENT_MIN_M + INCIDENT_PEAK_M * Math.exp(INCIDENT_PEAK_K * normal());
    events.push({ from: spot - length / 2, length, peak: draw() < 0.5 ? -peak : peak });
  }
  return (dist) => {
    let sum = 0;
    for (const event of events) {
      const along = (dist - event.from) / event.length;
      if (along > 0 && along < 1) sum += event.peak * Math.sin(Math.PI * along) ** 2;
    }
    return sum;
  };
}
