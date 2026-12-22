// game/transit.ts - THE TRANSIT SCENERY of the fly between the menu race and your home (?storyhub;
// game/hubscene.ts). While the level is swapped the screen shows real game scenery seen from high
// up, travelling at the camera's own speed: a long strip PHOTOGRAPHED FROM THE GAME ITSELF by
// tools/transitart.mjs (the game's renderer over a real level, as the shipped track thumbnails
// are made) and shipped as an image: the highway's farmland, a town, a city, the desert, a
// circuit.
// One is picked at random per fly; only that one is loaded.
// The strip sits in its own layer above the game canvas and moves by a CSS transform animation
// only, which the browser's compositor keeps running while the main thread is blocked by the
// level build. It is joined to the level by a soft edge (a mask gradient) that travels with the
// scenery, so the level seems to run on into the countryside; it carries the same blur and dim as
// the game canvas at the fly's peak.
// THE CLOUD FLY (?flyclouds; game/transitclouds.ts): the scenery is the SHARP set (3 image px a
// metre, no blur) seen through a light haze, under broken cloud moving faster than it, with a band
// of low cloud over every join of its levels; it has no soft edge: it comes and goes under a cloud
// BANK that covers the whole screen (hubscene.ts drives the bank).
import { COL } from '../world/colours.ts';
import { FIX } from '../core/fixes.ts';
import { CLOUD_PX, paintBank, paintBroken, paintLow } from './transitclouds.ts';

/**
 * One shipped strip (assets/transit/index.json): its file, its scale (image px a metre) and, in
 * the sharp set, its joins' middles (m from the top).
 */
interface Strip { id: string; file: string; ppm: number; joinsM?: number[] }
/** The layer: the root (masked, filtered) and the scenery inside it (it scrolls). */
interface Layer { root: HTMLElement; scenery: HTMLElement }

const BASE = 'assets/transit/';
// the soft edge between the level and the scenery, a share of the screen's height
export const FEATHER = 0.35;
// the strip picked for the next fly, and its picture once decoded
let picked: Strip | null = null;
let picture: HTMLImageElement | null = null;
let strips: Strip[] | null = null;
let layer: Layer | null = null;
// ?transit=ID always picks that strip (to check each one; the game picks at random)
const FORCED = new URLSearchParams(location.search).get('transit');
export const IS_CLOUD_FLY = FIX.flyclouds;

/** Picks the next fly's strip at random and loads its picture (once the list is read). */
export function warmTransit(): void {
  if (picture && picked) return;
  const choose = (list: Strip[]) => {
    strips = list;
    if (!list.length) return;
    picked = list.find((one) => one.id === FORCED)
      ?? list[Math.floor(Math.random() * list.length)];
    const image = new Image();
    image.src = BASE + picked.file;
    image.decode().then(() => { picture = image; }).catch(() => { picture = null; });
  };
  if (strips) choose(strips);
  else fetch(BASE + 'index.json').then((reply) => reply.json())
    .then((data: { strips: Strip[]; sharp?: Strip[] }) =>
      choose(IS_CLOUD_FLY && data.sharp?.length ? data.sharp : data.strips))
    .catch(() => choose([]));
  if (IS_CLOUD_FLY) warmClouds();
}

/** @returns the layer, made once: a fixed root above the game canvas and the scenery inside */
function makeLayer(): Layer {
  const root = document.createElement('div'), scenery = document.createElement('div');
  Object.assign(root.style, { position: 'fixed', inset: '0', overflow: 'hidden',
    pointerEvents: 'none', zIndex: '15', background: COL.grass });
  Object.assign(scenery.style, { position: 'absolute', left: '0', right: '0',
    willChange: 'transform', backgroundRepeat: 'repeat', backgroundPosition: 'center top' });
  root.append(scenery);
  return { root, scenery };
}

/**
 * Sets the soft edge. The scenery shows on one side of it, the level on the other.
 * @param showing 'in' while the scenery comes in (it shows ahead of the edge), 'out' while it goes
 * @param edgePx the edge's place, css px from the side the scenery enters at
 * @param way +1 the scenery enters at the top (moves down), -1 at the bottom
 */
export function setTransitEdge(showing: 'in' | 'out', edgePx: number, way: number): void {
  if (!layer) return;
  const feather = FEATHER * innerHeight, side = way > 0 ? 'to bottom' : 'to top';
  const near = Math.round(edgePx) + 'px', far = Math.round(edgePx + feather) + 'px';
  const gradient = showing === 'in'
    ? `linear-gradient(${side}, #000 ${near}, transparent ${far})`
    : `linear-gradient(${side}, transparent ${near}, #000 ${far})`;
  layer.root.style.setProperty('mask-image', gradient);
  layer.root.style.setProperty('-webkit-mask-image', gradient);
}

/**
 * The scenery layer goes up (hidden behind its edge) and starts travelling.
 * @param move way (+1 the scenery moves down the screen, -1 up), speed css px / s, peakPpm the
 *   camera's css px a metre at the peak (the strip is scaled to match it), filter the canvas's
 * @param slow the fly's slow-down
 */
