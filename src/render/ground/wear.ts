// The wear of the ground painter: tyre-worn cells, speed bumps and the runoff ring
// outside the track.
import { RUNOFF_W } from "../../world/bounds.ts";
import { BUMPS, LEVEL } from "../../world/state.ts";
import { COL } from "../../world/colours.ts";
import { VERGE_W } from "../../world/surfaces.ts";
import { wearMap, WEAR_CELL } from "../../world/wear.ts";
import type { Bump, WearCell } from "../../world/types.ts";
import type { WearGroup } from "../types.ts";
import type { GroundCtx } from "./types.ts";
import { speckle } from "./prims.ts";
import { paintLayers, artBase } from "./art.ts";
import { puddleWater } from "./covers.ts";
import { cellCoverOnGpu, fieldLaysCell } from "../../world/coverfield.ts";
import { paintDeckCovers } from "./deckcovers.ts";
import { FIX } from "../../core/fixes.ts";

// the group key of worn cells that are now standing water over a ground
const PUDDLE_KEY = 'puddle|';
// the group key of scenery water the tyres wiped (?oneliquid): drawn as round pools
const WIPED_KEY = 'wiped|';
// a wiped cell's rounded corner, a share of its side
const POOL_ROUND = 0.4;

// Dynamic surface wear patches: grass worn to short grass, dirt, and mud Drawn ON TOP OF the
// track ribbon and ground, but UNDER the kerbs and marks! TWO PASSES around the covers. MEASURED
// BUG, (requirement: puddles on the grass track... vanish when driven over and turned dirt into
// mud): wear was drawn AFTER the covers, so every 1.5 m dirt cell turning to mud beside a puddle
// painted its square over the puddle's edge until the puddle was gone.
//   'base'  — cells that started with no cover (dirt -> mud ...): drawn UNDER the covers
//   'cover' — cells whose cover itself changed (snow packed to ice, ice scrubbed through):
//             drawn OVER

/**
 * Draws the dynamic surface wear patches: grass worn to short grass, dirt, and mud.
 *
 * @param groundCtx the shared ground painter context
 * @param pass 'base' for cells that started with no cover, 'cover' for cells whose cover changed
 * @returns how many worn cells were painted (the ground tiles remember whether they hold any)
 */
export function drawWear(groundCtx: GroundCtx, pass = 'base') {
  if (!wearMap || wearMap.size === 0) return 0;
  const groups = groupWornCells(groundCtx, wearMap.values(), pass);
  let cells = 0;
  for (const [groupKey, group] of groups) {
    paintWearGroup(groundCtx, groupKey, group);
    cells += group.r.length / 4;
  }
  return cells;
}

/**
 * What a worn cell shows in a pass: the surface it has become, or null when it shows nothing
 * changed or belongs to the other pass.
 * @param cell the cell
 * @param pass 'base' or 'cover' (drawWear), or null: every cell, its own look (a deck)
 * @returns the surface id to paint, or null
 */
function shownAs(cell: WearCell, pass: string | null): string | null {
  // the cover field's own water / snow is drawn on the GPU (glfield.ts): the ground under it here
  // the tyres' ice / snow / water too (one look, glfield.ts) - not on a deck, which is over it
  const shows = pass && (fieldLaysCell(cell) || cellCoverOnGpu(cell)) ? cell.base : cell.current!;
  if (shows === cell.orig) return null;
  const startedCovered = cell.orig === 'snow' || cell.orig === 'ice' || cell.orig === 'wet';
  return pass && (pass === 'cover') !== startedCovered ? null : shows;
}

/**
 * Groups the visible worn cells of one pass by the surface each has become.
 *
 * @param groundCtx the shared ground painter context
 * @param cells the cells (the wear map's, or a crossing's at their real place: drawDeckWear)
 * @param pass 'base' or 'cover', as for drawWear; null for every cell, its own look (a deck:
 *   the GPU water and snow are the ground's, under it)
 * @returns the screen rectangles and world bounding box of each group, keyed by surface
 */
