// The SCREEN canvas passes of a frame: the art buffer blitted (whole art pixels, shifted by the
// sub-pixel camera remainder), and what is drawn on the full-resolution screen between blits - the
// sharp cars (the default) and,, the skid marks. Everything here is the 2D
// canvas: never copy pixels between it and WebGL per frame (NOTES.md).
import { beginPlayerDraw, endPlayerDraw } from './cardrawstat.ts';
import { SPRITE_PPM } from "./shared.ts";
import { drawWetTrails } from "../wettrail.ts";
import { drawStingers } from "./stingers.ts";
import { drawFlipRamps } from "./flipramps.ts";
import type { CarPicture } from "./cars.ts";
import { crossingOf, undergroundOf } from "../world/crossinggeo.ts";
import { CROSSING_MARK_MARGIN_M, MARK_PPM, forEachCrossingMarks } from "../marks.ts";
import { LEVEL } from "../world/state.ts";
import type { RenderCar, RenderGame, RenderMarks, View } from "./types.ts";
import type { Crossing } from "../world/types.ts";
import { addLayerMs, statNow } from "../ui/gpustat.ts";
import { FIX } from '../core/fixes.ts';
import { DAYLIGHT } from '../world/daylight.ts';
import { ParkedBake } from './parkedbake.ts';
import type { HomeParked } from './parkedbake.ts';

/** What the screen passes read from the renderer (render.ts RenderCtx has all of it). */
export interface ScreenCtx {
  canvas: HTMLCanvasElement;
  view: View;
  state: { blockPx: number; gpuOn: boolean; screenBegun: boolean; wallDt: number };
  gpu: { canvas: HTMLCanvasElement } | null;
  mainCtx: CanvasRenderingContext2D;
  pcanvas: HTMLCanvasElement;
  pctx: CanvasRenderingContext2D;
  skip: (name: string) => boolean;
  PPMz: () => number;
  toScreenX: (worldX: number) => number;
  toScreenY: (worldY: number) => number;
  drawPixelCar: (car: RenderCar) => void;
  paintCarPicture: (car: RenderCar, enlarge: number, mayBeStale?: boolean) => CarPicture;
  releaseCarPicture: (car: RenderCar) => void;
  drawProps: (overhead?: boolean) => void;
  drawCrossingGround: (kind: 'bridge' | 'tunnel') => void;
  drawMarks: (marks: RenderMarks) => void;
  drawRain: () => void;
  drawOverPuffs: (wallDt: number) => void;
  // zoomed out in the fly-in: the over-the-cars layers' picture drawn (true) in place
  // of the live props and bridges' ground (render/flylayers.ts)
  flyLayers: { over: () => boolean };
  drawSparks: (wallDt: number, target: CanvasRenderingContext2D) => void;
}

/** The sub-pixel camera shift of the frame, device px (render.ts ViewLock). */
export interface ScreenLock {
  subX: number;
  subY: number;
}

/**
 * Calls draw for every car to draw, back to front: the highway traffic near the view, the AI
 * cars, then the player's.
 *
 * @param ctx the renderer context
 * @param game the game to draw
 * @param draw draws one car
 */
export function forEachDrawnCar(ctx: ScreenCtx, game: RenderGame,
    draw: (car: RenderCar) => void) {
  const { skip } = ctx;
  // HIGHWAY TRAFFIC (traffic.js), only the ones near the view (they are spread over ~800 m),
  // under the AI and the player
  if (game.traffic && !skip('traffic')) {
    // (?homegarage: the standing cars in view that nothing can reach yet come after)
    drawNear(ctx, game.traffic.cars, draw);
    drawNear(ctx, game.traffic.standing, draw);
  }
  // AI cars under the player's, only the ones near the view as the traffic (each drawn car's
  // picture is painted afresh each frame)
  if (!skip('ai')) {
    for (const rival of game.ai || []) {
      if (isNearView(ctx, rival.car)) draw(rival.car);
      // (a towing rival's trailer behind it)
      const rivalTrailer = (rival.car as { trailer?: RenderCar | null }).trailer;
      if (rivalTrailer && isNearView(ctx, rivalTrailer)) draw(rivalTrailer);
    }
  }
  if (!skip('car')) {
    beginPlayerDraw(game.car);
    try { draw(game.car); } finally { endPlayerDraw(game.car); }
  }
  // (the tractor's trailer over its chassis - it sits on the fifth wheel, its nose behind
  // the cab: physics/trailer.ts)
  const trailer = (game.car as { trailer?: RenderCar | null }).trailer;
  if (trailer && !skip('car') && isNearView(ctx, trailer)) draw(trailer);
}

