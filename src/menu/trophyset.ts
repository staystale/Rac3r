// menu/trophyset.ts - THE TROPHY SET (?trophyset): decodes the art of menu/trophyart.ts (the place
// trophies), trophydiamonds.ts (the big DIAMOND) and trophysmalldiamonds.ts (the shelf's small
// one), finds the drawing for an event and a place, paints it on a canvas with the place's metal,
// and gives a winner's trophy its GLINT: a short hard-stepped sweep of light across the metal
// every few seconds. The big diamond is layers (an opaque base, the gold piece, the translucent
// glass over both), steps its tints round now and then, pops a sparkle and glints more slowly.
// A glint runs only while the canvas is on the page and on screen, and nothing runs between two
// steps but one timer.
import { TROPHY_ART } from './trophyart.ts';
import { DIAMOND_ART } from './trophydiamonds.ts';
import { SMALL_DIAMOND_ART } from './trophysmalldiamonds.ts';

// the letters of the art: k the dark rim, b and B the plinth, w and p cream, g and G leaf,
// n and N wood and mud, r and R red, t and T tyre, y yellow, s rain; m h d come from the place.
// The diamond: W white, I ice, the glass tones u v z l q e a j (translucent) and their heavier
// twins S F H J K Q A where glass lies over gold, E facet edges, x the ice-blue rim, U X Z the
// halo's steps, L O tinted facets, the fire tints P V C M Y
const INK: Record<string, string> = {
  k: '#1a1218', b: '#4a3440', B: '#7a5868', w: '#f6eee6', p: '#c4b6aa', g: '#4cae52', G: '#267a36',
  n: '#a8703a', N: '#5e3a1c', r: '#e0463c', R: '#8e2a24', o: '#ff8a2a', t: '#2c2c38', T: '#585872',
  y: '#ffd84a', s: '#58c4f0',
  W: '#ffffff', x: '#6fc6f2', I: '#c9f1ff', E: 'rgba(255,255,255,0.95)',
  u: 'rgba(240,252,255,0.80)', v: 'rgba(255,255,255,0.46)', z: 'rgba(205,240,255,0.66)',
  l: 'rgba(190,232,255,0.36)', q: 'rgba(150,222,255,0.46)', e: 'rgba(120,208,250,0.62)',
  a: 'rgba(90,182,242,0.52)', j: 'rgba(70,162,236,0.76)',
  S: 'rgba(255,255,255,0.75)', F: 'rgba(223,246,255,0.70)', H: 'rgba(255,255,255,0.62)',
  J: 'rgba(223,246,255,0.60)', K: 'rgba(169,228,255,0.64)', Q: 'rgba(169,228,255,0.68)',
  A: 'rgba(111,198,242,0.62)',
  U: 'rgba(111,198,242,0.10)', X: 'rgba(111,198,242,0.17)', Z: 'rgba(111,198,242,0.25)',
  L: 'rgba(255,194,230,0.35)', O: 'rgba(166,255,214,0.35)',
  P: '#ffc2e6', V: '#c7a6ff', C: '#8ef0ff', M: '#a6ffd6', Y: '#ffe9a0' };
const FIRE = ['P', 'V', 'C', 'M', 'Y'], LIT = 'uvzlqeajEWxPVCMYSFHJKQA';
// by place: the metal, its light side, its dark side (the same three as the old cup)
const METALS: Record<number, { m: string; h: string; d: string }> = {
  1: { m: '#ffc928', h: '#fff0a0', d: '#c07c10' }, 2: { m: '#c4ccd8', h: '#ffffff', d: '#7c8698' },
  3: { m: '#d08444', h: '#f4b880', d: '#8c4c20' } };
const GLINT_WHITE = '#ffffff', GLINT_SOFT = 'rgba(255,255,255,0.7)';

// the glint: how long a step lasts, how many steps a sweep has, the wait before the next sweep
// (about every 3 to 4 s, a little different each time so a shelf of them does not flash as one)
const GLINT_STEP_MS = 55, GLINT_STEPS = 9, GLINT_WAIT_MS = 3000, GLINT_SPREAD_MS = 1000;
// the width of the band of light in cells (along the sweep's slant), its bright core inside it
const GLINT_BAND = 1.6, GLINT_CORE = 0.7;
// the big diamond: its tints step round every DIAMOND_TINT_MS and a sparkle pops on every other
// step (an arm of POP_ARM cells, at one of these spots as shares of the width and height); its
// glint comes every 6 to 8 s
const DIAMOND_TINT_MS = 1400, DIAMOND_WAIT_MS = 6000, DIAMOND_SPREAD_MS = 2000;
const POP_ARM = 3;
const POP_SPOTS = [[0.1, 0.3], [0.9, 0.35], [0.15, 0.7], [0.85, 0.75], [0.3, 0.1], [0.7, 0.1]];