function groupWornCells(groundCtx: GroundCtx, cells: Iterable<WearCell>, pass: string | null) {
  const { view, toScreenX, toScreenY } = groundCtx;
  // a worn cell now LOOKS like what it has become (the same SURFACE_ART as everywhere
  // else) instead of a flat tinted square. Visible cells are grouped by surface, and each group
  // is one path: fill its base, clip to it, paint its layers once — so 1000 worn cells cost a
  // handful of draw calls.
  const groups = new Map<string, WearGroup>();
  for (const cell of cells) {
    const shows = shownAs(cell, pass);
    if (!shows) continue;
    const px0 = Math.round(toScreenX(cell.cx * WEAR_CELL)),
      py0 = Math.round(toScreenY(cell.cy * WEAR_CELL));
    const px1 = Math.round(toScreenX((cell.cx + 1) * WEAR_CELL)),
      py1 = Math.round(toScreenY((cell.cy + 1) * WEAR_CELL));
    if (px1 < 0 || px0 > view.W || py1 < 0 || py0 > view.H) continue;
    // cell.current! : set right after the cell is made; water is the wet surface art, the same
    // look as a wet zone and a puddle
    const wiped = isWipedWater(cell, shows, pass);
    const groupKey = groupKeyOf(cell, shows, wiped);
    let group = groups.get(groupKey);
    if (!group) groups.set(groupKey, (group = {
      r: [], bx0: Infinity, by0: Infinity, bx1: -Infinity, by1: -Infinity,
    }));
    group.r.push(px0, py0, px1 - px0, py1 - py0);
    if (wiped) (group.cells ||= []).push(cell);
    // world bbox of the group, so its pattern is painted over these cells only. MEASURED
    // painting each group across the whole view (clip-only) cost the lab panels run
    // 236 -> 192 frames.
    group.bx0 = Math.min(group.bx0, cell.cx * WEAR_CELL);
    group.bx1 = Math.max(group.bx1, (cell.cx + 1) * WEAR_CELL);
    group.by0 = Math.min(group.by0, cell.cy * WEAR_CELL);
    group.by1 = Math.max(group.by1, (cell.cy + 1) * WEAR_CELL);
  }
  for (const group of groups.values()) group.pool = group.cells && poolCorners(group.cells);
  return groups;
}

/**
 * Whether a cell is scenery water the tyres wiped (?oneliquid): it shows the ground it has become
 * over the water the tiles painted.
 * @param cell the cell
 * @param shows what it shows now
 * @param pass 'base', 'cover' or null (a deck)
 * @returns true for wiped water, drawn as a round pool
 */
function isWipedWater(cell: WearCell, shows: string, pass: string | null): boolean {
  return FIX.oneliquid && pass === 'cover' && cell.orig === 'wet' && shows !== 'wet';
}

/**
 * The group a worn cell is painted in: by what it shows.
 * @param cell the cell
 * @param shows what it shows now
 * @param wiped whether it is wiped scenery water
 * @returns the group key
 */
function groupKeyOf(cell: WearCell, shows: string, wiped: boolean): string {
  if (shows === 'wet') return PUDDLE_KEY + cell.base;
  return wiped ? WIPED_KEY + shows : shows;
}

/**
 * The corners of wiped cells that round off: a corner with no wiped neighbour on either side of it
 * (so neighbouring cells join into one pool).
 * @param cells the wiped cells
 * @returns per cell a bit mask: 1 top left, 2 top right, 4 bottom right, 8 bottom left
 */
function poolCorners(cells: { cx: number; cy: number }[]): number[] {
  const has = new Set(cells.map((cell) => cell.cx + ',' + cell.cy));
  return cells.map(({ cx, cy }) => {
    const north = has.has(cx + ',' + (cy - 1)), south = has.has(cx + ',' + (cy + 1));
    const west = has.has((cx - 1) + ',' + cy), east = has.has((cx + 1) + ',' + cy);
    return (north || west ? 0 : 1) | (north || east ? 0 : 2) | (south || east ? 0 : 4)
      | (south || west ? 0 : 8);
  });
}

/**
 * Draws a bridge's or tunnel's own worn ground (world/deckwear.ts: water, oil, glass) with the
 * ground's own looks, each cell at its real place, over the deck or in a tunnel's open cuts (the
 * caller clips).
 * @param groundCtx the shared ground painter context
 * @param cells the crossing's cells (their cx as filed)
 * @param shiftCells how far they are filed along x, cells
 */
