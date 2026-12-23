// render/tyresprite.ts - the pixel sprites of a loose TYRE: on its tread, lying flat, a stack, and
// a bare one with no wheel in it. Split out of render/objects.ts.
import { SPRITE_PPM } from "./shared.ts";
import { FIX } from "../core/fixes.ts";
import { TYRE_DIA_M, TYRE_RIM_SHARE } from "../core/tyresize.ts";
import {
  STOCK_RIM, drawWheelFace, faceSize, paintDisc, paintSteelCentre, realWheel,
} from "./wheelface.ts";
import type { WheelGeo } from "./wheelface.ts";
import { treadStrip } from "./treadlook.ts";
import type { TreadKind } from "./treadlook.ts";
import { paintBrandArc, toneBrand } from "./tyrebrand.ts";
import type { RenderCone } from "./types.ts";

/** A painted sprite: its canvas and size, px. */
export interface ObjSprite { c: HTMLCanvasElement; size: number }
/** The objects layer's sprite cache: the sprite for a key, painted on first use. */
export type MakeSprite = (key: string, size: number,
  paint: (g: CanvasRenderingContext2D, n: number) => void) => ObjSprite;

/**
 * Paints a pixel disc of radius rr centred in a size x size sprite (pixel centres inside the
 * circle).
 * @param ctx the sprite's 2d context
 * @param size the sprite size in px
 * @param radius the disc radius in px
 * @param col the fill colour
 */
export function pdisc(ctx: CanvasRenderingContext2D, size: number, radius: number, col: string) {
  ctx.fillStyle = col; const mid = (size - 1) / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if ((x - mid) ** 2 + (y
    - mid) ** 2 <= radius * radius) ctx.fillRect(x, y, 1, 1);
}

/**
 * A BARE TYRE lying flat or a stack of them (Deaf Valley's; owner 11-10: "tyres no
 * wheel inside"): the rubber ring, its tread edge darker, the ground through the middle - no rim.
 * @param make the sprite cache
 * @param stack a stack of them
 * @returns the sprite
 */
function bareTyreSprite(make: MakeSprite, stack: boolean): ObjSprite {
  if (FIX.realtyres) return realBareSprite(make, stack);
  return make(stack ? 'tyre-stack-bare' : 'tyre-flat-bare', 17, (ctx, size) => {
    pdisc(ctx, size, stack ? 8.2 : 7.2, '#0f1014');
    pdisc(ctx, size, stack ? 7.2 : 6.3, '#2a2c33');
    pdisc(ctx, size, stack ? 5.6 : 4.8, '#1d1f25');
    ctx.globalCompositeOperation = 'destination-out';
    pdisc(ctx, size, stack ? 4.6 : 3.9, '#000');
    ctx.globalCompositeOperation = 'source-over';
    if (stack) {
      ctx.fillStyle = '#4a4e58';
      for (let x = 4; x < 13; x++) ctx.fillRect(x, 2, 1, 1);
    }
  });
}

/**
 * ?realtyres: a bare tyre (no wheel in it) at the real size: three smooth rings, each a pixel
 * wide, round the hole the ground shows through; a stack's top tyre has its glint.
 * @param make the sprite cache
 * @param stack a stack of them
 * @returns the sprite
 */
function realBareSprite(make: MakeSprite, stack: boolean): ObjSprite {
  return make((stack ? 'tyre-stack-bare' : 'tyre-flat-bare') + '|real', REAL_SIZE_PX,
    (ctx, size) => {
      const outer = REAL_OUTER_PX;
      paintDisc(ctx, size, outer, '#0f1014');
      paintDisc(ctx, size, outer - 1, '#2a2c33');
      paintDisc(ctx, size, outer - 2, '#1d1f25');
      paintDisc(ctx, size, outer - 2.9, null);
      if (!stack) return;
      ctx.fillStyle = '#4a4e58';
      const mid = (size - 1) / 2;
      for (let x = -2; x <= 2; x++) ctx.fillRect(Math.round(mid + x), 1, 1, 1);
    });
}

