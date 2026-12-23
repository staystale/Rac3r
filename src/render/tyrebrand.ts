// render/tyrebrand.ts - ?tyrebrand: a tyre carries its BRAND on its SIDEWALL, so it shows only on a
// tyre lying on its side (a stack, a loose tyre, a thrown wheel lying flat): a short arc of the
// brand's colour runs along it. A mounted wheel seen from above stays plain. Every place that
// draws a lying tyre asks here, and gets nothing (the old picture) with the switch off.
import { FIX } from '../core/fixes.ts';
import { TYRE_BRANDS } from '../cars.ts';

// the brand of a car whose tyre is the stock Pre-Spun set (a car with no tyre fitted)
const STOCK_BRAND = 'spum';
// the share of the brand's colour in a sidewall mark (the rest is the rubber's own grey)
const BRAND_SHARE = 0.85;
// the sidewall arc's start and end, radians (clockwise from east: the upper right)
const ARC_FROM = -1.6, ARC_TO = 0.2, ARC_STEP = 0.1;

const BRAND_COLOUR = new Map(TYRE_BRANDS.map((brand) => [brand.id, brand.col]));
// the mixes made, by brand colour then base colour (nothing is built per frame once made)
const tints = new Map<string, Map<string, string>>();

/**
 * The brand colour of a tyre.
 * @param tyre the tyre (null or none: the stock set)
 * @returns the brand's colour, or null with ?tyrebrand off
 */
export function brandColourOf(tyre: { brand: string } | null | undefined): string | null {
  if (!FIX.tyrebrand) return null;
  return fittedBrandColour(tyre);
}

/**
 * The brand colour of a tyre whatever ?tyrebrand says (a thrown wheel and the RIMS screen under
 * ?realtyres show the fitted tyre's).
 * @param tyre the tyre (null or none: the stock set)
 * @returns the brand's colour
 */
export function fittedBrandColour(tyre: { brand: string } | null | undefined): string | null {
  return BRAND_COLOUR.get(tyre ? tyre.brand : STOCK_BRAND) ?? null;
}

/**
 * A brand colour toned down to sit on the rubber's own colour.
 * @param brand the brand colour, '#rrggbb'
 * @param base the colour it sits on, '#rrggbb'
 * @returns the mix, '#rrggbb'
 */
export function toneBrand(brand: string, base: string): string {
  let onBase = tints.get(brand);
  if (!onBase) tints.set(brand, onBase = new Map());
  let mixed = onBase.get(base);
  if (mixed) return mixed;
  const channel = (col: string, index: number) =>
    parseInt(col.slice(1 + index * 2, 3 + index * 2), 16);
  mixed = '#' + [0, 1, 2].map((index) => Math.round(channel(brand, index) * BRAND_SHARE
    + channel(base, index) * (1 - BRAND_SHARE)).toString(16).padStart(2, '0')).join('');
  onBase.set(base, mixed);
  return mixed;
}

/**
 * Paints the brand's arc along a sidewall: pixels on a circle round the sprite's middle.
 * @param ctx the sprite's context
 * @param size the sprite's side, px
 * @param radius the sidewall's middle radius, px
 * @param brand the brand colour
 */
export function paintBrandArc(ctx: CanvasRenderingContext2D, size: number, radius: number,
  brand: string): void {
  const mid = (size - 1) / 2;
  ctx.fillStyle = toneBrand(brand, '#2a2c33');
  // (a bigger face has a longer arc: a step the width of a pixel, as the old radii had at 0.1)
  const step = Math.min(ARC_STEP, 0.7 / radius);
  for (let angle = ARC_FROM; angle <= ARC_TO; angle += step) {
    ctx.fillRect(Math.round(mid + Math.cos(angle) * radius),
      Math.round(mid + Math.sin(angle) * radius), 1, 1);
  }
}
