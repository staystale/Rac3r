// world/morestones.ts - SMALL STONES ON OFF-ROAD GROUND (owner 12-12: "make small
// stones standard on every level, movable ... only off-road on highways and not on racetracks, only
// on off-road or rally stages"): the rally stages and the Dakar stages that have fewer loose stones
// than the WRC stages get small loose stones beside the road (cones/stones.ts: the pebble, the rock
// and the small boulder of Spikes Peak, shoved when hit, asleep when untouched). One post-pass of
// every level (world/load.ts finishLevel); the highways' verge patches are highway/vergestones.ts.
// Seeded by the level's id: the same stones every visit. Never on the road, never closer to its
// edge than the fair-stone rule allows (world/levels/spikesdress.ts keepBigStonesOff), never on a
// solid, a barrier, a prop, a loose object, water, a Dakar gate, village, well or landmark, nor
// within START_CLEAR_M of the start or FINISH_CLEAR_M of the finish.
import { lcg } from '../core/random.ts';
import { FIX } from '../core/fixes.ts';
import { catOf, menuCatOf } from './levels/category.ts';
import { keepBigStonesOff, rollStoneKind } from './levels/spikesdress.ts';
import { querySubtrack } from './tyrewall.ts';
import type { Barrier, Cone, Level, Solid, Subtrack } from './types.ts';

/**
 * Loose stones a km of stage road carries: the middle of the WRC stages, small rocks as
 * stones (Ouninpohja 145, Sardinia 146, Safari 172, Acropolis 183 per km; Spikes Peak
 * 167, Col de Turini 122).
 */
export const STONES_PER_KM = 150;
/**
 * ?stones2: loose stones a km on every off-road stage, thin or not (the WRC stages were 136-183
 * and so left alone by the 0.6 rule), and how strongly they lie toward the road's edge (the
 * band's draw is raised to this power: 1.8 puts half of them in the nearest 4 m of 14).
 */
export const STONES2_PER_KM = 300;
const EDGE_POWER = 1.8;
/** a level already this share of STONES_PER_KM thick is left alone (Turini 0.81, Dakar 0.27). */
const THIN_BELOW = 0.6;
/** the most stones one level is given; the tries a stone gets to find a free spot. */
const MAX_ADDED = 800, TRIES = 10;
/** m: the road's start and finish keep this clear (the grid, the gantries, the service park). */
const START_CLEAR_M = 40, FINISH_CLEAR_M = 40;
/** m past the road's edge the stones start, and the band they lie in: a road and a hidden route. */
const EDGE_GAP_M = 1.2, BAND_M = 14, HIDDEN_GAP_M = 3, HIDDEN_BAND_M = 40;
/** m a stone keeps from a loose object, from a prop, from a solid's side, from a barrier. */
const CONE_GAP_M = 1, PROP_GAP_M = 0.8, SOLID_GAP_M = 0.7, BARRIER_GAP_M = 1.2;
/** the landmarks of a Dakar stage a stone keeps off (with m round them), and the gate's reach. */
const KEEP_OFF_KINDS = new Set(['village', 'well', 'camp', 'finish', 'oasis', 'butte', 'hoodoo',
  'arch']);
const GATE_REACH_M = 17, GATE_SPACING_M = 12;
/** m: a blocker this big or smaller goes in the grid (cells of GRID_CELL_M), else a plain list. */
const GRID_MAX_R_M = 4, GRID_CELL_M = 8;

interface Blocker { x: number; y: number; r: number }

/** Where a stone may not lie: small blockers in a grid, big ones in a list. */
class Blockers {
  private cells = new Map<number, Blocker[]>();
  private big: Blocker[] = [];
  /**
   * Adds a round keep-out.
   * @param x world x, m
   * @param y world y, m
   * @param radius radius, m
   */
  add(x: number, y: number, radius: number): void {
    const blocker = { x, y, r: radius };
    if (radius > GRID_MAX_R_M) {
      this.big.push(blocker);
      return;
    }
    const key = this.key(Math.floor(x / GRID_CELL_M), Math.floor(y / GRID_CELL_M));
    const cell = this.cells.get(key);
    if (cell) cell.push(blocker); else this.cells.set(key, [blocker]);
  }

  /**
   * Whether a spot is inside a keep-out.
   * @param x world x, m
   * @param y world y, m
   * @returns it is
   */
  hits(x: number, y: number): boolean {
    for (const blocker of this.big) {
      if (Math.hypot(blocker.x - x, blocker.y - y) < blocker.r) return true;
    }
    const cellX = Math.floor(x / GRID_CELL_M), cellY = Math.floor(y / GRID_CELL_M);
    for (let gridX = cellX - 1; gridX <= cellX + 1; gridX++) {
      for (let gridY = cellY - 1; gridY <= cellY + 1; gridY++) {
        for (const blocker of this.cells.get(this.key(gridX, gridY)) || []) {
          if (Math.hypot(blocker.x - x, blocker.y - y) < blocker.r) return true;
        }
      }
    }
    return false;
  }

  private key(cellX: number, cellY: number): number {
    return cellX * 100003 + cellY;
  }
}

