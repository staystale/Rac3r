// render/treadlook.ts - EACH TYRE KIND'S TREAD (?realtyres; owner 12-23: "ice tyres and mud tyres
// should have more noticeable tread than race tyres"): five looks, keyed from the fitted tyre
// (the tyre table's id), seen on a mounted wheel from above (its tread strip) and on a tyre
// lying on its side (the ring round its face). One painter, one cache per kind and size.
import { trackCanvas } from '../core/memorybudget.ts';
import { FIX } from '../core/fixes.ts';
import { GAP_TREAD } from '../tyregaps.ts';

/** slicks smooth; road a fine tread; wet clear grooves; mud big blocks; snow blocks and studs. */
export type TreadKind = 'slick' | 'road' | 'wet' | 'inter' | 'mud' | 'snow';

// the tread of each tyre in the table (cars.ts TYRES); a tyre not listed (or none fitted) is a
// road tyre. tools/treadcheck.mjs lists any tyre the table has that this does not
const TREAD_OF: Record<string, TreadKind> = {
  'semi-slick': 'slick', 'p-soft': 'slick', 'p-medium': 'slick', 'p-hard': 'slick',
  'gt3-slick': 'slick', 'btcc-slick': 'slick', 'et-street': 'slick',
  'kum-wet': 'wet', 'p-wet': 'wet', 'wl-thrifty-wet': 'wet', 'ms-rain': 'wet',
  'mud-plugger': 'mud', gravel: 'mud', 'soft-gravel': 'mud', 'gravel-hard': 'mud',
  'rx-tyre': 'mud', 'all-terrain': 'mud', 'ag-lug': 'mud', 'cp-backroad': 'mud',
  'tm-mudclaw': 'mud', 'll-slophog': 'mud', 'mx-bogboss': 'mud', 'df-trail': 'mud',
  'df-stagegravel': 'mud', 'kd-scramble': 'mud', 'fk-dune': 'mud', 'wl-beach': 'mud',
  studded: 'snow', 'hk-ichill': 'snow', 'ms-iceclaw': 'snow', 'nk-frost': 'snow',
  // (?intertyres: the intermediates - tyreinter.ts)
  ...(FIX.intertyres ? { 'p-inter': 'inter', 'yk-damp': 'inter', 'gy-drizzle': 'inter' } : {}),
  ...(FIX.tyregaps ? GAP_TREAD : {}),
};

// the rubber, a tread block catching the light, a groove, a stud
const BASE = '#16171c', FINE = '#2a2c33', BLOCK = '#4a4f5b', GROOVE = '#07080a', STUD = '#e6ecf5';
const SHEEN = '#3a3d47';

/**
 * The tread a tyre has.
 * @param tyre the fitted tyre (null or none: the stock road tyre)
 * @returns its kind
 */
export function treadOf(tyre: { id: string } | null | undefined): TreadKind {
  return (tyre && TREAD_OF[tyre.id]) || 'road';
}

/** Every tyre id with a tread of its own (for the coverage check). */
export const TREAD_IDS = Object.keys(TREAD_OF);

const STRIPS = new Map<string, HTMLCanvasElement>();

/** Paints big blocks, two px long, a row apart, alternate rows half a block off (studs: snow). */
function paintBlocks(ctx: CanvasRenderingContext2D, len: number, wid: number,
  hasStuds: boolean): void {
  ctx.fillStyle = BLOCK;
  for (let row = 0; row < wid; row += 2) {
    for (let along = (row / 2) % 2 ? 2 : 0; along < len - 1; along += 4) {
      ctx.fillRect(along, row, 2, Math.min(2, wid - row) > 1 ? 2 : 1);
    }
  }
  if (!hasStuds) return;
  ctx.fillStyle = STUD;
  for (let along = 1; along < len; along += 4) ctx.fillRect(along, Math.floor(wid / 2), 1, 1);
}

/**
 * Paints a tread's pixels on a strip: len along the wheel's roll, wid across it.
 * @param ctx the strip's context
 * @param len px
 * @param wid px
 * @param kind the tread
 */
function paintStrip(ctx: CanvasRenderingContext2D, len: number, wid: number,
  kind: TreadKind): void {
  if (kind === 'road') {
    ctx.fillStyle = FINE;
    for (let along = 1; along < len; along += 2) ctx.fillRect(along, 0, 1, wid);
  } else if (kind === 'wet' || kind === 'inter') {
    // a wet has two grooves along the tyre, an intermediate (between a slick and a wet) one
    ctx.fillStyle = GROOVE;
    const rows = wid >= 5 && kind === 'wet' ? [Math.round(wid / 3), Math.round(wid * 2 / 3)]
      : [Math.floor(wid / 2)];
    for (const row of rows) ctx.fillRect(1, row, len - 2, 1);
    ctx.fillStyle = FINE;
    for (let along = 2; along < len - 1; along += 4) ctx.fillRect(along, 0, 1, wid);
  } else if (kind === 'mud' || kind === 'snow') {
    paintBlocks(ctx, len, wid, kind === 'snow');
  }
}

