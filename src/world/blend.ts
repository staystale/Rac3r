import { FLOOR, FX0, FX1, FY0, FY1, KERB_W, edgeOut } from "./bounds.ts";
import { SURFACES } from "./surfaces.ts";
import type { SurfaceId } from "./surfaces.ts";
import { zoneAt } from "./zones.ts";
import { COVER_IDS } from "./wear.ts";
import { querySubtrack } from "./tyrewall.ts";
import type {
  CoverId, Level, Patch, Surface, Inclusions, InclusionCover, Sector, Subtrack, Zone,
} from "./types.ts";
type Rng = () => number;
// =============================================================================================
// SURFACE BLENDING AT CHANGE POINTS (requirement: sections of surfaces should rarely come to abrupt
// changes — a blend area where random patches of the under layer show through and the top layer
// drags over; semi random, greater at the point of blend and lower away from it, so we get a
// natural gradient). Generated as PATCHES (the same mechanism as the Grass Track's spots — real
// ground: grip, wear, graphics):
//   (a) TRACK SECTOR changes: each side's surface scattered into the other along the road,
//       triangular density peaking at the change point and reaching zero BLEND_W metres away.
//   (b) LOOSE ROAD EDGES (dirt, gravel, grass, mud, sand, snow sectors): the road surface drags
//       out onto the verge and the verge creeps onto the road. Hard (tarmac-family) edges stay
//       crisp, as in reality.
//   (c) NATURAL ZONE EDGES (not the boxed / rounded test pads, which are deliberate man-made
//       panels).
// Kerbs always win (layersAt), so no patch ever covers a kerb. Covers (puddles / snow / ice) are
// not blended yet. FIXED PER LEVEL: a seeded RNG (from the level id), so a level looks the same
// every load — except levels that re-randomise (the Grass Track), whose blend is rolled again with
// the layout.
export const BLEND_W = 6;          // m from the change point to where the blend fades out
// User, (after seeing it): "smaller random patches, and only LOOSE surfaces should move
// to hard surfaces". So patches are 0.4-1.4 m (were 1-3.2 m), twice as many to keep the coverage,
// and a HARD surface (tarmac family, lab floor, wet tarmac) never scatters onto anything — loose
// ground drags onto hard ground, never the reverse.
export const BLEND_DENSITY = 1.4;  // patches per metre of boundary at the change point
export function seededRng(str: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) hash = Math.imul(hash ^ str.charCodeAt(i), 16777619);
  return () => {
    hash += 0x6D2B79F5;
    let mix = hash;
    mix = Math.imul(mix ^ (mix >>> 15), mix | 1);
    mix ^= mix + Math.imul(mix ^ (mix >>> 7), mix | 61);
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
}
// 0..1, dense near 0: the "greater at the point of blend" falloff
export const tri = (rng: Rng): number => rng() * rng();
// SQUARES, not circles (requirement: make the surface and transitions squares too, no circles):
// every blend patch is an axis-aligned square of 0.5, 1.0 or
// 1.5 m on a half-metre world grid.
const SQ_GRID = 0.5;
const snapG = (value: number): number => Math.round(value / SQ_GRID) * SQ_GRID;
export function blendPatch(rng: Rng, x: number, y: number, surface: Surface): Patch {
  const size = SQ_GRID * (1 + Math.floor(rng() * 3));
  return { x: snapG(x), y: snapG(y), w: size, h: size, sq: true, surface, blend: true };
}
// buildBlend notes (kept out of the function body to respect the 80-line limit):
// pointAt: INTERPOLATED between samples. MEASURED (tools/blendcheck): snapping to the ~4 m sample
//   spacing clumped the patches into 4 m steps — 89 / 1 / 25 / 70 per metre from the change point
//   instead of a smooth falloff.
// (a) sector change points: `signed` is the signed distance from the change point.
// (b) loose road edges: 1 m steps (was 2 m before patches got smaller). CLEANER SIDES (user,
//   "sides of tracks should be a cleaner transition, like real life"): only a thin,
//   sparse fringe of the road material at the edge — was 55% per metre out to ~5 m, plus the verge
//   creeping onto the road (removed).
//   The `rng < 0.18` branch: the road drags a little onto the verge.
// (c) natural zone edges: 1 m steps (was 2 m before patches got smaller). (S-B) a zone laid in a
//   level's EXTENSION (z.ext: beyond the original square) blends there; every other zone keeps the
//   square rule, so the old lab's blend is bit-identical (tools/_labcheck.mjs). `sides`: outward,
//   the zone drags out; inward, the neighbour creeps in. The final filter: only loose surfaces
//   travel (user).
/** A point on the subtrack centreline: position, left normal and heading. */
interface BlendPoint { x: number; y: number; nx: number; ny: number; heading: number }
/**
 * The interpolated centreline point at a distance along the subtrack (wraps).
 * @param subtrack the subtrack
 * @param dist distance along the track (metres)
 * @returns position, normal and heading there
 */
