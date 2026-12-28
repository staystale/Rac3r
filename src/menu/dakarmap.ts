// menu/dakarmap.ts - THE DAKAR MAP (owner 11-10: "a MAP in the pause menu - pixel art, like
// a real map but not exact, looking like a BOOK (its surface in our terrain look), unclear as a
// real one: only landmarks and rock features; a procedural stage's map from the
// SAME SEED as the stage"). An open book of desert paper: the dune fields, rock fields, villages,
// wells, buttes, hoodoos and arches of Level.dakar.landmarks (the generator's own list - the same
// seed), the stage's camp and its finish (ASSUMED landmarks: a map with neither could not be
// followed), each drawn a little askew. No route, no gates. YOU are a red X (owner 12-07; it
// was a faint blinking arrow, which read unclear). North is up, as on
// the screen and the compass (hud/compass.ts).
import { addPane, addElement } from './widgets.ts';
import { addFootRow } from './settings.ts';
import { LEVEL } from '../world/state.ts';
import { lcg } from '../core/random.ts';
import type { DakarLandmark, DakarStage } from '../world/dakartypes.ts';
import { game } from '../game/state.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import type { Menu } from '../menu.ts';

/** The art's size in art pixels (drawn small, shown large, pixelated). */
export const MAP_W = 220, MAP_H = 150;
// art pixels: the margin of the paper, and the fold's width
const PAPER_M = 8, FOLD_W = 2;
const PAPER = '#dcc592', PAPER_DARK = '#c9ad78', INK = '#3a2c1c', SAND = '#e7d3a0';
const ROCK = '#7a5a3c', RED = '#b8442c', EDGE = '#8a6a3a';
// faint contours, the pool's blue, a palm's green, the 'you' X
const CONTOUR = '#cdb27e', CONTOUR_DARK = '#a98a52', WATER = '#4f86a6', PALM = '#4d7a3a';

/** One art pixel of an icon: its offset and its colour. */
type Pixel = [number, number, string];
// each landmark kind's little picture, round its middle (dunes are drawn in drawDunes)
const ICONS: Record<string, Pixel[]> = {
  rocks: [[-3, -1, ROCK], [-2, -1, ROCK], [1, 1, ROCK], [2, 1, ROCK], [3, 0, ROCK], [4, 0, ROCK],
    [-1, 2, ROCK], [0, 2, ROCK]],
  village: [[-3, 0, ROCK], [-2, 0, ROCK], [-3, -1, INK], [-2, -1, INK], [1, -1, ROCK],
    [2, -1, ROCK], [1, -2, INK], [2, -2, INK], [3, 2, ROCK], [4, 2, ROCK], [3, 1, INK],
    [4, 1, INK], [-1, 3, ROCK], [0, 3, ROCK], [-1, 2, INK], [0, 2, INK]],
  well: [[-1, -1, INK], [0, -1, INK], [1, -1, INK], [-1, 0, INK], [0, 0, PAPER], [1, 0, INK],
    [-1, 1, INK], [0, 1, INK], [1, 1, INK]],
  butte: [[-3, 1, ROCK], [-2, 1, ROCK], [-1, 1, ROCK], [0, 1, ROCK], [1, 1, ROCK], [2, 1, ROCK],
    [3, 1, ROCK], [-3, 0, ROCK], [-2, 0, ROCK], [-1, 0, ROCK], [0, 0, ROCK], [1, 0, ROCK],
    [2, 0, ROCK], [3, 0, ROCK], [-2, -1, INK], [-1, -1, INK], [0, -1, INK], [1, -1, INK],
    [2, -1, INK]],
  hoodoo: [[-2, 0, ROCK], [-2, -1, ROCK], [-2, -2, ROCK], [0, 0, ROCK], [0, -1, ROCK],
    [0, -2, ROCK], [0, -3, ROCK], [2, 0, ROCK], [2, -1, ROCK], [2, -2, ROCK]],
  arch: [[-2, 1, INK], [-2, 0, INK], [-1, -1, INK], [0, -1, INK], [1, -1, INK], [2, 0, INK],
    [2, 1, INK]],
  camp: [[0, -3, INK], [-1, -2, INK], [1, -2, INK], [-2, -1, INK], [2, -1, INK], [-3, 0, INK],
    [3, 0, INK], [-2, 0, SAND], [-1, 0, SAND], [0, 0, SAND], [1, 0, SAND], [2, 0, SAND]],
  finish: [[0, -5, INK], [0, -4, INK], [0, -3, INK], [0, -2, INK], [0, -1, INK], [0, 0, INK],
    [1, -5, INK], [2, -5, PAPER], [3, -5, INK], [1, -4, PAPER], [2, -4, INK], [3, -4, PAPER]],
};