export function startTransit(move: { way: number; speed: number; peakPpm: number;
  filter: string }, slow: number): void {
  layer ??= makeLayer();
  stopTransit();
  const { root } = layer;
  root.style.filter = move.filter;
  setTransitEdge('in', -FEATHER * innerHeight, move.way);
  document.body.append(root);
  if (picture && picked) showPicture(move, slow);
}

/**
 * Sets an element travelling for good, one period at a time, on the compositor.
 * @param element the element (a period taller than the screen on both sides)
 * @param period the css px after which its picture repeats
 * @param move way (+1 down the screen, -1 up) and speed, css px / s
 * @param slow the fly's slow-down
 */
function travel(element: HTMLElement, period: number, move: { way: number; speed: number },
  slow: number): void {
  const start = move.way > 0 ? 0 : period, end = move.way > 0 ? period : 0;
  element.animate([{ transform: `translateY(${start}px)` }, { transform: `translateY(${end}px)` }],
    { duration: period / move.speed * 1000 * slow, iterations: Infinity });
}

/**
 * Puts the picked picture on the scenery at the peak's scale and sets it travelling.
 * @param move way, speed css px / s, peakPpm the camera's css px a metre at the peak
 * @param slow the fly's slow-down
 * @returns the picture's size on the screen, css px (its width and its period)
 */
function showPicture(move: { way: number; speed: number; peakPpm: number }, slow: number):
  { wide: number; period: number } {
  if (!layer || !picture || !picked) return { wide: 0, period: 0 };
  const scale = move.peakPpm / picked.ppm;
  const wide = picture.naturalWidth * scale, period = picture.naturalHeight * scale;
  Object.assign(layer.scenery.style, { backgroundImage: `url(${picture.src})`,
    backgroundSize: `${wide}px ${period}px`, top: -period + 'px', height: innerHeight + period * 2
      + 'px' });
  travel(layer.scenery, period, move, slow);
  return { wide, period };
}

/** Takes the layer out of the page and stops its travel (the picked strip is kept). */
function stopTransit(): void {
  if (!layer) return;
  layer.scenery.getAnimations().forEach((one) => one.cancel());
  cloudLayers?.broken.getAnimations().forEach((one) => one.cancel());
  layer.root.remove();
}

/** The fly is over: the layer goes, and the next fly's strip is picked and loaded. */
export function endTransit(): void {
  stopTransit();
  picked = null;
  picture = null;
  warmTransit();
}

// THE CLOUD FLY's pieces. The bank's ragged ends and its solid middle, screen heights (the solid
// part covers the screen while it is under a screen's height past it); the broken cloud's tile,
// screen heights; the low cloud band over a join, m (the joins' crossfade is 70 m)
const BANK_RAGGED = 0.7, BANK_SOLID = 1.15, BROKEN_TILE = 2, JOIN_BAND_M = 170;
/**
 * The clouds painted for the screen size they were painted at: two copies of the bank (the
 * lift-off's, 0, can still be leaving while the landing's, 1, comes in) and the broken cloud.
 */
interface Clouds { size: string; banks: HTMLCanvasElement[]; broken: HTMLCanvasElement }
/** Which bank: the lift-off's (0) or the landing's (1). */
export type BankId = 0 | 1;
let clouds: Clouds | null = null;
/** The cloud fly's layers inside the scenery's root: the low cloud, the haze, the broken cloud. */
let cloudLayers: { low: HTMLElement; haze: HTMLElement; broken: HTMLElement } | null = null;

/** Paints the bank and the broken cloud for this screen (again only when its size changed). */
function warmClouds(): void {
  const size = innerWidth + 'x' + innerHeight;
  if (clouds?.size === size) return;
  const height = innerHeight;
  const bank = paintBank({ width: innerWidth, height }, BANK_RAGGED * height,
    BANK_SOLID * height);
  const copy = document.createElement('canvas');
  copy.width = bank.width;
  copy.height = bank.height;
  copy.getContext('2d')?.drawImage(bank, 0, 0);
  for (const one of [bank, copy]) {
    Object.assign(one.style, { position: 'fixed', left: '0', top: '0', zIndex: '16',
      pointerEvents: 'none', imageRendering: 'pixelated', willChange: 'transform',
      width: bank.width * CLOUD_PX + 'px', height: bank.height * CLOUD_PX + 'px' });
  }
  const screen = { width: innerWidth, height };
  const broken = paintBroken({ width: innerWidth, height: height * BROKEN_TILE }, screen);
  clouds = { size, banks: [bank, copy], broken };
}

/**
 * The bank's measures, css px: each ragged end, the solid middle and the whole.
 * @returns { raggedPx, solidPx, lengthPx } (zeros before the clouds are painted)
 */