function blendPointAt(subtrack: Subtrack, dist: number): BlendPoint {
  const pts = subtrack.pts, total = subtrack.totalDist;
  dist = ((dist % total) + total) % total;
  let i = 0;
  while (i < pts.length - 1 && pts[i + 1].dist <= dist) i++;
  const from = pts[i], next = pts[(i + 1) % pts.length],
    seg = (next.dist > from.dist ? next.dist : total) - from.dist,
    frac = seg > 0 ? (dist - from.dist) / seg : 0;
  return { x: from.x + (next.x - from.x) * frac, y: from.y + (next.y - from.y) * frac,
    nx: from.nx, ny: from.ny, heading: from.heading };
}
/**
 * Is a point within `pad` metres of the road edge (inside the road when pad is negative)?
 * @param subtrack the level's subtrack, if any
 * @param x world x
 * @param y world y
 * @param pad extra metres beyond the half width
 * @returns true when on the road (falsy when there is no subtrack)
 */
function isBlendOnRoad(subtrack: Subtrack | undefined, x: number, y: number, pad: number) {
  return subtrack && querySubtrack(subtrack, x, y).dist < subtrack.width / 2 + pad;
}
/**
 * Is a point just inside a boxed / rounded test pad?
 * @param level the level
 * @param x world x
 * @param y world y
 * @returns true when in a pad
 */
function isBlendInPad(level: Level, x: number, y: number): boolean {
  return level.zones.some((z) =>
    (z.boxed || z.rounded) && Math.abs(x - z.x) < z.w / 2 + 1 && Math.abs(y - z.y) < z.h / 2 + 1);
}
/**
 * (a) Scatter each side's surface into the other at every sector change point.
 * @param out the patch list to push to
 * @param rng random source
 * @param subtrack the subtrack
 * @param secs the sectors sorted by start distance
 */
function addSectorChangePatches(
  out: Patch[], rng: Rng, subtrack: Subtrack, secs: Sector[],
): void {
  for (let i = 0; i < secs.length; i++) {
    const before = secs[(i - 1 + secs.length) % secs.length].surface, after = secs[i].surface,
      changeDist = secs[i].startDist;
    if (before === after || changeDist <= 0.5) continue;
    const count = Math.round(2 * BLEND_W * BLEND_DENSITY * (subtrack.width / 8));
    for (let j = 0; j < count; j++) {
      const signed = (rng() < 0.5 ? -1 : 1) * tri(rng) * BLEND_W;
      const point = blendPointAt(subtrack, changeDist + signed),
        off = (rng() - 0.5) * (subtrack.width - 1);
      const patch = blendPatch(rng, point.x + point.nx * off, point.y + point.ny * off,
        signed < 0 ? after : before);
      patch.src = 'change';
      out.push(patch);
    }
  }
}
/**
 * (b) Loose road edges: the road surface drags out onto the verge.
 * @param out the patch list to push to
 * @param rng random source
 * @param level the level
 * @param subtrack the subtrack
 * @param secs the sectors sorted by start distance
 */
