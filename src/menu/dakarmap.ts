// menu/dakarmap.ts - THE DAKAR MAP (?dakar, owner 11-10: "a MAP in the pause menu - pixel art, like
// a real map but not exact, looking like a BOOK (its surface in our terrain look), unclear as a
// real one: NO 'you are here', only landmarks and rock features; a procedural stage's map from the
// SAME SEED as the stage"). An open book of desert paper: the dune fields, rock fields, villages,
// wells, buttes, hoodoos and arches of Level.dakar.landmarks (the generator's own list - the same
// seed), the stage's camp and its finish (ASSUMED landmarks: a map with neither could not be
// followed), each drawn a little askew. No route, no gates, no marker for you. North is up, as on
// the screen and the compass (hud/compass.ts).
import { addPane, addElement } from './widgets.ts';
import { addFootRow } from './settings.ts';
import { LEVEL } from '../world/state.ts';
import { lcg } from '../core/random.ts';
import type { DakarLandmark, DakarStage } from '../world/dakartypes.ts';
import type { Menu } from '../menu.ts';

/** The art's size in art pixels (drawn small, shown large, pixelated). */
export const MAP_W = 220, MAP_H = 150;
// art pixels: the margin of the paper, and the fold's width
const PAPER_M = 8, FOLD_W = 2;
const PAPER = '#dcc592', PAPER_DARK = '#c9ad78', INK = '#3a2c1c', SAND = '#e7d3a0';
const ROCK = '#7a5a3c', RED = '#b8442c', EDGE = '#8a6a3a';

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
  for (const [dx, dy, colour] of ICONS[mark.kind] || []) dot(ctx, x + dx, y + dy, colour);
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
  ctx.fillStyle = PAPER_DARK;
  ctx.fillRect(MAP_W / 2 - FOLD_W / 2, 2, FOLD_W, MAP_H - 4);
  for (let row = 3; row < MAP_H - 3; row += 6) {
    dot(ctx, MAP_W / 2 - 4 + (row % 12 ? 0 : 1), row, PAPER_DARK, 2);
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
  const allX = marks.map((mark) => mark.x), allY = marks.map((mark) => mark.y);
  const west = Math.min(...allX), east = Math.max(...allX);
  const north = Math.min(...allY), south = Math.max(...allY);
  const scale = Math.min((MAP_W - PAPER_M * 2) / Math.max(1, east - west),
    (MAP_H - PAPER_M * 2) / Math.max(1, south - north));
  const left = (MAP_W - (east - west) * scale) / 2, top = (MAP_H - (south - north) * scale) / 2;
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
    if (ctx) drawDakarMap(ctx, stage);
  }
  addFootRow(menu, panel, back, resume);
}