/**
 * A mounted wheel's tyre seen from above: the rubber with its tread, as a sprite kept per kind
 * and size (nothing is painted per frame).
 * @param kind the tread
 * @param len the tyre's length, px
 * @param wid the tyre's width, px
 * @returns the strip, len x wid
 */
export function treadStrip(kind: TreadKind, len: number, wid: number): HTMLCanvasElement {
  const key = kind + '|' + len + '|' + wid;
  let strip = STRIPS.get(key);
  if (strip) return strip;
  strip = trackCanvas(document.createElement('canvas'));
  strip.width = len;
  strip.height = wid;
  const ctx = strip.getContext('2d')!;
  ctx.fillStyle = BASE;
  ctx.fillRect(0, 0, len, wid);
  paintStrip(ctx, len, wid, kind);
  // (a slick is smooth: only its sheen)
  if (kind === 'slick' || kind === 'road') {
    ctx.fillStyle = SHEEN;
    ctx.fillRect(2, 0, Math.max(1, len - 4), 1);
  }
  STRIPS.set(key, strip);
  return strip;
}

/**
 * The width of the tread ring on a tyre lying on its side, px: the chunky treads show more.
 * @param kind the tread
 * @param outer the tyre's outer radius, px
 * @returns px
 */
export function treadBand(kind: TreadKind, outer: number): number {
  if (kind === 'mud' || kind === 'snow') return Math.max(1.9, outer * 0.3);
  if (kind === 'wet') return Math.max(1.4, outer * 0.2);
  if (kind === 'inter') return Math.max(1.2, outer * 0.16);
  return Math.max(0.9, outer * 0.12);
}

// how many blocks go round a lying tyre, by kind (0: smooth)
const AROUND: Record<TreadKind, number> = { slick: 0, road: 36, wet: 28, inter: 32, mud: 12,
  snow: 14 };

/**
 * The colour of one pixel of the tread ring.
 * @param kind the tread
 * @param isBlock the pixel is in a block (not between two)
 * @param isDeep the pixel is on the inner half of the ring (a wet tyre's groove)
 * @returns the colour
 */
function ringColour(kind: TreadKind, isBlock: boolean, isDeep: boolean): string {
  if (kind === 'wet' && isDeep) return GROOVE;
  if (kind === 'inter' && isDeep && !isBlock) return GROOVE;
  if (kind === 'road' || kind === 'wet' || kind === 'inter') return isBlock ? FINE : BASE;
  return isBlock ? BLOCK : BASE;
}

/**
 * Paints the tread ring of a tyre lying on its side: the pixels between the outer disc and the
 * sidewall's disc, in the tread's pattern.
 * @param ctx the face's context
 * @param size the grid's side, px
 * @param outer the outer radius, px
 * @param kind the tread
 */
export function paintTreadRing(ctx: CanvasRenderingContext2D, size: number, outer: number,
  kind: TreadKind): void {
  const count = AROUND[kind];
  if (!count) return;
  const mid = (size - 1) / 2, wall = outer - treadBand(kind, outer);
  const reach = outer * outer + outer * 0.6, inner = wall * wall + wall * 0.6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dist2 = (x - mid) ** 2 + (y - mid) ** 2;
    if (dist2 > reach || dist2 <= inner) continue;
    const slot = Math.floor((Math.atan2(y - mid, x - mid) / (2 * Math.PI) + 1) * count) % count;
    const isBlock = slot % 2 === 0;
    ctx.fillStyle = ringColour(kind, isBlock, dist2 < (outer - 0.8) ** 2);
    ctx.fillRect(x, y, 1, 1);
    if (kind === 'snow' && isBlock && slot % 4 === 0 && dist2 > (outer - 1.2) ** 2) {
      ctx.fillStyle = STUD;
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

/**
 * ?realtyres: the cache key part for a car's tread ('' with the switch off).
 * @param tyre the fitted tyre
 * @returns the key part
 */
export function treadKey(tyre: { id: string } | null | undefined): string {
  return FIX.realtyres ? treadOf(tyre) : '';
}

/**
 * ?realtyres: draw a mounted wheel's tread strip centred at (midX, midY).
 * @param ctx the canvas
 * @param tyre the fitted tyre
 * @param len the tyre's drawn length, px
 * @param wid the tyre's drawn width, px
 * @param midX the centre x
 * @param midY the centre y
 * @returns whether it drew (false with the switch off: draw the old tyre)
 */
export function drawTread(ctx: CanvasRenderingContext2D, tyre: { id: string } | null | undefined,
  len: number, wid: number, midX: number, midY: number): boolean {
  if (!FIX.realtyres) return false;
  ctx.drawImage(treadStrip(treadOf(tyre), len, wid), Math.round(midX - len / 2),
    Math.round(midY - wid / 2));
  return true;
}