export function drawDeckWear(groundCtx: GroundCtx, cells: WearCell[], shiftCells: number) {
  const shown = cells.filter((cell) => cell.current !== cell.orig)
    .map((cell) => ({ ...cell, cx: cell.cx - shiftCells }));
  if (!shown.length) return;
  // its oil, water and glass as the GPU field draws them on the ground; the rest as the tiles do
  const covered = shown.filter((cell) => cellCoverOnGpu(cell));
  const rest = shown.filter((cell) => !cellCoverOnGpu(cell));
  for (const [groupKey, group] of groupWornCells(groundCtx, rest, null))
    paintWearGroup(groundCtx, groupKey, group);
  if (covered.length) paintDeckCovers(groundCtx, covered);
}

/**
 * Paints one group of worn cells: its base, clipped to the cells, then its pattern layers.
 *
 * @param groundCtx the shared ground painter context
 * @param groupKey the surface id
 * @param group the cells' screen rectangles and world bounding box
 */
function paintWearGroup(groundCtx: GroundCtx, groupKey: string, group: WearGroup) {
  const { view, toScreenX, toScreenY } = groundCtx;
    // standing water: the ground under it, then the one puddle look over it
    const water = groupKey.startsWith(PUDDLE_KEY) ? groupKey.slice(PUDDLE_KEY.length) : null;
    const rects = group.r, artId = water ?? groupKey.replace(WIPED_KEY, '');
    view.ctx.save();
    view.ctx.beginPath();
    // a soft DISC per cell (radius 0.72 of the cell, so neighbours overlap) rather than a hard
    // square: worn ground then spreads as organic ruts instead of a blocky staircase
    // (photographed)
    for (let i = 0; i < rects.length; i += 4) {
      const corners = group.pool ? group.pool[i / 4] : 0;
      if (!corners || !view.ctx.roundRect) {
        // squares in pixel art
        view.ctx.rect(rects[i], rects[i + 1], rects[i + 2], rects[i + 3]);
        continue;
      }
      const radius = rects[i + 2] * POOL_ROUND;
      view.ctx.roundRect(rects[i], rects[i + 1], rects[i + 2], rects[i + 3],
        [corners & 1 ? radius : 0, corners & 2 ? radius : 0, corners & 4 ? radius : 0,
          corners & 8 ? radius : 0]);
    }
    view.ctx.fillStyle = artBase(groundCtx, artId, '#6b5644');
    view.ctx.fill();
    view.ctx.clip();
    view.ctx.translate(toScreenX(0), toScreenY(0));
    paintLayers(groundCtx, artId, group.bx0, group.by0, group.bx1, group.by1);
    if (water) paintPuddleOver(groundCtx, water, group);
    view.ctx.restore();
}

/**
 * Paints the one puddle look over a group of worn cells already clipped to: the
 * water tinted by the ground under it, then its sheen and rings.
 *
 * @param groundCtx the shared ground painter context
 * @param base the ground under the water
 * @param group the cells' world bounding box
 */
function paintPuddleOver(groundCtx: GroundCtx, base: string, group: WearGroup) {
  const { view, PPMz } = groundCtx, ppm = PPMz();
  view.ctx.fillStyle = puddleWater(base);
  view.ctx.fillRect(group.bx0 * ppm, group.by0 * ppm, (group.bx1 - group.bx0) * ppm,
    (group.by1 - group.by0) * ppm);
  paintLayers(groundCtx, 'puddle', group.bx0, group.by0, group.bx1, group.by1);
}

// BUMPS, JUMPS AND KERBS. A top-down view has no height, so a jump you cannot SEE coming is an
// unfair one — and unavoidable is a bug, not difficulty (CLAUDE.md §1). Each kind gets a shape
// that tells you what it will do: a ramp is a wedge that brightens toward a RED LIP where the
// ground stops, a table has a flat bright top and two edges, a hump is a lit dome, a kerb is the
// familiar red and white.

/**
 * Draws the bumps, jumps and kerbs that are near the screen.
 *
 * @param groundCtx the shared ground painter context
 */