/**
 * Whether a spot is inside a solid box (grown by SOLID_GAP_M).
 * @param solid the box
 * @param x world x, m
 * @param y world y, m
 * @param gapM m the box is grown by
 * @returns it is
 */
function insideSolid(solid: Solid, x: number, y: number, gapM = SOLID_GAP_M): boolean {
  const deltaX = x - solid.x, deltaY = y - solid.y, reach = (solid.r || 0) + gapM;
  if (deltaX * deltaX + deltaY * deltaY > reach * reach) return false;
  const cosRot = Math.cos(-solid.rot), sinRot = Math.sin(-solid.rot);
  return Math.abs(deltaX * cosRot - deltaY * sinRot) < solid.w / 2 + gapM
    && Math.abs(deltaX * sinRot + deltaY * cosRot) < solid.h / 2 + gapM;
}

/**
 * Whether a spot is within BARRIER_GAP_M of a barrier's line.
 * @param barriers the barriers to look at
 * @param x world x, m
 * @param y world y, m
 * @returns it is
 */
export function nearBarrier(barriers: Barrier[], x: number, y: number): boolean {
  for (const barrier of barriers) {
    const pts = barrier.pts;
    for (let idx = 1; idx < pts.length; idx++) {
      const startX = pts[idx - 1][0], startY = pts[idx - 1][1];
      const lineX = pts[idx][0] - startX, lineY = pts[idx][1] - startY;
      const lengthSq = lineX * lineX + lineY * lineY;
      const along = lengthSq > 0 ? Math.max(0, Math.min(1,
        ((x - startX) * lineX + (y - startY) * lineY) / lengthSq)) : 0;
      if (Math.hypot(x - startX - lineX * along, y - startY - lineY * along) < BARRIER_GAP_M) {
        return true;
      }
    }
  }
  return false;
}

/**
 * The keep-outs of what already stands on the level: loose objects, props, water, and a Dakar
 * stage's gates and landmarks.
 * @param level the level
 * @returns them
 */
function blockersOf(level: Level): Blockers {
  const blockers = new Blockers();
  for (const cone of level.cones || []) blockers.add(cone.x, cone.y, CONE_GAP_M);
  for (const prop of level.props || []) {
    blockers.add(prop.x, prop.y, PROP_GAP_M + Math.min(3, (prop.s || 1) * 0.25));
  }
  for (const cover of level.covers || []) {
    if (cover.water) blockers.add(cover.x, cover.y, Math.max(cover.w, cover.h) / 2 + 1);
  }
  for (const gate of level.dakar ? level.dakar.gates : []) {
    for (let off = -gate.half; off <= gate.half; off += GATE_SPACING_M) {
      blockers.add(gate.x - Math.sin(gate.heading) * off, gate.y + Math.cos(gate.heading) * off,
        GATE_REACH_M);
    }
  }
  for (const mark of level.dakar ? level.dakar.landmarks : []) {
    if (KEEP_OFF_KINDS.has(mark.kind)) blockers.add(mark.x, mark.y, mark.size * 0.5 + 4);
  }
  return blockers;
}

/**
 * Whether a level is stone ground: a rally stage or a Dakar stage, not a hill climb on tarmac
 * (the circuits, ovals, rallycross and test grounds are none of them).
 * @param level the level
 * @returns it is
 */
export function isStoneGround(level: Level): boolean {
  if (!level.subtrack || !level.stage || catOf(level) !== 'rally') return false;
  if (menuCatOf(level) !== 'hillclimb') return true;
  // (?stones2: a hill climb on loose ground is off-road too; a tarmac one never)
  return FIX.stones2 && !level.subtrack.sectorAt(0).surface.hard;
}

/**
 * The seed of a level's stones, from its id.
 * @param levelId the level id
 * @returns a nonzero 32-bit seed
 */
function seedOf(levelId: string): number {
  let seed = 0x57a0e5;
  for (let idx = 0; idx < levelId.length; idx++) {
    seed = Math.imul(seed ^ levelId.charCodeAt(idx), 16777619);
  }
  return (seed >>> 0) || 1;
}

/** One level's laying: the road, its stones' ground and the keep-outs. */
interface Laying { level: Level; sub: Subtrack; blockers: Blockers; gapM: number; bandM: number }

/**
 * Whether a stone may lie at a spot.
 * @param laying the laying
 * @param x world x, m
 * @param y world y, m
 * @returns it may
 */
function isFree(laying: Laying, x: number, y: number): boolean {
  const { level, sub, blockers, gapM } = laying;
  if (querySubtrack(sub, x, y).dist <= sub.width / 2 + gapM) return false;
  if (blockers.hits(x, y) || nearBarrier(level.barriers || [], x, y)) return false;
  return !(level.solids || []).some((solid) => insideSolid(solid, x, y));
}

/**
 * Lays the stones along the road.
 * @param laying the laying
 * @param perMetre the stones a metre of road puts on each side
 * @returns the stones
 */