function addRoadEdgePatches(
  out: Patch[], rng: Rng, level: Level, subtrack: Subtrack, secs: Sector[],
): void {
  const total = subtrack.totalDist, halfWidth = subtrack.width / 2;
  for (const sector of secs) {
    const surface = sector.surface;
    if (surface.hard || COVER_IDS[surface.id]) continue;
    const end = Math.min(sector.endDist, total);
    for (let dist = sector.startDist; dist < end; dist += 1) {
      const point = blendPointAt(subtrack, dist);
      for (const side of [-1, 1]) {
        if (rng() < 0.18) {
          const off = side * (halfWidth + 0.2 + tri(rng) * 1.5);
          const x = point.x + point.nx * off, y = point.y + point.ny * off;
          if (!isBlendOnRoad(subtrack, x, y, -0.2) && !isBlendInPad(level, x, y))
            out.push(blendPatch(rng, x, y, surface));
        }
      }
    }
  }
}
/**
 * An outline's edges as addZoneEdgePatches walks them: start, unit tangent, outward normal and
 * length of each side (outward by the outline's winding).
 * @param poly the outline
 * @returns [x, y, tanX, tanY, nx, ny, len] per side
 */
function outlineEdges(poly: [number, number][]): number[][] {
  let twiceArea = 0;
  for (let i = 0; i < poly.length; i++) {
    const [fromX, fromY] = poly[i], [toX, toY] = poly[(i + 1) % poly.length];
    twiceArea += fromX * toY - toX * fromY;
  }
  // positive area: the inside lies to the left of each side, so out is the right normal
  const out = twiceArea > 0 ? -1 : 1, edges: number[][] = [];
  for (let i = 0; i < poly.length; i++) {
    const [fromX, fromY] = poly[i], [toX, toY] = poly[(i + 1) % poly.length];
    const len = Math.hypot(toX - fromX, toY - fromY);
    if (len < 0.5) continue;
    const tanX = (toX - fromX) / len, tanY = (toY - fromY) / len;
    edges.push([fromX, fromY, tanX, tanY, -tanY * out, tanX * out, len]);
  }
  return edges;
}

/**
 * A zone's edges as addZoneEdgePatches walks them: its outline's sides, or its box's four.
 * @param z the zone
 * @returns [x, y, tanX, tanY, nx, ny, len] per side
 */
function zoneEdges(z: Zone): number[][] {
  if (z.poly) return outlineEdges(z.poly);
  return [
    [z.x - z.w / 2, z.y - z.h / 2, 1, 0, 0, -1, z.w],
    [z.x - z.w / 2, z.y + z.h / 2, 1, 0, 0, 1, z.w],
    [z.x - z.w / 2, z.y - z.h / 2, 0, 1, -1, 0, z.h],
    [z.x + z.w / 2, z.y - z.h / 2, 0, 1, 1, 0, z.h],
  ];
}

/**
 * (c) Natural zone edges: each side of every unboxed zone edge scatters into the other.
 * @param out the patch list to push to
 * @param rng random source
 * @param level the level
 */
function addZoneEdgePatches(out: Patch[], rng: Rng, level: Level): void {
  for (const z of level.zones) {
    if (z.boxed || z.rounded || z.wear === 0) continue;
    // (a zone kept up scatters less: its wear is the share of its edge that does)
    const share = 0.6 * (z.wear ?? 1);
    for (const [edgeX, edgeY, tanX, tanY, nx, ny, len] of zoneEdges(z)) {
      for (let along = 0.5; along < len; along += 1) {
        const baseX = edgeX + tanX * along, baseY = edgeY + tanY * along;
        if (Math.max(Math.abs(baseX), Math.abs(baseY)) > FLOOR - KERB_W - 2
          && !(z.ext && edgeOut(baseX, baseY) < -KERB_W - 2)) continue;
        const outer = zoneAt(baseX + nx * 1.5, baseY + ny * 1.5);
        if (outer === z.surface || outer.id === 'kerb') continue;
        scatterEdge(out, rng, level, { x: baseX, y: baseY, nx, ny }, [z.surface, outer, share]);
      }
    }
  }
}