/** Draws the cars of a list that are near the view (none: no list). */
function drawNear(ctx: ScreenCtx, cars: RenderCar[] | undefined, draw: (car: RenderCar) => void) {
  if (cars) for (const car of cars) if (isNearView(ctx, car)) draw(car);
}

// m round the view a car is still drawn within: past its picture's reach (the longest body, its
// wheels and shadow, or a rolling car's side) at any heading
const DRAWN_CAR_MARGIN_M = 12;

/**
 * Whether a car is near enough the view to show any of its picture.
 * @param ctx the renderer context
 * @param car the car
 * @returns true when it may show
 */
function isNearView(ctx: ScreenCtx, car: RenderCar) {
  const margin = DRAWN_CAR_MARGIN_M * ctx.PPMz();
  const screenX = ctx.toScreenX(car.x), screenY = ctx.toScreenY(car.y);
  return screenX >= -margin && screenX <= ctx.view.W + margin
    && screenY >= -margin && screenY <= ctx.view.H + margin;
}

/**
 * SHARP CARS: the cars drawn on the full-resolution screen canvas instead of the
 * art buffer, so their pixels stay crisp squares at any angle and zoom (look B, the owner's choice
 * from tools/scratch/carmock.html), with nothing copied to WebGL. The art buffer so far
 * (everything under the cars) is blitted first; each car's picture is painted enlarged by a whole
 * factor (nearest), then turned and scaled onto the screen with smoothing, which blends only
 * across its pixel edges; then the art buffer is cleared, takes the overhead props and is blitted
 * over the cars. A car on a bridge (world/crossings.ts) is drawn after that, over the bridge; one
 * in a tunnel only where it is not under the ground (there it is hidden). A crossing's tyre
 * marks (marks.ts) are drawn with its cars.
 *
 * @param ctx the renderer context
 * @param game the game to draw
 * @param lock what applyViewLock changed (the sub-pixel shift)
 */
export function drawSharpCarLayers(ctx: ScreenCtx, game: RenderGame, lock: ScreenLock) {
  const { state, mainCtx } = ctx;
  blitArt(ctx, lock);
  mainCtx.save();
  const sharp = sharpScale(ctx, lock);
  // the tunnels' tyre marks over their portals' cuts (none shows under the ground)
  if (LEVEL.crossings) drawCrossingMarks(ctx, sharp, 'tunnel');
  drawSparksOnScreen(ctx, lock);
  // (the phone report: the cars' time - ui/gpustat.ts)
  const carsT0 = statNow();
  if (game.ghostCar && !ctx.skip('car') && isNearView(ctx, game.ghostCar)) {
    drawGhostCar(ctx, game.ghostCar, sharp);
  }
  const standing = bakedParkedCars(ctx, game, sharp);
  forEachDrawnCar(ctx, game, (car) => {
    if (standing.has(car)) return;
    const way = crossingOf(car);
    if (!way) drawSharpCar(ctx, car, sharp);
    else if (way.kind === 'tunnel') {
      // hidden only where it is under the ground: it goes under the lintel bit by bit
      mainCtx.save();
      clipAboveGround(ctx, way, sharp);
      drawSharpCar(ctx, car, sharp);
      mainCtx.restore();
    }
  });
  addLayerMs('cars', carsT0);
  mainCtx.restore();
  clearArt(ctx);
  // steam and engine smoke rise off the bonnets, over the cars (render/enginesmoke.ts) - but under
  // what is overhead: a bridge's deck, a gantry, a tree's canopy covers the smoke beneath it
  if (!ctx.skip('fx')) ctx.drawOverPuffs(state.wallDt);
  if (!ctx.flyLayers.over()) {
    if (!ctx.skip('props')) ctx.drawProps(true);
    // a bridge's own ground (its water, oil, glass) on its deck and ramps (world/deckwear.ts)
    if (LEVEL.crossings && !ctx.skip('ground')) ctx.drawCrossingGround('bridge');
  }
  if (!ctx.skip('rain')) ctx.drawRain();
  blitArt(ctx, lock);
  if (!LEVEL.crossings) return;
  mainCtx.save();
  sharpScale(ctx, lock);
  // the bridges' tyre marks on their decks and ramps, then the cars on them
  drawCrossingMarks(ctx, sharp, 'bridge');
  forEachDrawnCar(ctx, game, (car) => {
    const way = crossingOf(car);
    if (way && way.kind === 'bridge') drawSharpCar(ctx, car, sharp);
  });
  mainCtx.restore();
}