// ?realtyres: the lying tyre's face (the same painter as a thrown wheel's), its size in px
const REAL_GEO = realWheel(TYRE_DIA_M, TYRE_DIA_M * TYRE_RIM_SHARE, SPRITE_PPM);
const REAL_SIZE_PX = faceSize(REAL_GEO), REAL_OUTER_PX = REAL_GEO.outer;

// the rack stack's steel centre: light, so a small stack reads as a tyre round a bright rim
const RACK_STEEL = '#a6acb8';
// a rack stack this many px across or fewer is drawn as the plain tiny disc
const TINY_STACK_PX = 9;

// the rubber's two colours (tread edge, sidewall) at each wear level: new, worn, nearly gone
// (greyer and paler as the rubber fades)
const WORN_RUBBER = [['#0f1014', '#2a2c33'], ['#1c1e23', '#3d4048'], ['#2d2f35', '#555963']];
// the wear (0 new .. 1 gone) from which a stack is drawn at the next level
const WORN_FROM = [0.25, 0.6];

/**
 * The wear level a stack is drawn at (0 new, 1 worn, 2 nearly gone).
 * @param wear the set's wear 0..1 (none: new)
 * @returns the level, an index into WORN_RUBBER
 */
const wearLevel = (wear: number | undefined): number =>
  wear === undefined ? 0 : WORN_FROM.filter((from) => wear >= from).length;

// the sprite keys made, by brand then wear and kind (no key is built again each frame)
const KEYS = new Map<string, string[]>();

/**
 * The cache key of a tyre or stack sprite.
 * @param stack a stack (else a tyre lying flat)
 * @param worn the wear level
 * @param brand the brand colour, if it has one
 * @returns the key
 */
function spriteKey(stack: boolean, worn: number, brand?: string): string {
  const brandKey = brand ?? '';
  let row = KEYS.get(brandKey);
  if (!row) KEYS.set(brandKey, row = []);
  const slot = worn * 2 + (stack ? 1 : 0);
  return row[slot] ??= (stack ? 'tyre-stack' : 'tyre-flat') + (worn ? '|worn' + worn : '')
    + (brand ? '|' + brand : '');
}

/**
 * The sprite of a tyre on its tread (a car's wheel at its real diameter and width).
 * @param make the sprite cache
 * @param cone the tyre
 * @returns the sprite
 */
function rollingSprite(make: MakeSprite, cone?: RenderCone): ObjSprite {
  const tread = '#3a3d47';
  // (?realtyres: a loose tyre rolls at the real size, a thrown wheel at its own, with its tread)
  const real = FIX.realtyres;
  const dia = cone?.wheelD ?? (real ? TYRE_DIA_M : 0), tyreW = cone?.tyreW ?? (real ? 0.225 : 0);
  if (dia && tyreW) {
    const long = Math.round(dia * SPRITE_PPM), wide = Math.max(2, Math.round(tyreW
      * SPRITE_PPM)), side = long + 2, kind = (cone?.tread as TreadKind | undefined) ?? 'road';
    return make('tyre-side|' + long + '|' + wide + (real ? '|' + kind : ''), side, (ctx) => {
      const top = Math.round((side - wide) / 2);
      if (real) {
        ctx.drawImage(treadStrip(kind, long, wide), 1, top);
        return;
      }
      ctx.fillStyle = '#16171c'; ctx.fillRect(1, top, long, wide);
      ctx.fillStyle = tread; for (let x = 2; x < long; x += 3) ctx.fillRect(x, top, 1, wide);
    });
  }
  return make('tyre-side', 15, (ctx) => {
    ctx.fillStyle = '#16171c'; ctx.fillRect(0, 5, 15, 5);
    ctx.fillStyle = tread; for (let x = 1; x < 15; x += 3) ctx.fillRect(x, 5, 1, 5);
    ctx.fillStyle = '#6b6f7a'; ctx.fillRect(4, 6, 7, 1);
  });
}

/**
 * ?realtyres: a home's rack stack is the track tyres' own lying-tyre sprite, scaled by whole
 * device pixels with hard pixels, so every stack of a row is the same and it matches the track.
 * @param make the sprite cache
 * @param cone the stack (its wear, brand and tread)
 * @param pxPerSpritePx device px one sprite px covers on screen
 * @returns the sprite, a whole number of device px across
 */
