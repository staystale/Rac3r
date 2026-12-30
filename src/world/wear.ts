// wear.ts - the SURFACE DEGRADATION & WEAR MAP (below).
import { clearWearSteps, isNewWearStep } from './wearstep.ts';
import { LEVEL } from "./state.ts";
import { FIX } from "../core/fixes.ts";
import { axleGroundStep } from "../physics/axlegrip.ts";
import { bellyDepth } from "./belly.ts";
import { SURFACES, type SurfaceId } from "./surfaces.ts";
import { dampSurface, puddleSurface, liquidSurface, isLiquidCover, cellDamp, dryCellLine,
  surfaceById } from "./wet.ts";
import {
  liquidCoverAt, liquidIsThin, liquidTrack, passLiquidCell, thinnedGrip,
} from "./liquids.ts";
import { passGlassCell } from "./debris.ts";
import { notePass } from "./pass.ts";
import { WEATHER } from "./weather.ts";
import {
  carWheels, CORNER_OF_WHEEL, halfTrackAt, metalCorner, takeCell, hasOwnWheelWear, type WheelSeen,
} from "./wheels.ts";
import { staticCoverHere } from "./coverlookup.ts";
import { fieldLayers } from "./coverfield.ts";
import { puddleClearBy, setPassTyre } from "./puddles.ts";
import { packedSnowWears, passIceCell, passPackedSnowCell, passWinterSnow } from "./snowwear.ts";
import {
  FX1, FX0, FY1, FY0, KERB_W,
} from "./bounds.ts";
import { boxEdgeGround, roughAt } from "./edgeground.ts";
import { hasOpenEdge } from "./openedge.ts";
import { countryPatchesAt, countrySurfaceAt, isCountryPoint } from "./countryground.ts";
import { zoneAt } from "./zones.ts";
import { dampWornTo, digPace, digRuleOf, digsDry, nextBaseOf, wornLayer } from "./dig.ts";
import { bumpAt, bankHeightAt, BUMP_STEER } from "./terrain.ts";
import { crossingOf, deckGround, deckSlope } from "./crossinggeo.ts";
import { clearDeckCells, deckOfX, deckShiftOf, isDeckX, noteDeckCell } from "./deckwear.ts";
import { isStain } from "./soak.ts";
import { queriesAt, querySubtrack } from "./tyrewall.ts";
import { queryLevelOf } from "./trackunder.ts";
import { bushPass } from "./bushes.ts";
import { crackPass, crackScrubFactor, crackedIce } from "./icecrack.ts";
import type {
  CarBody, CoverId, Ground, Layers, Patch, Subtrack, Surface, WearCell,
} from "./types.ts";

// =============================================================================================
// SURFACE DEGRADATION & WEAR MAP - LAYERED (the owner's rules; tools/wearcheck.mjs proves them).
// A wear CELL (WEAR_CELL m square) holds two layers, changed by PASSES (a wheel crossing the cell,
// debounced: passCell):
// base - the ground itself. Wears by BASE_WEAR below: a bush is flattened to long grass, long grass
//   wears to short grass, grass to dirt; worn dirt goes to mud or gravel BY CHANCE with the track's
//   heat and dampness (dig.ts wornDirtTo); mud thickens only DAMP (dig.ts wearHolds); damp ground
//   wears a pass sooner; loose ground shifts (dig.ts dampWornTo: damp sand -> gravel, damp gravel
//   -> dirt, dry gravel -> sand the hotter); soft ground ruts (dig.ts).
// cover - something lying ON the base: snow, packed snow, ice, water ('wet'), oil, glass. While a
//   cover is there the base cannot wear - the tyre never touches it.
//   SNOW packs after SNOW_TO_ICE passes: mostly packed snow, ice the colder, water the warmer;
//     packed snow breaks up the same way; rolling passes may break ice to water, more the warmer
//     and with hot tyres; a SLIDING or LOCKED wheel scrubs ice through (ICE_SCRUB m of slip) to
//     meltwater (snowwear.ts; ice cracks: icecrack.ts).
//   WATER: standing water clears in 3 passes of any tyre, 2 hot, 1 on rain tyres (puddles.ts
//     puddleClearBy); on soft ground it churns IN instead (WATER_MIX: grass / dirt -> mud, sand ->
//     gravel, gravel -> dirt); a pass may drag it a cell on (waterdrag.ts); DAMP ground (no
//     standing water) dries a line by tyre heat (dryAmount). Oil and glass: oil.ts, debris.ts.
// The covers come from the level and the weather through the cover field (coverfield.ts: a
// level's own snow / ice / water are its areas; a cell records what it laid: cell.laid / area).
// ONE rule table, one pass rule: every check and the game run passCell.
export const WEAR_CELL = 1.5;
export const wearMap = new Map<number, WearCell>();

// the wear map key of cell (i, j): a number, not an "i,j" string - the wheels and the ground
// heights look cells up thousands of times a frame and every string key was garbage (allocation
// profile, highway). Exact for |i|, |j| < 2^20 cells (+-1500 km at WEAR_CELL 1.5 m).
const WEAR_KEY_OFFSET = 1 << 20, WEAR_KEY_SPAN = 1 << 21;
export const wearKey = (cellI: number, cellJ: number) =>
  (cellI + WEAR_KEY_OFFSET) * WEAR_KEY_SPAN + (cellJ + WEAR_KEY_OFFSET);
