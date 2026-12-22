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

/**
 * The colour of a rolling tyre's tread marks: the rubber's grey, or the brand's mix with it.
 * @param cone the tyre
 * @returns '#rrggbb'
 */
const treadColour = (cone?: RenderCone): string =>
  cone?.brand ? toneBrand(cone.brand, '#3a3d47') : '#3a3d47';

/**
 * The sprite of a tyre on its tread (a car's wheel at its real diameter and width).
 * @param make the sprite cache
 * @param cone the tyre
 * @returns the sprite
 */
function rollingSprite(make: MakeSprite, cone?: RenderCone): ObjSprite {
  const tread = treadColour(cone);
  if (cone?.wheelD && cone.tyreW) {
    const long = Math.round(cone.wheelD * SPRITE_PPM), wide = Math.max(2, Math.round(cone.tyreW
      * SPRITE_PPM)), side = long + 2;
    return make('tyre-side|' + long + '|' + wide + '|' + tread, side, (ctx) => {
      const top = Math.round((side - wide) / 2);
      ctx.fillStyle = '#16171c'; ctx.fillRect(1, top, long, wide);
      ctx.fillStyle = tread; for (let x = 2; x < long; x += 3) ctx.fillRect(x, top, 1, wide);
    });
  }
  return make('tyre-side|' + tread, 15, (ctx) => {
    ctx.fillStyle = '#16171c'; ctx.fillRect(0, 5, 15, 5);
    ctx.fillStyle = tread; for (let x = 1; x < 15; x += 3) ctx.fillRect(x, 5, 1, 5);
    ctx.fillStyle = '#6b6f7a'; ctx.fillRect(4, 6, 7, 1);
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
  const key = (stack ? 'tyre-stack' : 'tyre-flat') + (worn ? '|worn' + worn : '')
    + (brand ? '|' + brand : '');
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

