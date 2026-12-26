// menu/whscene.ts - THE WAREHOUSE'S SCENERY (?tyrewarehouse): a tyre warehouse seen from above in
// hard pixels - worn concrete, steel racking down both walls, a roller door, a pallet truck, a
// counter, the used cage, painted bays with their pallets and brand tape. Painted in art px a
// band at a time (the caller scales the context and clips to the band); nothing random: the same
// place paints the same, so any band can be painted again alone.
import { HEADING_LINE, headingOf } from './whdata.ts';
import { hashOf, paintBlock } from './whfont.ts';
import type { Layout } from './whdata.ts';

/** The rows of art px painted now: top up to (not including) bottom. */
export interface Band { top: number; bottom: number }

// the concrete's tones, and the saw-cut joints' spacing (art px)
const CONCRETE = ['#4a4850', '#4f4d56', '#45434b', '#4a4850'], JOINT = '#3c3a42', JOINT_EVERY = 41;
const BLOCK = 8, SHADOW = 'rgba(0,0,0,.35)';
// the floor's lettering is the menu's own pixel face (Silkscreen): crisp when its size is a
// multiple of 8 art px (one letter pixel is then a whole number of art px); capitals are 5/8 of it
const FACE = 'R3Head, monospace', CAPS_SHARE = 5 / 8, EDGE = '#0c0b10';

/** @returns whether the menu's pixel face is loaded (a tile painted before it is painted again) */
export const isFaceReady = (): boolean => document.fonts.check('700 16px R3Head');

/**
 * Paints a word in the menu's pixel face: bright solid paint with a dark edge 1 art px wide.
 * @param ctx the context, in art px
 * @param words the word (capitals)
 * @param place where: the left (or the right, when isRight) and the top of the capitals, art px
 * @param place.x the left edge, or the right edge with isRight
 * @param place.y the top of the capitals
 * @param place.size the face's size, art px: a multiple of 8 (16 gives capitals 10 px high)
 * @param place.isRight x is the word's right edge
 * @param colour the paint
 */
export function paintLabel(ctx: CanvasRenderingContext2D, words: string,
  place: { x: number; y: number; size: number; isRight?: boolean }, colour: string): void {
  if (!isFaceReady()) return;
  ctx.font = `700 ${place.size}px ${FACE}`;
  ctx.textBaseline = 'alphabetic';
  const left = place.isRight ? place.x - ctx.measureText(words).width : place.x;
  const base = place.y + place.size * CAPS_SHARE;
  ctx.lineJoin = 'miter';
  ctx.lineWidth = 2;
  ctx.strokeStyle = EDGE;
  ctx.strokeText(words, left, base);
  ctx.fillStyle = colour;
  ctx.fillText(words, left, base);
}

/** @returns whether a rectangle (art px) reaches into the band */
const reaches = (band: Band, top: number, height: number): boolean => top < band.bottom
  && top + height > band.top;

/** Fills a rectangle with a shadow that falls down and right, then the thing itself. */
function paintBox(ctx: CanvasRenderingContext2D, place: { x: number; y: number; w: number;
  h: number }, tops: [string, string]): void {
  ctx.fillStyle = SHADOW;
  ctx.fillRect(place.x + 2, place.y + 2, place.w, place.h);
  ctx.fillStyle = tops[1];
  ctx.fillRect(place.x, place.y, place.w, place.h);
  ctx.fillStyle = tops[0];
  ctx.fillRect(place.x, place.y, place.w, place.h - 1);
}

/** Paints the worn concrete: blocks of tone, joints, now and then an oil stain or a tyre mark. */
function paintConcrete(ctx: CanvasRenderingContext2D, floor: Layout, band: Band): void {
  const first = Math.floor(band.top / BLOCK) * BLOCK;
  for (let top = first; top < band.bottom; top += BLOCK) {
    for (let left = 0; left < floor.width; left += BLOCK) {
      ctx.fillStyle = CONCRETE[Math.floor(hashOf(left, top) * 4)];
      ctx.fillRect(left, top, BLOCK, BLOCK);
      if (hashOf(left + 3, top + 7) < 0.11) {
        ctx.fillStyle = '#3f3d45';
        ctx.fillRect(left + 1, top + 2, 3 + Math.floor(hashOf(left, top + 1) * 5), 3);
        ctx.fillStyle = '#37353d';
        ctx.fillRect(left + 2, top + 6, 2 + Math.floor(hashOf(left + 1, top) * 8), 1);
      }
    }
  }
  ctx.fillStyle = JOINT;
  for (let left = 0; left < floor.width; left += JOINT_EVERY) {
    ctx.fillRect(left, band.top, 1, band.bottom - band.top);
  }
  for (let top = Math.ceil(band.top / JOINT_EVERY) * JOINT_EVERY; top < band.bottom;
    top += JOINT_EVERY) ctx.fillRect(0, top, floor.width, 1);
}

