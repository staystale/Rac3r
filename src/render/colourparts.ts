// render/colourparts.ts - THE SECOND AND THIRD COLOURS ON REAL PARTS (owner 12-15: every car has 3
// colours that each show; passed 12-15). A car's painter has drawn its
// body in the one paint colour (the paint, its light top flank, its dark bottom flank, its roof
// shade); this step takes the pixels of ONE REAL PART of that real car - the roof, the bumpers,
// the sills, a bonnet stripe, the wing, the arch flares, a pickup's bed, a bus's skirt - and
// changes only their COLOUR SOURCE: the body's colours there become the second colour (trim) or
// the third, each in its own light / dark / roof shade. No pixel is added or moved; a pixel that
// is not body paint (a lamp, glass, a grille, ink) is never touched, so the car's own drawing
// stays. The parts are DATA (COLOUR_PARTS: the car -> its second-colour and third-colour parts,
// with the real part named in the comment); the geometry is read from the sprite's own body
// (each column's top and bottom row), so one part name fits every body plan.
import { shade } from '../render.ts';
import type { SpriteCtx } from './carsprite.ts';
import { COLOUR_TABLE } from './colourtable.ts';

/**
 * A part's region, in shares of the length (0 tail, 1 nose).
 * rows: 'flank' = the n rows inside the outline on each side; 'centre' = n rows each side of the
 * middle; 'twin' = a stripe n rows wide a quarter of the width each side of the middle; 'all' =
 * every body row; 'top' / 'bottom' = only the n rows inside the outline of one flank.
 */
export interface PartRegion {
  x: [number, number];
  rows: 'flank' | 'centre' | 'twin' | 'all' | 'top' | 'bottom';
  n?: number;
  // the region leans: each row this many columns nearer the tail for every row off the middle (an
  // arrowhead pointing at the nose)
  lean?: number;
  // 'ink': take the black pixels (the seats, the cockpit tub) instead of the body's paint
  src?: 'ink';
}
/** A part: a name from PARTS, or its own region; 'roof' = the roof colour wherever it is drawn. */
export type Part = string | PartRegion;

/** The named parts, each a list of regions (shares of the length, 0 tail .. 1 nose). */
const PARTS: Record<string, PartRegion[]> = {
  // the roof panel itself (every pixel the painter drew in the roof shade): see recolour
  roof: [],
  // unpainted / black bumpers: the front and rear few columns
  bumpers: [{ x: [0.0, 0.04], rows: 'all' }, { x: [0.96, 1.0], rows: 'all' }],
  frontbumper: [{ x: [0.93, 1.0], rows: 'all' }],
  rearbumper: [{ x: [0.0, 0.07], rows: 'all' }],
  // sill covers / skirts: the lower flank between the wheels
  sills: [{ x: [0.3, 0.68], rows: 'flank', n: 2 }],
  // the whole side below the waist line (a two-tone side, a bus's or truck's skirt)
  skirt: [{ x: [0.05, 0.95], rows: 'flank', n: 2 }],
  // arch mouldings / flares at both axles
  flares: [{ x: [0.06, 0.3], rows: 'flank', n: 2 }, { x: [0.68, 0.92], rows: 'flank', n: 2 }],
  // a stripe along the bonnet, one centre stripe or a twin pair
  stripe: [{ x: [0.62, 0.97], rows: 'centre', n: 1 }],
  twinstripe: [{ x: [0.62, 0.97], rows: 'twin', n: 1 }],
  // the bonnet panel (carbon, vented, matt black)
  bonnet: [{ x: [0.62, 0.96], rows: 'all' }],
  // the boot lid, the engine cover behind the cabin
  boot: [{ x: [0.02, 0.2], rows: 'all' }],
  // a rear wing or spoiler across the tail
  wing: [{ x: [0.0, 0.07], rows: 'all' }],
  // a side stripe along the doors
  sidestripe: [{ x: [0.18, 0.82], rows: 'top', n: 1 }, { x: [0.18, 0.82], rows: 'bottom', n: 1 }],
  // the front splitter and the rear diffuser of a race car
  aero: [{ x: [0.9, 1.0], rows: 'all' }, { x: [0.0, 0.08], rows: 'all' }],
};

