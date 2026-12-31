// render/ground/flylook.ts - THE FLY'S GROUND LOOK (?flylook; game/flyfields.ts): the sheets the
// fly shows from high up are painted flat (no patterns), so every field was one colour. With the
// switch each field of the countryside is laid with a PRE-MADE PATTERN of its kind, 64 m across,
// made once per scale by the game's own texture painter (render/textures.ts: the surface's mown
// stripes, speckle) with the kind's own marks over it (furrows, drill rows), turned with the
// field, and a broad soft light / dark tone over many fields so the repeat does not show. The
// level's own ground, lanes and the live tiles are not touched: only fields painted into a fly
// sheet.
import { paintTexture } from '../textures.ts';
import { BUSH_LOOKS } from './bushes.ts';
import type { SurfaceArt } from '../types.ts';
import type { CellLand } from '../../world/countryfields.ts';
import type { Patch, Zone } from '../../world/types.ts';
import type { GroundCtx } from './types.ts';

/** What the ground painter reads: set while a fly sheet's field is painted. */
// (land: ?flyworld, where the cell painted now lies on the land; none: the world's own places)
export const flightLook = { isOn: false, zone: null as Zone | null, artId: '', isHedge: false,
  land: null as CellLand | null | undefined };

/** ms spent on each part of the look in the sheets so far (the tools read them). */
export const lookMs = { ground: 0, tone: 0, loose: 0, hedge: 0 };

/** Sets the counters of lookMs to nothing (a new trip). */
export function resetLookMs(): void {
  lookMs.ground = lookMs.tone = lookMs.loose = lookMs.hedge = 0;
}

// the share of fields laid with mown bands; the shares of green fields shown as wheat, plough,
// rapeseed (paint only: the cells and their ground stay as they are)
const BANDED_SHARE = 0.35, WHEAT_TO = 0.16, PLOUGH_TO = 0.26, RAPE_TO = 0.31;
// a hedge square is drawn this share of its side (the hedge reads as one line), and this share
// of them are left out (gaps); a hedge is the deep green or, this share of hedges, the teal
// m of field a loose bush or tuft is laid for, and the kinds of bush they are
const LOOSE_PER_M2 = 1800, LOOSE_KINDS = ['bush', 'bushOlive', 'bushTeal'];
// m: hedges of two fields this near run side by side; only the longer is drawn
export const HEDGE_PAIR_M = 6.5;
// m beside the view whose squares are judged too (a square reaches in from there)
export const HEDGE_JUDGED_M = 5;
const HEDGE_SIDE = 0.62, HEDGE_GAPS = 0.1, HEDGE_TEAL = 0.2;

/**
 * A place a field's or hedge's own marks are dealt from. ?flyworld: its place on the land, in
 * steps of 1/8 m, so the marks are the same wherever the land is laid in the world.
 * @returns the two numbers
 */
function placeOf(spot: { x: number; y: number }): [number, number] {
  const { land } = flightLook;
  if (!land) return [spot.x, spot.y];
  return [Math.round((spot.x + land.offX) * 8) / 8, Math.round((spot.y + land.offY) * 8) / 8];
}