// Cells whose surface CHANGED since the renderer last looked. The renderer bakes wear into its
// cached ground tiles and uses this to know which tiles to repaint (render.ts drawGround). Drained
// by it.
export const wearDirty: WearCell[] = [];
// base -> [what it becomes, passes it takes] (?saltsplit: the crust a pass harder). Worn dirt's
// 'mud' is the chance's answer (dig.ts wornDirtTo); mud thickens only damp; damp: a pass fewer.
const BASE_WEAR: Record<string, [string, number]> = {
  // a bush is flattened into long grass (world/bushes.ts)
  bush: ['grassLong', 3],
  grassLong: ['grassShort', 2],
  grass: ['dirt', 2],
  grassShort: ['dirt', 2],
  dirt: ['mud', 2], salt: ['dirt', FIX.saltsplit ? 3 : 2], saltlake: ['mud', 2],
  mud: ['thickMud', 3],
};
export const SNOW_TO_ICE = 4;      // passes before loose snow packs, ices or melts (snowwear.ts)
// dampness from which wet ground wears faster, wet snow melts and wet ice scrubs in half the slip
const WET_WEAR_FROM = 0.5;
// the dryness a pass adds to DAMP ground (no standing water), by tyre temperature: 0.06 + 0.30 x
// heat(40..100 C) -> a dry line in ~17 cold passes, ~3 at 100 C (tools/wearcheck.mjs). Standing
// water clears by puddles.ts puddleClearBy instead.
export function dryAmount(tyreTemp: number): number {
  return 0.06 + 0.30 * Math.max(0, Math.min(1, (tyreTemp - 40) / 60));
}
// the chance a pass churns standing water into a soft (WATER_MIX) base; the 3rd pass always does
export const WATER_CHURN_CHANCE = 0.4;
// what a churned puddle leaves behind, by the base it lay on
export const WATER_MIX: Record<string, string> = {
  grass: 'mud', grassShort: 'mud', grassLong: 'mud', bush: 'mud', dirt: 'mud', mud: 'thickMud',
  sand: 'gravel', gravel: 'dirt', salt: 'mud', saltlake: 'mud',
};
// 7.0, was 2.0. User: "ice should take a couple of passes before it melts unless tyres
// are very hot". MEASURED at 2.0: ONE locked-brake pass scrubbed 32 cells through. A locked pass
// puts ~3 m of slip into a cell (two wheels in line, ~1.5 m each), so 7 m takes 2-3 hard passes.
// Hot tyres break ice through more often on rolling passes instead (snowwear.ts ICE_WATER_HOT).
export const ICE_SCRUB = 7.0;      // m of tyre slip over a cell to scrub its ice through
export const ICE_SCRUB_MIN = 2.0;  // m/s of slip below which a wheel is rolling, not scrubbing
export const COVER_IDS: Record<CoverId, number> & Record<string, number> = { snow: 1, ice: 1,
  wet: 1 };

// ONE wear clock for the world (sim seconds), not per car. MEASURED BUG,
// (tools/wearcheck.mjs): the pass debounce used car.simTime, which starts at 0 for every new car —
// so after switching car, every cell the old car had driven over stopped counting passes until the
// new car's clock caught up.
let wearClock = 0;
export let wearEpoch = 0;
export function clearWear(): void {
  wearMap.clear();
  wearClock = 0;
  clearWearSteps();
  wearDirty.length = 0;
  wearEpoch++;          // tells the renderer every baked tile is out of date
  clearDeckCells();
}

// PRUNE THE WEAR on a streamed level (highway.ts stepHighway, after each rebuild). MEASURED BUG
// (requirement: occasionally leaves patches of dirt on highway levels... after longer drives / with
// ai on; tools/_wearleak.mjs): wear cells live at WORLD positions and were never dropped - so when
// the endless road was rebuilt and new ground (a field, a bridge approach, the road
// swinging back) came down over a worn cell, that cell still drove AND drew as the old dirt / mud.
// Spun AI chew the verge, so it showed most with AI. The map also grew for the whole drive, and
// every ground-tile repaint walks it. Drop a cell if it is farther than `far` m from (x, y) or the
// ground under it is not what it was worn FROM; its tiles are repainted (wearDirty).
export function pruneWear(x: number, y: number, far: number): number {
  let dropped = 0;
  for (const [key, cell] of wearMap) {
    const cellX = (cell.cx + 0.5) * WEAR_CELL, cellY = (cell.cy + 0.5) * WEAR_CELL;
    let drop = (cellX - x) ** 2 + (cellY - y) ** 2 > far * far;
    if (!drop) drop = groundOrig(layersAt(cellX, cellY)) !== cell.orig;
    if (drop) {
      wearMap.delete(key);
      dropped++;
      if (cell.current !== cell.orig) {
        cell.current = cell.orig;
        wearDirty.push(cell);
      }
    }
  }
  return dropped;
}
/**
 * What a wear cell made here now would hold as its orig (getCell): a fixed cover (scenery water)
 * is the cell's own ground, the cover field's (weather snow, ice, water) is not - the ground under
 * it is. The prune once compared the cover with that orig: every cell under weather snow read
 * "changed" and went at each highway rebuild, the AI's tracks ahead with it (owner 11-01).
 * @param layers the static layers at the cell
 * @returns the surface id
 */
function groundOrig(layers: Layers): string {
  return layers.fixed ? layers.cover || layers.base : layers.base;
}
// tools/_wearleak.mjs: the ground with no wear
export const cleanAt = (x: number, y: number): string => { const layers = layersAt(x,
  y); return layers.cover || layers.base; };

// The STATIC layers at a point, before any wear: { base, cover } as surface ids. LEVEL.patches: [{
// x, y, w, h, rot, surface }] — small ellipses of a different BASE laid on the ground (the Grass
// Track's random spots). Checked after the zone, so a patch on the road changes the road. Looked up
// through PATCH_GRID (built per level in prepareLevel), so thousands of blend patches cost the
// physics a handful of comparisons per query instead of a scan of the whole list.
export const PATCH_CELL = 6;
export let PATCH_GRID = new Map<number, Patch[]>();
// each patch's place in LEVEL.allPatches: the draw order when the painter reads PATCH_GRID
export let PATCH_ORDER = new Map<Patch, number>();
export const patchKey = (gridX: number, gridY: number): number => gridX * 65536 + gridY;
// read-only, for tools/blendcheck.mjs
export const zoneSurfaceAt = (x: number, y: number): Surface => zoneAt(x, y);
/**
 * The ground surface at a point before any cover or wear: the zone / ribbon / base, or a patch
 * over it (kerbs are their own surface; patches never cover them).
 * @param x world x, m
 * @param y world y, m
 * @returns the surface
 */