export function bankSpan(): { raggedPx: number; solidPx: number; lengthPx: number } {
  warmClouds();
  const lengthPx = (clouds?.banks[0].height ?? 0) * CLOUD_PX;
  const raggedPx = Math.ceil(BANK_RAGGED * innerHeight / CLOUD_PX) * CLOUD_PX;
  return { raggedPx, solidPx: lengthPx - raggedPx * 2, lengthPx };
}

/**
 * @param reachPx how far the bank's leading end has come in from the side it enters at, css px
 * @param way +1 it enters at the top (moves down), -1 at the bottom
 * @returns the bank's transform there
 */
function bankAt(reachPx: number, way: number): string {
  const y = way > 0 ? reachPx - bankSpan().lengthPx : innerHeight - reachPx;
  return `translateY(${Math.round(y)}px)`;
}

/**
 * Puts the bank in place (on the page if it is not), its leading end `reachPx` into the screen.
 * @param reachPx css px from the side it enters at
 * @param way +1 it enters at the top, -1 at the bottom
 * @param which the lift-off's bank or the landing's
 */
export function placeBank(reachPx: number, way: number, which: BankId = 0): void {
  if (!clouds) return;
  const bank = clouds.banks[which];
  bank.getAnimations().forEach((one) => one.cancel());
  if (!bank.isConnected) document.body.append(bank);
  bank.style.transform = bankAt(reachPx, way);
}

/**
 * Moves the bank on at a steady speed on the compositor (it keeps going while the page is busy).
 * @param from the reach it starts at, css px
 * @param goal the reach it ends at, css px
 * @param move way (as placeBank), speed css px / s, slow the fly's slow-down, which bank
 * @returns the animation (finished when it gets there; it holds there)
 */
export function moveBank(from: number, goal: number,
  move: { way: number; speed: number; slow: number; which: BankId }): Animation | null {
  placeBank(from, move.way, move.which);
  if (!clouds) return null;
  return clouds.banks[move.which].animate([{ transform: bankAt(from, move.way) },
    { transform: bankAt(goal, move.way) }], { duration: Math.max(1, (goal - from) / move.speed
      * 1000 * move.slow), fill: 'forwards' });
}

/**
 * Takes a bank off the page.
 * @param which the lift-off's bank or the landing's
 */
export function removeBank(which: BankId): void {
  clouds?.banks[which].getAnimations().forEach((one) => one.cancel());
  clouds?.banks[which].remove();
}

/** @returns the cloud fly's layers inside the root, made once */
function makeCloudLayers(root: HTMLElement): { low: HTMLElement; haze: HTMLElement;
  broken: HTMLElement } {
  const low = document.createElement('div'), haze = document.createElement('div');
  const broken = document.createElement('div');
  Object.assign(low.style, { position: 'absolute', inset: '0', imageRendering: 'pixelated',
    backgroundRepeat: 'repeat', backgroundPosition: 'center top' });
  Object.assign(haze.style, { position: 'absolute', inset: '0', background: COL.cloudHaze });
  Object.assign(broken.style, { position: 'absolute', left: '0', right: '0',
    imageRendering: 'pixelated', willChange: 'transform', backgroundRepeat: 'repeat' });
  layer?.scenery.append(low);
  root.append(haze, broken);
  return { low, haze, broken };
}

/**
 * The cloud fly's scenery goes up under the bank and starts travelling: the sharp picture with its
 * low cloud, the haze, and the broken cloud above at its own (nearer, faster) speed.
 * @param move way (+1 the scenery moves down the screen, -1 up), speed css px / s, peakPpm the
 *   camera's css px a metre at the peak, brokenSpeed the broken cloud's css px / s
 * @param slow the fly's slow-down
 */
export function startCloudTransit(move: { way: number; speed: number; peakPpm: number;
  brokenSpeed: number }, slow: number): void {
  layer ??= makeLayer();
  stopTransit();
  const { root } = layer;
  root.style.filter = '';
  root.style.removeProperty('mask-image');
  root.style.removeProperty('-webkit-mask-image');
  cloudLayers ??= makeCloudLayers(root);
  document.body.append(root);
  warmClouds();
  if (clouds) {
    const tile = clouds.broken, wide = tile.width * CLOUD_PX, period = tile.height * CLOUD_PX;
    Object.assign(cloudLayers.broken.style, { backgroundImage: `url(${tile.toDataURL()})`,
      backgroundSize: `${wide}px ${period}px`, top: -period + 'px',
      height: innerHeight + period * 2 + 'px' });
    travel(cloudLayers.broken, period, { way: move.way, speed: move.brokenSpeed }, slow);
  }
  if (!picture || !picked) return;
  const { wide, period } = showPicture(move, slow);
  const joinsPx = (picked.joinsM ?? [0]).map((metres) => metres * move.peakPpm);
  const low = paintLow({ width: wide, height: period }, joinsPx, JOIN_BAND_M * move.peakPpm);
  Object.assign(cloudLayers.low.style, { backgroundImage: `url(${low.toDataURL()})`,
    backgroundSize: `${wide}px ${period}px` });
}