/**
 * Scatters one spot of a zone's edge: a square of the zone's ground out past the edge and one of
 * the neighbour's in past it, each by the zone's share.
 * @param out the patch list to push to
 * @param rng random source
 * @param level the level
 * @param edge the spot on the edge and the way out of the zone
 * @param ground the zone's surface, the neighbour's, and the share of spots that scatter
 */
function scatterEdge(out: Patch[], rng: Rng, level: Level,
  edge: { x: number; y: number; nx: number; ny: number },
  ground: [Surface, Surface, number]): void {
  const sides: [number, Surface][] = [[1, ground[0]], [-1, ground[1]]];
  for (const [sign, surf] of sides) {
    if (rng() > ground[2]) continue;
    const offset = sign * (0.3 + tri(rng) * BLEND_W);
    const x = edge.x + edge.nx * offset, y = edge.y + edge.ny * offset;
    if (isBlendOnRoad(level.subtrack, x, y, 1.5) || isBlendInPad(level, x, y)) continue;
    out.push(blendPatch(rng, x, y, surf));
  }
}
// SOFT PATCH EDGES (?softedge): the rim of a patch of loose ground (an ellipse laid on the level:
// the salt lake's crust, a sand or grass spot) takes the same squares the blend patches are -
// the patch's own ground speckled out past its rim, the ground under it speckled in - thinning
// with a triangular density over SOFT_REACH_M, so the edge fades instead of ending in a line.
const SOFT_REACH_M = 2.5, SOFT_STEP_M = 1;

/** Whether a point is inside an ellipse patch. */
function insidePatch(patch: Patch, x: number, y: number): boolean {
  const cosRot = Math.cos(patch.rot || 0), sinRot = Math.sin(patch.rot || 0);
  const offX = x - patch.x, offY = y - patch.y;
  const alongU = offX * cosRot + offY * sinRot, alongV = -offX * sinRot + offY * cosRot;
  return (alongU * alongU) / ((patch.w / 2) ** 2) + (alongV * alongV) / ((patch.h / 2) ** 2) <= 1;
}

/** The patches of the same ground and look whose reach meets this one's (its neighbours). */
function sameLookNear(patch: Patch, all: Patch[]): Patch[] {
  const reach = Math.max(patch.w, patch.h) / 2 + SOFT_REACH_M;
  return all.filter((other) => other !== patch && other.surface === patch.surface
    && other.art === patch.art
    && Math.hypot(other.x - patch.x, other.y - patch.y) < reach + Math.max(other.w, other.h) / 2);
}

/**
 * One rim step of a patch: a square of its own ground just outside the rim and a square of the
 * ground under it just inside, each unless another patch of the same look lies there.
 * @param out the blend patches (grown)
 * @param rng the level's seeded random source
 * @param level the level
 * @param patch the patch
 * @param near the patches of its look that meet it
 * @param angle the rim's angle in the patch's frame, rad
 */