/**
 * A dot of the art.
 * @param ctx the art's context
 * @param x art px
 * @param y art px
 * @param colour its colour
 * @param size art px
 */
function dot(ctx: CanvasRenderingContext2D, x: number, y: number, colour: string, size = 1): void {
  ctx.fillStyle = colour;
  ctx.fillRect(Math.round(x), Math.round(y), size, size);
}

/**
 * A dune field: three wavy rows of dots.
 * @param ctx the art's context
 * @param x art px, its middle
 * @param y art px, its middle
 * @param span art px across
 */
function drawDunes(ctx: CanvasRenderingContext2D, x: number, y: number, span: number): void {
  const half = Math.max(3, Math.round(span / 2));
  for (let row = -1; row <= 1; row++) for (let col = -half; col <= half; col++) {
    dot(ctx, x + col, y + row * 3 + Math.round(Math.sin(col * 0.9 + row) * 1.2),
      col % 2 ? SAND : INK);
  }
}

/** A ring of dots, round a middle. */
function ring(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, colour: string,
  step = 0.35): void {
  for (let turn = 0; turn < Math.PI * 2; turn += step) {
    dot(ctx, x + Math.cos(turn) * radius, y + Math.sin(turn) * radius * 0.8, colour);
  }
}

/** A dotted line through a middle, along an angle (a wadi, a ridge). */
function stroke(ctx: CanvasRenderingContext2D, x: number, y: number, span: number, angle: number,
  colour: string, wave: number): void {
  for (let along = -span / 2; along <= span / 2; along += 1.5) {
    dot(ctx, x + Math.cos(angle) * along - Math.sin(angle) * Math.sin(along * 0.7) * wave,
      y + Math.sin(angle) * along + Math.cos(angle) * Math.sin(along * 0.7) * wave, colour);
  }
}

type Feature = (ctx: CanvasRenderingContext2D, mark: DakarLandmark, x: number, y: number,
  span: number) => void;
// the terrain's landmarks (dakarterrain.ts): faint contour rings, a dotted wadi, cliff ticks, a
// pool with palms
const FEATURES: Record<string, Feature> = {
  hills: (ctx, _mark, x, y, span) => {
    ring(ctx, x, y, Math.max(3, span * 0.5), CONTOUR);
    ring(ctx, x, y, Math.max(2, span * 0.28), CONTOUR_DARK, 0.5);
    dot(ctx, x, y, INK);
  },
  ridge: (ctx, mark, x, y, span) => {
    stroke(ctx, x, y, Math.max(8, span), mark.rot || 0, CONTOUR_DARK, 0.6);
    stroke(ctx, x + 2, y + 2, Math.max(8, span) * 0.8, mark.rot || 0, CONTOUR, 0.6);
  },
  bowl: (ctx, _mark, x, y, span) => {
    ring(ctx, x, y, Math.max(3, span * 0.5), INK, 0.45);
    ring(ctx, x, y, Math.max(2, span * 0.25), CONTOUR_DARK, 0.6);
  },
  wadi: (ctx, mark, x, y, span) => stroke(ctx, x, y, Math.max(10, span), mark.rot || 0, WATER, 1.6),
  drop: (ctx, mark, x, y) => {
    const angle = (mark.rot || 0) + Math.PI / 2;
    for (let tick = -3; tick <= 3; tick++) {
      dot(ctx, x + Math.cos(angle) * tick * 1.4, y + Math.sin(angle) * tick * 1.4, INK, 2);
    }
  },
  oasis: (ctx, _mark, x, y) => {
    for (let dx = -3; dx <= 3; dx++) for (let dy = -2; dy <= 2; dy++) {
      if ((dx * dx) / 9 + (dy * dy) / 4 <= 1) dot(ctx, x + dx, y + dy, WATER);
    }
    for (const [dx, dy] of [[-5, -3], [5, -3], [-5, 3], [5, 3], [0, -5], [0, 5]]) {
      dot(ctx, x + dx, y + dy, PALM, 2);
    }
  },
};