export function groundSurfaceAt(x: number, y: number): Surface {
  // a bridge's or tunnel's own ground is tarmac (world/deckwear.ts)
  if (isDeckX(x)) return SURFACES.tarmac;
  let zoneSurface = zoneAt(x, y);
  // (?openedge: past the floor, where no zone of the level is, the ground is the countryside's)
  const isCountry = zoneSurface === LEVEL.base && isCountryPoint(x, y);
  if (isCountry) zoneSurface = countrySurfaceAt(x, y);
  if (zoneSurface.id === 'kerb') return zoneSurface;
  // (the level's ground field: where the zone is its plain base, the material the noise gives)
  const field = zoneSurface === LEVEL.base && !isCountry && LEVEL.groundField
    ? LEVEL.groundField.surfaceAt(x, y) : null;
  return patchAt(x, y) || field || zoneSurface;
}
/**
 * The patches filed where a point is: the level's patch grid, or on the countryside its cell's
 * hedges.
 * @param x world x, m
 * @param y world y, m
 * @returns the list, or undefined
 */
function patchListAt(x: number, y: number): Patch[] | undefined {
  if (isCountryPoint(x, y)) return countryPatchesAt(x, y);
  if (!PATCH_GRID.size) return undefined;
  return PATCH_GRID.get(patchKey(Math.floor(x / PATCH_CELL), Math.floor(y / PATCH_CELL)));
}
function patchAt(x: number, y: number): Surface | null {
  const list = patchListAt(x, y);
  if (!list) return null;
  for (let i = 0; i < list.length; i++) {
    const patch = list[i];
    let dx = x - patch.x, dy = y - patch.y;
    if (patch.sq) {
      if (Math.abs(dx) <= patch.w / 2 && Math.abs(dy) <= patch.h / 2) return patch.surface;
      continue;
    }
    if (dx * dx + dy * dy > patch.w * patch.w) continue;
    const cosRot = Math.cos(patch.rot || 0), sinRot = Math.sin(patch.rot || 0),
      localU = dx * cosRot + dy * sinRot, localV = -dx * sinRot + dy * cosRot;
    if ((localU * localU) / ((patch.w / 2) ** 2) + (localV * localV) / ((patch.h / 2) ** 2) <= 1)
      return patch.surface;
  }
  return null;
}
/**
 * Whether a point is inside a bush (a bush patch: world/bushplan.ts), by PATCH_GRID.
 * @param x world x, m
 * @param y world y, m
 * @returns inside one
 */
export function bushAt(x: number, y: number): boolean {
  const list = patchListAt(x, y);
  if (!list) return false;
  for (const patch of list) {
    if (!patch.bush) continue;
    const dx = x - patch.x, dy = y - patch.y;
    if (patch.sq) {
      if (Math.abs(dx) <= patch.w / 2 && Math.abs(dy) <= patch.h / 2) return true;
      continue;
    }
    const cosRot = Math.cos(patch.rot || 0), sinRot = Math.sin(patch.rot || 0),
      localU = dx * cosRot + dy * sinRot, localV = -dx * sinRot + dy * cosRot;
    if ((localU * localU) / ((patch.w / 2) ** 2) + (localV * localV) / ((patch.h / 2) ** 2) <= 1)
      return true;
  }
  return false;
}
export function layersAt(x: number, y: number): Layers {
  // `standing`: the water here is a PUDDLE (LEVEL.covers), not a damp wet zone — they dry
  // differently
  const z = groundSurfaceAt(x, y);
  // the cover field: the level's own snow / ice / water are areas of it (coverfield.ts)
  return fieldLayers(z, z === LEVEL.base, staticCoverHere(x, y), x, y);
}
// LEVEL.covers: [{ x, y, w, h, cover: 'snow'|'ice'|'wet', shape: 'rect'|'ellipse', rot }] share of
// tyre-slip heat that reaches the TYRE on loose ground (vehicle.js TYRE_HEAT). User: "off-road
// surfaces shouldn't get them up much". MEASURED: gravel drift 260 C in 14 s before -> 25 C at 30 s
// at 0.15.
export const HEAT_OFFROAD = 0.15;
export { COVER_SQ, coverAt, coverCut } from "./coverlookup.ts";
// What a tyre feels for a base + cover. snow / ice replace the base outright (the tyre is on them).
// A PUDDLE (standing water) does not - water on grass is not wet tarmac - it is the base under
// water (wet.ts puddleSurface); a damp wet zone, and any ground in the rain, is the base DAMP
// (wet.ts dampSurface). Cached surface objects, so physics gets a plain surface.
export function surfaceOf(base: string, cover: string | null, standing = true, damp = 0): Surface {
  // glass specks change no grip (debris.ts)
  if (!cover || cover === 'glass') return dampSurface(surfaceById(base), damp);
  if (isLiquidCover(cover)) return liquidSurface(surfaceById(base), cover!);
  if (cover !== 'wet') return dampSurface(SURFACES[cover as SurfaceId], damp);
  return standing ? puddleSurface(surfaceById(base)) : dampSurface(surfaceById(base), 1);
}

/**
 * The wear cell of square (cellX, cellY), made from the ground there if new.
 * @param cellX the cell's column (x / WEAR_CELL)
 * @param cellY the cell's row
 * @param always make it even where wheels change nothing (a gouge: world/metalscrape.ts)
 * @returns the cell, or null where nothing can ever change
 */
