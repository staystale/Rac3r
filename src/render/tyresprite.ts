// render/tyresprite.ts - the pixel sprites of a loose TYRE: on its tread, lying flat, a stack, and
// a bare one with no wheel in it. Split out of render/objects.ts.
import { SPRITE_PPM } from "./shared.ts";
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
  if (cone?.wheelD && cone.tyreW) {
    const long = Math.round(cone.wheelD * SPRITE_PPM), wide = Math.max(2, Math.round(cone.tyreW
      * SPRITE_PPM)), side = long + 2;
    return make('tyre-side|' + long + '|' + wide, side, (ctx) => {
      const top = Math.round((side - wide) / 2);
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
 * Returns the sprite of a tyre or a tyre stack.
 * @param make the sprite cache
 * @param mode the tyre mode (stack / flat / roll / flip / wobble)
 * @returns the sprite
 */
export function tyreSprite(make: MakeSprite, mode: string, cone?: RenderCone): ObjSprite {
  if (mode === 'roll' || mode === 'flip' || mode === 'wobble') return rollingSprite(make, cone);
  const stack = mode === 'stack';
  if (cone?.bare) return bareTyreSprite(make, stack);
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