/**
 * One landmark's little picture, centred.
 * @param ctx the art's context
 * @param mark the landmark
 * @param x art px
 * @param y art px
 * @param span art px its size takes on the map
 */
function drawMark(ctx: CanvasRenderingContext2D, mark: DakarLandmark, x: number, y: number,
  span: number): void {
  if (mark.kind === 'dunes') {
    drawDunes(ctx, x, y, span);
    return;
  }
  const extra = FEATURES[mark.kind];
  if (extra) {
    extra(ctx, mark, x, y, span);
    return;
  }
  // (twice the size, a dark edge to the paper: bolder glyphs, owner 12-06 v2)
  for (const [dx, dy, colour] of ICONS[mark.kind] || []) {
    dot(ctx, x + dx * 2, y + dy * 2, colour, 2);
  }
  if (mark.label) {
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = RED;
    ctx.fillText(mark.label, Math.round(x), Math.round(y) + 12);
    ctx.textAlign = 'start';
  }
}

/**
 * The land's faint shape behind the landmarks: wavy dune rows across the page and a few big
 * contour rings, so the marker can be placed against them (owner 12-06).
 * @param ctx the art's context
 * @param rand the seed's stream
 */
function drawLand(ctx: CanvasRenderingContext2D, rand: () => number): void {
  for (let row = 10; row < MAP_H - 6; row += 11) {
    const phase = rand() * 6, amp = 1.5 + rand() * 1.5;
    for (let col = 6; col < MAP_W - 6; col += 2) {
      dot(ctx, col, row + Math.sin(col * 0.11 + phase) * amp, CONTOUR);
    }
  }
  for (let blob = 0; blob < 3; blob++) {
    const mid = { x: 20 + rand() * (MAP_W - 40), y: 20 + rand() * (MAP_H - 40) };
    for (let radius = 8; radius <= 26; radius += 6) drawRing(ctx, mid.x, mid.y, radius);
  }
}

/** One faint contour ring. */
function drawRing(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  for (let turn = 0; turn < Math.PI * 2; turn += 0.22) {
    dot(ctx, x + Math.cos(turn) * radius * 1.3, y + Math.sin(turn) * radius, CONTOUR);
  }
}

/**
 * The paper: a double page, speckled like the desert's ground, a fold down the middle and a dark
 * edge.
 * @param ctx the art's context
 * @param rand the seed's stream (the same paper every time)
 */
function drawPaper(ctx: CanvasRenderingContext2D, rand: () => number): void {
  ctx.fillStyle = EDGE;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  ctx.fillStyle = PAPER;
  ctx.fillRect(2, 2, MAP_W - 4, MAP_H - 4);
  for (let speck = 0; speck < 700; speck++) {
    dot(ctx, 3 + rand() * (MAP_W - 6), 3 + rand() * (MAP_H - 6),
      rand() < 0.5 ? PAPER_DARK : SAND);
  }
  drawLand(ctx, rand);
  ctx.fillStyle = PAPER_DARK;
  ctx.fillRect(MAP_W / 2 - FOLD_W / 2, 2, FOLD_W, MAP_H - 4);
  for (let row = 3; row < MAP_H - 3; row += 6) {
    dot(ctx, MAP_W / 2 - 4 + (row % 12 ? 0 : 1), row, PAPER_DARK, 2);
  }
}

/** Where the stage's world sits on the map's art. */
interface MapFit { west: number; north: number; scale: number; left: number; top: number }

/**
 * The map's fit: the landmarks' extent centred on the paper.
 * @param marks the landmarks
 * @returns the fit
 */