export function getCell(cellX: number, cellY: number, always = false): WearCell | null {
  const key = wearKey(cellX, cellY);
  let cell = wearMap.get(key);
  if (!cell) {
    const layers = layersAt((cellX + 0.5) * WEAR_CELL, (cellY + 0.5) * WEAR_CELL);
    // nothing in this cell can ever change: do not create it (keeps the map to cells that matter)
    if (!always && !layers.cover && !BASE_WEAR[layers.base] && !packedSnowWears(layers.base)
      && WEATHER.wetness === 0 && !digsDry(layers.base)) return null;
    cell = { cx: cellX, cy: cellY, base: layers.base, cover: layers.cover,
      orig: groundOrig(layers), passes: 0, scrub: 0, dry: 0, standing: layers.standing,
      lastSeenTime: -100, fixed: layers.fixed, laid: layers.fixed ? null : layers.cover,
      area: layers.area };
    cell.current = cell.orig;
    wearMap.set(key, cell);
    noteDeckCell(cell, cellX * WEAR_CELL);
  }
  return cell;
}
/**
 * One pass over a water (WET cover) cell: standing water churns into a soft base (WATER_MIX: any
 * tyre, WATER_CHURN_CHANCE a pass, always by the 3rd) or clears (puddles.ts puddleClearBy: 3
 * passes, 2 hot, 1 on rain tyres); damp ground dries a line by tyre heat (dryAmount).
 * @param cell the wear cell (changed in place)
 * @param tyreTemp the tyre temperature (C)
 */
export function passWetCell(cell: WearCell, tyreTemp: number): void {
  if (cell.standing && WATER_MIX[cell.base]
    && (++cell.passes >= 3 || Math.random() < WATER_CHURN_CHANCE)) cell.dry = 1;
  else cell.dry += cell.standing ? puddleClearBy(tyreTemp) : dryAmount(tyreTemp);
  if (cell.dry >= 1) {
    cell.cover = null;
    cell.base = WATER_MIX[cell.base] || cell.base;
    cell.passes = 0;
    cell.dry = 0;
  }
}
/**
 * One pass over a bare cell: the base wears down its chain and the ruts deepen.
 * @param cell the wear cell (changed in place)
 */
function passBareCell(cell: WearCell, damp: number): void {
  const rule = BASE_WEAR[cell.base];
  // wet ground wears a pass sooner (owner's table: grass / dirt 2 -> 1, mud 3 -> 2)
  const need = rule ? rule[1] - (damp >= WET_WEAR_FROM ? 1 : 0) : 0;
  if (rule && ++cell.passes >= need) {
    const wet = damp >= WET_WEAR_FROM;
    // worn dirt goes to mud or gravel by its dampness and the track's heat (dig.ts)
    cell.base = nextBaseOf(cell.base, rule[0], wet, wet ? 1 : damp / WET_WEAR_FROM, WEATHER.trackC);
    cell.passes = 0;
  } else if (!rule) {
    cell.base = dampWornTo(cell.base, damp >= WET_WEAR_FROM, WEATHER.trackC) || cell.base;
  }
  digRut(cell, damp);
}
/**
 * RUTS THAT DEEPEN (step 3; user: the "vector dips" - "mud turns to thick mud / vector dips;
 * sand and gravel also have the chance to create vector dips"). A pass digs the cell down by
 * its rule's step (dig.ts) to its floor, at the pace for its dampness. It is
 * real height: the suspension feels it and gravity on its sides pulls wheels into the groove.
 * @param cell the wear cell (changed in place)
 * @param damp how damp the cell is, 0..1
 */
function digRut(cell: WearCell, damp: number): void {
  const rutRule = digRuleOf(cell.base);
  if (!rutRule || Math.random() >= rutRule.chance) return;
  const was = cell.rut || 0;
  cell.rut = Math.min(rutRule.max, was + rutRule.step * digPace(cell.base, damp >= WET_WEAR_FROM));
  // repaint the shading only when the depth crosses a 2 cm band (a repaint per pass would
  // thrash the tile cache)
  if (Math.floor(cell.rut / 0.02) !== Math.floor(was / 0.02)) wearDirty.push(cell);
}
// Apply one PASS to a cell (debounced by the caller).
export function passCell(cell: WearCell, tyreTemp = 18): void {
  const damp = cellDamp(cell, wearClock);
  const wet = damp >= WET_WEAR_FROM;
  if (cell.cover === 'snow') {
    passWinterSnow(cell, wet, SNOW_TO_ICE);
  } else if (cell.cover === 'wet' || isLiquidCover(cell.cover)) passLiquidCell(cell, tyreTemp);
  else if (cell.cover === 'glass') passGlassCell(cell);
  else if (packedSnowWears(cell.cover || cell.base)) passPackedSnowCell(cell, wet);
  else if (cell.cover === 'ice') {
    crackPass(cell, wearDirty);
    passIceCell(cell, wet, tyreTemp);
  }
  else if (!cell.cover) passBareCell(cell, damp);
  // the tyre dries its line in the rain (as it dries a wet zone: dryAmount, damp ground)
  if (cell.cover !== 'wet') dryCellLine(cell, wearClock, dryAmount(tyreTemp));
  const now = cell.cover || cell.base;
  if (now !== cell.current) { cell.current = now; wearDirty.push(cell); }
}
// Slip scrubbing a cell's ice (metres of slip this step).
function scrubCell(cell: WearCell, slipM: number): void {
  if (cell.cover !== 'ice') return;
  cell.scrub += cellDamp(cell, wearClock) >= WET_WEAR_FROM ? slipM * 2 : slipM;
  // scrubbed ice leaves MELTWATER, not bare ground (requirement: after snow / ice water should be
  // left) — a puddle that then churns into its base by the WATER_MIX rules, so ice over grass ends
  // as mud.
  if (cell.scrub >= ICE_SCRUB * crackScrubFactor(cell)) {
    cell.cover = 'wet';
    cell.standing = true;
    cell.dry = 0;
    cell.scrub = 0;
    cell.passes = 0;
    cell.current = 'wet';
    wearDirty.push(cell);
  }
}

// Kept for tools/phase1check.mjs: one pass at a point, debounced in ms. Same rules as the game.
export function recordWearAt(
  x: number, y: number, _baseIdUnused: unknown,
  timeMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()), tyreT = 18,
): string | null | undefined {
  if (FIX.oneliquid) liquidTrack(x, y, tyreT);
  const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL));
  if (!cell) return null;
  if (timeMs / 1000 - cell.lastSeenTime > 0.35) passCell(cell, tyreT);
  cell.lastSeenTime = timeMs / 1000;
  return cell.current;
}