function speckleRim(out: Patch[], rng: Rng, level: Level, patch: Patch, near: Patch[],
  angle: number): void {
  const cosRot = Math.cos(patch.rot || 0), sinRot = Math.sin(patch.rot || 0);
  const radiusU = patch.w / 2, radiusV = patch.h / 2;
  // (the rim point and its outward normal in the patch's frame, then the world's)
  const rimU = Math.cos(angle) * radiusU, rimV = Math.sin(angle) * radiusV;
  const normU = Math.cos(angle) / radiusU, normV = Math.sin(angle) / radiusV;
  const normLen = Math.hypot(normU, normV) || 1;
  const outX = (normU * cosRot - normV * sinRot) / normLen;
  const outY = (normU * sinRot + normV * cosRot) / normLen;
  const rimX = patch.x + rimU * cosRot - rimV * sinRot;
  const rimY = patch.y + rimU * sinRot + rimV * cosRot;
  for (const sign of [1, -1]) {
    const dist = tri(rng) * SOFT_REACH_M;
    const x = rimX + outX * dist * sign, y = rimY + outY * dist * sign;
    // (a spot under another patch of the same look is not this patch's edge)
    if (near.some((other) => insidePatch(other, x, y))) continue;
    const surface = sign > 0 ? patch.surface : level.groundField?.surfaceAt(x, y) || level.base;
    if (!surface || surface === patch.surface && sign < 0) continue;
    out.push({ ...blendPatch(rng, x, y, surface), art: sign > 0 ? patch.art : undefined });
  }
}

/**
 * Speckles the rim of every loose ellipse patch of the level into its neighbour.
 * @param out the blend patches (grown)
 * @param rng the level's seeded random source
 * @param level the level
 */
function addPatchEdgePatches(out: Patch[], rng: Rng, level: Level): void {
  const own = (level.patches || []).filter((patch) => !patch.sq && !patch.bush && !patch.blend
    && !patch.surface.hard);
  for (const patch of own) {
    const near = sameLookNear(patch, own);
    const steps = Math.ceil(Math.PI * (patch.w + patch.h) / 2 / SOFT_STEP_M);
    for (let step = 0; step < steps; step++) {
      speckleRim(out, rng, level, patch, near, (step + rng()) / steps * Math.PI * 2);
    }
  }
}
export function buildBlend(level: Level, rng: Rng): Patch[] {
  const out: Patch[] = [];
  const subtrack = level.subtrack;
  // (a road of one loose surface has its verge fringe too, not a clean cut; a hidden
  // route, drawn as no road, none)
  const lone = !!subtrack && !subtrack.hidden;
  if (subtrack && subtrack.sectors && (subtrack.sectors.length > 1 || lone)) {
    const secs = subtrack.sectors.slice().sort((left, right) => left.startDist - right.startDist);
    addSectorChangePatches(out, rng, subtrack, secs);
    addRoadEdgePatches(out, rng, level, subtrack, secs);
  }
  addZoneEdgePatches(out, rng, level);
  addPatchEdgePatches(out, rng, level);
  return out.filter((patch) => !patch.surface.hard);
}
// Per-level preparation: re-roll random layouts, build (or reuse) the blend, index every patch in
// the grid. SURFACE INCLUSIONS (requirement: can surfaces have a chance to contain other like
// surfaces % wise... keep it proportional and realistic; table APPROVED as proposed). Share of
// each surface's AREA covered by small patches of a related surface; '@x' is a COVER (puddle / snow
// / ice) rather than a ground patch. Seeded per level (the Grass Track re-rolls with its layout).
// Boxed test panels stay pure (the tyre / wear tools and the player's tests depend on them).
// SHORT GRASS's extra dirt patches (G1: ~4 -> 10 % of its area), laid on their own random stream
// so the table's patches stay where they were
const SHORT_DIRT: [string, number][] = [['dirt', 0.06]];
const INCLUDE: Record<string, [string, number][]> = {
  gravel: [['sand', 0.08], ['dirt', 0.06]],
  dirt: [['gravel', 0.06], ['mud', 0.05]],
  grass: [['grassLong', 0.10], ['dirt', 0.04], ['mud', 0.02]],
  grassShort: [['grassLong', 0.10], ['dirt', 0.04], ['mud', 0.02]],
  grassLong: [['grassShort', 0.08], ['mud', 0.03]],
  mud: [['thickMud', 0.12], ['@wet', 0.04]],
  thickMud: [['@wet', 0.06]],
  sand: [['gravel', 0.05]],
  broken: [['gravel', 0.06], ['@wet', 0.03]],
  tarmac: [['broken', 0.02]],
  snow: [['@ice', 0.10]],
  ice: [['@snow', 0.10]],
};
// USER, after seeing it: "it looks awful, too much too often — it should be like 10%
// of that, and ideally smaller patches". So: the same table, but INCL_RATE 0.1 of the patch COUNT
// the table implies at the original 1.5-5 m size, and the patches themselves 0.75-2 m.
const INCL_STEP = 6, INCL_MIN = 0.75, INCL_MAX = 2, INCL_COVER_CAP = 30, INCL_RATE = 0.1,
  INCL_REF_SIZE = 3.25;