export function mapFit(marks: DakarLandmark[]): MapFit {
  const allX = marks.map((mark) => mark.x), allY = marks.map((mark) => mark.y);
  const west = Math.min(...allX), east = Math.max(...allX);
  const north = Math.min(...allY), south = Math.max(...allY);
  const scale = Math.min((MAP_W - PAPER_M * 2) / Math.max(1, east - west),
    (MAP_H - PAPER_M * 2) / Math.max(1, south - north));
  return { west, north, scale, left: (MAP_W - (east - west) * scale) / 2,
    top: (MAP_H - (south - north) * scale) / 2 };
}

/**
 * The player's red X (owner 12-07): at the car's place on the map, redrawn while the page is open.
 * @param ctx the art's context
 * @param stage the stage's data
 */
export function drawYou(ctx: CanvasRenderingContext2D, stage: DakarStage): void {
  if (!stage.landmarks.length) return;
  const fit = mapFit(stage.landmarks), car = game.car;
  const youX = Math.max(5, Math.min(MAP_W - 5, fit.left + (car.x - fit.west) * fit.scale));
  const youY = Math.max(5, Math.min(MAP_H - 5, fit.top + (car.y - fit.north) * fit.scale));
  // (a red X, a pale halo under it so it reads on any ground: owner 12-07, "just a red X for you
  // are here" - the arrow was unclear)
  const arm = 3;
  for (const [color, size] of [[PAPER, 3], [RED, 2]] as [string, number][]) {
    for (let step = -arm; step <= arm; step++) {
      dot(ctx, youX + step - (size - 1) / 2, youY + step - (size - 1) / 2, color, size);
      dot(ctx, youX + step - (size - 1) / 2, youY - step - (size - 1) / 2, color, size);
    }
  }
}

/**
 * Draws the map of a stage.
 * @param ctx the art's context (MAP_W x MAP_H)
 * @param stage the stage's data (its landmarks and extent)
 */
export function drawDakarMap(ctx: CanvasRenderingContext2D, stage: DakarStage): void {
  const rand = lcg((stage.seed >>> 0) || 1);
  drawPaper(ctx, rand);
  const marks = stage.landmarks;
  if (!marks.length) return;
  const { west, north, scale, left, top } = mapFit(marks);
  for (const mark of marks) {
    // (a little off where it is: "like a real map but not exact")
    const wobble = () => (rand() - 0.5) * 3.2;
    drawMark(ctx, mark, left + (mark.x - west) * scale + wobble(),
      top + (mark.y - north) * scale + wobble(), mark.size * scale);
  }
  // the north arrow, in the corner
  ctx.fillStyle = INK;
  ctx.fillRect(MAP_W - 16, 8, 1, 7);
  dot(ctx, MAP_W - 17, 9, INK);
  dot(ctx, MAP_W - 15, 9, INK);
  dot(ctx, MAP_W - 16, 6, RED, 1);
}

/**
 * THE MAP page of the pause menu.
 * @param menu the menu context
 * @param back reopens the pause menu
 * @param resume closes the menu back to the session
 */
export function showDakarMap(menu: Menu, back: () => void, resume: () => void): void {
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'MAP');
  const stage = LEVEL.dakar;
  if (stage) {
    const canvas = addElement(panel, 'canvas', '') as HTMLCanvasElement;
    canvas.width = MAP_W;
    canvas.height = MAP_H;
    canvas.style.cssText = 'width:100%;image-rendering:pixelated;display:block;margin:4px 0';
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const art = trackCanvas(document.createElement('canvas'));
      art.width = MAP_W;
      art.height = MAP_H;
      const artCtx = art.getContext('2d');
      if (artCtx) drawDakarMap(artCtx, stage);
      // (the art once; only the red X is drawn again, while the page is open)
      const redraw = () => {
        ctx.drawImage(art, 0, 0);
        drawYou(ctx, stage);
        if (canvas.isConnected) setTimeout(redraw, 120);
      };
      redraw();
    }
  }
  addFootRow(menu, panel, back, resume);
}