// Rut depth at a point, BILINEAR between cell centres so the groove has smooth sides (a step would
// be an infinite slope).
/**
 * The rut depth of one wear cell (0 when it is not worn).
 * @param cellI the cell column
 * @param cellJ the cell row
 * @returns the depth, m
 */
function depthAt(cellI: number, cellJ: number): number {
  const neighbour = wearMap.get(wearKey(cellI, cellJ));
  return neighbour && neighbour.rut ? neighbour.rut : 0;
}
export function rutAt(x: number, y: number): number {
  if (wearMap.size === 0) return 0;
  const gridX = x / WEAR_CELL - 0.5, gridY = y / WEAR_CELL - 0.5;
  const i = Math.floor(gridX), j = Math.floor(gridY), fracX = gridX - i, fracY = gridY - j;
  const d00 = depthAt(i, j), d10 = depthAt(i + 1, j), d01 = depthAt(i, j + 1), d11 = depthAt(i + 1,
    j + 1);
  if (!(d00 || d10 || d01 || d11)) return 0;
  return (d00 * (1 - fracX) + d10 * fracX) * (1 - fracY)
    + (d01 * (1 - fracX) + d11 * fracX) * fracY;
}

export function getWornSurface(x: number, y: number): Surface | null {
  const cell = wearMap.get(wearKey(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL)));
  if (!cell) return null;
  // cracked ice grips more (icecrack.ts); no rain reaches a tunnel's floor
  const damp = roofed(x, y) ? 0 : cellDamp(cell, wearClock);
  // (worn sand on bare ground is a thin layer - dig.ts wornLayer)
  // (a stain soaked into soft ground is the ground's own grip: soak.ts)
  const cover = isStain(cell) ? null : liquidCoverAt(cell, x, y);
  const layer = !cover || cover === 'glass' ? wornLayer(cell.base, cell.orig) : null;
  if (layer) return dampSurface(layer, damp);
  const surface = surfaceOf(cell.base, cover, cell.standing, damp);
  const thin = liquidIsThin(cell, x, y);
  const felt = thin ? thinnedGrip(surfaceOf(cell.base, null, false, damp), surface) : surface;
  return crackedIce(felt, cell);
}

// THE GROUND under a point: its height in metres and what it grips like. Everything about the
// world's surface is this one function; main.ts reads it and vehicle.js integrates over it.
/**
 * The surface of the floor at a point: its worn cell, else its layers in today's weather.
 * @param x world x, m
 * @param y world y, m
 * @returns the surface
 */
function floorSurfaceAt(x: number, y: number): Surface {
  const worn = getWornSurface(x, y);
  if (worn) return worn;
  const layers = layersAt(x, y);
  return surfaceOf(layers.base, layers.cover, layers.standing, roofed(x, y) ? 0
    : WEATHER.wetness);
}

/**
 * Whether a point is under a roof, where no rain reaches: a tunnel's floor (a filed x:
 * world/deckwear.ts), or a zone the level roofs (LEVEL._roofs: GETAWAY STOCKHOLM's tunnels).
 * @param x world x as filed, m
 * @param y world y, m
 * @returns true under a roof
 */
const roofed = (x: number, y: number): boolean => (isDeckX(x) && deckOfX(x)?.kind === 'tunnel')
  || (!!LEVEL._roofs && LEVEL._roofs.some((zone) => underRoof(zone, x, y)));

/**
 * Whether a point is inside a roof's (rotated) rect.
 * @param zone the roof zone (x, y its middle, w along its rot, h across)
 * @param x world x, m
 * @param y world y, m
 * @returns it is
 */
function underRoof(zone: { x: number; y: number; w: number; h: number; rot?: number }, x: number,
  y: number): boolean {
  const cosR = Math.cos(zone.rot || 0), sinR = Math.sin(zone.rot || 0);
  const dx = x - zone.x, dy = y - zone.y;
  return Math.abs(dx * cosR + dy * sinR) <= zone.w / 2
    && Math.abs(-dx * sinR + dy * cosR) <= zone.h / 2;
}

/**
 * The surface a wheel touches at a point - groundAt's surface without the heights (the marks and
 * spray of each wheel: stepWear).
 * @param x world x, m
 * @param y world y, m
 * @returns the surface
 */
export function wheelSurfaceAt(x: number, y: number): Surface {
  const overX = Math.max(x - FX1, FX0 - x), overY = Math.max(y - FY1, FY0 - y);
  // (a crossing's own ground, filed far off the level, is all floor: world/deckwear.ts)
  return Math.max(overX, overY) <= -KERB_W || isDeckX(x) || hasOpenEdge() ? floorSurfaceAt(x, y)
    : groundAt(x, y).surface;
}

export function groundAt(x: number, y: number): Ground {
  // (a place that is not a number - a puff or part gone wrong - is the verge, never a throw: the
  // run-off's band below would be NaN and its surface missing)
  if (!Number.isFinite(x + y)) {
    return { h: 0, surface: dampSurface(SURFACES.grass, WEATHER.wetness) };
  }
  // e = metres past the floor edge (negative inside); on the square it is max(|x|, |y|) - FLOOR, as
  // before (S-B: any rectangle)
  const overX = Math.max(x - FX1, FX0 - x), overY = Math.max(y - FY1, FY0 - y),
    over = overX > overY ? overX : overY;

  // --- on the floor: whatever zone you are standing in, plus any bumps laid on top of it
  if (over <= -KERB_W || hasOpenEdge()) {
    const surface = floorSurfaceAt(x, y);
    return { h: roughAt(x, y, surface.rough) + bumpAt(x, y), surface: surface };
  }

  // --- the box's edge: the kerb, the verge, the gravel trap (world/edgeground.ts)
  return boxEdgeGround(x, y, overX, overY, over);
}

