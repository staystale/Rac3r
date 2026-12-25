// menu/trophyset.ts - THE TROPHY SET (?trophyset): decodes the art of menu/trophyart.ts, finds the
// drawing for an event and a place, paints it on a canvas with the place's metal, and gives a
// winner's trophy its GLINT: a short hard-stepped sweep of light across the metal every few
// seconds. The glint runs only while the canvas is on the page and on screen, and nothing runs
// between two sweeps but one timer.
import { TROPHY_ART } from './trophyart.ts';

// the letters of the art: k the dark rim, b and B the plinth, w and p cream, g and G leaf,
// n and N wood and mud, r and R red, t and T tyre, y yellow, s rain; m h d come from the place
const INK: Record<string, string> = {
  k: '#1a1218', b: '#4a3440', B: '#7a5868', w: '#f6eee6', p: '#c4b6aa', g: '#4cae52', G: '#267a36',
  n: '#a8703a', N: '#5e3a1c', r: '#e0463c', R: '#8e2a24', o: '#ff8a2a', t: '#2c2c38', T: '#585872',
  y: '#ffd84a', s: '#58c4f0' };
// by place: the metal, its light side, its dark side (the same three as the old cup)
const METALS: Record<number, { m: string; h: string; d: string }> = {
  1: { m: '#ffc928', h: '#fff0a0', d: '#c07c10' }, 2: { m: '#c4ccd8', h: '#ffffff', d: '#7c8698' },
  3: { m: '#d08444', h: '#f4b880', d: '#8c4c20' } };
const GLINT_WHITE = '#ffffff';

// the glint: how long a step lasts, how many steps a sweep has, the wait before the next sweep
// (about every 3 to 4 s, a little different each time so a shelf of them does not flash as one)
const GLINT_STEP_MS = 55, GLINT_STEPS = 9, GLINT_WAIT_MS = 3000, GLINT_SPREAD_MS = 1000;
// the width of the band of light in cells (along the sweep's slant), its bright core inside it
const GLINT_BAND = 1.6, GLINT_CORE = 0.7;

const decoded = new Map<string, string[]>();

/**
 * One drawing's rows, a letter a pixel, a space for nothing.
 * @param key the art key ("<event id>.<place>", "<kind>.<place>" or "cup.<place>")
 * @returns the rows (none for an unknown key)
 */
export function artRows(key: string): string[] {
  const known = decoded.get(key);
  if (known) return known;
  const chunks = TROPHY_ART[key];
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
  for (const stem of [eventId, kind]) {
    if (TROPHY_ART[stem + '.' + place]) return stem + '.' + place;
  }
  return 'cup.' + place;
}

/**
 * Paints a drawing; a glint band at `band` (a position along the sweep) lights the metal.
 * @param canvas the canvas (already sized to the drawing)
 * @param rows the drawing
 * @param place the place, 1-3 (picks the metal)
 * @param band where the band of light is, in cells along the slant; -99 = no glint
 */
function paint(canvas: HTMLCanvasElement, rows: string[], place: number, band: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const metal = METALS[place];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    const isMetal = letter === 'm' || letter === 'h' || letter === 'd';
    let ink = isMetal ? metal[letter as 'm' | 'h' | 'd'] : INK[letter];
    if (!ink) return;
    const away = Math.abs(x + y / 2 - band);
    if (isMetal && away <= GLINT_BAND) ink = away <= GLINT_CORE ? GLINT_WHITE : metal.h;
    ctx.fillStyle = ink;
    ctx.fillRect(x, y, 1, 1);
  }));
}

/**
 * Starts the glint of a winner's trophy: one timer, a sweep when it fires, only while the canvas
 * is on the page and visible; the timer chain ends when the canvas leaves the page.
 * @param canvas the trophy's canvas
 * @param rows its drawing
 * @param place its place
 */
function startGlint(canvas: HTMLCanvasElement, rows: string[], place: number): void {
  let isSeen = true;
  const watcher = typeof IntersectionObserver === 'undefined' ? undefined
    : new IntersectionObserver((list) => { isSeen = list[list.length - 1].isIntersecting; });
  watcher?.observe(canvas);
  const width = rows.reduce((most, row) => Math.max(most, row.length), 0);
  const length = width + rows.length / 2 + 2 * GLINT_BAND;
  const wait = (): void => {
    setTimeout(() => {
      if (!canvas.isConnected) { watcher?.disconnect(); return; }
      if (isSeen) sweep(0); else wait();
    }, GLINT_WAIT_MS + Math.random() * GLINT_SPREAD_MS);
  };
  const sweep = (step: number): void => {
    if (!canvas.isConnected) { watcher?.disconnect(); return; }
    if (step >= GLINT_STEPS) { paint(canvas, rows, place, -99); wait(); return; }
    paint(canvas, rows, place, -GLINT_BAND + (step * length) / (GLINT_STEPS - 1));
    setTimeout(() => sweep(step + 1), GLINT_STEP_MS);
  };
  wait();
}

/**
 * A canvas with a trophy on it, at a whole-pixel scale; a 1st glints now and then.
 * @param key the art key
 * @param place 1, 2 or 3
 * @param scale screen pixels to an art pixel
 * @param isDim the trophy not won yet: dark and grey
 * @returns the canvas (none when the key has no drawing)
 */
export function makeTrophyCanvas(key: string, place: number, scale: number,
  isDim = false): HTMLCanvasElement | undefined {
  const rows = artRows(key);
  if (!rows.length) return undefined;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(...rows.map((row) => row.length));
  canvas.height = rows.length;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;display:block'
    + (isDim ? ';filter:brightness(.28) saturate(0);opacity:.7' : '');
  paint(canvas, rows, place, -99);
  if (place === 1 && !isDim) startGlint(canvas, rows, place);
  return canvas;
}