const ART: Record<string, string[]> = { ...TROPHY_ART, ...DIAMOND_ART, ...SMALL_DIAMOND_ART };
const decoded = new Map<string, string[]>();

/**
 * One drawing's rows, a letter a pixel, a space for nothing.
 * @param key the art key: "<event id>.<place>", "<kind>.<place>", "cup.<place>", a big diamond's
 *   layers "dia.base", "dia.base10", "dia.<id>*" (its gold piece), "dia.<id>+" (glass), a small
 *   diamond's "dis.base", "dis.<id>*", "dis.<id>+", the gem icons "gem.dim" and "gem.lit"
 * @returns the rows (none for an unknown key)
 */
export function artRows(key: string): string[] {
  const known = decoded.get(key);
  if (known) return known;
  const chunks = ART[key];
  if (!chunks) return [];
  const rows = chunks.join('').split(',').map((row) => {
    let text = '';
    for (const [, letter, count] of row.matchAll(/([A-Za-z.])(\d*)/g)) {
      text += (letter === '.' ? ' ' : letter).repeat(count ? Number(count) : 1);
    }
    return text;
  });
  decoded.set(key, rows);
  return rows;
}

/**
 * The art key to draw for an event: its own drawing, else its kind's, else the plain cup.
 * @param eventId the event's id
 * @param kind the event's kind
 * @param place 1, 2 or 3
 * @returns the key
 */
export function artKeyFor(eventId: string, kind: string, place: number): string {
  // (stock cars have no cup of their own yet: the grass track one)
  for (const stem of [eventId, kind === 'stock' ? 'grass' : kind]) {
    if (ART[stem + '.' + place]) return stem + '.' + place;
  }
  return 'cup.' + place;
}

/** What a canvas shows: its layers (the base, then more over it), its place, the tint step. */
interface Piece {
  canvas: HTMLCanvasElement; layers: string[][]; place: number; shift: number;
  pop: number[] | null;   // a sparkle that has popped: its centre
}

/**
 * A small white four-point sparkle.
 * @param ctx the canvas context
 * @param x its centre column
 * @param y its centre row
 */
function drawPop(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = GLINT_WHITE;
  for (let step = -POP_ARM; step <= POP_ARM; step++) {
    ctx.fillRect(x + step, y, 1, 1);
    ctx.fillRect(x, y + step, 1, 1);
  }
}

/**
 * Paints a piece; a glint band at `band` (a position along the sweep) lights the metal and the
 * ice and glass.
 * @param piece the piece
 * @param band where the band of light is, in cells along the slant; -99 = no glint
 */
function paint(piece: Piece, band: number): void {
  const { canvas, layers, place, shift } = piece;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const metal = METALS[place] ?? METALS[1];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const [index, rows] of layers.entries()) {
    rows.forEach((row, y) => [...row].forEach((letter, x) => {
      const isMetal = letter === 'm' || letter === 'h' || letter === 'd';
      const tint = FIRE.indexOf(letter);
      const shown = tint >= 0 ? FIRE[(tint + shift) % FIRE.length] : letter;
      let ink = isMetal ? metal[letter as 'm' | 'h' | 'd'] : INK[shown];
      if (!ink) return;
      const away = Math.abs(x + y / 2 - band);
      const isLit = isMetal || (index > 0 && LIT.includes(letter));
      if (isLit && away <= GLINT_BAND) ink = away <= GLINT_CORE ? GLINT_WHITE : GLINT_SOFT;
      if (isMetal && away <= GLINT_BAND && away > GLINT_CORE) ink = metal.h;
      ctx.fillStyle = ink;
      ctx.fillRect(x, y, 1, 1);
    }));
  }
  if (piece.pop) drawPop(ctx, piece.pop[0], piece.pop[1]);
}

/**
 * Starts the glint of a winner's trophy: one timer, a sweep when it fires, only while the canvas
 * is on the page and visible; the timer chain ends when the canvas leaves the page. A big diamond
 * glints more slowly, steps its fire tints round now and then and pops a sparkle.
 * @param piece the piece
 * @param isDiamond the big diamond's slower timing, its tints and its sparkles
 */