/** Paints a dashed paint line round a rectangle, chipped here and there. */
function paintDashes(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number;
  h: number }, paint: { colour: string; chip: number }): void {
  ctx.fillStyle = paint.colour;
  const dash = (x: number, y: number, step: number): void => {
    if (step % 6 < 4 && hashOf(x, y) > paint.chip) ctx.fillRect(x, y, 1, 1);
  };
  for (let along = 0; along < box.w; along++) {
    dash(box.x + along, box.y, along);
    dash(box.x + along, box.y + box.h - 1, along);
  }
  for (let along = 0; along < box.h; along++) {
    dash(box.x, box.y + along, along);
    dash(box.x + box.w - 1, box.y + along, along);
  }
}

/** Paints a wall of steel racking with boxes on it, from top to bottom. */
function paintSideRack(ctx: CanvasRenderingContext2D, side: { x: number; width: number;
  from: number; to: number }, band: Band): void {
  const top = Math.max(side.from, band.top - 22), bottom = Math.min(side.to, band.bottom + 22);
  ctx.fillStyle = '#23212a';
  ctx.fillRect(side.x, top, side.width, bottom - top);
  ctx.fillStyle = '#d9561f';
  for (let rung = side.from; rung < side.to; rung += 22) {
    if (rung >= top && rung < bottom) ctx.fillRect(side.x, rung, side.width, 1);
  }
  ctx.fillRect(side.x, top, 1, bottom - top);
  for (let shelf = side.from + 3; shelf < side.to - 8; shelf += 22) {
    if (shelf < top - 12 || shelf > bottom) continue;
    ctx.fillStyle = hashOf(shelf, side.x) < 0.5 ? '#8a6a44' : '#6a6e78';
    ctx.fillRect(side.x + 1, shelf, side.width - 2, 7 + (shelf % 4));
  }
}

/** Paints the back wall's roller door, the pallet truck and the counter. */
function paintFront(ctx: CanvasRenderingContext2D, floor: Layout): void {
  const left = floor.wallLeft, right = floor.width - floor.wallRight;
  ctx.fillStyle = '#34313a';
  ctx.fillRect(left, 0, right - left, 12);
  ctx.fillStyle = '#3d3a44';
  for (let row = 0; row < 12; row += 3) {
    for (let x = left + (row / 3 % 2) * 3; x < right; x += 6) ctx.fillRect(x, row, 5, 2);
  }
  const door = left + 2;
  ctx.fillStyle = '#000';
  ctx.fillRect(door - 1, 0, 34, 13);
  ctx.fillStyle = '#8c909a';
  ctx.fillRect(door, 0, 32, 12);
  ctx.fillStyle = '#6e727c';
  for (let slat = 2; slat < 12; slat += 3) ctx.fillRect(door, slat, 32, 1);
  ctx.fillStyle = '#f2c21b';
  for (let x = door; x < door + 32; x += 6) ctx.fillRect(x, 10, 3, 2);
  ctx.fillStyle = '#1d1f25';
  ctx.fillRect(door + 14, 9, 4, 1);
  paintDashes(ctx, { x: door - 1, y: 14, w: 34, h: 34 }, { colour: '#c9a21b', chip: 0.15 });
  ctx.fillStyle = '#c9a21b';
  for (let stripe = 0; stripe < 30; stripe += 5) {
    for (let step = 0; step < 4; step++) ctx.fillRect(door + 2 + stripe + step, 44 - step, 1, 1);
  }
  paintTruck(ctx, door + 11);
  paintCounter(ctx, door + 38);
  for (let x = door + 76; x + 14 <= floor.cage.x - 4; x += 16) {
    paintBox(ctx, { x, y: 2, w: 14, h: 8 }, ['#8a6a44', '#5e4630']);
    paintBox(ctx, { x: x + 3, y: 4, w: 8, h: 5 }, ['#a9855a', '#6a4e32']);
  }
}

/** Paints the pallet truck: its handle at the top, its two forks down. */
function paintTruck(ctx: CanvasRenderingContext2D, x: number): void {
  ctx.fillStyle = SHADOW;
  ctx.fillRect(x, 20, 8, 22);
  ctx.fillStyle = '#d6a10f';
  ctx.fillRect(x, 22, 8, 6);
  ctx.fillStyle = '#b81c1c';
  ctx.fillRect(x + 2, 17, 4, 4);
  ctx.fillStyle = '#23212a';
  ctx.fillRect(x + 3, 21, 2, 1);
  ctx.fillStyle = '#8c909a';
  ctx.fillRect(x, 28, 2, 14);
  ctx.fillRect(x + 6, 28, 2, 14);
  ctx.fillStyle = '#5b5f69';
  ctx.fillRect(x, 41, 2, 1);
  ctx.fillRect(x + 6, 41, 2, 1);
}

/** Paints the counter, with its till, a tyre gauge and a ledger. */
function paintCounter(ctx: CanvasRenderingContext2D, x: number): void {
  paintBox(ctx, { x, y: 14, w: 34, h: 9 }, ['#9a6a3a', '#6a4528']);
  ctx.fillStyle = '#23212a';
  ctx.fillRect(x + 3, 15, 8, 5);
  ctx.fillStyle = '#3ad07a';
  ctx.fillRect(x + 4, 16, 6, 2);
  ctx.fillStyle = '#d8d8e0';
  ctx.fillRect(x + 16, 16, 3, 3);
  ctx.fillStyle = '#b81c1c';
  ctx.fillRect(x + 24, 16, 6, 4);
  paintLabel(ctx, 'PAY', { x: x + 2, y: 26, size: 8 }, '#f6eee6');
  paintLabel(ctx, 'HERE', { x: x + 2, y: 33, size: 8 }, '#f6eee6');
}