// ?homegarage: each renderer's layer of the cars standing at your home (render/parkedbake.ts)
const bakes = new WeakMap<object, ParkedBake<ScreenCtx>>();

/**
 * ?homegarage: the cars standing at your home that the parked-cars layer holds (drawn by one blit
 * now, not again).
 * @param ctx the renderer context
 * @param game the game to draw
 * @param sharp the frame's sharp-car scale
 * @returns the cars to leave out of the live pass (none when the layer is not in use)
 */
function bakedParkedCars(ctx: ScreenCtx, game: RenderGame, sharp: SharpScale): Set<RenderCar> {
  const none = new Set<RenderCar>();
  if (!FIX.homegarage || LEVEL.crossings || ctx.skip('traffic') || ctx.skip('car')
    || ctx.skip('parkedbake')) return none;
  const rows = (game.traffic as { parked?: HomeParked[] } | undefined)?.parked;
  // (what a car's picture is made of: the view and the light)
  const key = [ctx.canvas.width, ctx.canvas.height, ctx.view.dpr, ctx.state.blockPx, ctx.PPMz(),
    ctx.toScreenX(0), ctx.toScreenY(0), sharp.subX, sharp.subY, sharp.enlarge,
    DAYLIGHT.darkness > 0].join('|');
  let bake = bakes.get(ctx);
  if (!bake) bakes.set(ctx, bake = new ParkedBake<ScreenCtx>((screen, car, scale) =>
      drawSharpCar(screen, car, scale, false)));
  (game as unknown as { bakeStats?: object }).bakeStats = bake.stats;
  return bake.frame(ctx, sharp, rows, key);
}

/**
 * Draws the tyre marks laid on each bridge or each tunnel (marks.ts: each its own layer in its
 * own frame) - a tunnel's only outside its underground stretch.
 * @param ctx the renderer context
 * @param sharp the frame's sharp-car scale
 * @param kind the bridges' or the tunnels'
 */
function drawCrossingMarks(ctx: ScreenCtx, sharp: SharpScale, kind: Crossing['kind']) {
  const { mainCtx } = ctx, perPx = (ctx.PPMz() / MARK_PPM) * sharp.devPerCss;
  forEachCrossingMarks((way, layer) => {
    if (way.kind !== kind) return;
    mainCtx.save();
    if (kind === 'tunnel') clipAboveGround(ctx, way, sharp);
    mainCtx.setTransform(1, 0, 0, 1, 0, 0);
    mainCtx.translate(ctx.toScreenX(way.ax) * sharp.devPerCss + sharp.subX,
      ctx.toScreenY(way.ay) * sharp.devPerCss + sharp.subY);
    mainCtx.rotate(Math.atan2(way.dirY, way.dirX));
    mainCtx.scale(perPx, perPx);
    // as the ground's marks: hard blocks (render/road.ts drawMarks)
    mainCtx.imageSmoothingEnabled = false;
    mainCtx.drawImage(layer, -CROSSING_MARK_MARGIN_M * MARK_PPM,
      (way.minAcross - CROSSING_MARK_MARGIN_M) * MARK_PPM);
    mainCtx.restore();
  });
}

/** How a frame's sharp cars are put on the screen: device px a CSS px, enlargement, scale. */
interface SharpScale { devPerCss: number; enlarge: number; scale: number; subX: number;
  subY: number }

/**
 * The frame's sharp-car scale, and the screen canvas set to smooth by it.
 * @param ctx the renderer context
 * @param lock what applyViewLock changed (the sub-pixel shift)
 * @returns the scale
 */
