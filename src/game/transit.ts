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
import { COL } from '../world/colours.ts';

/**
 * One shipped strip (assets/transit/index.json): its file, its scale (image px a metre).
 */
interface Strip { id: string; file: string; ppm: number }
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
const FORCED = typeof location === 'undefined' ? null
  : new URLSearchParams(location.search).get('transit');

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
    .then((data: { strips: Strip[] }) => choose(data.strips))
    .catch(() => choose([]));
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
  layer.root.remove();
}

/** The fly is over: the layer goes, and the next fly's strip is picked and loaded. */
export function endTransit(): void {
  stopTransit();
  picked = null;
  picture = null;
  warmTransit();
}