/** One layer of a pattern: a region, in the second colour, the third or an odd panel's own. */
type PatternLayer = [region: PartRegion, slot: 'second' | 'third' | 'patch'];
// THE RIVALS' PATTERNS (?rivallooks, rivallooks.ts; ',pat:name,' in a car's looks), laid after the
// car's own parts. A layer takes only what is still body paint, so an inner one comes first
const PATTERNS: Record<string, PatternLayer[]> = {
  // an odd panel (a rookie's)
  oddbonnet: [[{ x: [0.68, 0.96], rows: 'all' }, 'patch']],
  oddboot: [[{ x: [0.02, 0.18], rows: 'all' }, 'patch']],
  oddwing: [[{ x: [0.68, 0.94], rows: 'top', n: 7 }, 'patch']],
  // two colours or a stripe
  stripe: [[{ x: [0, 1], rows: 'centre', n: 5 }, 'second']],
  twin: [[{ x: [0, 1], rows: 'twin', n: 2 }, 'second']],
  lids: [[{ x: [0.62, 0.97], rows: 'all' }, 'second'], [{ x: [0.02, 0.2], rows: 'all' }, 'second']],
  sides: [[{ x: [0.03, 0.97], rows: 'flank', n: 5 }, 'second']],
  tail: [[{ x: [0, 0.42], rows: 'all' }, 'second']],
  nose: [[{ x: [0.6, 1], rows: 'all' }, 'second']],
  // a full race design
  works: [[{ x: [0, 1], rows: 'centre', n: 6 }, 'second'],
    [{ x: [0, 1], rows: 'centre', n: 8 }, 'third']],
  split: [[{ x: [0, 0.36], rows: 'all' }, 'second'], [{ x: [0.36, 0.44], rows: 'all' }, 'third'],
    [{ x: [0.93, 1], rows: 'all' }, 'second']],
  arrow: [[{ x: [0.9, 1.3], rows: 'all', lean: 0.7 }, 'second'],
    [{ x: [0.83, 0.9], rows: 'all', lean: 0.7 }, 'third'],
    [{ x: [0, 0.16], rows: 'all' }, 'second']],
  dip: [[{ x: [0.82, 1.3], rows: 'all', lean: 0.7 }, 'second'],
    [{ x: [-0.3, 0.3], rows: 'all', lean: 0.7 }, 'third']],
  flash: [[{ x: [0, 1], rows: 'flank', n: 4 }, 'second'],
    [{ x: [0, 1], rows: 'flank', n: 6 }, 'third']],
  half: [[{ x: [0, 1], rows: 'centre', n: 1 }, 'third'],
    [{ x: [0, 1], rows: 'top', n: 17 }, 'second']],
};
/** The names of the patterns. */
export const PATTERN_NAMES = Object.keys(PATTERNS);

/** One car's parts: [second colour parts, third colour parts]. */
export type CarParts = [Part[], Part[]];

/** The sprite's pixels while a part is laid. */
interface Canvas { data: Uint8ClampedArray; width: number }
type Rgb = [number, number, number];

/**
 * Reads a '#rrggbb' or 'rgb(r,g,b)' colour.
 * @param col the colour string
 * @returns [red, green, blue]
 */
function rgbOf(col: string): Rgb {
  if (col.startsWith('#')) {
    const packed = parseInt(col.slice(1), 16);
    return [(packed >> 16) & 255, (packed >> 8) & 255, packed & 255];
  }
  const nums = col.match(/\d+/g)!.map(Number);
  return [nums[0], nums[1], nums[2]];
}

/**
 * One pixel's colour as a number, or -1 where it is see-through.
 * @param img the sprite's pixels
 * @param x canvas px
 * @param y canvas px
 * @returns red, green, blue packed
 */
function keyAt(img: Canvas, x: number, y: number): number {
  const index = (y * img.width + x) * 4;
  if (img.data[index + 3] < 200) return -1;
  return (img.data[index] << 16) | (img.data[index + 1] << 8) | img.data[index + 2];
}

/**
 * Sets one pixel's colour.
 * @param img the sprite's pixels
 * @param x canvas px
 * @param y canvas px
 * @param rgb the colour
 */
function setAt(img: Canvas, x: number, y: number, rgb: Rgb): void {
  const index = (y * img.width + x) * 4;
  img.data[index] = rgb[0];
  img.data[index + 1] = rgb[1];
  img.data[index + 2] = rgb[2];
}

/**
 * Whether a row of a column lies in a region.
 * @param region the part's region
 * @param edges the column's [top, bottom] body rows
 * @param row the row
 * @param mid the car's middle row
 * @returns true if inside
 */
function inRegion(region: PartRegion, edges: [number, number], row: number, mid: number): boolean {
  const count = region.n || 1, inner = row - edges[0], outer = edges[1] - row;
  switch (region.rows) {
    case 'all': return true;
    case 'flank': return inner <= count || outer <= count;
    case 'top': return inner <= count;
    case 'bottom': return outer <= count;
    case 'centre': return Math.abs(row - mid) < count;
    default: return Math.abs(Math.abs(row - mid) - Math.round((edges[1] - edges[0]) / 4)) < count;
  }
}

/** What a slot's colour turns each body colour of the sprite into. */
interface Swap { map: Map<number, Rgb>; roofKey: number; roofTo: Rgb; inkKey: number; slot: Rgb }