/** Paints the used cage: a wire cage for SPUM's four part-worn sets, its sign above. */
function paintCage(ctx: CanvasRenderingContext2D, cage: Layout['cage']): void {
  const { x, y, size } = cage;
  ctx.fillStyle = SHADOW;
  ctx.fillRect(x + 2, y + 2, size, size);
  ctx.fillStyle = '#31303a';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#6a6e78';
  for (let mesh = 0; mesh < size; mesh += 4) {
    ctx.fillRect(x + mesh, y, 1, size);
    ctx.fillRect(x, y + mesh, size, 1);
  }
  ctx.fillStyle = '#4a4850';
  ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
  ctx.fillStyle = '#8c909a';
  ctx.fillRect(x, y, size, 2);
  ctx.fillRect(x, y + size - 2, size, 2);
  ctx.fillRect(x, y, 2, size);
  ctx.fillRect(x + size - 2, y, 2, size);
  ctx.fillStyle = '#0c0b10';
  ctx.fillRect(x - 1, y - 18, size + 2, 17);
  ctx.fillStyle = '#ff5a1a';
  ctx.fillRect(x - 1, y - 18, size + 2, 1);
  paintLabel(ctx, 'USED', { x: x + 3, y: y - 16, size: 8 }, '#f6eee6');
  paintLabel(ctx, 'TODAY', { x: x + 3, y: y - 9, size: 8 }, '#f6eee6');
}

/** Paints every bay's heading, count, rail and the pallets with their brand tape. */
function paintBays(ctx: CanvasRenderingContext2D, floor: Layout, band: Band): void {
  for (const bay of floor.bays) {
    if (!reaches(band, bay.y - 3, bay.height)) continue;
    const { def } = bay, lastTop = bay.y + 2 + HEADING_LINE * (def.lines.length - 1);
    def.lines.forEach((line, index) => paintBlock(ctx, line, { x: bay.left,
      y: bay.y + 2 + HEADING_LINE * index, cell: 2 }, def.paint));
    const count = String(floor.items.filter((item) => item.bay === def.id).length);
    paintBlock(ctx, count, { x: bay.x + bay.width - 3, y: lastTop, cell: 2, isRight: true },
      '#f6eee6');
    ctx.fillStyle = def.paint;
    const rail = bay.y + headingOf(def) - 3;
    for (let x = bay.left; x < bay.x + bay.width - 2; x += 3) ctx.fillRect(x, rail, 2, 1);
    paintDashes(ctx, { x: bay.x, y: bay.y - 3, w: bay.width, h: bay.height - 4 },
      { colour: '#8a7a2a', chip: 0.25 });
  }
  for (const tape of floor.tapes) {
    if (!reaches(band, tape.top - 18, 25)) continue;
    const top = tape.top - 18;
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(tape.x, top + 2, tape.width - 1, 17);
    ctx.fillStyle = '#82603a';
    for (let x = tape.x; x < tape.x + tape.width - 1; x += 5) ctx.fillRect(x, top + 2, 3, 17);
    ctx.fillStyle = '#4d3520';
    ctx.fillRect(tape.x, top + 17, tape.width - 1, 2);
    ctx.fillStyle = tape.colour;
    ctx.fillRect(tape.x, tape.top + 1, tape.width - 1, 5);
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(tape.x, tape.top + 5, tape.width - 1, 1);
  }
}

/**
 * Paints the warehouse's scenery for a band (not the stacks).
 * @param ctx the context, in art px, clipped to the band
 * @param floor the layout
 * @param band the rows painted
 */
export function paintScene(ctx: CanvasRenderingContext2D, floor: Layout, band: Band): void {
  paintConcrete(ctx, floor, band);
  paintSideRack(ctx, { x: 0, width: floor.wallLeft, from: 12, to: floor.height - 12 }, band);
  paintSideRack(ctx, { x: floor.width - floor.wallRight, width: floor.wallRight, from: 12,
    to: floor.height - 12 }, band);
  if (reaches(band, floor.height - 12, 12)) {
    ctx.fillStyle = '#23212a';
    ctx.fillRect(0, floor.height - 12, floor.width, 12);
    for (let x = 6; x < floor.width - 10; x += 22) {
      paintBox(ctx, { x, y: floor.height - 11, w: 16, h: 8 }, ['#8a6a44', '#5e4630']);
    }
  }
  if (reaches(band, 0, floor.cage.y + floor.cage.size + 4)) {
    paintFront(ctx, floor);
    paintCage(ctx, floor.cage);
    paintDashes(ctx, { x: floor.wallLeft, y: floor.entrance - 2, w: floor.width - floor.wallLeft
      - floor.wallRight, h: 1 }, { colour: '#c9a21b', chip: 0.2 });
  }
  paintBays(ctx, floor, band);
}