/**
 * groundAt(x, y).surface, without working out the heights (the AI's plan reads the surface of
 * thousands of points when the ground's grip moves).
 * @param x world x, m
 * @param y world y, m
 * @returns the surface
 */
export function groundSurfaceOnly(x: number, y: number): Surface {
  if (!Number.isFinite(x + y)) return dampSurface(SURFACES.grass, WEATHER.wetness);
  const overX = Math.max(x - FX1, FX0 - x), overY = Math.max(y - FY1, FY0 - y),
    over = overX > overY ? overX : overY;
  if (over <= -KERB_W || hasOpenEdge()) return floorSurfaceAt(x, y);
  return boxEdgeGround(x, y, overX, overY, over).surface;
}

// A HOT tyre (above HOT_TYRE) over snow or water counts its pass TWICE with HOT_EXTRA_CHANCE; on
// ice the slip it scrubs with is multiplied by heatScrub.
const HOT_TYRE = 80, HOT_EXTRA_CHANCE = 0.5;
// m/s of slip from which a wheel is SLIDING, not driving (its passes count twice)
const SLIDE_WEAR_MIN = 4;
// ?tracks (world/trackwear.ts): a stored pass's wheel point, and each car's pass moves the clock on
export const replayWearPoint = (x: number, y: number, tyreT: number): boolean =>
  recordWearPoint(x, y, wearClock, tyreT);
export const bumpWearClock = (seconds: number): void => { wearClock += seconds; };
/**
 * One wheel point's pass over its wear cell (debounced per cell).
 * @returns true when the wheel pushed into a bush cell (a new pass, the bush still standing)
 */
function recordWearPoint(x: number, y: number, simTime: number, tyreT = 0,
  sliding = false, metal = false, seen: WheelSeen | null = null): boolean {
  if (FIX.oneliquid) liquidTrack(x, y, tyreT, seen);
  const cellI = Math.floor(x / WEAR_CELL), cellJ = Math.floor(y / WEAR_CELL);
  const cell = getCell(cellI, cellJ);
  if (!cell) return false;
  let intoBush = false;
  if (seen ? takeCell(seen, wearKey(cellI, cellJ)) : simTime - cell.lastSeenTime > 0.35) {
    intoBush = cell.base === 'bush';
    if (metal) { cell.lastSeenTime = simTime; return intoBush; }   // metal: a bush only
    passCell(cell, tyreT);
    // a sliding (crashing, spinning, drifting) wheel tears the ground: its pass counts twice
    if (sliding) passCell(cell, tyreT);
    // a hot tyre packs / melts SNOW faster (water now dries by temperature inside passCell)
    if (tyreT > HOT_TYRE && cell.cover === 'snow' && Math.random() < HOT_EXTRA_CHANCE)
      passCell(cell, tyreT);
  }
  if (!seen) cell.lastSeenTime = simTime;
  return intoBush;
}

/**
 * One wheel's swept path over the wear cells this step, and the ice it scrubs (a car's tyre:
 * stepWear; a trailer's: world/trailwear.ts, with its wheel's memory of cells).
 * @param car the body
 * @param tyre its tyre index (0..3, carWheels order)
 * @param prevWheel where the wheel was
 * @param currWheel where it is
 * @param slip the wheel's slip speed, m/s
 * @param dt the step, s
 * @param seen the wheel's memory of cells (a trailer's), or null
 */
export function sweepWheel(car: CarBody, tyre: number, prevWheel: { x: number; y: number },
  currWheel: { x: number; y: number }, slip: number, dt: number, seen: WheelSeen | null): void {
  const dx = currWheel.x - prevWheel.x, dy = currWheel.y - prevWheel.y;
  // Interpolate continuously along each tyre's swept path: zero gaps even at high speed
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (WEAR_CELL * 0.45)));
  notePass(car, tyre, dx, dy);
  const sliding = slip > SLIDE_WEAR_MIN, metal = metalCorner(car, CORNER_OF_WHEEL[tyre]);
  for (let step = 0; step <= steps; step++) {
    const frac = step / steps;
    if (recordWearPoint(prevWheel.x + dx * frac, prevWheel.y + dy * frac, wearClock,
      car.tyreT ? car.tyreT[tyre] : 0, sliding, metal, seen))
      bushPass(car, tyre, Math.hypot(car.vx, car.vy));
  }
  if (!metal) scrubIceUnder(car, currWheel, tyre, slip, dt);
}

// carWheels order is FL, FR, RL, RR (L = +lateral), the tyres' index too (0..3).
export function stepWear(car: CarBody, dt: number, shiftX = 0): void {
  if (isNewWearStep(car)) wearClock += dt;
  if (Math.hypot(car.vx, car.vy) < 0.6 || hasOwnWheelWear(car)) return;
  const curr = carWheels(car);
  // on a bridge or in a tunnel the wheels wear its own ground (world/deckwear.ts)
  if (shiftX) for (const wheel of curr) wheel.x += shiftX;
  if (!car.prevWheels) car.prevWheels = curr;
  setPassTyre(car.spec.tyre);
  // A JUMP is not a tyre path (a traffic car moved kinematically out of view, a teleport): 3 m
  // in one step = 360 m/s at 120 Hz (MEASURED BUG, "dirt in the road"; tools/_dirtroad.mjs)
  if (Math.hypot(curr[0].x - car.prevWheels[0].x,
    curr[0].y - car.prevWheels[0].y) > 3) { car.prevWheels = curr; return; }
  // EACH WHEEL'S OWN GROUND for its mark, spray and ?axlegrip grip, read before this step's pass
  const wheelSurf = car.wheelSurf || (car.wheelSurf = []);
  for (let i = 0; i < 4; i++) wheelSurf[i] = wheelSurfaceAt(curr[i].x, curr[i].y);
  car.wheelSurfClock = wearClock;
  for (let i = 0; i < 4; i++) sweepWheel(car, i, car.prevWheels[i], curr[i],
    i < 2 ? car.t.slipSpeedF : car.t.slipSpeedR, dt, null);
  car.prevWheels = curr;
}