export function drawBumps(groundCtx: GroundCtx) {
  const { view, cam, PPMz } = groundCtx;
  const ppm = PPMz();
  for (const bump of BUMPS) {
    if (
      Math.abs(bump.x - cam.x) * ppm > view.W / 2 + 200 ||
      Math.abs(bump.y - cam.y) * ppm > view.H / 2 + 200
    ) continue;
    paintBump(groundCtx, bump, ppm);
  }
}

/**
 * Paints one bump in its own rotated frame: a kerb's stripes or a ramp's red lip.
 *
 * @param groundCtx the shared ground painter context
 * @param bump the bump to paint
 * @param ppm pixels per metre
 */
function paintBump(groundCtx: GroundCtx, bump: Bump, ppm: number) {
  const { view, toScreenX, toScreenY } = groundCtx;
    view.ctx.save();
    view.ctx.translate(toScreenX(bump.x), toScreenY(bump.y));
    view.ctx.rotate(bump.rot || 0);
    // TERRAIN SHAPES ARE SHOWN BY HILL-SHADING NOW (step 3; user chose "rebuild the
    // old jumps as terrain" and "pixel hill-shading"). The hand-drawn dome / wedge / table art
    // went: photographed together with the shading it read as two layers of mud. Kept: the KERB
    // (it is paint, not height) and the ramp's RED LIP — the ground really does fall away there,
    // which no shading can show, and a jump you cannot see coming is unfair (CLAUDE.md §1). kerb
    // and ramp bumps always have len and wid (the ! below)
    if (bump.kind === 'kerb') {
      const stripes = Math.max(2, Math.round(bump.len! / 2.4));
      for (let i = 0; i < stripes; i++) {
        view.ctx.fillStyle = i % 2 ? COL.kerbB : COL.kerbA;
        view.ctx.fillRect(
          (-bump.len! / 2 + (i * bump.len!) / stripes) * ppm, (-bump.wid! / 2) * ppm,
          (bump.len! / stripes) * ppm + 1, bump.wid! * ppm
        );
      }
      view.ctx.fillStyle = 'rgba(255,255,255,0.35)';
      view.ctx.fillRect((-bump.len! / 2) * ppm, -0.3 * ppm, bump.len! * ppm, 0.6 * ppm);
    } else if (bump.kind === 'ramp') {
      view.ctx.fillStyle = 'rgba(214,69,60,0.85)';
      view.ctx.fillRect(
        (bump.len! / 2 - 0.6) * ppm, (-bump.wid! / 2) * ppm, 0.6 * ppm, bump.wid! * ppm
      );
    }
    view.ctx.restore();
}

/**
 * Draws the runoff ring: the grass verge and the gravel trap round the floor.
 *
 * @param groundCtx the shared ground painter context
 */
export function drawRunoff(groundCtx: GroundCtx) {
  const { view, forSide } = groundCtx;
  // the lab's border ring is drawn along the WHOLE world edge: 100 km a side on the highway
  if (LEVEL.endless) return;
  for (let i = 0; i < 4; i++) forSide(i, (ppm, dist, halfLen) => {
    // along: the side plus both corners; out: the fence
    const alongEnd = halfLen + RUNOFF_W, outEnd = dist + RUNOFF_W;
    // GRASS VERGE first — the strip between the kerb and the gravel where you can still save it.
    view.ctx.fillStyle = COL.grass;
    view.ctx.fillRect(-alongEnd * ppm, dist * ppm, alongEnd * 2 * ppm, VERGE_W * ppm);
    speckle(groundCtx, -alongEnd, dist, alongEnd, dist + VERGE_W, COL.grassDark, 0.8, 0.16);
    // then the TRAP: the full width of the side, plus the corner so the ring closes with no seam.
    view.ctx.fillStyle = COL.gravel;
    view.ctx.fillRect(
      -alongEnd * ppm, (dist + VERGE_W) * ppm, alongEnd * 2 * ppm, (RUNOFF_W - VERGE_W) * ppm
    );
    speckle(groundCtx, -alongEnd, dist + VERGE_W, alongEnd, outEnd, COL.gravelGrit, 0.85, 0.15);
    speckle(groundCtx, -alongEnd, dist + VERGE_W, alongEnd, outEnd, COL.gravelDark, 2.4, 0.24);
  });
}
