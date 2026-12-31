// THE COVER FIELD ON THE GPU (world/coverfield.ts). The weather's water, ice and
// snow lie where its levels are above each point's catch; here every FIELD_SQ square's catch (the
// same numbers the physics reads, computed on the CPU per CHUNK_SQ-square chunk into a
// world-anchored grid texture that wraps every GRID_SQ squares, like the hill shading) is
// compared with the levels per screen pixel, so the coat grows and shrinks with no ground
// repainting: a frame costs one texture read per pixel. A MASK texture keeps the field off what
// the tiles show instead: the level's own covers (zones, LEVEL.covers) and the wear cells the
// tyres changed (cleared, packed, polished); and it carries, by code, the cells whose cover the
// field itself draws: the tyres' water, ice, snow and packed snow, cracked ice, oil, fuel, milk
// and glass, a liquid's stain on soft ground (?fluidsoak) and a square a tyre thinned
// (?oneliquid). Squares whose chunk is not computed yet show no
// field (masked) until it is, within CHUNK_BUDGET_MS a frame, the view first. The mask also
// carries each square's LEVEL AREA (1..4, coverfield.ts AREA_KINDS: the level's own water, snow,
// ice, packed snow), whose own levels are tried before the weather's; a bare
// square of mud (5) or thick mud (6) is ice where the frost reaches (coverfield.ts FROST).
// Each kind's look is in coverlooks.ts.
import { GLASS_LOOK, STAIN_LOOK, glslList } from "./coverlooks.ts";
import { liquidLooksGlsl } from "./liquidglsl.ts";
import { isPartlyWiped } from "../world/liquids.ts";
import { pieceCode, waterPieceCode } from "./liquidmask.ts";
import { FIX } from "../core/fixes.ts";
import { LEVEL } from "../world/state.ts";
import { groundDirtyAreas } from "../world/puddles.ts";
import {
  wearMap, wearEpoch, wearKey, WEAR_CELL, groundSurfaceAt, layersAt,
} from "../world/wear.ts";
import {
  AREA_KINDS, AREAS, FIELD, FIELD_SQ, FROST, areaKindOf, catchAt, cellOwned, SNOW_SEED, WATER_SEED,
} from "../world/coverfield.ts";
import type { Levels } from "../world/coverfield.ts";
import type { WearCell } from "../world/types.ts";
import { CRACK_STEPS } from "../world/icecrack.ts";
import {
  CRACK_CODE, FORCED_CODE, FUEL_CODE, FUEL_STAIN_CODE, GLASS_CODE, LIQUID_CODES, MILK_CODE,
  MILK_STAIN_CODE, MUD_CODE, OIL_CODE, OIL_STAIN_CODE, THIN_CODE, mudCode, ownedCode,
} from "./glfieldcodes.ts";
import { createChunkStore } from './chunkstore.ts';
import { farFieldBlock } from './farfield.ts';
import { blockOf, FAR_BLOCK, isWornIn } from './farland.ts';
import { edgeOf, roadNear } from './roadedge.ts';
import { buildProgram, gridTexture, uploadBytes } from './glprogram.ts';
import type { PaintCamera } from "./glpaint.ts";
import type { ShadeRect } from "./glshade.ts";


const CHUNK_SQ = 16;               // squares per chunk side (8 m)
const GRID_CHUNKS = 64;            // chunks per side of the wrapping grid: 1024 squares, 512 m
const GRID_SQ = CHUNK_SQ * GRID_CHUNKS;
const CHUNK_M = CHUNK_SQ * FIELD_SQ;
// ms a frame for computing chunks (the view first, then what the widest zoom shows)
const CHUNK_BUDGET_MS = 2;
// squares per wear cell side (a wear cell is 1.5 m, a square 0.5 m: they share the grid)
const CELL_SQ = Math.round(WEAR_CELL / FIELD_SQ);

/**
 * A stain's look as a GLSL vec4 of the square: its body, at the alpha of its rim where a square's
 * neighbour is bare ground, else of its middle.
 * @param look the stain's body, alpha and rim alpha
 * @returns the GLSL expression
 */
const stainGlsl = (look: { body: number[]; alpha: number; rim: number }): string =>
  `vec4(vec3(${glslList(look.body)}), rim ? ${glslList([look.rim])} : ${glslList([look.alpha])})`;

// a full-screen quad without vertex data
const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