/**
 * ICE SCRUB: only a wheel that is actually sliding or locked wears ice (front axle = wheels 0, 1).
 * @param car the car
 * @param wheel the wheel's spot now
 * @param i the wheel (carWheels order)
 * @param slip its axle's slip speed, m/s
 * @param dt the step, s
 */
function scrubIceUnder(car: CarBody, wheel: { x: number; y: number }, i: number, slip: number,
    dt: number) {
  if (slip <= ICE_SCRUB_MIN) return;
  const cell = getCell(Math.floor(wheel.x / WEAR_CELL), Math.floor(wheel.y / WEAR_CELL));
  // hot rubber melts ice faster: x1 at 60 C rising to x1.67 at 120 C (was x3: hot tyres melted
  // ice too easily)
  const heatScrub = car.tyreT ? 1 + Math.min(1, Math.max(0,
    (car.tyreT[i] - 60) / 90)) : 1;
  if (cell) scrubCell(cell, slip * dt * heatScrub);
}

// Put the ground under the car (a bridge's deck or a tunnel's floor on one: world/crossinggeo.ts).
// Lives HERE so the game and every harness run the identical code (a tool's own copy once
// reported load 1.00 at every speed). Sampled AT EACH AXLE, not at the centre: a 2.6 m wheelbase
// over a 3.5 m kerb means the front is cresting while the rear still climbs - the whole character
// of riding a kerb, one end light while the other still grips; one sample point would average it
// away. LOCAL LOOKUP HINT (AI stage 1: applyGround made 34 track lookups per car per
// physics step — slope, bump steer, camber, kerbs — each a fresh grid search; with 6 cars that was
// a third of the frame). The car is looked up ONCE; the samples around it search only the 21
// segments either side of its nearest one, and that answer is used only when the point is ON the
// road (within half width + 3 m) — then no other part of the lap can be nearer (legs are >= 33 m
// apart on every level). Anything else gets the full search.
export let qsHintSub: Subtrack | null = null, qsHint = -1;
export function applyGround(car: CarBody, dt: number): void {
  const st0 = LEVEL.subtrack;
  // a car on the ground is on the road it is on, not the one below a crossover (trackunder.ts)
  const was = queriesAt(queryLevelOf(car));
  try {
    if (st0) { const hit = querySubtrack(st0, car.x,
      car.y); qsHintSub = hit.seg != null ? st0 : null; qsHint = hit.seg ?? -1; }
    applyGroundInner(car, dt);
  } finally { qsHintSub = null; qsHint = -1; queriesAt(was); }
}
// FEWER GROUND LOOKUPS (owner approved). Every car asks for the smooth ground
// height ~22 times a physics step (120 a second): a central-difference slope (4 heights) under each
// of the 4 wheels, 2 more heights for the bump steer and 4 for the front axle's slope - mostly
// overlapping questions (MEASURED: Brands, 5 cars, CPU x4, applyGround 2.1 s in 15 s). With the
// switch each wheel's slope is a forward difference from its own height plus one step along x and
// one along y (3 heights), the bump steer reuses the two front wheels' heights, and the front
// axle's slope is the mean of its two wheels' slopes: 12 heights a step (same plane, 0.15 m off).
export const LOOKUP_STEP = 0.3;   // m, slopeAt's step
const wheelGround = { h: 0, gx: 0, gy: 0 };   // one wheel's height and slope, reused
// the front wheels' bank-free heights and the front axle's slope, kept for the bump steer
const frontWheels = { right: 0, left: 0, gx: 0, gy: 0 };
/**
 * One wheel's smooth height and its slope from 3 lookups (forward differences), into wheelGround.
 * @param x world x, m
 * @param y world y, m
 */
function sampleWheelGround(x: number, y: number): void {
  const height = bumpAt(x, y, true);
  wheelGround.h = height;
  wheelGround.gx = (bumpAt(x + LOOKUP_STEP, y, true) - height) / LOOKUP_STEP;
  wheelGround.gy = (bumpAt(x, y + LOOKUP_STEP, true) - height) / LOOKUP_STEP;
}

/**
 * The slope force (and bump steer) on a grounded car, set into slopeLong / slopeLat / slopeYaw.
 * @param car the car body (slope fields are written)
 * @param cosH cos of the car heading
 * @param sinH sin of the car heading
 */
function applySlopeForces(car: CarBody, cosH: number, sinH: number): void {
  const spec = car.spec;
  // PER AXLE, under each wheel (ruts: sampled at the centre the car sits on the ridge between two
  // grooves and is pushed sideways; at the wheels each side is pulled back into its own groove).
  // Each axle carries its static share of the weight, and the two axles' sideways pushes act at
  // the axles — so an off-centre whoop or dip under the FRONT wheels tugs the nose toward the dip
  // / away from the hump (requirement: dips and whoops should gently affect steering).
  const perpSin = -sinH, perpCos = cosH,
    wheelbase = spec.lf + spec.lr;
  const weight = spec.mass * car.mods.mass * 9.81;
  let Flong = 0, Flat = 0, yawMoment = 0;
  for (const [axleX, share, arm] of [[spec.lf, spec.lr / wheelbase, spec.lf], [-spec.lr,
    spec.lf / wheelbase, -spec.lr]]) {
    let slopeX = 0, slopeY = 0;
    const hw2 = halfTrackAt(spec, arm < 0);
    for (const side of [1, -1]) {
      const wheelX = car.x + cosH * axleX + perpSin * hw2 * side,
        wheelY = car.y + sinH * axleX + perpCos * hw2 * side;
      sampleWheelGround(wheelX, wheelY);
      slopeX += wheelGround.gx / 2;
      slopeY += wheelGround.gy / 2;
      // side +1 is the car's right (the bump steer's heightRight)
      const bankFree = wheelGround.h - bankHeightAt(wheelX, wheelY);
      if (arm > 0 && side > 0) frontWheels.right = bankFree;
      else if (arm > 0) frontWheels.left = bankFree;
    }
    if (arm > 0) { frontWheels.gx = slopeX; frontWheels.gy = slopeY; }
    // cap at 45 deg
    const gmag = Math.hypot(slopeX, slopeY), slopeScale = gmag > 1 ? 1 / gmag : 1;
    const Fwx = -weight * share * slopeX * slopeScale,
      Fwy = -weight * share * slopeY * slopeScale;
    const forceLong = Fwx * cosH + Fwy * sinH, forceLat = -Fwx * sinH + Fwy * cosH;
    // lateral push x lever arm = yaw
    Flong += forceLong; Flat += forceLat; yawMoment += arm * forceLat;
  }
  yawMoment += bumpSteerYaw(car, cosH, sinH, weight);
  car.slopeLong = Flong; car.slopeLat = Flat; car.slopeYaw = yawMoment;
}