function sharpScale(ctx: ScreenCtx, lock: ScreenLock): SharpScale {
  const { view, state, mainCtx } = ctx;
  const devPerCss = view.dpr * state.blockPx;
  const devPerTexel = (ctx.PPMz() / SPRITE_PPM) * devPerCss;
  // enlarged so the final step only shrinks a little (an even edge blend); shrunk below one
  // device px per texel the browser's high-quality filter averages instead of dropping pixels
  const enlarge = Math.max(1, Math.ceil(devPerTexel - 0.01)), scale = devPerTexel / enlarge;
  mainCtx.imageSmoothingEnabled = true;
  mainCtx.imageSmoothingQuality = enlarge === 1 && scale < 1 ? 'high' : 'low';
  return { devPerCss, enlarge, scale, subX: lock.subX, subY: lock.subY };
}

/**
 * Draws one car's picture turned and scaled onto the screen canvas.
 * @param ctx the renderer context
 * @param car the car
 * @param sharp the frame's sharp-car scale
 */
export function drawSharpCar(ctx: ScreenCtx, car: RenderCar, sharp: SharpScale, mayBeStale = true) {
  const { mainCtx } = ctx, picture = ctx.paintCarPicture(car, sharp.enlarge, mayBeStale);
  // (a picture kept from another zoom step is scaled to this one)
  const scale = sharp.scale * sharp.enlarge / (picture.at || sharp.enlarge);
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
  mainCtx.translate(ctx.toScreenX(car.x) * sharp.devPerCss + sharp.subX,
    ctx.toScreenY(car.y) * sharp.devPerCss + sharp.subY);
  mainCtx.rotate(car.heading);
  mainCtx.scale(scale, scale);
  mainCtx.drawImage(picture.canvas, -picture.originX, -picture.originY);
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
}

// how see-through the ghost car is drawn
const GHOST_ALPHA = 0.4;

/**
 * Draws the ghost car (game/ghostrun.ts) see-through under the cars: only drawn, never in the
 * field.
 * @param ctx the renderer context
 * @param car the ghost's car
 * @param sharp the frame's sharp-car scale
 */
function drawGhostCar(ctx: ScreenCtx, car: RenderCar, sharp: SharpScale) {
  const way = crossingOf(car);
  ctx.mainCtx.save();
  if (way?.kind === 'tunnel') clipAboveGround(ctx, way, sharp);
  ctx.mainCtx.globalAlpha = GHOST_ALPHA;
  drawSharpCar(ctx, car, sharp);
  ctx.mainCtx.restore();
}

// m: a tunnel's underground stretch reaches this far past its walls (a car's mirror over them)
const UNDERGROUND_MARGIN_M = 0.6;

/**
 * Traces a bent tunnel's hidden stretches - under its cover's slats (world points) - as the path's
 * next shapes.
 * @param ctx the renderer context
 * @param hidden the outlines
 * @param sharp the frame's sharp-car scale
 */
function traceHidden(ctx: ScreenCtx, hidden: [number, number][][], sharp: SharpScale) {
  for (const outline of hidden) {
    outline.forEach(([x, y], i) => {
      const screenX = ctx.toScreenX(x) * sharp.devPerCss + sharp.subX;
      const screenY = ctx.toScreenY(y) * sharp.devPerCss + sharp.subY;
      if (i) ctx.mainCtx.lineTo(screenX, screenY);
      else ctx.mainCtx.moveTo(screenX, screenY);
    });
    ctx.mainCtx.closePath();
  }
}

/**
 * Clips the screen canvas to everything but a tunnel's underground stretch (from one portal's
 * lintel to the other's): what is in it is hidden.
 * @param ctx the renderer context
 * @param way the tunnel
 * @param sharp the frame's sharp-car scale
 */
function clipAboveGround(ctx: ScreenCtx, way: Crossing, sharp: SharpScale) {
  const { mainCtx } = ctx;
  const least = way.minAcross - UNDERGROUND_MARGIN_M, most = way.maxAcross + UNDERGROUND_MARGIN_M;
  const corner = (along: number, across: number, first: boolean) => {
    const x = way.ax + way.dirX * along - way.dirY * across;
    const y = way.ay + way.dirY * along + way.dirX * across;
    const screenX = ctx.toScreenX(x) * sharp.devPerCss + sharp.subX;
    const screenY = ctx.toScreenY(y) * sharp.devPerCss + sharp.subY;
    if (first) mainCtx.moveTo(screenX, screenY);
    else mainCtx.lineTo(screenX, screenY);
  };
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
  mainCtx.beginPath();
  // the whole canvas, the stretch cut out of it (even-odd)
  mainCtx.rect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (way.hidden) traceHidden(ctx, way.hidden, sharp);
  // (lintel to lintel as its portals are drawn, cut to the crossing)
  else if (way.ends) traceHidden(ctx, [undergroundOf(way.ends, UNDERGROUND_MARGIN_M)], sharp);
  else {
    corner(way.cut, least, true);
    corner(way.length - way.cut, least, false);
    corner(way.length - way.cut, most, false);
    corner(way.cut, most, false);
  }
  mainCtx.closePath();
  mainCtx.clip('evenodd');
}