function scaledRealStack(make: MakeSprite, cone: RenderCone, pxPerSpritePx: number): ObjSprite {
  const geo = realWheel(TYRE_DIA_M, TYRE_DIA_M * TYRE_RIM_SHARE, SPRITE_PPM * pxPerSpritePx);
  const size = Math.max(5, faceSize(geo));
  if (size <= TINY_STACK_PX) return tinyRealStack(make, cone, size, geo.outer);
  return make('rack-real|' + size + '|' + realKey(true, cone), size,
    (ctx) => paintRealTyre(ctx, size, geo, true, cone, true));
}

/**
 * ?realtyres: a rack stack only a few pixels across: a dark ring, a whole light steel centre
 * and one pixel of the brand colour on the ring (a wheel face has no room at this size).
 * @param make the sprite cache
 * @param cone the stack (its wear and brand)
 * @param size the pixels across the grid
 * @param outer the tyre's own radius, px
 * @returns the sprite
 */
function tinyRealStack(make: MakeSprite, cone: RenderCone, size: number,
  outer: number): ObjSprite {
  const worn = wearLevel(cone.wear), brand = cone.brand;
  const key = 'rack-tiny|' + size + '|' + outer.toFixed(1) + '|' + worn + (brand || '');
  return make(key, size, (ctx) => {
    const half = Math.max(2.5, outer), mid = (size - 1) / 2;
    paintDisc(ctx, size, half, WORN_RUBBER[worn][0]);
    paintDisc(ctx, size, half - 1, WORN_RUBBER[worn][1]);
    paintDisc(ctx, size, half - 1.6, RACK_STEEL);
    ctx.fillStyle = brand ? toneBrand(brand, '#2a2c33') : '#f2c94c';
    ctx.fillRect(Math.round(mid + half * 0.4), Math.round(mid - half) + 1, 1, 1);
  });
}

/**
 * A tyre stack drawn round at its exact size on screen (a home's rack stack): the same rings as
 * the stack sprite - dark tread rim, sidewall, lighter hub, the hole - painted with arcs at the
 * device pixels it will cover, so no resampling makes one stack differ from another.
 * @param make the sprite cache
 * @param cone the stack (its wear and brand)
 * @param pxPerSpritePx device px one pixel of the 17 px stack sprite covers on screen
 * @returns the sprite, a whole number of device px across
 */
export function roundStackSprite(make: MakeSprite, cone: RenderCone,
  pxPerSpritePx: number): ObjSprite {
  if (FIX.realtyres) return scaledRealStack(make, cone, pxPerSpritePx);
  const worn = wearLevel(cone.wear), brand = cone.brand;
  const half = Math.max(2, Math.round(8.5 * pxPerSpritePx));
  const key = 'rack-stack|' + half + '|' + worn + (brand ? '|' + brand : '');
  return make(key, half * 2, (ctx) => {
    const scale = pxPerSpritePx, rubber = WORN_RUBBER[worn];
    const disc = (radius: number, col: string) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(half, half, radius * scale, 0, Math.PI * 2);
      ctx.fill();
    };
    const arc = (radius: number, from: number, end: number, col: string, wide = 1) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, scale * wide);
      ctx.beginPath();
      ctx.arc(half, half, radius * scale, from, end);
      ctx.stroke();
    };
    disc(8.2, rubber[0]);
    disc(7.2, rubber[1]);
    disc(5.0, '#6b6f7a');
    disc(3.6, '#1d1f25');
    // the top tyre's tread rim catching the light, then the brand's arc or the sponsor fleck
    arc(6.1, -2.7, -0.45, '#4a4e58');
    if (brand) arc(6.1, -1.6, 0.2, toneBrand(brand, '#2a2c33'), 1.7);
    else {
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(half + 3.6 * scale, half - 2.4 * scale, Math.max(1, scale), 2 * scale);
    }
    ctx.globalCompositeOperation = 'destination-out';
    disc(1.5, '#000');
    ctx.globalCompositeOperation = 'source-over';
  });
}

/**
 * The cache key of a real-size lying tyre or stack.
 * @param stack a stack (else a tyre)
 * @param cone the tyre (its wear, brand, tread)
 * @returns the key
 */