/**
 * Whether a pixel is between a region's ends, each row moved by the region's lean.
 * @param region the region
 * @param along px from the tail
 * @param across px off the middle
 * @param ends the region's first px and the px after its last
 * @returns whether it is
 */
function isInLean(region: PartRegion, along: number, across: number,
  ends: [number, number]): boolean {
  const leant = along + (region.lean ?? 0) * Math.abs(across);
  return leant >= ends[0] && leant < ends[1];
}

/**
 * Lays one region: the body's colours (or the black) in its rows become the slot's colour.
 * @param spr the painting context
 * @param img the sprite's pixels
 * @param swap the colour swaps
 * @param region the region
 */
function layRegion(spr: SpriteCtx, img: Canvas, swap: Swap, region: PartRegion): void {
  const { lengthPx, widthPx } = spr, mid = 2 + (widthPx - 1) / 2;
  const first = Math.round(region.x[0] * lengthPx), last = Math.round(region.x[1] * lengthPx);
  const from = 2 + (region.lean ? 0 : first), until = 2 + Math.min(lengthPx, last);
  for (let x = from; x < until; x++) {
    let top = -1, bottom = -1;
    for (let y = 2; y < 2 + widthPx; y++) {
      if (keyAt(img, x, y) < 0) continue;
      if (top < 0) top = y;
      bottom = y;
    }
    for (let y = top + 1; top >= 0 && y < bottom; y++) {
      if (!inRegion(region, [top, bottom], y, mid)) continue;
      if (!isInLean(region, x - 2, y - mid, [first, last])) continue;
      const key = keyAt(img, x, y);
      const rgb = region.src === 'ink' ? (key === swap.inkKey ? swap.slot : undefined)
        : (key === swap.roofKey ? swap.roofTo : swap.map.get(key));
      if (rgb) setAt(img, x, y, rgb);
    }
  }
}

// a painter's own creases and vents: shades of the body paint from the first to the last, by steps
const CREASE_FROM = 0.5, CREASE_TO = 1.6, CREASE_STEP = 0.01;

/**
 * Turns the body colours inside some regions into one colour's shades.
 * @param spr the painting context
 * @param parts the car's parts for this slot
 * @param slotColour the slot's colour
 * @param withCreases the painter's own creases there too, so none stays in the body colour
 */
function recolour(spr: SpriteCtx, parts: Part[], slotColour: string, withCreases = false): void {
  const { ctx, canvas, paint, light, dark, roofShade } = spr;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pack = (rgb: Rgb) => (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
  const map = new Map<number, Rgb>([
    [pack(rgbOf(paint)), rgbOf(slotColour)],
    [pack(rgbOf(light)), rgbOf(shade(slotColour, 1.3))],
    [pack(rgbOf(dark)), rgbOf(shade(slotColour, 0.7))]]);
  for (let tone = CREASE_FROM; withCreases && tone < CREASE_TO; tone += CREASE_STEP) {
    const key = pack(rgbOf(shade(paint, tone)));
    if (!map.has(key)) map.set(key, rgbOf(shade(slotColour, tone)));
  }
  const swap: Swap = { map, roofKey: pack(rgbOf(roofShade)),
    roofTo: rgbOf(shade(slotColour, 1.1)), inkKey: pack(rgbOf('#16181d')),
    slot: rgbOf(slotColour) };
  for (const part of parts) {
    if (part === 'roof') {
      for (let x = 2; x < 2 + spr.lengthPx; x++) for (let y = 2; y < 2 + spr.widthPx; y++)
        if (keyAt(img, x, y) === swap.roofKey) setAt(img, x, y, swap.roofTo);
      continue;
    }
    for (const region of typeof part === 'string' ? PARTS[part] : [part])
      layRegion(spr, img, swap, region);
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * Lays the car's second-colour and third-colour parts on its painted body (before the
 * body's shading and the upgrade parts go on).
 * @param spr the painting context
 */
export function paintColourParts(spr: SpriteCtx): void {
  const parts = COLOUR_TABLE[String(spr.spec.id).split('#')[0]];
  if (parts?.[0].length) recolour(spr, parts[0], spr.trim);
  if (parts?.[1].length) recolour(spr, parts[1], spr.third);
  layPattern(spr);
}

/**
 * Lays the pattern a car's looks name (',pat:name,' or ',pat:name:#rrggbb,' with an odd panel's
 * colour) on what is still body paint.
 * @param spr the painting context
 */
function layPattern(spr: SpriteCtx): void {
  const [, name, patch] = /,pat:(\w+)(?::(#\w+))?,/.exec(spr.spec.looks || '') ?? [];
  const colours = { second: spr.trim, third: spr.third, patch: patch ?? spr.trim };
  for (const [region, slot] of PATTERNS[name] ?? []) recolour(spr, [region], colours[slot], true);
}
