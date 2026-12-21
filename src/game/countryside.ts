// game/countryside.ts - THE TRANSIT COUNTRYSIDE (?storyhub; game/hubscene.ts): between the menu
// race and your home the camera flies up and away, and the level is swapped while the screen is
// covered by English countryside seen from high up - fields in light and dark steps with mowing
// stripes, hedgerows and trees, a couple of lanes, a stream, a village - swiping across until the
// new level is ready. The two levels never meet on the screen.
// It is made by code (seeded) into two pictures painted ONCE into canvases, each twice its period
// wide so it loops: the fields, and the clouds' shadows over them (a second speed: a parallax).
// They sit in their own DOM layer and move by CSS transform animations only, which the browser's
// compositor keeps running while the main thread is blocked by the level build: nothing here is
// drawn per frame, and nothing is drawn on the game canvas.
import { COL } from '../world/colours.ts';
import { hash2d, lcg } from '../core/random.ts';
import { trackCanvas } from '../core/memorybudget.ts';

// css px an art pixel of the fields / of the cloud shadows is shown at (pixelated, scaled up by
// the browser: the pictures stay small)
const FIELD_PX = 2, CLOUD_PX = 4;
// px / s the fields and the cloud shadows move at while the countryside swipes
const FIELD_SPEED = 900, CLOUD_SPEED = 1500;
const SEED = 20261221, FIELD_COUNT = 34, TREE_CHANCE = 0.09;
// the light of a step of shading on a colour (x per step), for the hills and the mowing stripes
const HILL_STEP = 0.1, STRIPE_STEP = 0.05;

type Rgb = [number, number, number];
const rgbOf = (hex: string): Rgb => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16)];
/** A colour lighter (steps > 0) or darker by steps of a share, packed for an ImageData. */
const packed = (rgb: Rgb, light: number): number => {
  const part = (value: number) => Math.max(0, Math.min(255, Math.round(value * light)));
  return (255 << 24) | (part(rgb[2]) << 16) | (part(rgb[1]) << 8) | part(rgb[0]);
};

// the palette (world/colours.ts): the fields, a wheat field, the hedges, the lanes, the stream,
// the roofs
const FIELD_TONES = [COL.grass, COL.grass, COL.grassDark, COL.grassDark, COL.grassLight,
  COL.grassLong, COL.sand].map(rgbOf);
const HEDGE = rgbOf(COL.grassLongDark), TREE = rgbOf(COL.grassLong), LEAF = rgbOf(COL.grassLight);
const LANE = rgbOf(COL.tarmac), VERGE = rgbOf(COL.gravelGrit), WATER = rgbOf(COL.cool);
const ROOFS = [COL.kerbB, COL.rallyDark, COL.kerbA, COL.dirt].map(rgbOf);

/** The picture being made: size art pixels square, wrapping at its edges. */
interface Sheet { size: number; pixels: Uint32Array }

const wrap = (value: number, size: number): number => ((value % size) + size) % size;

/** Puts a pixel (wrapping). */
function put(sheet: Sheet, x: number, y: number, colour: number): void {
  sheet.pixels[wrap(y, sheet.size) * sheet.size + wrap(x, sheet.size)] = colour;
}

/** @returns smooth value noise 0..1 over cells cells across, wrapping at the sheet's edge */
function noiseOf(seed: number, cells: number): (x: number, y: number, size: number) => number {
  const lattice = hash2d(seed);
  return (x, y, size) => {
    const gridX = x / size * cells, gridY = y / size * cells;
    const cellX = Math.floor(gridX), cellY = Math.floor(gridY);
    const fracX = gridX - cellX, fracY = gridY - cellY;
    const easeX = fracX * fracX * (3 - 2 * fracX), easeY = fracY * fracY * (3 - 2 * fracY);
    const corner = (cornerX: number, cornerY: number) => lattice(wrap(cornerX, cells),
      wrap(cornerY, cells));
    const top = corner(cellX, cellY) + (corner(cellX + 1, cellY) - corner(cellX, cellY)) * easeX;
    const bottom = corner(cellX, cellY + 1)
      + (corner(cellX + 1, cellY + 1) - corner(cellX, cellY + 1)) * easeX;
    return top + (bottom - top) * easeY;
  };
}