/**
 * Roll which related surface (if any) an inclusion cell gets.
 * @param rng random source
 * @param list the INCLUDE entries of the base surface: [id, share of area]
 * @param cellArea area of one scan cell (m2)
 * @param refArea reference patch area the shares were written for (m2)
 * @returns the picked ground / '@cover' id, or null for none
 */
function pickInclusion(
  rng: Rng, list: [string, number][], cellArea: number, refArea: number,
): string | null {
  let roll = rng(), pick = null;
  for (const [groundId, pct] of list) {
    const chance = INCL_RATE * (pct * cellArea) / refArea;
    if (roll < chance) { pick = groundId; break; }
    roll -= chance;
  }
  return pick;
}
/**
 * Add a CLUSTER of 1-2 overlapping squares on the world grid for a ground inclusion.
 * @param patches the patch list to push to
 * @param rng random source
 * @param patchX cell centre x
 * @param patchY cell centre y
 * @param pick the ground surface id
 * @param patchArea expected area of one inclusion (m2)
 */
function addInclusionSquares(
  patches: Patch[], rng: Rng, patchX: number, patchY: number, pick: string, patchArea: number,
): void {
  // a CLUSTER of 2-3 overlapping squares on the world grid (pixel-art rule: squares, not
  // circles — photographed, smooth ellipses read as a different art style from the Grass
  // Track's square patches). Same expected area as one ellipse.
  const count = 1 + (rng() < 0.6 ? 1 : 0), side = Math.sqrt(patchArea / count) * 1.15;
  for (let j = 0; j < count; j++) {
    const squareW = Math.round(side * (0.7 + rng() * 0.6) * 2) / 2,
      squareH = Math.round(side * (0.7 + rng() * 0.6) * 2) / 2;
    const squareX = Math.round((patchX + (rng() - 0.5) * side) * 2) / 2,
      squareY = Math.round((patchY + (rng() - 0.5) * side) * 2) / 2;
    patches.push({ x: squareX, y: squareY, w: Math.max(1, squareW), h: Math.max(1, squareH),
      sq: true,
      surface: SURFACES[pick as SurfaceId] });
  }
}
// GRASS THROUGH THE CRACKS (requirement: cracked concrete can contain long grass, like real life;
// plain tarmac never has grass in the middle): a broken-tarmac fleck sometimes has a tuft of long
// grass growing in it, and broken-tarmac and concrete ground carry scattered tufts. Real long
// grass (grip, wear, dust). Their OWN random stream, appended after every other inclusion, so the
// existing patches stay exactly where they were.
const CRACK_TUFT_CHANCE = 0.4;   // share of broken-tarmac flecks that hold a tuft
// share of the ground's area, on the INCLUDE table's scale (x INCL_RATE, at INCL_REF_SIZE)
const GROUND_TUFT_SHARE: Record<string, number> = { broken: 0.06, concrete: 0.03 };
const TUFT_SMALL_M = 0.5, TUFT_LARGE_M = 1;   // m: a tuft's side, on the 0.5 m world grid

/**
 * One square tuft of long grass.
 * @param tuftRng the tufts' random source
 * @param x world x of its centre
 * @param y world y of its centre
 * @returns the patch
 */
