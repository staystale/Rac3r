// zones.js - the ZONES section.
import { blockAt } from "./fieldblocks.ts";
import { insideBanded } from "./polybands.ts";
import { gridKey } from "../core/pointgrid.ts";
import { LEVEL } from "./state.ts";
import { SURFACES } from "./surfaces.ts";
import type { Lane, Point, Subtrack, SubtrackHit, Surface, Zone } from "./types.ts";
import { querySubtrackInto } from "./tyrewall.ts";
import { FIX } from "../core/fixes.ts";

// ---------------------------------------------------------------------------------------------
// ZONES — every patch of surface on the floor, as ONE mechanism. A zone is a centred rectangle with
// a surface on it; first hit wins, and anything uncovered is the level's base surface. The lab's
// four quadrants and its low-friction panels are now the same kind of object with different
// numbers, which is what lets a second level lay its surfaces out completely differently for free.
//
// `boxed` only affects DRAWING — a rim and a painted name, for a test panel you are meant to aim
// at.
// m of tarmac round a rounded test pad (drawn by render.ts drawZones)
export const PAD_APRON = 1.2;
// |dx|, |dy| from the centre inside a rectangle of half-size hw x hh with corner radius R
function inRoundRect(dx: number, dy: number, halfW: number, halfH: number,
  radius: number): boolean {
  if (dx > halfW || dy > halfH) return false;
  const insetX = dx - (halfW - radius), insetY = dy - (halfH - radius);
  return insetX <= 0 || insetY <= 0 || insetX * insetX + insetY * insetY <= radius * radius;
}
// LANES (Thruston pit lane): LEVEL.lanes [{ pts: [[x,y]...] open polyline, width,
// surface }] — a ribbon of one surface along a path, for pit lanes and access roads. Drawn by
// render.ts drawLanes from the same pts and width.
// m: a lane's segment grid cell. laneAt looks only at the segments filed in the point's cell: a
// venue's lanes are resampled every 2 m (Castle Kum's ring road 600 points, its box most of the
// map) and every lookup inside a box walked all of them (6.7 % of a lap's profile there).
const LANE_CELL_M = 8;
/** A lane's segments filed by grid cell over its box (built on first use, as _segs). */
interface LaneGrid { cols: number; cells: (number[] | undefined)[] }
// keyed on the lane's segment list: the highway clears a lane's _segs when a cut moves its points
// (highway/cuts.ts, extras.ts), and the grid is built again with them
const LANE_GRIDS = new WeakMap<object, LaneGrid>();

/**
 * A lane's segment grid: each cell lists, in order, every segment whose box padded by half the
 * lane's width meets the cell - every segment a point in the cell can be within half the width
 * of, so laneAt answers exactly as when it walked them all.
 * @param lane the lane (its _segs and _bb built)
 * @returns the grid
 */
function laneGrid(lane: Lane): LaneGrid {
  const known = LANE_GRIDS.get(lane._segs!);
  if (known) return known;
  const box = lane._bb!, pad = lane.width / 2 + 1e-6;
  const cols = Math.floor((box[2] - box[0]) / LANE_CELL_M) + 1;
  const cells: (number[] | undefined)[] = [];
  const cellOf = (value: number, origin: number) => Math.floor((value - origin) / LANE_CELL_M);
  lane._segs!.forEach((seg, index) => {
    const endX = seg.ax + seg.dx, endY = seg.ay + seg.dy;
    const col0 = Math.max(0, cellOf(Math.min(seg.ax, endX) - pad, box[0]));
    const col1 = Math.min(cols - 1, cellOf(Math.max(seg.ax, endX) + pad, box[0]));
    const row0 = Math.max(0, cellOf(Math.min(seg.ay, endY) - pad, box[1]));
    const row1 = cellOf(Math.max(seg.ay, endY) + pad, box[1]);
    for (let row = row0; row <= row1; row++)
      for (let col = col0; col <= col1; col++) (cells[row * cols + col] ||= []).push(index);
  });
  const grid = { cols, cells };
  LANE_GRIDS.set(lane._segs!, grid);
  return grid;
}

/**
 * A lane's box (its line's, padded by half its width), its segments built with it on first use.
 * @param lane the lane
 * @returns min x, min y, max x, max y, m
 */
function laneBoxOf(lane: Lane): [number, number, number, number] {
  if (!lane._segs) {
    lane._segs = []; let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < lane.pts.length - 1; i++) {
      const [startX, startY] = lane.pts[i], [endX, endY] = lane.pts[i + 1], dx = endX - startX,
        dy = endY - startY;
      lane._segs.push({ ax: startX, ay: startY, dx, dy, l2: dx * dx + dy * dy || 1e-6 });
      minX = Math.min(minX, startX, endX);
      minY = Math.min(minY, startY, endY);
      maxX = Math.max(maxX, startX, endX);
      maxY = Math.max(maxY, startY, endY);
    }
    const halfWidth = lane.width / 2;
    lane._bb = [minX - halfWidth, minY - halfWidth, maxX + halfWidth, maxY + halfWidth];
  }
  return lane._bb!;
}