/**
 * SPARKS at screen resolution over the road and under the cars (render/particles.ts); the night's
 * light map opens the dark along them (render/light.ts). In art px like the marks; added as
 * light ('lighter').
 * @param ctx the renderer context
 * @param lock what applyViewLock changed
 */
export function drawSparksOnScreen(ctx: ScreenCtx, lock: ScreenLock) {
  const { view, state, mainCtx } = ctx;
  if (ctx.skip('fx')) return;
  const devPerCss = view.dpr * state.blockPx;
  mainCtx.save();
  mainCtx.setTransform(devPerCss, 0, 0, devPerCss, lock.subX, lock.subY);
  mainCtx.globalCompositeOperation = 'lighter';
  ctx.drawSparks(state.wallDt, mainCtx);
  mainCtx.restore();
}

/**
 * Blits the art-pixel buffer to the screen, shifted by the sub-pixel remainder.
 *
 * @param ctx the renderer context
 * @param lock what applyViewLock changed
 */
export function blitArt(ctx: ScreenCtx, lock: ScreenLock) {
  const { state, mainCtx, pcanvas } = ctx, blitT0 = statNow();
  mainCtx.save();
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
  mainCtx.imageSmoothingEnabled = false;
  // the frame's first blit: over the GPU ground the screen canvas is cleared, so the transparent
  // art buffer shows it
  if (!state.screenBegun && state.gpuOn) {
    mainCtx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  state.screenBegun = true;
  mainCtx.drawImage(pcanvas, lock.subX, lock.subY, pcanvas.width * state.blockPx,
    pcanvas.height * state.blockPx);
  mainCtx.restore();
  addLayerMs('blit', blitT0);
}

/**
 * Clears the art buffer (after it was blitted, for the layers drawn over what came next).
 *
 * @param ctx the renderer context
 */
export function clearArt(ctx: ScreenCtx) {
  const { pcanvas, pctx } = ctx;
  pctx.save();
  pctx.setTransform(1, 0, 0, 1, 0, 0);
  pctx.clearRect(0, 0, pcanvas.width, pcanvas.height);
  pctx.restore();
}

/**
 * SHARP MARKS: the skid-mark layer drawn on the full-resolution screen canvas
 * instead of the art buffer. Its pixels (4.2 per metre) were stretched ~3.6x with no smoothing
 * into art pixels (1.3 CSS px), so a mark pixel came out 3 or 4 art px wide by camera position and
 * its edges jumped as the camera moved (the quiver). On the screen they still land as hard blocks,
 * but an edge can only move by one device pixel. The art buffer so far (ground, deck) is blitted
 * first and cleared for the layers over the marks.
 *
 * @param ctx the renderer context
 * @param game the game to draw
 * @param lock what applyViewLock changed (the sub-pixel shift)
 */
export function drawMarksOnScreen(ctx: ScreenCtx, game: RenderGame, lock: ScreenLock) {
  const { view, state, mainCtx } = ctx;
  blitArt(ctx, lock);
  clearArt(ctx);
  const devPerCss = view.dpr * state.blockPx, keep = view.ctx;
  mainCtx.save();
  mainCtx.setTransform(devPerCss, 0, 0, devPerCss, lock.subX, lock.subY);
  view.ctx = mainCtx;
  try {
    ctx.drawMarks(game.marks);
    drawWetTrails(mainCtx, ctx.toScreenX, ctx.toScreenY, ctx.PPMz());
    // tyre spikes on the test levels
    drawStingers(mainCtx, ctx.toScreenX, ctx.toScreenY, ctx.PPMz());
    // the flip ramps on the test levels
    drawFlipRamps(mainCtx, ctx.toScreenX, ctx.toScreenY, ctx.PPMz());
  } finally {
    view.ctx = keep;
    mainCtx.restore();
  }
}