function grassTuft(tuftRng: Rng, x: number, y: number): Patch {
  const side = tuftRng() < 0.5 ? TUFT_SMALL_M : TUFT_LARGE_M;
  return { x: snapG(x), y: snapG(y), w: side, h: side, sq: true, surface: SURFACES.grassLong,
    src: 'tuft' };
}

/**
 * The tufts of one inclusion scan cell: one on cracked ground by chance, and one in the
 * broken-tarmac fleck the cell just laid, by chance.
 * @param tufts the tuft list to push to
 * @param tuftRng the tufts' random source
 * @param cell the cell: its ground surface id, centre, chance scale and the fleck it laid
 */
function addCellTufts(
  tufts: Patch[], tuftRng: Rng,
  cell: { groundId: string; x: number; y: number; scale: number; fleck: Patch | null },
): void {
  const share = GROUND_TUFT_SHARE[cell.groundId];
  if (share && tuftRng() < share * cell.scale) tufts.push(grassTuft(tuftRng, cell.x, cell.y));
  if (cell.fleck && tuftRng() < CRACK_TUFT_CHANCE) {
    tufts.push(grassTuft(tuftRng, cell.fleck.x, cell.fleck.y));
  }
}

/** A rectangle that keeps inclusions out (zone or authored cover footprint). */
interface KeepOut { x: number; y: number; w: number; h: number }
/**
 * Is a point within `pad` metres of any of the rectangles?
 * @param rects the keep-out rectangles
 * @param x world x
 * @param y world y
 * @param pad metres added to each half extent
 * @returns true when inside one
 */
function isNearKeepOut(rects: KeepOut[], x: number, y: number, pad: number): boolean {
  return rects.some((z) =>
    Math.abs(x - z.x) < z.w / 2 + pad && Math.abs(y - z.y) < z.h / 2 + pad);
}
/**
 * Whether a spot's inclusion is dropped because the ground there is kept up: it lies in a zone
 * with Zone.wear below 1 (the first zone to hold the spot rules, as zones do) and the roll is
 * over that wear.
 * @param kept the zones with a wear below 1
 * @param rng the wear's random source
 * @param x world x
 * @param y world y
 * @returns true when the inclusion is not laid
 */