// a level's lanes filed by the cells their boxes meet, in the list's order (made
// again when the list's length changes; not on the endless road, whose lanes move); m a cell
const LANE_SETS = new WeakMap<Lane[], { length: number; cells: Map<number, Lane[]> }>();
const LANE_SET_CELL_M = 32;
const NO_LANES: Lane[] = [];

/**
 * The lanes whose boxes meet the cell a point is in, in the list's order - every
 * lane whose box holds the point, so laneAt's first hit is the same.
 * @param list the level's lanes
 * @param x world x
 * @param y world y
 * @returns those lanes
 */
function lanesNear(list: Lane[], x: number, y: number): Lane[] {
  let known = LANE_SETS.get(list);
  if (!known || known.length !== list.length) {
    const cells = new Map<number, Lane[]>();
    for (const lane of list) {
      const [minX, minY, maxX, maxY] = laneBoxOf(lane);
      for (let col = Math.floor(minX / LANE_SET_CELL_M); col <= Math.floor(maxX / LANE_SET_CELL_M);
        col++) {
        for (let row = Math.floor(minY / LANE_SET_CELL_M);
          row <= Math.floor(maxY / LANE_SET_CELL_M); row++) {
          const key = gridKey(col, row), cell = cells.get(key);
          if (cell) cell.push(lane);
          else cells.set(key, [lane]);
        }
      }
    }
    known = { length: list.length, cells };
    LANE_SETS.set(list, known);
  }
  return known.cells.get(gridKey(Math.floor(x / LANE_SET_CELL_M),
    Math.floor(y / LANE_SET_CELL_M))) || NO_LANES;
}

/**
 * The surface of the first lane a point lies on (within half its width of its line).
 * @param x world x
 * @param y world y
 * @returns the lane's surface, or null off every lane
 */
export function laneAt(x: number, y: number): Surface | null {
  const list = LEVEL.lanes;
  if (!list) return null;
  for (const lane of !LEVEL.endless ? lanesNear(list, x, y) : list) {
    const box = laneBoxOf(lane);
    if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) continue;
    const halfWidthSq = (lane.width / 2) ** 2, grid = laneGrid(lane);
    const cell = grid.cells[Math.floor((y - box[1]) / LANE_CELL_M) * grid.cols
      + Math.floor((x - box[0]) / LANE_CELL_M)];
    if (!cell) continue;
    for (const index of cell) {
      const seg = lane._segs![index];
      let frac = ((x - seg.ax) * seg.dx + (y - seg.ay) * seg.dy) / seg.l2;
      frac = frac < 0 ? 0 : frac > 1 ? 1 : frac;
      const perpX = x - seg.ax - seg.dx * frac, perpY = y - seg.ay - seg.dy * frac;
      if (perpX * perpX + perpY * perpY <= halfWidthSq) return lane.surface;
    }
  }
  return null;
}
// subtrackSurfaceAt's subtrack hit, reused (no allocation per lookup)
const SURFACE_HIT: SubtrackHit = { dist: Infinity, side: 'left', trackDist: 0, seg: null };
/**
 * The surface of the road ribbon (sector texturing) or its curved kerbs at a point.
 * @param subtrack the level's subtrack (with sectors)
 * @param x world x
 * @param y world y
 * @returns the ribbon / kerb surface, or null when the point is off both
 */
function subtrackSurfaceAt(subtrack: Subtrack, x: number, y: number): Surface | null {
  const hit = querySubtrackInto(subtrack, x, y, SURFACE_HIT);
  const halfW = subtrack.width / 2;
  if (hit.dist <= halfW) {
    const sec = subtrack.sectorAt ? subtrack.sectorAt(hit.trackDist) : null;
    return (sec && sec.surface) ? sec.surface : SURFACES.tarmac;
  }
  // Check curved kerbs on corner apexes and exits
  if (subtrack.curvedKerbs) {
    for (let i = 0; i < subtrack.curvedKerbs.length; i++) {
      const kerb = subtrack.curvedKerbs[i];
      if (kerb.side === hit.side && hit.trackDist >= kerb.startDist
        && hit.trackDist <= kerb.endDist) {
        if (hit.dist <= halfW + (kerb.width || 2.4)) return SURFACES.kerb;
      }
    }
  }
  return null;
}
/**
 * The surface a single zone gives a point (rounded pad + apron, rotated zone or plain rectangle).
 * @param zone the zone
 * @param x world x
 * @param y world y
 * @returns the zone's surface (or the pad apron's tarmac), or null when the point misses it
 */