function layStones(laying: Laying, perMetre: number, maxAdded = MAX_ADDED): Cone[] {
  const { level, sub, gapM, bandM } = laying, half = sub.width / 2;
  const endDist = level.stage!.finish - FINISH_CLEAR_M, rand = lcg(seedOf(level.id));
  const stones: Cone[] = [];
  let prevDist = 0;
  for (const point of sub.pts) {
    const spacing = point.dist - prevDist;
    prevDist = point.dist;
    if (point.dist < START_CLEAR_M || point.dist > endDist || stones.length >= maxAdded) continue;
    for (const side of [-1, 1]) {
      if (rand() >= Math.min(0.95, perMetre * spacing)) continue;
      // (a spot that is taken is tried again: the verge is busy on a dressed stage)
      for (let attempt = 0; attempt < TRIES; attempt++) {
        const reach = FIX.stones2 ? rand() ** EDGE_POWER : rand();
        const off = side * (half + gapM + reach * bandM);
        const x = point.x + point.nx * off, y = point.y + point.ny * off;
        const kind = rollStoneKind(rand), rot = rand() * Math.PI * 2;
        if (!isFree(laying, x, y)) continue;
        stones.push({ kind, x, y, rot });
        break;
      }
    }
  }
  return keepBigStonesOff(stones, sub);
}

/**
 * Adds small loose stones to a stage that has fewer than the WRC stages (STONES_PER_KM a km): the
 * rally stages and the Dakar stages.
 * @param level the level (its cones grow)
 * @returns how many stones were added
 */
export function addSmallStones(level: Level): number {
  const sub = level.subtrack;
  if (!sub || !isStoneGround(level)) return 0;
  const stageKm = level.stage!.finish / 1000;
  const have = (level.cones || []).filter((cone) => /^stone/.test(cone.kind || '')).length;
  const target = FIX.stones2 ? STONES2_PER_KM : STONES_PER_KM;
  const need = target - have / stageKm;
  if (stageKm <= 0 || need <= 0) return 0;
  if (!FIX.stones2 && have / stageKm >= THIN_BELOW * STONES_PER_KM) return 0;
  const hidden = !!sub.hidden;
  const laying: Laying = { level, sub, blockers: blockersOf(level),
    gapM: hidden ? HIDDEN_GAP_M : EDGE_GAP_M, bandM: hidden ? HIDDEN_BAND_M : BAND_M };
  // (both sides, so each side takes half the per-metre rate)
  const stones = layStones(laying, need / 2000,
    FIX.stones2 ? Math.ceil(need * stageKm) : MAX_ADDED);
  level.cones = [...(level.cones || []), ...stones];
  return stones.length;
}

/** m: the nearest free spot for a stone out of a solid is looked for out to this. */
const MOVE_REACH_M = 8;
/** m between two rings of the search, and the spots tried on a ring. */
const MOVE_RING_M = 0.5, MOVE_SPOTS = 16;

/**
 * The nearest spot to a place that a stone may lie on, by the rules of the stones
 * laid by this file (off the road by the fair gap, clear of blockers, barriers and solids).
 * @param laying the laying
 * @param x world x, m
 * @param y world y, m
 * @returns the spot, or null when none is within MOVE_REACH_M
 */
function nearestFreeSpot(laying: Laying, x: number, y: number): { x: number; y: number } | null {
  for (let ring = MOVE_RING_M; ring <= MOVE_REACH_M; ring += MOVE_RING_M) {
    for (let spot = 0; spot < MOVE_SPOTS; spot++) {
      const angle = spot / MOVE_SPOTS * Math.PI * 2;
      const tryX = x + Math.cos(angle) * ring, tryY = y + Math.sin(angle) * ring;
      if (isFree(laying, tryX, tryY)) return { x: tryX, y: tryY };
    }
  }
  return null;
}

/**
 * Moves every loose stone that lies inside a solid prop (a tree, a board, a big rock)
 * to the nearest free spot, or drops it when there is none: the stones of the WRC stages and
 * Spikes Peak are laid by dressing that does not know the other dressing's props.
 * @param level the level (its cones change)
 * @returns how many stones were moved, and how many dropped
 */
export function moveStonesOffSolids(level: Level): { moved: number; dropped: number } {
  const sub = level.subtrack, solids = level.solids || [];
  const none = { moved: 0, dropped: 0 };
  if (!sub || !solids.length) return none;
  const isIn = (cone: Cone) => /^stone/.test(cone.kind || '')
    && solids.some((solid) => insideSolid(solid, cone.x, cone.y, 0));
  const stuck = (level.cones || []).filter(isIn);
  if (!stuck.length) return none;
  level.cones = (level.cones || []).filter((cone) => !stuck.includes(cone));
  const laying: Laying = { level, sub, blockers: blockersOf(level), gapM: EDGE_GAP_M, bandM: 0 };
  let moved = 0;
  for (const stone of stuck) {
    const spot = nearestFreeSpot(laying, stone.x, stone.y);
    if (!spot) continue;
    moved++;
    laying.blockers.add(spot.x, spot.y, CONE_GAP_M);
    level.cones.push({ ...stone, x: spot.x, y: spot.y });
  }
  return { moved, dropped: stuck.length - moved };
}