/** @returns a steady 0..1 from two places (the same every time) */
function share(first: number, second: number, salt: number): number {
  const value = Math.sin(first * 12.9898 + second * 78.233 + salt * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

// m: the pattern's side; px a metre bounds (a denser sheet is painted at more px a metre)
const PERIOD_M = 64, PPM_LEAST = 0.5, PPM_MOST = 16, PPM_STEP = 8;
// the tone: m across its repeat, the m a square is across, the clumps of squares in it, the
// squares of a clump (least, and up to that many more), and the alpha of a step
const TONE_CELL_M = 3, TONE_M = 171 * TONE_CELL_M;
const TONE_CLUMPS = 230, TONE_LEAST = 5, TONE_MORE = 16;
const TONE_ALPHA = 0.05;
// the share of the game texture's own speckle that is laid down, and of its mown stripes
const TEXTURE_SHARE = 0.5, STRIPE_SHARE = 0.85;
// the layers of the game's textures a pattern takes (the blades are too fine from up here)
const KEPT_LAYERS = ['stripes', 'grain', 'blobs'];
// m between a ploughed field's furrows
const FURROW_M = 3.2;
// the cache: a picture a kind and scale
const CACHE_MOST = 16;
const cache = new Map<string, HTMLCanvasElement>();
let tone: HTMLCanvasElement | null = null;

/** A small seeded dice (the same marks every time). */
function dice(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lines across the pattern every so many m: a dark line and a light one beside it. */
function rows(gfx: CanvasRenderingContext2D, ppm: number, gapM: number, dark: string,
  light: string): void {
  const count = Math.round(PERIOD_M / gapM), gap = PERIOD_M * ppm / count;
  const side = Math.max(1, Math.round(gap / 3));
  for (let row = 0; row < count; row++) {
    const top = Math.round(row * gap);
    gfx.fillStyle = dark;
    gfx.fillRect(0, top, PERIOD_M * ppm, side);
    gfx.fillStyle = light;
    gfx.fillRect(0, top + side, PERIOD_M * ppm, side);
  }
}

/** Dots of a colour scattered over the pattern (the same every time). */
function speckle(gfx: CanvasRenderingContext2D, ppm: number, colour: string, perM2: number,
  seed: number): void {
  const rnd = dice(seed), size = PERIOD_M * ppm, side = Math.max(1, Math.round(ppm * 0.35));
  gfx.fillStyle = colour;
  for (let dot = PERIOD_M * PERIOD_M * perM2; dot > 0; dot--) {
    gfx.fillRect(Math.floor(rnd() * (size - side)), Math.floor(rnd() * (size - side)), side, side);
  }
}

/** The marks that make a kind of field its own, over the game's texture. */
function kindMarks(gfx: CanvasRenderingContext2D, artId: string, ppm: number): void {
  if (artId === 'plough' || artId === 'ploughDry') {
    rows(gfx, ppm, FURROW_M, 'rgba(30,18,10,0.26)', 'rgba(255,238,215,0.08)');
  } else if (artId === 'wheat') {
    speckle(gfx, ppm, 'rgba(240,214,140,0.3)', 0.05, 13);
    speckle(gfx, ppm, 'rgba(110,84,28,0.25)', 0.04, 14);
  } else if (artId === 'rapeseed') {
    speckle(gfx, ppm, 'rgba(250,232,90,0.5)', 0.05, 7);
    speckle(gfx, ppm, 'rgba(120,140,40,0.4)', 0.04, 9);
  } else if (artId === 'hedgerow') {
    speckle(gfx, ppm, 'rgba(100,140,70,0.45)', 0.06, 5);
  } else {
    speckle(gfx, ppm, 'rgba(255,255,220,0.14)', 0.03, 3);
    speckle(gfx, ppm, 'rgba(20,40,10,0.16)', 0.03, 4);
  }
}

/** @returns the look a field is shown in: some green fields are shown as wheat, plough or rape */
function kindShown(zone: Zone, artId: string): string {
  if (artId !== 'pastureG' && artId !== 'grassLong' && artId !== 'grass') return artId;
  // (?flyworld: near a level the fields are shown as they are, as its live tiles show them)
  const roll = share(...placeOf(zone), 2) / (flightLook.land?.crops ?? 1);
  if (roll < WHEAT_TO) return 'wheat';
  if (roll < PLOUGH_TO) return 'plough';
  return roll < RAPE_TO ? 'rapeseed' : artId;
}

const fieldOf = (patch: Patch): number => (patch as { field?: number }).field ?? 0;

/** @returns true when another field's hedge square near this one is the pair's kept one */
function isBeaten(patch: Patch, near: Patch[]): boolean {
  const mine = fieldOf(patch);
  for (const other of near) {
    const theirs = fieldOf(other);
    const apart = Math.hypot(other.x - patch.x, other.y - patch.y);
    if (theirs === mine || apart > HEDGE_PAIR_M) continue;
    // (the same field of the pair wins whichever cells are in view: a band never differs)
    if (theirs > mine) return true;
  }
  return false;
}

const decided = new WeakMap<Patch, boolean>();

/** Judges squares against the squares near them and keeps the verdicts; adds the beaten to out. */
function judge(todo: Patch[], bushes: Patch[], out: Set<Patch>): void {
  const grid = new Map<number, Patch[]>();
  const cellOf = (value: number) => Math.floor(value / HEDGE_PAIR_M);
  const keyOf = (col: number, row: number) => col * 100003 + row;
  for (const patch of bushes) {
    const key = keyOf(cellOf(patch.x), cellOf(patch.y)), list = grid.get(key);
    if (list) list.push(patch);
    else grid.set(key, [patch]);
  }
  for (const patch of todo) {
    const near: Patch[] = [];
    for (let across = -1; across <= 1; across++) for (let down = -1; down <= 1; down++) {
      near.push(...(grid.get(keyOf(cellOf(patch.x) + across, cellOf(patch.y) + down)) ?? []));
    }
    const beaten = isBeaten(patch, near);
    decided.set(patch, beaten);
    if (beaten) out.add(patch);
  }
}

/**
 * The squares of the hedges in view not to draw: where the hedges of two fields run side by side
 * within a few m (the slit between two borders) one is left out. A lane between hedges is further
 * across than that and stays. A square's verdict is kept (its neighbours do not change).
 * @param bushes the bush squares of the cells in and beside the view
 * @param box the view and a little more, m: the squares judged now
 * @param box.x0 west edge
 * @param box.y0 north edge
 * @param box.x1 east edge
 * @param box.y1 south edge
 * @returns the squares left out
 */
export function hedgeSkips(bushes: Patch[], box: { x0: number; y0: number; x1: number;
  y1: number }): Set<Patch> {
  const began = performance.now(), out = new Set<Patch>(), todo: Patch[] = [];
  for (const patch of bushes) {
    if (patch.x < box.x0 || patch.x > box.x1 || patch.y < box.y0 || patch.y > box.y1) continue;
    const known = decided.get(patch);
    if (known === undefined) todo.push(patch);
    else if (known) out.add(patch);
  }
  if (todo.length) judge(todo, bushes, out);
  lookMs.hedge += performance.now() - began;
  return out;
}

/**
 * A hedge square as a fly sheet shows it: thinner, one family of greens a hedge, now and then a
 * gap; the cells and their bushes are as they were.
 * @param patch the hedge's bush square
 * @returns the square to paint, or null for a gap
 */
export function flightHedge(patch: Patch): Patch | null {
  if (share(...placeOf(patch), 3) < HEDGE_GAPS) return null;
  const field = (patch as { field?: number }).field ?? 0;
  const art = share(field, 0, 4) < HEDGE_TEAL ? 'bushTeal' : 'bush';
  return { ...patch, art, w: patch.w * HEDGE_SIDE, h: patch.h * HEDGE_SIDE };
}

/** @returns the kind's pattern at a scale, made on first use */
function patternFor(artId: string, art: SurfaceArt, ppm: number, isBanded: boolean):
  HTMLCanvasElement {
  const scale = Math.min(PPM_MOST, Math.max(PPM_LEAST, Math.round(ppm * PPM_STEP) / PPM_STEP));
  const key = `${artId}|${scale}|${isBanded}`, hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.round(PERIOD_M * scale);
  const gfx = canvas.getContext('2d')!;
  gfx.fillStyle = art.base;
  gfx.fillRect(0, 0, canvas.width, canvas.height);
  // (the texture's speckle at half strength, its mown stripes nearly whole: from up here the
  // circuits' grass is nearly flat, but a stripe must outlast the tone laid over it)
  for (const [isStripe, strength] of [[false, TEXTURE_SHARE], [true, STRIPE_SHARE]] as const) {
    if (isStripe && !isBanded) continue;
    const marks = document.createElement('canvas');
    marks.width = marks.height = canvas.width;
    paintTexture(marks.getContext('2d')!, PERIOD_M, scale, art.layers.filter((layer) =>
      KEPT_LAYERS.includes(layer[0]) && (layer[0] === 'stripes') === isStripe));
    gfx.globalAlpha = strength;
    gfx.drawImage(marks, 0, 0);
  }
  gfx.globalAlpha = 1;
  kindMarks(gfx, artId, scale);
  if (cache.size >= CACHE_MOST) cache.delete(cache.keys().next().value!);
  cache.set(key, canvas);
  return canvas;
}

/**
 * @returns the broad light and dark, one picture for every kind: a square a cell, irregular
 * clumps of them with stepped edges in two tones, as the game's own ground is shaded
 */
function toneCanvas(): HTMLCanvasElement {
  if (tone) return tone;
  const cells = Math.round(TONE_M / TONE_CELL_M), canvas = document.createElement('canvas');
  canvas.width = canvas.height = cells;
  const gfx = canvas.getContext('2d')!, rnd = dice(21);
  const wrap = (index: number) => (index + cells) % cells;
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let clump = 0; clump < TONE_CLUMPS; clump++) {
    const own: number[][] = [[Math.floor(rnd() * cells), Math.floor(rnd() * cells)]];
    const size = TONE_LEAST + Math.floor(rnd() * TONE_MORE);
    gfx.fillStyle = `rgba(${rnd() < 0.5 ? '18,40,8' : '255,250,190'},${TONE_ALPHA})`;
    while (own.length < size) {
      const from = own[Math.floor(rnd() * own.length)], step = steps[Math.floor(rnd() * 4)];
      const next = [wrap(from[0] + step[0]), wrap(from[1] + step[1])];
      if (!own.some((cell) => cell[0] === next[0] && cell[1] === next[1])) own.push(next);
    }
    for (const [col, row] of own) {
      gfx.clearRect(col, row, 1, 1);
      gfx.fillRect(col, row, 1, 1);
    }
  }
  tone = canvas;
  return canvas;
}

/** A few small bushes and tufts loose in a green field, as beside the circuit (sparse). */
function looseBushes(ctx: CanvasRenderingContext2D, zone: Zone, ppm: number): void {
  const count = Math.round(zone.w * zone.h / LOOSE_PER_M2), [placeX, placeY] = placeOf(zone);
  for (let item = 0; item < count; item++) {
    const along = (share(placeX, placeY, 10 + item) - 0.5) * (zone.w - 8);
    const across = (share(placeY, placeX, 40 + item) - 0.5) * (zone.h - 8);
    const isTuft = share(along, across, 70) < 0.6;
    const side = (isTuft ? 1 : 2 + share(along, across, 71) * 2) * ppm;
    const look = BUSH_LOOKS[LOOSE_KINDS[Math.floor(share(across, along, 72) * LOOSE_KINDS.length)]];
    ctx.fillStyle = 'rgba(10,12,16,0.3)';
    ctx.fillRect(along * ppm + side * 0.2, across * ppm + side * 0.3, side, side);
    ctx.fillStyle = isTuft ? look.clumps : look.base;
    ctx.fillRect(along * ppm, across * ppm, side, side);
    ctx.fillStyle = look.lit;
    ctx.fillRect(along * ppm + side * 0.2, across * ppm + side * 0.18, side * 0.45, side * 0.45);
  }
}

/**
 * Paints a field's pattern and the broad tone over a region (the ground painter has clipped to
 * the field and put the origin at the world's).
 * @param groundCtx the shared ground painter context
 * @param box [minX, minY, maxX, maxY] of the region, m
 */
export function paintFlightLayers(groundCtx: GroundCtx, box: number[]): void {
  const { view, PPMz, SURFACE_ART } = groundCtx, zone = flightLook.zone!, ctx = view.ctx;
  const artId = kindShown(zone, flightLook.artId), art = SURFACE_ART[artId], ppm = PPMz();
  if (!art || !(ppm > 0)) return;
  // (mown bands on some green fields only: a crop has its own marks)
  const isBanded = artId === flightLook.artId && share(...placeOf(zone), 1) < BANDED_SHARE;
  const picture = patternFor(artId, art, ppm, isBanded);
  const unit = ppm / (picture.width / PERIOD_M), smooth = ctx.imageSmoothingEnabled;
  const began = performance.now();
  ctx.save();
  ctx.translate(zone.x * ppm, zone.y * ppm);
  ctx.rotate(zone.rot || 0);
  const field = ctx.createPattern(picture, 'repeat');
  if (field) {
    field.setTransform(new DOMMatrix().scale(unit, unit));
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = field;
    ctx.fillRect(-zone.w / 2 * ppm, -zone.h / 2 * ppm, zone.w * ppm, zone.h * ppm);
  }
  const grounded = performance.now();
  if (artId === flightLook.artId) looseBushes(ctx, zone, ppm);
  ctx.restore();
  const loosed = performance.now();
  fillTone(ctx, box, ppm);
  ctx.imageSmoothingEnabled = smooth;
  lookMs.ground += grounded - began;
  lookMs.loose += loosed - grounded;
  lookMs.tone += performance.now() - loosed;
}

/** Lays the broad tone over a region (the origin is the world's). */
function fillTone(ctx: CanvasRenderingContext2D, box: number[], ppm: number): void {
  const broad = ctx.createPattern(toneCanvas(), 'repeat');
  if (!broad) return;
  // (?flyworld: the tone lies on the land, not on the world)
  const { land } = flightLook, wrap = (metres: number) => -(metres % TONE_M) * ppm;
  broad.setTransform(new DOMMatrix().translate(wrap(land?.offX ?? 0), wrap(land?.offY ?? 0))
    .scale(ppm * TONE_CELL_M, ppm * TONE_CELL_M));
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = broad;
  const [minX, minY, maxX, maxY] = box;
  ctx.fillRect(minX * ppm, minY * ppm, (maxX - minX) * ppm, (maxY - minY) * ppm);
}