// each pixel reads its square's catch and mask; a square is water, ice or snow by the levels
// (coverfield.ts fieldCoverAt), with a rim where a neighbour is not; the camera's square and its
// place inside it come from the CPU in double precision, so far from the origin nothing jitters
const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform float canvasHeight;
uniform vec2 cameraPx;
uniform float devPerMetre;
uniform vec2 camInSq;          // the camera inside its square, m
uniform ivec2 camSq;           // the camera's square
uniform vec4 levels;           // the weather's water, snow, ice, packed snow
uniform vec4 areaLevels[4];    // each level area's (coverfield.ts AREA_KINDS)
uniform vec2 frost;            // the frost on mud and on thick mud
uniform highp sampler2D catchTex;
uniform highp sampler2D maskTex;
out vec4 colour;
uniform vec4 edgeLight;        // the road-edge band's lighter end: rgb and strength
uniform vec4 edgeDark;         // its darker end: rgb, and the snow thickness it switches at
float edgeFlag = 0.0;
const int GRID = ${GRID_SQ};
const float SQ = ${FIELD_SQ.toFixed(2)};
// a square this far under its level has no bare neighbour (the catch moves less per square)
const float RIM_DEPTH = 0.2;
// the snow thickness range over which the road-edge band changes from its light shade to its dark
const float EDGE_BLEND = 0.3;
ivec2 slotOf(ivec2 square) { return ((square % GRID) + GRID) % GRID; }
// 0 nothing, 1 water, 2 ice, 3 snow, 4 packed snow, by the one order (coverfield.ts
// coverOfLevels): water, then snow / packed snow, then ice, water and ice each from the lowest
// catch up
int kindIn(vec4 lv, vec2 catchValue, out float depth) {
  if (catchValue.r < lv.x) { depth = lv.x - catchValue.r; return 1; }
  if (lv.y > 0.0 && lv.y > catchValue.g) { depth = lv.y - catchValue.g; return 3; }
  if (lv.w > 0.0 && lv.w > catchValue.g) { depth = lv.w - catchValue.g; return 4; }
  if (catchValue.r < lv.z) { depth = lv.z - catchValue.r; return 2; }
  depth = 0.0;
  return 0;
}
// a kind's place in the one order (coverfield.ts STACK_ORDER): water, snow, packed snow, ice
int stackRank(int kind) {
  return kind == 1 ? 0 : kind == 3 ? 1 : kind == 4 ? 2 : kind == 2 ? 3 : 9;
}
// -1 the tiles show it (masked); else the square's area's cover, then the weather's
int kindOf(ivec2 square, out float depth) {
  ivec2 slot = slotOf(square);
  int code = int(texelFetch(maskTex, slot, 0).r * 255.0 + 0.5);
  depth = 0.0;
  if (code == 255) return -1;
  // a tyre-made cover (7 water, 8 ice, 9 snow, 10 packed snow; 11..14 cracked ice; oil), a rim
  // where it meets bare ground
  if (code >= 7) {
    depth = RIM_DEPTH * 0.5;
    if (code == ${OIL_CODE}) return 5;
    if (code == ${GLASS_CODE}) return 6;
    if (code == ${FUEL_CODE}) return 7;
    if (code == ${MILK_CODE}) return 8;
    if (code == ${OIL_STAIN_CODE}) return 9;
    if (code == ${FUEL_STAIN_CODE}) return 10;
    if (code == ${MILK_STAIN_CODE}) return 11;
    if (code >= ${THIN_CODE} && code < ${THIN_CODE + 4}) return 12 + code - ${THIN_CODE};
    return code == 7 ? 1 : code == 8 ? 2 : code == 9 ? 3 : code == 10 ? 4 : 2;
  }
  vec3 catchRgb = texelFetch(catchTex, slot, 0).rgb;
  vec2 catchValue = catchRgb.rg;
  edgeFlag = catchRgb.b;
  int kind = code > 0 && code < 5 ? kindIn(areaLevels[code - 1], catchValue, depth) : 0;
  // the area's cover and the weather's stack by the one order (coverfield.ts stackCovers)
  float weatherDepth;
  int weather = kindIn(levels, catchValue, weatherDepth);
  if (stackRank(weather) < stackRank(kind)) { kind = weather; depth = weatherDepth; }
  if (kind > 0 || code < 5) return kind;
  // bare mud (5) or thick mud (6): ice under its frost
  float frostLevel = code == 5 ? frost.x : frost.y;
  if (catchValue.r >= frostLevel) return 0;
  depth = frostLevel - catchValue.r;
  return 2;
}
${liquidLooksGlsl()}
// each cover's look (owner: ice, water and packed snow looked too alike): water dark and clear,
// ice a glassy cyan with shine streaks, packed snow a neutral grey-white with a fine grain per
// square, fresh snow white; oil black with a dark purple sheen and edges (owner), the ice's
// pixel streaks
vec4 lookOf(int kind, bool rim, float thick, float sheen, ivec2 square) {
  if (kind == 9) return ${stainGlsl(STAIN_LOOK.oil)};
  if (kind == 10) return ${stainGlsl(STAIN_LOOK.fuel)};
  if (kind == 11) return ${stainGlsl(STAIN_LOOK.milk)};
  int liquid = liquidOf(kind);
  if (liquid >= 0) {
    float streak = fract(float(square.x + square.y) * 0.027) < 0.1 ? 1.0 : 0.0;
    vec4 liquidLook = rim ? LIQUID_RIM[liquid]
      : vec4(mix(LIQUID_BODY[liquid], LIQUID_SHEEN[liquid],
        max(sheen, streak * LIQUID_STREAK[liquid]) * LIQUID_SHARE[liquid]),
        LIQUID_ALPHA[liquid] + LIQUID_THICK[liquid] * thick);
    // (a square a tyre thinned, kinds 12 .. 15, shows the ground through it)
    if (kind >= 12) liquidLook.a *= THIN_SHOW;
    return liquidLook;
  }
  if (kind == 2) {
    float streak = fract(float(square.x + square.y) * 0.027) < 0.1 ? 1.0 : 0.0;
    return rim ? vec4(0.85, 0.97, 1.0, 0.8)
      : vec4(mix(vec3(0.55, 0.82, 0.95), vec3(0.97, 1.0, 1.0), max(sheen * 0.6, streak) * 0.6),
        0.55 + 0.2 * thick);
  }
  if (kind == 4) {
    uint hash = uint(square.x * 73856093) ^ uint(square.y * 19349663);
    float grain = float((hash >> 7u) & 15u) / 15.0;
    return rim ? vec4(0.55, 0.55, 0.57, 0.7)
      : vec4(vec3(0.80, 0.80, 0.81) + (grain - 0.5) * 0.035, 0.86 + 0.12 * thick);
  }
  if (rim) return vec4(0.63, 0.71, 0.80, 0.6);
  vec3 snow = vec3(0.94, 0.95, 0.98);
  // ONE band, its shade chosen by contrast: where the snow is thin (the road shows through, grey)
  // it is lighter, where the snow is thick (near white) it is darker; the change takes EDGE_BLEND
  // of thickness
  float inBand = edgeFlag > 0.5 ? 1.0 : 0.0;
  float toDark = smoothstep(edgeDark.a - EDGE_BLEND, edgeDark.a, thick);
  vec3 band = mix(edgeLight.rgb, edgeDark.rgb, toDark);
  return vec4(mix(snow, band, edgeLight.a * inBand), 0.72 + 0.26 * thick);
}
// GLASS (world/debris.ts): tiny pale specks, GLASS_PX a square side (about the art pixel), on
// GLASS_SHARE of them; each glints by its own phase against where the CAMERA is, so as the view
// moves the glints wander and their colour drifts gently (owner); none between the specks
const int GLASS_PX = ${GLASS_LOOK.px};
const float GLASS_SHARE = ${glslList([GLASS_LOOK.share])};
uint glassHash(ivec2 speck) {
  uint hash = uint(speck.x * 73856093) ^ uint(speck.y * 19349663) ^ 3266489917u;
  hash = hash * 747796405u + 2891336453u;
  return hash ^ (hash >> 16u);
}
vec4 glassLook(ivec2 square, vec2 inSq) {
  ivec2 speck = square * GLASS_PX + ivec2(floor(inSq * float(GLASS_PX)));
  uint hash = glassHash(speck);
  if (float(hash & 1023u) / 1023.0 >= GLASS_SHARE) return vec4(0.0);
  float own = float((hash >> 10u) & 1023u) / 1023.0;
  vec2 camera = vec2(camSq) * SQ + camInSq;
  float glint = sin(dot(camera, vec2(0.9, 0.7)) + own * 40.0);
  float hue = 6.2832 * (own + 0.08 * dot(camera, vec2(0.3, 0.2)));
  vec3 tint = 0.5 + 0.5 * cos(hue + vec3(0.0, 2.1, 4.2));
  vec3 pale = mix(vec3(${glslList(GLASS_LOOK.pale)}), tint, 0.3);
  if (glint > 0.9) return vec4(mix(pale, vec3(1.0), 0.8), 1.0);
  return vec4(pale, 0.45 + 0.3 * max(glint, 0.0));
}
// a square's ice crack (world/icecrack.ts), 0..1: its mask code 11..14
float crackOf(ivec2 square) {
  int code = int(texelFetch(maskTex, slotOf(square), 0).r * 255.0 + 0.5);
  return code >= ${CRACK_CODE} && code < ${CRACK_CODE + CRACK_STEPS}
    ? float(code - ${CRACK_CODE - 1}) / ${CRACK_STEPS.toFixed(1)} : 0.0;
}
// a square's crack point, jittered inside it, and its 0..1 share (fewer cracks at a light crack)
vec3 crackPoint(ivec2 square) {
  uint hash = uint(square.x * 73856093) ^ uint(square.y * 19349663) ^ 2654435769u;
  hash = hash * 747796405u + 2891336453u;
  vec3 bytes = vec3(float((hash >> 8u) & 255u), float((hash >> 16u) & 255u),
    float((hash >> 24u) & 255u)) / 255.0;
  return vec3(bytes.xy * 0.8 + 0.1, bytes.z);
}
// cracked ice: a network of fine pale cracks (the edges between the squares' crack points,
// anchored to the world), more of them and wider the more cracked, the ice a touch frostier
vec4 crackedLook(vec4 look, float crack, ivec2 square, vec2 inSq) {
  float nearest = 9.0, second = 9.0, share = 1.0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec3 point = crackPoint(square + ivec2(dx, dy));
      float dist = length(vec2(dx, dy) + point.xy - inSq);
      if (dist < nearest) { second = nearest; nearest = dist; share = point.z; }
      else if (dist < second) second = dist;
    }
  }
  vec3 frosted = mix(look.rgb, vec3(0.92, 0.97, 1.0), 0.12 * crack);
  float width = max(0.04, 1.3 / (devPerMetre * SQ)) * (0.6 + 0.6 * crack);
  float edge = second - nearest;
  if (edge > width || share > 0.3 + 0.7 * crack) return vec4(frosted, look.a);
  float line = 1.0 - edge / width;
  return vec4(mix(frosted, vec3(0.97, 1.0, 1.0), 0.85 * line), mix(look.a, 0.85, line));
}
void main() {
  vec2 device = vec2(gl_FragCoord.x, canvasHeight - gl_FragCoord.y);
  vec2 fromCamera = (device - cameraPx) / devPerMetre;
  ivec2 square = camSq + ivec2(floor((fromCamera + camInSq) / SQ));
  vec2 inSq = (fromCamera + camInSq) / SQ - vec2(square - camSq);
  float depth, other;
  int kind = kindOf(square, depth);
  float edgeHere = edgeFlag;
  if (kind <= 0) discard;
  if (kind == 6) {
    vec4 speck = glassLook(square, inSq);
    if (speck.a <= 0.0) discard;
    colour = vec4(speck.rgb * speck.a, speck.a);
    return;
  }
  // the rim: where a neighbour is bare ground (not another cover, not the tiles' own); deep in a
  // patch (the level well above the catch) no neighbour can be, and the reads are skipped
  bool rim = depth < RIM_DEPTH && (kindOf(square + ivec2(1, 0), other) == 0
    || kindOf(square - ivec2(1, 0), other) == 0
    || kindOf(square + ivec2(0, 1), other) == 0
    || kindOf(square - ivec2(0, 1), other) == 0);
  float thick = clamp(depth * 8.0, 0.0, 1.0);
  // a faint diagonal sheen across water and ice, square by square
  float sheen = fract(float(square.x + square.y) * 0.083) < 0.12 ? 1.0 : 0.0;
  edgeFlag = edgeHere;
  vec4 look = lookOf(kind, rim, thick, sheen, square);
  float crack = crackOf(square);
  if (crack > 0.0 && !rim) {
    look = crackedLook(look, crack, square, inSq);
  }
  colour = vec4(look.rgb * look.a, look.a);
}`;

const UNIFORMS = [
  'canvasHeight', 'cameraPx', 'devPerMetre', 'camInSq', 'camSq', 'levels', 'areaLevels', 'catchTex',
  'maskTex', 'frost', 'edgeLight', 'edgeDark',
] as const;
type Uniforms = Record<typeof UNIFORMS[number], WebGLUniformLocation | null>;

/** The grid: which chunk each slot holds, and what made it. */
interface FieldGrid {
  owner: Float64Array;       // per slot: the key of the chunk computed into it (NaN = none)
  blank: Float64Array;       // per slot: the key of the chunk it was masked for, not computed yet
  catchPixels: Uint8Array;   // one chunk of catch (RG), reused
  maskPixels: Uint8Array;    // one chunk of mask (R), reused
  farCatch: Uint8Array; farMask: Uint8Array;   // the same of a block of far land
  level: unknown;            // the level, track layout and wear epoch the chunks were made for
  layout: number;
  epoch: number;
  everywhere: boolean;       // the level's ground is a level area: every square is tested
  anyArea: boolean;          // the level has a level area anywhere (then the field is drawn always)
  frosty: boolean;           // mud squares carry their mud code (a live grid; the empty one not)
  owned: boolean;            // a tyre-made cover (oil, glass, leaked water) masked in
}

/** Whether a set of levels covers anything at all. */
const levelsShow = (levels: Levels) => levels.water + levels.snow + levels.ice + levels.packed > 0;

/** a number modulo a count (a power of 2), never negative */
const wrapIndex = (index: number, count: number) => index & (count - 1);

/** the key of a chunk (chunk indices stay far inside +-500000) */
const chunkKey = (chunkX: number, chunkY: number) => chunkX * 1e6 + chunkY;

/**
 * Whether the level's ground itself, its road or its lanes are a level area (a snow stage): then
 * every square is tested.
 * @returns true for such a level
 */
function groundIsArea(): boolean {
  if (LEVEL.base && areaKindOf(LEVEL.base.id)) return true;
  if (LEVEL.subtrack && LEVEL.subtrack.sectors.some((sector) => areaKindOf(sector.surface.id))) {
    return true;
  }
  return (LEVEL.lanes || []).some((lane) => areaKindOf(lane.surface.id));
}

/**
 * Whether the level lays a cover of its own anywhere over a world rectangle: its ground, an area
 * zone, or a level cover whose box reaches it (then the chunk's squares are tested one by one).
 * @param rect the rectangle, m
 * @param everywhere groundIsArea() for this level
 * @returns true when one may
 */
function levelCoversNear(rect: ShadeRect, everywhere: boolean): boolean {
  if (everywhere) return true;
  const reaches = (area: { x: number; y: number; w: number; h: number }) => {
    const reach = Math.hypot(area.w, area.h) / 2;
    return area.x + reach >= rect.x0 && area.x - reach <= rect.x1
      && area.y + reach >= rect.y0 && area.y - reach <= rect.y1;
  };
  for (const zone of LEVEL.zones || []) {
    if (areaKindOf(zone.surface.id) && reaches(zone)) return true;
  }
  for (const cover of LEVEL._staticCovers || LEVEL.covers || []) if (reaches(cover)) return true;
  return false;
}

/**
 * A square's mask byte: 255 the tiles show it (scenery water), else its level area's code
 * (1..4) or 0.
 * @param x the square's centre x, m
 * @param y the square's centre y, m
 * @returns the byte
 */
function squareCode(x: number, y: number): number {
  const layers = layersAt(x, y);
  if (layers.fixed) return 255;
  const kind = layers.area ? areaKindOf(layers.area) : null;
  return kind ? AREA_KINDS.indexOf(kind) + 1 : 0;
}

/**
 * Masks the squares of the wear cells the tyres changed (or the level fixed) inside a chunk.
 * @param grid the grid
 * @param chunkX the chunk column
 * @param chunkY the chunk row
 */
function maskWornCells(grid: FieldGrid, chunkX: number, chunkY: number) {
  const firstSq = { x: chunkX * CHUNK_SQ, y: chunkY * CHUNK_SQ };
  const cellX0 = Math.floor(firstSq.x / CELL_SQ), cellY0 = Math.floor(firstSq.y / CELL_SQ);
  const cellX1 = Math.floor((firstSq.x + CHUNK_SQ - 1) / CELL_SQ);
  const cellY1 = Math.floor((firstSq.y + CHUNK_SQ - 1) / CELL_SQ);
  for (let cellY = cellY0; cellY <= cellY1; cellY++) {
    for (let cellX = cellX0; cellX <= cellX1; cellX++) {
      const cell = wearMap.get(wearKey(cellX, cellY));
      if (cell && cellOwned(cell)) {
        const code = ownedCode(cell);
        if (code !== 255) grid.owned = true;
        maskCellSquares(grid, cellX, cellY, firstSq, code, cell);
      }
      else if (cell && grid.frosty) {
        maskCellSquares(grid, cellX, cellY, firstSq, mudCode(cell.base));
      }
      if (cell && isPartlyWiped(cell) && !cellOwned(cell)) maskWipedSquares(grid, cell, firstSq);
    }
  }
}

/**
 * Hides the small squares a tyre has taken off the field's own water in a cell (?oneliquid): the
 * ground shows there, the rest of the cell is still the field's water.
 * @param grid the grid
 * @param cell the part wiped wear cell
 * @param firstSq the chunk's first square
 */
function maskWipedSquares(grid: FieldGrid, cell: WearCell, firstSq: { x: number; y: number }) {
  grid.owned = true;
  for (let index = 0; index < CELL_SQ * CELL_SQ; index++) {
    const piece = waterPieceCode(cell, index, THIN_CODE);
    if (piece < 0) continue;
    const sqX = cell.cx * CELL_SQ + index % CELL_SQ - firstSq.x;
    const sqY = cell.cy * CELL_SQ + Math.floor(index / CELL_SQ) - firstSq.y;
    if (sqX >= 0 && sqX < CHUNK_SQ && sqY >= 0 && sqY < CHUNK_SQ) {
      grid.maskPixels[sqY * CHUNK_SQ + sqX] = piece;
    }
  }
}

/**
 * Masks one wear cell's squares in the chunk being computed: 255 (the tiles show it), or a mud
 * code for its ground now (only over squares with no level area: those keep theirs).
 * @param grid the grid
 * @param cellX the cell column
 * @param cellY the cell row
 * @param firstSq the chunk's first square
 * @param code 255, or the mud code of the cell's ground (0: none)
 */
function maskCellSquares(grid: FieldGrid, cellX: number, cellY: number,
    firstSq: { x: number; y: number }, code: number, liquid?: WearCell) {
  for (let row = 0; row < CELL_SQ; row++) {
    for (let col = 0; col < CELL_SQ; col++) {
      const sqX = cellX * CELL_SQ + col - firstSq.x, sqY = cellY * CELL_SQ + row - firstSq.y;
      const index = sqY * CHUNK_SQ + sqX;
      const keep = code < FORCED_CODE && grid.maskPixels[index] > 0
        && grid.maskPixels[index] < MUD_CODE;
      if (sqX >= 0 && sqX < CHUNK_SQ && sqY >= 0 && sqY < CHUNK_SQ && !keep) {
        const square = row * CELL_SQ + col;
        grid.maskPixels[index] = pieceCode(liquid, code, square, LIQUID_CODES, THIN_CODE);
      }
    }
  }
}

// SNOW AT THE ROAD'S EDGE: snow lying over the road's edge band is drawn toward a
// shade, so the edge of a snowed road always reads. ONE band on every track (tarmac, gravel,
// dirt, a snow road) and one rule for its shade, by contrast with the snow around it: where the
// snow is thin (a thickness below SNOW_EDGE_SWITCH: the road shows through it, grey) the band is
// LIGHTER (the owner's pick for tarmac), where it is thick (near white) the band is DARKER, a
// blue-grey. The band: a square on the road (isRoadAt) with non-road ground within
// SNOW_EDGE_WIDTH_M of it. Computed once when a chunk is made (edgeOf) and carried in the catch
// texture's third channel.
const SNOW_EDGE_STRENGTH = 0.6;
const SNOW_EDGE_LIGHT = [1.0, 1.0, 1.0], SNOW_EDGE_DARK = [0.78, 0.84, 0.93];
// the snow thickness (0 thin .. 1 opaque, `thick` in lookOf) at which the band is fully dark, and
// the range under it over which it changes from the light shade
const SNOW_EDGE_SWITCH = 0.9;
/**
 * Uploads the road-edge band's two shades, strength and switch point.
 * @param webgl the WebGL2 context
 * @param uniforms the program's uniforms
 */
function setEdgeUniforms(webgl: WebGL2RenderingContext, uniforms: Uniforms): void {
  webgl.uniform4f(uniforms.edgeLight, SNOW_EDGE_LIGHT[0], SNOW_EDGE_LIGHT[1], SNOW_EDGE_LIGHT[2],
    SNOW_EDGE_STRENGTH);
  webgl.uniform4f(uniforms.edgeDark, SNOW_EDGE_DARK[0], SNOW_EDGE_DARK[1], SNOW_EDGE_DARK[2],
    SNOW_EDGE_SWITCH);
}

/**
 * Computes a block of chunks of land with nothing of the level in it (render/farland.ts): the
 * block goes up in one piece.
 * @param webgl the WebGL2 context
 * @param tex the catch and mask textures
 * @param grid the grid
 * @param firstX the block's first chunk column
 * @param firstY its first chunk row
 */
function computeFarBlock(webgl: WebGL2RenderingContext, tex: { catchTex: WebGLTexture;
    maskTex: WebGLTexture }, grid: FieldGrid, firstX: number, firstY: number): void {
  const side = CHUNK_SQ * FAR_BLOCK, { farCatch, farMask } = grid;
  farFieldBlock({ left: (firstX * CHUNK_SQ + 0.5) * FIELD_SQ,
    top: (firstY * CHUNK_SQ + 0.5) * FIELD_SQ, stepM: FIELD_SQ, side }, grid.frosty, farCatch,
  farMask);
  const slotX = wrapIndex(firstX, GRID_CHUNKS), slotY = wrapIndex(firstY, GRID_CHUNKS);
  const left = slotX * CHUNK_SQ, top = slotY * CHUNK_SQ;
  uploadBytes(webgl, tex.catchTex, webgl.RGB, left, top, side, side, farCatch);
  uploadBytes(webgl, tex.maskTex, webgl.RED, left, top, side, side, farMask);
  for (let row = 0; row < FAR_BLOCK; row++) for (let col = 0; col < FAR_BLOCK; col++) {
    grid.owner[(slotY + row) * GRID_CHUNKS + slotX + col] = chunkKey(firstX + col, firstY + row);
  }
}

/** Computes a missing chunk, or on far land the block it is in. */
function computeAt(webgl: WebGL2RenderingContext, tex: { catchTex: WebGLTexture;
    maskTex: WebGLTexture }, grid: FieldGrid, chunkX: number, chunkY: number): void {
  const { firstX, firstY, count } = blockOf(chunkX, chunkY, CHUNK_M, 1);
  if (count > 1 && !grid.everywhere
    && !isWornIn(firstX * CHUNK_M, firstY * CHUNK_M, FAR_BLOCK * CHUNK_M)) {
    computeFarBlock(webgl, tex, grid, firstX, firstY);
  } else computeChunk(webgl, tex, grid, chunkX, chunkY);
}

/** Computes a chunk's catch and mask, but for what the tyres changed, into the grid's bytes. */
function makeSquares(grid: FieldGrid, chunkX: number, chunkY: number) {
  const minX = chunkX * CHUNK_M, minY = chunkY * CHUNK_M;
  const levelCovers = levelCoversNear({
    x0: minX, y0: minY, x1: minX + CHUNK_M, y1: minY + CHUNK_M,
  }, grid.everywhere);
  const isRoad = FIX.flyworld ? roadNear(minX + CHUNK_M / 2, minY + CHUNK_M / 2, CHUNK_M)
    : undefined;
  for (let row = 0; row < CHUNK_SQ; row++) {
    for (let col = 0; col < CHUNK_SQ; col++) {
      const x = minX + (col + 0.5) * FIELD_SQ, y = minY + (row + 0.5) * FIELD_SQ;
      const index = row * CHUNK_SQ + col;
      grid.catchPixels[index * 3] = Math.round(catchAt(x, y, WATER_SEED) * 255);
      grid.catchPixels[index * 3 + 1] = Math.round(catchAt(x, y, SNOW_SEED) * 255);
      grid.catchPixels[index * 3 + 2] = edgeOf(x, y, isRoad);
      const code = levelCovers ? squareCode(x, y) : 0;
      grid.maskPixels[index] = code || !grid.frosty ? code : mudCode(groundSurfaceAt(x, y).id);
    }
  }
}

// the chunks the Story fly made ahead (render/chunkstore.ts)
const fieldAhead = createChunkStore();

/**
 * Computes one chunk's catch and mask and uploads them into its slot.
 * @param webgl the WebGL2 context
 * @param tex the catch and mask textures
 * @param grid the grid
 * @param chunkX the chunk column (world x / CHUNK_M)
 * @param chunkY the chunk row
 */
function computeChunk(webgl: WebGL2RenderingContext, tex: { catchTex: WebGLTexture;
    maskTex: WebGLTexture }, grid: FieldGrid, chunkX: number, chunkY: number) {
  const ready = fieldAhead.take(chunkKey(chunkX, chunkY)), squares = CHUNK_SQ * CHUNK_SQ;
  if (ready) {
    grid.catchPixels.set(ready.subarray(0, squares * 3));
    grid.maskPixels.set(ready.subarray(squares * 3));
  } else makeSquares(grid, chunkX, chunkY);
  maskWornCells(grid, chunkX, chunkY);
  const slotX = wrapIndex(chunkX, GRID_CHUNKS), slotY = wrapIndex(chunkY, GRID_CHUNKS);
  uploadBytes(webgl, tex.catchTex, webgl.RGB, slotX * CHUNK_SQ, slotY * CHUNK_SQ, CHUNK_SQ,
    CHUNK_SQ, grid.catchPixels);
  uploadBytes(webgl, tex.maskTex, webgl.RED, slotX * CHUNK_SQ, slotY * CHUNK_SQ, CHUNK_SQ, CHUNK_SQ,
    grid.maskPixels);
  grid.owner[slotY * GRID_CHUNKS + slotX] = chunkKey(chunkX, chunkY);
}

/**
 * Sets one wear cell's squares in the mask (tyres own it, or the field shows), if its chunk is
 * computed (a chunk computed later masks its cells itself).
 * @param webgl the WebGL2 context
 * @param maskTex the mask texture
 * @param grid the grid
 * @param cellX the cell column
 * @param cellY the cell row
 * @param cellMask a reused CELL_SQ x CELL_SQ block
 */
function maskCell(webgl: WebGL2RenderingContext, maskTex: WebGLTexture, grid: FieldGrid,
    cellX: number, cellY: number, cellMask: Uint8Array) {
  const sqX = cellX * CELL_SQ, sqY = cellY * CELL_SQ;
  const chunkX = Math.floor(sqX / CHUNK_SQ), chunkY = Math.floor(sqY / CHUNK_SQ);
  const slot = wrapIndex(chunkY, GRID_CHUNKS) * GRID_CHUNKS + wrapIndex(chunkX, GRID_CHUNKS);
  if (grid.owner[slot] !== chunkKey(chunkX, chunkY)) return;
  const cell = wearMap.get(wearKey(cellX, cellY));
  if (cell && cellOwned(cell)) {
    const code = ownedCode(cell);
    if (code !== 255) grid.owned = true;
    for (let index = 0; index < cellMask.length; index++) {
      cellMask[index] = pieceCode(cell, code, index, LIQUID_CODES, THIN_CODE);
    }
  }
  else {
    for (let row = 0; row < CELL_SQ; row++) {
      for (let col = 0; col < CELL_SQ; col++) {
        const x = (sqX + col + 0.5) * FIELD_SQ, y = (sqY + row + 0.5) * FIELD_SQ;
        const code = squareCode(x, y);
        const ground = cell ? cell.base : groundSurfaceAt(x, y).id;
        const index = row * CELL_SQ + col;
        const piece = cell ? waterPieceCode(cell, index, THIN_CODE) : -1;
        cellMask[index] = piece >= 0 ? piece : code || !grid.frosty ? code : mudCode(ground);
      }
    }
  }
  uploadBytes(webgl, maskTex, webgl.RED, wrapIndex(sqX, GRID_SQ), wrapIndex(sqY, GRID_SQ), CELL_SQ,
    CELL_SQ, cellMask);
}

/**
 * Brings the chunks over a rectangle up to date: those still missing at the deadline are masked
 * (no field there yet, never another chunk's squares).
 * @param webgl the WebGL2 context
 * @param tex the textures
 * @param grid the grid
 * @param rect the rectangle, m
 * @param deadline performance.now() to stop computing at
 * @param isWarming leaves chunks past the deadline alone, not blank (not drawn yet)
 */
function fillRect(webgl: WebGL2RenderingContext, tex: { catchTex: WebGLTexture;
    maskTex: WebGLTexture }, grid: FieldGrid, rect: ShadeRect, deadline: number,
    isWarming = false) {
  const left = Math.floor(rect.x0 / CHUNK_M), right = Math.floor(rect.x1 / CHUNK_M);
  const top = Math.floor(rect.y0 / CHUNK_M), bottom = Math.floor(rect.y1 / CHUNK_M);
  const fullMask = new Uint8Array(CHUNK_SQ * CHUNK_SQ).fill(255);
  for (let chunkY = top; chunkY <= bottom; chunkY++) {
    for (let chunkX = left; chunkX <= right; chunkX++) {
      const slotX = wrapIndex(chunkX, GRID_CHUNKS), slotY = wrapIndex(chunkY, GRID_CHUNKS);
      const slot = slotY * GRID_CHUNKS + slotX, key = chunkKey(chunkX, chunkY);
      if (grid.owner[slot] === key) continue;
      if (performance.now() < deadline) {
        computeAt(webgl, tex, grid, chunkX, chunkY);
        continue;
      }
      if (isWarming) continue;
      if (grid.blank[slot] === key) continue;
      uploadBytes(webgl, tex.maskTex, webgl.RED, slotX * CHUNK_SQ, slotY * CHUNK_SQ, CHUNK_SQ,
        CHUNK_SQ, fullMask);
      grid.owner[slot] = NaN;
      grid.blank[slot] = key;
    }
  }
}

/**
 * Forgets every chunk when the level, its track layout or the wear epoch changed.
 * @param grid the grid
 * @returns true when it did
 */
function resetOnChange(grid: FieldGrid) {
  const layout = LEVEL.subtrack ? LEVEL.subtrack.layoutId || 0 : 0;
  if (grid.level === LEVEL && grid.layout === layout && grid.epoch === wearEpoch) return false;
  grid.owner.fill(NaN);
  grid.blank.fill(NaN);
  // (every chunk is made anew from the ground as it is now: what changed so far is in them)
  for (const area of groundDirtyAreas) maskedAreas.add(area);
  const everywhere = groundIsArea();
  const anyArea = everywhere || (LEVEL.zones || []).some((zone) => areaKindOf(zone.surface.id))
    || (LEVEL._staticCovers || LEVEL.covers || []).some((cover) => !cover.water);
  Object.assign(grid, {
    level: LEVEL, layout, epoch: wearEpoch, everywhere, anyArea, frosty: true, owned: false,
  });
  return true;
}

// changed areas the chunks made since hold already (MEASURED: a harbour's was 160 ms again)
const maskedAreas = new WeakSet<object>();

/** @returns an empty grid: no chunk computed, no cover in the mask */
function newFieldGrid(): FieldGrid {
  return {
    owner: new Float64Array(GRID_CHUNKS * GRID_CHUNKS).fill(NaN),
    blank: new Float64Array(GRID_CHUNKS * GRID_CHUNKS).fill(NaN),
    catchPixels: new Uint8Array(CHUNK_SQ * CHUNK_SQ * 3),
    maskPixels: new Uint8Array(CHUNK_SQ * CHUNK_SQ), level: null,
    farCatch: new Uint8Array((CHUNK_SQ * FAR_BLOCK) ** 2 * 3),
    farMask: new Uint8Array((CHUNK_SQ * FAR_BLOCK) ** 2), layout: 0, epoch: -1,
    everywhere: false, anyArea: false, frosty: false, owned: false,
  };
}

/**
 * How many chunks of a rectangle are not computed yet.
 * @param grid the grid
 * @param rect the rectangle, m
 * @returns the count
 */
function missingChunks(grid: FieldGrid, rect: ShadeRect): number {
  let count = 0;
  for (let chunkY = Math.floor(rect.y0 / CHUNK_M); chunkY <= Math.floor(rect.y1 / CHUNK_M);
    chunkY++) {
    for (let chunkX = Math.floor(rect.x0 / CHUNK_M); chunkX <= Math.floor(rect.x1 / CHUNK_M);
      chunkX++) {
      const slot = wrapIndex(chunkY, GRID_CHUNKS) * GRID_CHUNKS + wrapIndex(chunkX, GRID_CHUNKS);
      if (grid.owner[slot] !== chunkKey(chunkX, chunkY)) count++;
    }
  }
  return count;
}

/**
 * Creates the cover field on the GPU ground's WebGL2 context.
 * @param webgl the context of the GPU ground canvas
 * @returns the field, or null when its shader does not compile
 */
export function createGlField(webgl: WebGL2RenderingContext) {
  let program: WebGLProgram;
  try { program = buildProgram(webgl, VERTEX, FRAGMENT, 'cover field'); } catch { return null; }
  const uniforms = {} as Uniforms;
  for (const name of UNIFORMS) uniforms[name] = webgl.getUniformLocation(program, name);
  const kit = { webgl, program, uniforms, vao: webgl.createVertexArray() };
  // (another grid, for land elsewhere: the Story fly's strips)
  return Object.assign(fieldOn(kit), { another: () => fieldOn(kit) });
}

/** What every grid of the field is drawn with. */
interface FieldKit { webgl: WebGL2RenderingContext; program: WebGLProgram; uniforms: Uniforms;
  vao: WebGLVertexArrayObject | null }

/** The field's levels for its shader. */
function setLevels(webgl: WebGL2RenderingContext, uniforms: Uniforms,
    areaLevels: Float32Array): void {
  webgl.uniform4f(uniforms.levels, FIELD.water, FIELD.snow, FIELD.ice, FIELD.packed);
  AREA_KINDS.forEach((kind, index) => {
    const area = AREAS[kind];
    areaLevels.set([area.water, area.snow, area.ice, area.packed], index * 4);
  });
  webgl.uniform4fv(uniforms.areaLevels, areaLevels);
  webgl.uniform2f(uniforms.frost, FROST.mud, FROST.thickMud);
}

/**
 * Whether the field has anything to show. The tyre-made covers are drawn here too - oil, glass, a
 * radiator's water - so with one masked in, a dry day draws the field (MEASURED 11-03: skipped,
 * every leak and spill on a dry track was there, slippery, and never drawn).
 */
function isShown(grid: FieldGrid): boolean {
  resetOnChange(grid);
  const isFrozen = grid.frosty && FROST.mud + FROST.thickMud > 0;
  return levelsShow(FIELD) || grid.anyArea || isFrozen || grid.owned;
}

/** Makes missing chunks ahead of the frames that show them (as render/glshade.ts does). */
function makeFieldAhead(grid: FieldGrid, rect: ShadeRect, until: number): boolean {
  resetOnChange(grid);
  return fieldAhead.fill(rect, until, { chunkM: CHUNK_M, edgeM: 1, keyOf: chunkKey,
    isThere: (chunkX, chunkY) => grid.owner[wrapIndex(chunkY, GRID_CHUNKS) * GRID_CHUNKS
      + wrapIndex(chunkX, GRID_CHUNKS)] === chunkKey(chunkX, chunkY),
    make: (chunkX, chunkY) => {
      makeSquares(grid, chunkX, chunkY);
      return Uint8Array.from([...grid.catchPixels, ...grid.maskPixels]);
    } });
}

/**
 * The field on a grid of its own.
 * @param kit what it is drawn with
 * @returns the calls
 */
function fieldOn(kit: FieldKit) {
  const { webgl, program, uniforms, vao } = kit;
  const tex = {
    catchTex: gridTexture(webgl, 3, 0, GRID_SQ), maskTex: gridTexture(webgl, 1, 255, GRID_SQ) };
  const grid = newFieldGrid();
  const areaLevels = new Float32Array(AREA_KINDS.length * 4);
  const cellMask = new Uint8Array(CELL_SQ * CELL_SQ);
  return {
    /**
     * Brings the chunks up to date within the budget: the view first, then what the widest zoom
     * would show.
     * @param view the world rectangle on screen now, m
     * @param widest the world rectangle the widest zoom would show, with a margin, m
     */
    update(view: ShadeRect, widest: ShadeRect) {
      resetOnChange(grid);
      const deadline = performance.now() + CHUNK_BUDGET_MS;
      for (const rect of [view, widest]) fillRect(webgl, tex, grid, rect, deadline);
    },
    drop: () => Object.values(tex).forEach((one) => webgl.deleteTexture(one)),
    // (other land lies at the same places now: the Story fly)
    forget: () => { grid.level = null; fieldAhead.clear(); },
    makeAhead: (rect: ShadeRect, until: number) => makeFieldAhead(grid, rect, until),
    dropAhead: () => fieldAhead.clear(),
    // (?flyworld: whether there is anything to draw; none is made for the fly on a dry day)
    isShown: () => isShown(grid),
    /** Makes missing chunks over a rectangle within the budget; returns how many are left. */
    warm(rect: ShadeRect): number {
      resetOnChange(grid);
      fillRect(webgl, tex, grid, rect, performance.now() + CHUNK_BUDGET_MS, true);
      return missingChunks(grid, rect);
    },
    /**
     * The wear cells over a rectangle changed (the tyres): their squares' mask follows.
     * @param rect the rectangle, m
     */
    cellsChanged(rect: ShadeRect) {
      if (maskedAreas.has(rect)) return;
      for (let cellY = Math.floor(rect.y0 / WEAR_CELL); cellY * WEAR_CELL < rect.y1; cellY++) {
        for (let cellX = Math.floor(rect.x0 / WEAR_CELL); cellX * WEAR_CELL < rect.x1; cellX++) {
          maskCell(webgl, tex.maskTex, grid, cellX, cellY, cellMask);
        }
      }
    },
    /**
     * Draws the field over the ground (before the hill shading).
     * @param size the canvas size, device px
     * @param camera where the world lands on the canvas this frame
     */
    draw(size: { width: number; height: number }, camera: PaintCamera) {
      if (!isShown(grid)) return;
      webgl.useProgram(program);
      webgl.bindVertexArray(vao);
      webgl.activeTexture(webgl.TEXTURE2);
      webgl.bindTexture(webgl.TEXTURE_2D, tex.catchTex);
      webgl.activeTexture(webgl.TEXTURE3);
      webgl.bindTexture(webgl.TEXTURE_2D, tex.maskTex);
      webgl.activeTexture(webgl.TEXTURE0);
      webgl.uniform1i(uniforms.catchTex, 2);
      webgl.uniform1i(uniforms.maskTex, 3);
      webgl.uniform1f(uniforms.canvasHeight, size.height);
      webgl.uniform2f(uniforms.cameraPx, camera.screenX, camera.screenY);
      webgl.uniform1f(uniforms.devPerMetre, camera.devPerMetre);
      const sqX = Math.floor(camera.x / FIELD_SQ), sqY = Math.floor(camera.y / FIELD_SQ);
      webgl.uniform2f(uniforms.camInSq, camera.x - sqX * FIELD_SQ, camera.y - sqY * FIELD_SQ);
      webgl.uniform2i(uniforms.camSq, sqX, sqY);
      setEdgeUniforms(webgl, uniforms);
      setLevels(webgl, uniforms, areaLevels);
      webgl.drawArrays(webgl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

export type GlField = NonNullable<ReturnType<typeof createGlField>>;