/**
 * Whether a point lies inside a polygon (even-odd rule).
 * @param poly the outline's points
 * @param x world x
 * @param y world y
 * @returns true inside
 */
export function insidePolygon(poly: Point[], x: number, y: number): boolean {
  // (a big outline reads only the edges that can cross the point's row)
  const banded = insideBanded(poly, x, y);
  if (banded !== null) return banded;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [thisX, thisY] = poly[i], [prevX, prevY] = poly[j];
    if ((thisY > y) !== (prevY > y)
      && x < (prevX - thisX) * (y - thisY) / (prevY - thisY) + thisX) inside = !inside;
  }
  return inside;
}

/**
 * The surface a zone with a real outline gives a point: its bounding box first, then the outline.
 * @param zone the zone (with poly)
 * @param x world x
 * @param y world y
 * @returns the zone's surface, or null when the point misses it
 */
function outlineSurfaceAt(zone: Zone, x: number, y: number): Surface | null {
  if (Math.abs(x - zone.x) > zone.w / 2 || Math.abs(y - zone.y) > zone.h / 2) return null;
  return insidePolygon(zone.poly!, x, y) ? zone.surface : null;
}

function zoneSurfaceAt(zone: Zone, x: number, y: number): Surface | null {
  if (zone.poly) return outlineSurfaceAt(zone, x, y);
  if (zone.rounded) {
    // ROUNDED PADS, exactly as render.ts drawZones draws them: corner radius min(5, 0.15 w) and a
    // PAD_APRON of tarmac round the outside. MEASURED BUG, (tools/visualcheck.mjs):
    // physics was the plain rectangle, so the drawn tarmac apron drove as grass and the
    // rounded-off corners drove as the pad's surface.
    const dx = Math.abs(x - zone.x), dy = Math.abs(y - zone.y),
      radius = Math.min(5, zone.w * 0.15);
    if (inRoundRect(dx, dy, zone.w / 2, zone.h / 2, radius)) return zone.surface;
    if (inRoundRect(dx, dy, zone.w / 2 + PAD_APRON, zone.h / 2 + PAD_APRON,
      radius + PAD_APRON)) return SURFACES.tarmac;
    return null;
  }
  if (zone.rot) {
    // ROTATED zone (Thruston's diagonal airfield runways, traced from the real map).
    // Cheap reject + cached trig (
    // the highway's fields put ~80 rotated zones in the window, tested for every wheel off the
    // road)
    const dx = x - zone.x, dy = y - zone.y;
    if (zone._r === undefined) {
      zone._r = Math.hypot(zone.w, zone.h) / 2;
      zone._co = Math.cos(zone.rot);
      zone._si = Math.sin(zone.rot);
    }
    if (dx * dx + dy * dy > zone._r * zone._r) return null;
    const cosRot = zone._co!, sinRot = zone._si!;   // set just above
    const localU = dx * cosRot + dy * sinRot, localV = -dx * sinRot + dy * cosRot;
    if (Math.abs(localU) > zone.w / 2 || Math.abs(localV) > zone.h / 2) return null;
    if (!zone.blocks) return zone.surface;
    // a ploughed field drying in blocks (fieldblocks.ts)
    const block = blockAt(zone.blocks, localU, localV);
    return block ? block.surface : zone.surface;
  }
  if (Math.abs(x - zone.x) <= zone.w / 2 && Math.abs(
    y - zone.y) <= zone.h / 2) return zone.surface;
  return null;
}
export function zoneAt(x: number, y: number): Surface {
  // 1. The road ribbon (sector surfaces) and its curved kerbs. A road with no sectors is tarmac,
  // as render/road.ts draws it: the physics must drive what the player sees (a sector-less road
  // drove as the level's base, grass, under a tarmac picture).
  if (LEVEL.subtrack) {
    const trackSurface = subtrackSurfaceAt(LEVEL.subtrack, x, y);
    if (trackSurface) return trackSurface;
  }

  // 1b. LANES (pit lanes, access roads): the track wins where they overlap (render draws lanes
  // UNDER the ribbon to match)
  const laneSurface = laneAt(x, y);
  if (laneSurface) return laneSurface;

  // 2. Dedicated proving ground test pads (Wet, Ice, Snow, Mud, Gravel)
  return (FIX.wheelcache ? zonesNear(LEVEL.zones, x, y) : scanZones(LEVEL.zones, x, y))
    ?? LEVEL.base!;   // every level sets base
}
/**
 * The first zone's surface at a point, every zone in turn (the old lookup, kept as the reference).
 * @param z the level's zones
 * @param x world x
 * @param y world y
 * @returns the surface, or null off every zone
 */