/** One field: where it is, its colour, and the direction and width of its mowing stripes. */
interface Field { x: number; y: number; tone: Rgb; along: number; stripe: number }

/** @returns the seeded fields, spread over the sheet */
function makeFields(size: number): Field[] {
  const random = lcg(SEED);
  return Array.from({ length: FIELD_COUNT }, () => ({ x: random() * size, y: random() * size,
    tone: FIELD_TONES[Math.floor(random() * FIELD_TONES.length)], along: Math.floor(random() * 3),
    stripe: 3 + Math.floor(random() * 3) }));
}

/** Fills the sheet with the fields (each pixel the nearest field's, wrapping), shaded in steps. */
function paintFields(sheet: Sheet, owner: Uint8Array): void {
  const { size } = sheet, fields = makeFields(size), low = noiseOf(SEED + 1, 5);
  const fine = noiseOf(SEED + 2, 11);
  const height = (x: number, y: number) => low(x, y, size) + 0.4 * fine(x, y, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let best = 0, nearest = Infinity;
      for (let index = 0; index < fields.length; index++) {
        const dx = Math.abs(x - fields[index].x), dy = Math.abs(y - fields[index].y);
        const dist = Math.min(dx, size - dx) ** 2 + Math.min(dy, size - dy) ** 2;
        if (dist < nearest) {
          nearest = dist;
          best = index;
        }
      }
      const field = fields[best], along = field.along === 0 ? y : field.along === 1 ? x : x + y;
      const stripe = Math.floor(along / field.stripe) % 2 ? 1 : -1;
      // the slope toward the light, in three steps: the rolling hills
      const lean = Math.round((height(x, y) - height(x + 2, y + 2)) * 12);
      const slope = Math.max(-1, Math.min(1, lean));
      owner[y * size + x] = best;
      sheet.pixels[y * size + x] = packed(field.tone,
        1 + slope * HILL_STEP + stripe * STRIPE_STEP);
    }
  }
}

/** A tree: a dark shadow, a round crown, a light spot. */
function paintTree(sheet: Sheet, x: number, y: number, radius: number): void {
  for (let dy = -radius; dy <= radius + 2; dy++) {
    for (let dx = -radius; dx <= radius + 2; dx++) {
      if ((dx - 2) ** 2 + (dy - 2) ** 2 <= radius * radius) put(sheet, x + dx, y + dy,
        packed(HEDGE, 0.7));
    }
  }
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const dist = dx * dx + dy * dy;
      if (dist <= radius * radius) put(sheet, x + dx, y + dy, packed(dist > radius * radius * 0.6
        ? HEDGE : TREE, 1));
    }
  }
  put(sheet, x - 1, y - 1, packed(LEAF, 1));
}

/** Hedgerows where one field meets another, with trees along them. */
function paintHedges(sheet: Sheet, owner: Uint8Array): void {
  const { size } = sheet, random = lcg(SEED + 3), trees: number[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const here = owner[y * size + x];
      if (here === owner[y * size + wrap(x + 1, size)]
        && here === owner[wrap(y + 1, size) * size + x]) continue;
      put(sheet, x, y, packed(HEDGE, (x + y) % 2 ? 1 : 0.85));
      put(sheet, x + 1, y, packed(HEDGE, 0.85));
      put(sheet, x, y + 1, packed(HEDGE, 0.75));
      if (random() < TREE_CHANCE) trees.push(x, y);
    }
  }
  for (let index = 0; index < trees.length; index += 2) {
    paintTree(sheet, trees[index], trees[index + 1], 2 + Math.floor(random() * 3));
  }
}

/** A wandering line along a sheet (it wraps: a whole number of waves), width px wide. */
function paintLine(sheet: Sheet, line: { across: boolean; at: number; wave: number; waves: number;
  width: number; colour: number; edge: number }): void {
  const { size } = sheet;
  for (let step = 0; step < size; step++) {
    const centre = line.at + line.wave * Math.sin(step / size * Math.PI * 2 * line.waves);
    for (let off = -line.width; off <= line.width; off++) {
      const colour = Math.abs(off) === line.width ? line.edge : line.colour;
      const spot = Math.round(centre) + off;
      if (line.across) put(sheet, step, spot, colour);
      else put(sheet, spot, step, colour);
    }
  }
}