function startGlint(piece: Piece, isDiamond: boolean): void {
  const { canvas, layers } = piece;
  let isSeen = true;
  const watcher = typeof IntersectionObserver === 'undefined' ? undefined
    : new IntersectionObserver((list) => { isSeen = list[list.length - 1].isIntersecting; });
  watcher?.observe(canvas);
  const width = layers[0].reduce((most, row) => Math.max(most, row.length), 0);
  const length = width + layers[0].length / 2 + 2 * GLINT_BAND;
  const base = isDiamond ? DIAMOND_WAIT_MS : GLINT_WAIT_MS;
  const spread = isDiamond ? DIAMOND_SPREAD_MS : GLINT_SPREAD_MS;
  const isGone = (): boolean => {
    if (canvas.isConnected) return false;
    watcher?.disconnect();
    return true;
  };
  const wait = (): void => {
    setTimeout(() => {
      if (isGone()) return;
      if (isSeen) sweep(0); else wait();
    }, base + Math.random() * spread);
  };
  const sweep = (step: number): void => {
    if (isGone()) return;
    if (step >= GLINT_STEPS) { paint(piece, -99); wait(); return; }
    paint(piece, -GLINT_BAND + (step * length) / (GLINT_STEPS - 1));
    setTimeout(() => sweep(step + 1), GLINT_STEP_MS);
  };
  const tint = (): void => {
    setTimeout(() => {
      if (isGone()) return;
      if (isSeen) {
        piece.shift = (piece.shift + 1) % FIRE.length;
        const spot = POP_SPOTS[Math.floor(Math.random() * POP_SPOTS.length)];
        piece.pop = piece.shift % 2
          ? [Math.round(spot[0] * canvas.width), Math.round(spot[1] * canvas.height)] : null;
        paint(piece, -99);
      }
      tint();
    }, DIAMOND_TINT_MS);
  };
  wait();
  if (isDiamond) tint();
}

/**
 * Sizes a canvas to a drawing and paints it, starting the glint when it has one.
 * @param layers the drawing's layers, the base first
 * @param place the place, 1-3
 * @param scale screen pixels to an art pixel
 * @param look how it shows: dim (not won yet), glints (a 1st), isBig (the big diamond's timing)
 * @returns the canvas
 */
function buildCanvas(layers: string[][], place: number, scale: number,
  look: { isDim: boolean; glints: boolean; isBig: boolean }): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(...layers[0].map((row) => row.length));
  canvas.height = layers[0].length;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;display:block'
    + (look.isDim ? ';filter:brightness(.28) saturate(0);opacity:.7' : '');
  const piece: Piece = { canvas, layers, place, shift: 0, pop: null };
  paint(piece, -99);
  if (look.glints && !look.isDim) startGlint(piece, look.isBig);
  return canvas;
}

/**
 * A canvas with a place trophy on it, at a whole-pixel scale; a 1st glints now and then.
 * @param key the art key
 * @param place 1, 2 or 3
 * @param scale screen pixels to an art pixel
 * @param isDim the trophy not won yet: dark and grey
 * @returns the canvas (none when the key has no drawing)
 */
export function makeTrophyCanvas(key: string, place: number, scale: number,
  isDim = false): HTMLCanvasElement | undefined {
  const base = artRows(key);
  if (!base.length) return undefined;
  return buildCanvas([base], place, scale, { isDim, glints: place === 1, isBig: false });
}

/**
 * An event's BIG diamond (for the moment of a win and a tap in the cabinet): the base, the gold
 * piece, the glass over both. One not earned is dark with nothing inside.
 * @param eventId the event's id
 * @param isTimed the event is a timed one (its plinth says 10% CLEAR)
 * @param scale screen pixels to an art pixel
 * @param isDim not earned yet
 * @returns the canvas (none when the event has no diamond)
 */
export function makeDiamondCanvas(eventId: string, isTimed: boolean, scale: number,
  isDim = false): HTMLCanvasElement | undefined {
  const glass = artRows('dia.' + eventId + '+');
  const base = artRows(isTimed ? 'dia.base10' : 'dia.base');
  if (!glass.length || !base.length) return undefined;
  const layers = isDim ? [base, glass] : [base, artRows('dia.' + eventId + '*'), glass];
  return buildCanvas(layers, 1, scale, { isDim, glints: true, isBig: true });
}

/**
 * An event's SMALL diamond for the shelf: a two-step plinth, its gold piece, a simple gem over it.
 * @param eventId the event's id
 * @param scale screen pixels to an art pixel
 * @returns the canvas (none when the event has no diamond)
 */
export function makeSmallDiamondCanvas(eventId: string, scale: number):
HTMLCanvasElement | undefined {
  const glass = artRows('dis.' + eventId + '+'), base = artRows('dis.base');
  if (!glass.length || !base.length) return undefined;
  const layers = [base, artRows('dis.' + eventId + '*'), glass];
  return buildCanvas(layers, 1, scale, { isDim: false, glints: true, isBig: false });
}

/**
 * The little gem that stands for a won diamond beside YOUR BEST.
 * @param isLit shown bright
 * @param scale screen pixels to an art pixel
 * @returns the canvas (none without art)
 */
export function makeGemIcon(isLit: boolean, scale: number): HTMLCanvasElement | undefined {
  const rows = artRows(isLit ? 'gem.lit' : 'gem.dim');
  return rows.length ? buildCanvas([rows], 1, scale, { isDim: false, glints: false, isBig: false })
    : undefined;
}