function isLetGo(kept: Zone[], rng: Rng, x: number, y: number): boolean {
  const zone = kept.find((each) => Math.abs(x - each.x) < each.w / 2
    && Math.abs(y - each.y) < each.h / 2);
  return !!zone && rng() >= (zone.wear ?? 1);
}
export function buildInclusions(level: Level, rng: Rng): Inclusions {
  const patches: Patch[] = [], covers: InclusionCover[] = [];
  // ENDLESS levels (the highway, 100 km a side): the FLOOR-wide 6 m scan below is ~1e9 cells there
  // (MEASURED: froze the Test Mode menu, ran node out of heap). The road window moves
  // anyway, so no inclusions on an endless level.
  if (level.endless) return { patches, covers };
  // expected patch area: ellipse of w x h, w and h uniform in [MIN, MAX] -> pi/4 x E[w]^2
  // (independent)
  const meanSize = (INCL_MIN + INCL_MAX) / 2, patchArea = (Math.PI / 4) * meanSize * meanSize,
    cellArea = INCL_STEP * INCL_STEP;
  // the count is set at the original size, then x INCL_RATE
  const refArea = (Math.PI / 4) * INCL_REF_SIZE * INCL_REF_SIZE;
  const boxed = (level.zones || []).filter((z) => z.boxed);
  // hand-placed covers (the lab's ice sheet, puddle and snow features) are test features too: keep
  // the ground under them pure. MEASURED: a long-grass patch under the lab ice sheet broke
  // tools/wearcheck (scrubbed ice exposed long grass, not grass).
  const authored = (level._coversBase || []).map((cover) => ({
    x: cover.x, y: cover.y, w: Math.max(cover.w, cover.h), h: Math.max(cover.w, cover.h),
  }));
  // the scan covers the floor RECTANGLE inside the +-FLOOR square: a long thin level (a straight
  // road 30 km long) scanned as its square was ~1e8 cells. Where the rectangle holds the square
  // (every level; the lab's rectangle is larger) the start and end are exactly the square's.
  const lim = FLOOR - KERB_W - 2;
  const xFrom = Math.max(-lim, -(-FX0 - KERB_W - 2)), xTo = Math.min(lim, FX1 - KERB_W - 2);
  const yFrom = Math.max(-lim, -(-FY0 - KERB_W - 2)), yTo = Math.min(lim, FY1 - KERB_W - 2);
  const found: Inclusions = { patches, covers }, scan = { cellArea, refArea, patchArea };
  const tufts: Patch[] = [], tuftRng = seededRng(level.id + ':tuft');
  // the zones kept up (Zone.wear below 1): what grows on them is thinned by their own stream
  const kept = (level.zones || []).filter((zone) => zone.wear !== undefined && zone.wear < 1);
  const wearRng = seededRng(level.id + ':wear');
  // short grass's extra dirt patches, on their own stream
  const dirtRng = seededRng(level.id + ':shortdirt');
  const tuftScale = INCL_RATE * cellArea / refArea;
  for (let x = xFrom; x <= xTo; x += INCL_STEP) for (let y = yFrom; y <= yTo; y += INCL_STEP) {
    const patchX = x + (rng() - 0.5) * INCL_STEP, patchY = y + (rng() - 0.5) * INCL_STEP;
    if (isNearKeepOut(boxed, patchX, patchY, 3)) continue;
    if (isNearKeepOut(authored, patchX, patchY, 4)) continue;
    const base = zoneAt(patchX, patchY);
    if (!base) continue;
    if (kept.length && isLetGo(kept, wearRng, patchX, patchY)) continue;
    const fleck = layInclusion(found, rng, base.id, patchX, patchY, scan);
    addCellTufts(tufts, tuftRng,
      { groundId: base.id, x: patchX, y: patchY, scale: tuftScale, fleck });
    if (base.id === 'grassShort') {
      const pick = pickInclusion(dirtRng, SHORT_DIRT, cellArea, refArea);
      if (pick) addInclusionSquares(tufts, dirtRng, patchX, patchY, pick, patchArea);
    }
  }
  return { patches: [...patches, ...tufts], covers };
}

/**
 * Rolls one scan cell's inclusion (a patch cluster or a cover) from the INCLUDE table.
 * @param found the patches and covers to push to
 * @param rng the inclusions' random source
 * @param groundId the surface id under the cell
 * @param patchX the cell's x
 * @param patchY the cell's y
 * @param scan the scan's cell area, reference area and expected patch area (m2)
 * @returns the last square laid when it is broken tarmac (a fleck grass may grow in), else null
 */
function layInclusion(
  found: Inclusions, rng: Rng, groundId: string, patchX: number, patchY: number,
  scan: { cellArea: number; refArea: number; patchArea: number },
): Patch | null {
  const list = INCLUDE[groundId];
  if (!list) return null;
  const pick = pickInclusion(rng, list, scan.cellArea, scan.refArea);
  if (!pick) return null;
  const width = INCL_MIN + rng() * (INCL_MAX - INCL_MIN),
    height = INCL_MIN + rng() * (INCL_MAX - INCL_MIN), rot = rng() * Math.PI;
  if (pick[0] === '@') {
    if (found.covers.length < INCL_COVER_CAP) found.covers.push({
      x: patchX, y: patchY, w: width, h: height, rot, cover: pick.slice(1) as CoverId,
      shape: 'ellipse' });
    return null;
  }
  addInclusionSquares(found.patches, rng, patchX, patchY, pick, scan.patchArea);
  return pick === 'broken' ? found.patches[found.patches.length - 1] : null;
}