export function scanZones(z: Zone[], x: number, y: number): Surface | null {
  for (let i = 0; i < z.length; i++) {
    const zoneSurface = zoneSurfaceAt(z[i], x, y);
    if (zoneSurface) return zoneSurface;
  }
  return null;
}

// ?wheelcache: the highway lays ~80 rotated fields in its window and every wheel off the road
// tested them all. The zones are filed by grid cell over their reach (a bounding box no point of
// the zone can be outside), a cell's list in the zones' own order, built when the cell is first
// asked: the same zone answers first, so the answer is the scan's, bit for bit.
const ZONE_CELL_M = 16, MOST_ZONE_CELLS = 5000, REACH_HAIR = 1e-6;
// (a level with this few zones is asked of them all: the index would cost more than it saves)
const FEWEST_INDEXED = 24;
/** The level's zones filed by cell, with the box each cell range was made from. */
interface ZoneIndex { list: Zone[]; length: number; version: number; first?: Zone; middle?: Zone;
  last?: Zone; reach: Float64Array; cells: Map<number, Zone[]> }
let zoneIndex: ZoneIndex | null = null;
// bumped by whoever takes zones out of the list or changes one in place (the highway's rebuild and
// the field clearing, which keep the array): a push changes its length, which is seen
let zoneVersion = 0;

/** Tells the zone index the list was changed other than by adding zones (?wheelcache). */
export function zonesChanged(): void {
  zoneVersion++;
}

/**
 * The half sizes (m) of a box round a zone's centre that holds every point it can answer for.
 * @param zone the zone
 * @returns half width and half height
 */
function zoneReach(zone: Zone): [number, number] {
  if (zone.poly) return [zone.w / 2, zone.h / 2];
  if (zone.rounded) return [zone.w / 2 + PAD_APRON, zone.h / 2 + PAD_APRON];
  if (zone.rot) { const radius = Math.hypot(zone.w, zone.h) / 2; return [radius, radius]; }
  return [zone.w / 2, zone.h / 2];
}

/** @returns the index of these zones, made again when the list is not the one it was made from */
function indexOfZones(list: Zone[]): ZoneIndex {
  const length = list.length, middle = list[length >> 1], last = list[length - 1];
  const old = zoneIndex;
  if (old && old.list === list && old.length === length && old.version === zoneVersion
    && old.first === list[0]
    && old.middle === middle && old.last === last) return old;
  const reach = new Float64Array(length * 4);
  for (let i = 0; i < length; i++) {
    const zone = list[i], [halfW, halfH] = zoneReach(zone);
    // (a hair wider than the box, so a point on its very edge is never left out by rounding)
    reach[i * 4] = zone.x - halfW - REACH_HAIR; reach[i * 4 + 1] = zone.y - halfH - REACH_HAIR;
    reach[i * 4 + 2] = zone.x + halfW + REACH_HAIR; reach[i * 4 + 3] = zone.y + halfH + REACH_HAIR;
  }
  zoneIndex = { list, length, version: zoneVersion, first: list[0], middle, last, reach,
    cells: new Map() };
  return zoneIndex;
}

/**
 * The first zone's surface at a point, by the cell's own short list.
 * @param list the level's zones
 * @param x world x
 * @param y world y
 * @returns the surface, or null off every zone (scanZones' answer)
 */
function zonesNear(list: Zone[], x: number, y: number): Surface | null {
  // (a place that is not a number, or far past anything filed, is asked of every zone as before)
  if (list.length < FEWEST_INDEXED || !Number.isFinite(x + y) || Math.abs(x) > 5e6
    || Math.abs(y) > 5e6) {
    return scanZones(list, x, y);
  }
  const index = indexOfZones(list);
  const col = Math.floor(x / ZONE_CELL_M), row = Math.floor(y / ZONE_CELL_M);
  const key = gridKey(col, row);
  let near = index.cells.get(key);
  if (!near) {
    if (index.cells.size > MOST_ZONE_CELLS) index.cells.clear();
    near = [];
    const west = col * ZONE_CELL_M, north = row * ZONE_CELL_M;
    for (let i = 0; i < index.length; i++) {
      const box = index.reach;
      if (box[i * 4] <= west + ZONE_CELL_M && box[i * 4 + 2] >= west
        && box[i * 4 + 1] <= north + ZONE_CELL_M && box[i * 4 + 3] >= north) near.push(list[i]);
    }
    index.cells.set(key, near);
  }
  return scanZones(near, x, y);
}
// the surface a zone gives at a point, or null outside it (the countryside's fields:
// world/countryground.ts)
export { zoneSurfaceAt as surfaceInZone };