function realKey(stack: boolean, cone?: RenderCone): string {
  return 'real-' + (stack ? 'stack' : 'flat') + '|' + wearLevel(cone?.wear) + '|'
    + ((cone?.tread as TreadKind | undefined) ?? 'road') + (cone?.brand ? '|' + cone.brand : '');
}

/**
 * ?realtyres: a tyre or stack lying on its side at the real size, by the thrown wheel's own
 * painter: tread ring, sidewall, the brand's arc, the steel rim and its hub, the hole.
 * @param make the sprite cache
 * @param stack a stack (it adds the glint on its top tyre and the sponsor fleck)
 * @param cone the tyre (its wear, brand, tread)
 * @returns the sprite
 */
function realLyingSprite(make: MakeSprite, stack: boolean, cone?: RenderCone): ObjSprite {
  return make(realKey(stack, cone), REAL_SIZE_PX,
    (ctx, size) => paintRealTyre(ctx, size, REAL_GEO, stack, cone));
}

/**
 * Paints a real-size lying tyre on a grid, at any scale: the thrown wheel's painter.
 * @param ctx the sprite's context
 * @param size the grid's side, px
 * @param geo the face (radii in px)
 * @param stack a stack (the glint on its top tyre and the sponsor fleck)
 * @param cone the tyre (its wear, brand, tread)
 */
function paintRealTyre(ctx: CanvasRenderingContext2D, size: number, geo: WheelGeo,
  stack: boolean, cone?: RenderCone, isSteelCentre = false): void {
  const brand = cone?.brand, tread = (cone?.tread as TreadKind | undefined) ?? 'road';
  drawWheelFace(ctx, size, STOCK_RIM, '', geo, brand, tread, WORN_RUBBER[wearLevel(cone?.wear)] as
    [string, string]);
  if (isSteelCentre) paintSteelCentre(ctx, size, geo, RACK_STEEL);
  if (!stack) return;
  const mid = (size - 1) / 2, wide = Math.max(1, Math.round(geo.outer / 6));
  ctx.fillStyle = '#4a4e58';
  const top = Math.round(mid - geo.outer + 0.6);
  for (let x = -Math.round(geo.outer / 2); x <= Math.round(geo.outer / 2); x++) {
    ctx.fillRect(Math.round(mid + x), top, 1, wide);
  }
  if (!brand) {
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(Math.round(mid + geo.outer * 0.6), Math.round(mid - geo.outer * 0.3), wide,
      2 * wide);
  }
}

/**
 * Returns the sprite of a tyre or a tyre stack.
 * @param make the sprite cache
 * @param mode the tyre mode (stack / flat / roll / flip / wobble)
 * @returns the sprite
 */
export function tyreSprite(make: MakeSprite, mode: string, cone?: RenderCone): ObjSprite {
  if (mode === 'roll' || mode === 'flip' || mode === 'wobble') return rollingSprite(make, cone);
  const stack = mode === 'stack';
  if (cone?.bare) return bareTyreSprite(make, stack);
  if (FIX.realtyres) return realLyingSprite(make, stack, cone);
  const worn = wearLevel(cone?.wear);
  const rubber = WORN_RUBBER[worn];
  const brand = cone?.brand;
  const key = spriteKey(stack, worn, brand);
  return make(key, 17, (ctx, size) => {
    pdisc(ctx, size, stack ? 8.2 : 7.2, rubber[0]);
    pdisc(ctx, size, stack ? 7.2 : 6.3, rubber[1]);
    pdisc(ctx, size, stack ? 5.0 : 4.2, '#6b6f7a');
    pdisc(ctx, size, stack ? 3.6 : 3.0, '#1d1f25');
    // top ring glint, sponsor fleck (a branded tyre: its brand's arc along the sidewall)
    if (stack) {
      ctx.fillStyle = '#4a4e58';
      for (let x = 4; x < 13; x++) ctx.fillRect(x, 2, 1, 1);
      if (brand) paintBrandArc(ctx, size, 6.1, brand);
      else {
        ctx.fillStyle = '#f2c94c';
        ctx.fillRect(12, 6, 1, 2);
      }
    } else if (brand) paintBrandArc(ctx, size, 5.3, brand);
    // the hole: ground shows through
    ctx.clearRect(7, 7, 3, 3);
  });
}