/** The stream, two lanes and the rest of the way across, a village on the lane. */
function paintLanes(sheet: Sheet): void {
  const { size } = sheet, lane = packed(LANE, 1), verge = packed(VERGE, 1);
  paintLine(sheet, { across: true, at: size * 0.72, wave: size * 0.05, waves: 3, width: 1,
    colour: packed(WATER, 1), edge: packed(WATER, 0.8) });
  paintLine(sheet, { across: true, at: size * 0.3, wave: size * 0.06, waves: 2, width: 2,
    colour: lane, edge: verge });
  paintLine(sheet, { across: false, at: size * 0.55, wave: size * 0.05, waves: 2, width: 2,
    colour: lane, edge: verge });
}

/** A village: a few roofs either side of the first lane. */
function paintVillage(sheet: Sheet): void {
  const { size } = sheet, random = lcg(SEED + 4), start = size * 0.12;
  for (let house = 0; house < 7; house++) {
    const wide = 9 + Math.floor(random() * 5), high = 7 + Math.floor(random() * 4);
    const x = Math.round(start + house * 15 + random() * 3);
    const y = Math.round(size * 0.3 + (house % 2 ? 11 : -11 - high) + random() * 2);
    const roof = ROOFS[house % ROOFS.length];
    for (let dy = 0; dy < high; dy++) {
      for (let dx = 0; dx < wide; dx++) {
        put(sheet, x + dx + 2, y + dy + 2, packed(HEDGE, 0.6));
      }
    }
    for (let dy = 0; dy < high; dy++) {
      for (let dx = 0; dx < wide; dx++) {
        const ridge = dy === Math.floor(high / 2);
        put(sheet, x + dx, y + dy, packed(roof, ridge ? 1.2 : dx < wide / 2 ? 1 : 0.85));
      }
    }
  }
}

/** @returns the fields picture: size art pixels square, wrapping on both axes */
export function paintCountryside(size: number): Sheet {
  const sheet = { size, pixels: new Uint32Array(size * size) }, owner = new Uint8Array(size * size);
  paintFields(sheet, owner);
  paintHedges(sheet, owner);
  paintLanes(sheet);
  paintVillage(sheet);
  return sheet;
}

/** @returns the shadows of clouds: soft-edged dark patches in two steps, on clear pixels */
export function paintClouds(size: number): Sheet {
  const sheet = { size, pixels: new Uint32Array(size * size) }, noise = noiseOf(SEED + 5, 4);
  const detail = noiseOf(SEED + 6, 9);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = noise(x, y, size) + 0.25 * detail(x, y, size);
      if (value > 0.95) sheet.pixels[y * size + x] = 0x38000000;
      else if (value > 0.8) sheet.pixels[y * size + x] = 0x1c000000;
    }
  }
  return sheet;
}

/**
 * A sheet drawn twice side by side on a canvas (so a move of one sheet's width loops), shown
 * scaled up and pixelated.
 * @param sheet the picture
 * @param shown css px an art pixel is shown at
 * @returns the canvas
 */
function loopCanvas(sheet: Sheet, shown: number): HTMLCanvasElement {
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = sheet.size * 2;
  canvas.height = sheet.size;
  const c2d = canvas.getContext('2d')!;
  const bytes = new Uint8ClampedArray(sheet.pixels.buffer.slice(0) as ArrayBuffer);
  const image = new ImageData(bytes, sheet.size);
  c2d.putImageData(image, 0, 0);
  c2d.putImageData(image, sheet.size, 0);
  Object.assign(canvas.style, { position: 'absolute', left: '0', top: '0', willChange: 'transform',
    width: sheet.size * 2 * shown + 'px', height: sheet.size * shown + 'px',
    imageRendering: 'pixelated' });
  return canvas;
}