/**
 * BUMP STEER: the front wheel that drops (into a dip, or off the far side of a whoop) tugs the
 * nose toward its side — the tramlining a real car's steering does. +y is the car's right, and
 * a right turn is positive yaw, so a LOWER right wheel (hL > hR) adds positive yaw. Strength
 * BUMP_STEER x front weight x height difference (m). banking excluded: a steady cross-slope is
 * not a bump, and the slope push already slides you down it. With fewer lookups the heights and
 * the front slope come from the slope pass (frontWheels).
 * @param car the car body
 * @param cosH cos of the car heading
 * @param sinH sin of the car heading
 * @param weight the car's weight, N
 * @returns the yaw moment, N m
 */
function bumpSteerYaw(car: CarBody, cosH: number, sinH: number, weight: number): number {
  const spec = car.spec, hw2 = (spec.trackWidth || 1.5) / 2, perpSin = -sinH, perpCos = cosH;
  const heightRight = frontWheels.right, heightLeft = frontWheels.left;
  const slopeX = frontWheels.gx, slopeY = frontWheels.gy;
  // BUMPS ONLY, never an even slope (requirement: I think the bowl on the lab is broken): on the
  // bowl wall the left / right difference was PERMANENT and dragged the nose toward the middle the
  // whole way round. Subtract what a flat plane with the local slope would give, so a steady
  // cross-slope (bowl, hill, banking) reads zero.
  // hL - hR on a flat tilted plane
  const plane = -2 * hw2 * (slopeX * perpSin + slopeY * perpCos);
  return BUMP_STEER.k * weight * (spec.lr / (spec.lf + spec.lr)) * Math.max(-0.4, Math.min(0.4,
    (heightLeft - heightRight) - plane));
}
function applyGroundInner(car: CarBody, dt: number): void {
  const spec = car.spec;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const frontX = car.x + cosH * spec.lf, frontY = car.y + sinH * spec.lf;
  const rearX = car.x - cosH * spec.lr, rearY = car.y - sinH * spec.lr, deck = crossingOf(car);
  const frontGround = deck ? deckGround(deck, frontX, frontY) : groundAt(frontX, frontY);
  const rearGround = deck ? deckGround(deck, rearX, rearY) : groundAt(rearX, rearY);
  // a deck's surface is its own ground's (its water, oil: world/deckwear.ts)
  const shiftX = deck ? deckShiftOf(car) : 0;
  if (deck) frontGround.surface = floorSurfaceAt(frontX + shiftX, frontY);
  if (deck) rearGround.surface = floorSurfaceAt(rearX + shiftX, rearY);
  // The true discrete derivative, so driving ALONG a ridged kerb shakes the car for exactly the
  // same reason crossing one does. There is no separate "rumble" code anywhere, and there should
  // not be. FIRST STEP AFTER A RESET (requirement: resetting on terrain causes the car to get stuck
  // when pulling away). reset zeroes the ground + suspension heights, so on a hill the first
  // derivative read the whole hill as one step: MEASURED a reset 7.5 m up Sweaty Lamb
  // launched the car 106 m into the air (Slidden Hill 67 m; Castle Kum's 1.1 m crest 1.1 s of air).
  // Now the first step after a reset puts the ground AND the body at the local height with no
  // vertical speed.
  if (!car.groundInit) {
    car.groundF = frontGround.h;
    car.groundR = rearGround.h;
    car.zF = frontGround.h;
    car.zR = rearGround.h;
    car.zvF = 0;
    car.zvR = 0;
    car.groundInit = true;
  }
  car.groundVF = (frontGround.h - car.groundF) / dt; car.groundF = frontGround.h;
  car.groundVR = (rearGround.h - car.groundR) / dt; car.groundR = rearGround.h;
  // car.surface stays the rear ground (sounds, the HUD); ?axlegrip: each axle reads its own, below
  car.surface = rearGround.surface;

  // Corner banking physics (PLAN.md §3): on banked turns (e.g. Naffcar), the slope hauls the car
  // inward SLOPE FORCE (step 3; requirement: vector dips... push in all 8 directions, out and in).
  // Gravity along the smooth terrain: F = -m g grad(h), world frame -> body frame. Bumps push OUT,
  // dips and banking pull IN/DOWN. Only on the ground (an airborne car falls straight).
  // Replaces the old bank FORCE, which pushed 0.3 g to the car's left anywhere past |x| 130 — grass
  // included (fixed earlier today); banking is now real height (bankHeightAt).
  car.bankLatForce = 0; car.bankLoadFactor = 1.0;
  if (car.air > 0) { car.slopeLong = 0; car.slopeLat = 0; car.slopeYaw = 0; }
  else if (deck) deckSlope(car, deck, cosH, sinH);
  else applySlopeForces(car, cosH, sinH);
  car.bellyDepth = car.air > 0 || deck ? 0 : bellyDepth(car, cosH, sinH);
  // Dynamic surface wear: continuous swept tyre paths for all 4 wheels (a crossing's own ground)
  stepWear(car, dt, shiftX);
  axleGroundStep(car, shiftX, wearClock, wheelSurfaceAt, carWheels);
}

export function resetPATCH_GRID(): void {
  PATCH_GRID = new Map();
  PATCH_ORDER = new Map();
}