/** The layer: the covering panel (it slides), the fields and the cloud shadows (they scroll). */
interface Layer { root: HTMLElement; panel: HTMLElement; field: HTMLElement; clouds: HTMLElement;
  period: number; bytes: number }
let layer: Layer | null = null;

// the move now (a slide out puts the layer away only if no newer move has begun)
let moves = 0;

/** Takes the layer out of the page and stops its animations. */
function putAway(): void {
  const { root, panel, field, clouds } = layer!;
  for (const piece of [panel, field, clouds]) piece.getAnimations().forEach((one) => one.cancel());
  root.remove();
}

/**
 * Makes the layer once (in memory, not in the page), at the size the screen's long side needs:
 * the pictures are painted here, so call it early and off the move (a menu idle moment), or the
 * move does it.
 * @returns the megabytes the two pictures hold (canvas bytes)
 */
export function warmCountryside(): number {
  const period = Math.ceil(Math.max(innerWidth, innerHeight) / 20) * 20;
  if (layer && layer.period >= period) return layer.bytes / 1048576;
  layer?.root.remove();
  const field = paintCountryside(period / FIELD_PX), clouds = paintClouds(period / CLOUD_PX);
  const root = document.createElement('div'), panel = document.createElement('div');
  Object.assign(root.style, { position: 'fixed', inset: '0', overflow: 'hidden',
    pointerEvents: 'none', zIndex: '15' });
  Object.assign(panel.style, { position: 'absolute', inset: '0', willChange: 'transform',
    background: COL.grass });
  const fieldCanvas = loopCanvas(field, FIELD_PX), cloudCanvas = loopCanvas(clouds, CLOUD_PX);
  panel.append(fieldCanvas, cloudCanvas);
  root.append(panel);
  const bytes = (field.size * field.size + clouds.size * clouds.size) * 2 * 4;
  layer = { root, panel, field: fieldCanvas, clouds: cloudCanvas, period, bytes };
  return bytes / 1048576;
}

/**
 * Starts a layer picture's endless loop: one period along the way, at a speed.
 * @param piece the canvas
 * @param way +1 the picture moves left, -1 right
 * @param speed px / s
 * @param slow the fly's slow-down
 */
function scroll(piece: HTMLElement, way: number, speed: number, slow: number): void {
  const period = layer!.period, start = way > 0 ? 0 : -period, end = way > 0 ? -period : 0;
  piece.animate([{ transform: 'translateX(' + start + 'px)' },
    { transform: 'translateX(' + end + 'px)' }],
  { duration: period / speed * 1000 * slow, iterations: Infinity });
}

/**
 * The countryside slides in across the screen (from the side the camera is flying toward) and
 * keeps swiping until coverOut.
 * @param way +1 flying to the right (the picture moves left), -1 the other way
 * @param length the slide in's length, ms
 * @param slow the fly's slow-down
 * @returns the slide in (its `finished` says the screen is covered)
 */
export function coverIn(way: number, length: number, slow: number): Animation {
  warmCountryside();
  const { root, panel, field, clouds } = layer!;
  // (a fresh layer each time: put in the page now, out of it after - a layer kept hidden between
  // moves was drawn blank on a second use in a software-composited browser)
  putAway();
  moves++;
  document.body.append(root);
  void root.offsetWidth;
  scroll(field, way, FIELD_SPEED, slow);
  scroll(clouds, way, CLOUD_SPEED, slow);
  return panel.animate([{ transform: 'translateX(' + way * innerWidth + 'px)' },
    { transform: 'translateX(0)' }], { duration: length, easing: 'cubic-bezier(.4,0,.7,1)',
    fill: 'forwards' });
}

/**
 * The countryside slides out the way it was going, uncovering the new level, then is put away.
 * @param way the same way coverIn was given
 * @param length the slide out's length, ms
 */
export function coverOut(way: number, length: number): void {
  const { panel } = layer!, move = moves;
  const gone = panel.animate([{ transform: 'translateX(0)' },
    { transform: 'translateX(' + -way * innerWidth + 'px)' }],
  { duration: length, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
  // (not if a newer move has begun: it has put the layer away itself)
  gone.finished.then(() => {
    if (move === moves) putAway();
  });
}
