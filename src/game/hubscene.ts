// game/hubscene.ts - THE STORY HUB'S VIEW (?storyhub; docs/specs/story-hub.md): the camera is held
// on your pitch, zoomed out, in the part of the screen the menu does not cover; GARAGE eases in on
// your vehicle and back. The hub level is the game's own level (world/levels/storyhub.ts), run in
// the menu mode with no driver: the vehicle stands, held (game/sim.ts), engine off. Nothing here
// runs unless the hub is up (shared.hub).
import { releaseCar } from '../ai/standing.ts';
import { myPitch } from '../world/levels/storyhubmap.ts';
import { ZOOM_MIN, PPM_MIN, PPM_MAX, PPM_DIV } from '../render.ts';
import { shared, game } from './state.ts';
import { warmCountryside, coverIn, coverOut } from './countryside.ts';

/** A rectangle of the screen, css px. */
export interface Free { x: number; y: number; w: number; h: number }
/** A held view: its centre (m) and zoom. */
interface Scene { x: number; y: number; zoom: number }

// m: how much of the park the view wants to show across and down at least (the pitch and some
// neighbours); the zoom the garage eases in to; s the ease takes
// m: the view sits this far east of the pitch (west: your neighbour's static shows beside yours)
const LOOK_EAST_M = -4;
const WANT_M = { w: 56, h: 40 }, GARAGE_ZOOM = 1.15, EASE_S = 0.7;
// where a hub with no vehicle keeps the (hidden) player car: on the public road, out of view
const HIDDEN = { x: 190, y: 70 };

let free: Free | null = null;
// the view held now (to find where a world point is on screen)
let current: Scene | null = null;

/** @returns css px a metre is at zoom 1 (render.ts resize: renderer.PPM already has the zoom in) */
const basePpm = (): number => Math.max(PPM_MIN, Math.min(PPM_MAX,
  Math.min(shared.renderer.W, shared.renderer.H) / PPM_DIV));

/** Holds a view (and remembers it). */
function put(scene: Scene | null): void {
  current = scene;
  shared.renderer.setScene(scene);
}
let easing = 0;
// the view is held close in on the vehicle (the purchase's landing): holdPitch leaves it be
let isCloseUp = false;

/** @returns the pitch's middle, m: the point the view centres on */
const pitchMiddle = () => ({ x: myPitch().pad.x + LOOK_EAST_M, y: myPitch().pad.y });

/**
 * The view that puts a world point in the middle of a free rectangle at a zoom.
 * @param spot the world point, m
 * @param zoom the zoom
 * @param area the free rectangle
 * @returns the held view
 */
function viewAt(spot: { x: number; y: number }, zoom: number, area: Free): Scene {
  const ppm = basePpm() * zoom;
  return { x: spot.x + (shared.renderer.W / 2 - (area.x + area.w / 2)) / ppm,
    y: spot.y + (shared.renderer.H / 2 - (area.y + area.h / 2)) / ppm, zoom };
}

/**
 * The zoom that shows the park's wanted size in a rectangle.
 * @param area the free rectangle
 * @returns the zoom
 */
function fitZoom(area: Free): number {
  const ppm = basePpm();
  return Math.max(ZOOM_MIN, Math.min(1, area.w / (ppm * WANT_M.w), area.h / (ppm * WANT_M.h)));
}

/**
 * Holds the view on the pitch in the free part of the screen (the menu's own pieces are measured
 * by the caller; again whenever they move or the screen turns).
 * @param area the part of the screen the menu leaves free
 */
export function holdPitch(area: Free): void {
  free = area;
  if (easing || isCloseUp) return;
  put(viewAt(pitchMiddle(), fitZoom(area), area));
}

/**
 * A first view for the moment the hub is up and its menu is not laid out yet (then holdPitch
 * measures): the park in the part of the screen the menu will leave.
 */
export function holdGuess(): void {
  holdPitch(guessArea());
}

/** @returns the part of the screen the home's menu will leave free, before it is measured */
function guessArea(): Free {
  const size = { w: shared.renderer.W, h: shared.renderer.H }, wide = size.w > size.h;
  return wide ? { x: size.w * 0.36, y: 54, w: size.w * 0.64, h: size.h - 112 }
    : { x: 0, y: 54, w: size.w, h: size.h * 0.5 };
}

/**
 * Where a world point is on the screen now (css px), for the taps laid over the scene.
 * @param worldX x, m
 * @param worldY y, m
 * @returns the screen point
 */
export function screenAt(worldX: number, worldY: number): { x: number; y: number } {
  const view = current ?? { x: worldX, y: worldY, zoom: 1 }, ppm = basePpm() * view.zoom;
  return { x: shared.renderer.W / 2 + (worldX - view.x) * ppm,
    y: shared.renderer.H / 2 + (worldY - view.y) * ppm };
}

/** @returns where your vehicle is on the screen now (css px) */
export const vehicleAt = (): { x: number; y: number } => screenAt(game.car.x, game.car.y);

/**
 * Where the pitch's middle is on screen now (the hint and the tap zone sit there).
 * @returns css px
 */
export function pitchOnScreen(): { x: number; y: number } {
  return free ? { x: free.x + free.w / 2, y: free.y + free.h / 2 }
    : { x: shared.renderer.W / 2, y: shared.renderer.H / 2 };
}

/**
 * Runs a move on the wall clock (requestAnimationFrame). The clock starts at the first frame, so
 * work that blocks before it does not eat the move's time.
 * @param length the move's length, ms
 * @param step called each frame with the share done, 0..1
 * @param done called when the move is over (or when alive turns false)
 * @param alive false stops the move early
 */
function runClock(length: number, step: (share: number) => void, done: () => void,
  alive: () => boolean = () => true): void {
  let began = 0;
  const tick = (now: number) => {
    began = began || now;
    const share = Math.min(1, (now - began) / length);
    step(share);
    if (share < 1 && alive()) requestAnimationFrame(tick);
    else done();
  };
  requestAnimationFrame(tick);
}

/**
 * Eases the view from one to another on the wall clock.
 * @param from the view now
 * @param goal the view to reach
 * @param done called when it arrives
 */
function ease(from: Scene, goal: Scene, done: () => void): void {
  easing++;
  runClock(EASE_S * 1000, (share) => {
    const eased = share < 0.5 ? 2 * share * share : 1 - Math.pow(-2 * share + 2, 2) / 2;
    put({ x: from.x + (goal.x - from.x) * eased,
      y: from.y + (goal.y - from.y) * eased,
      zoom: Math.exp(Math.log(from.zoom) + (Math.log(goal.zoom) - Math.log(from.zoom)) * eased) });
  }, () => {
    easing--;
    done();
  }, () => !!shared.hub);
}

/**
 * GARAGE: eases the view in on your vehicle (the middle of the screen), then calls on.
 * @param arrived called when the view has arrived
 */
export function zoomOnVehicle(arrived: () => void): void {
  if (!free) {
    arrived();
    return;
  }
  const car = game.car, screen = { x: 0, y: 0, w: shared.renderer.W, h: shared.renderer.H };
  ease(viewAt(pitchMiddle(), fitZoom(free), free), viewAt(car, GARAGE_ZOOM, screen), arrived);
}

/**
 * The view jumps close in on your vehicle and stays there (the purchase's landing) until zoomBack.
 * @returns true when it did (the hub is up)
 */
export function snapOnVehicle(): boolean {
  if (!free) return false;
  isCloseUp = true;
  put(viewAt(game.car, GARAGE_ZOOM, { x: 0, y: 0, w: shared.renderer.W, h: shared.renderer.H }));
  return true;
}

/** @returns how long your vehicle is on the screen now (css px) */
export const vehicleLengthPx = (): number => game.car.spec.len * basePpm() * (current?.zoom ?? 1);

/** Eases the view back out to the pitch (the garage was left). */
export function zoomBack(): void {
  isCloseUp = false;
  if (!free) return;
  const area = free, car = game.car, screen = { x: 0, y: 0, w: shared.renderer.W,
    h: shared.renderer.H };
  ease(viewAt(car, GARAGE_ZOOM, screen), viewAt(pitchMiddle(), fitZoom(area), area),
    () => holdPitch(area));
}

/**
 * The hub is left (a launch, the main menu): the view follows the car again and the vehicle's
 * engine is let go.
 */
export function endHub(): void {
  if (!shared.hub) return;
  shared.hub = false;
  isCloseUp = false;
  free = null;
  put(null);
  releaseCar(game.car);
}

/**
 * Stands the player's vehicle on the pitch (engine off, held), or out of sight when none is shown.
 * @param shown whether a vehicle stands at home
 * @param reset puts the player car at a place (x, y, heading)
 */
export function standVehicle(shown: boolean,
  reset: (x: number, y: number, heading: number) => void): void {
  const mine = myPitch();
  if (shown) {
    // (a rig's trailer lies behind it, west)
    reset(mine.noseX - game.car.spec.len / 2, mine.y, 0);
  } else reset(HIDDEN.x, HIDDEN.y, Math.PI / 2);
}


// THE FLY between the menu race and your home: the hub is another map, so the REAL game camera
// lifts off its view - zooms far out and slides one way, the picture blurring more as it flies on -
// and at the peak (fully blurred) the level is swapped; the camera then comes down on the new
// level's held view from the same way, the blur clearing as it lands. One move, in the camera's
// own lift (render/camera.ts), the sim running under it; never a loading screen or a frozen frame.
// The far-out frames are drawn on the fly-in's cheap path (the level's flat overview picture in
// place of the tiles, under the tiles' hand-over zoom). Near the peak a generic countryside
// (game/countryside.ts) slides in over the picture and swipes on while the level is swapped and
// built; when the new level is ready (and the countryside has been up a least time, so it reads
// as travel) it slides out the same way and the camera comes down. The two levels never meet on
// the screen. ?flyslow=N makes it N times slower.
const params = new URLSearchParams(location.search);
export const FLY_SLOW = Number(params.get('flyslow')) || 1;
// ms a side takes (without the hidden load): the lift-off, and the landing
const OUT_MS = 1000, IN_MS = 1100;
// the countryside: it starts to slide in this share of the way through the lift-off (and is across
// as the lift-off ends), stays up at least MIN_COVER_MS, slides out in EXIT_MS; the home's pieces
// start to rock in this share of the landing in
const COVER_FROM = 0.5, MIN_COVER_MS = 450, EXIT_MS = 500, ROCK_AT = 0.4;
// the peak: the zoom is this share of the smaller of the two views' zooms (the home's is already
// the camera's widest, so its peak is well under ZOOM_MIN: 0.3 x 0.38 = 0.114), never under
// FLOOR_ZOOM (the props are drawn live: MEASURED 9-15 ms at 0.10-0.11 on Spa, 25 at 0.07); the
// slide is this share of the screen's long side at the peak, along DIRECTION (screen px, unit);
// the picture is blurred by BLUR_PX and dimmed to DIM
const PEAK_SHARE = 0.38, FLOOR_ZOOM = 0.1, SLIDE_SCREENS = 0.4;
const DIRECTION = { x: 1, y: 0 }, BLUR_PX = 10, DIM = 0.82;

/** The lift on the camera now (one object, changed in place each frame). */
const lift = { x: 0, y: 0, zoom: 1 };
// the zoom at the swap (set by flyOut, the landing starts from it: no jump between the two)
let peakZoom = FLOOR_ZOOM;
// when the countryside was across the screen (the level swap follows)
let coveredAt = 0;

/** @returns the zoom the camera has now (the lift taken off), from the renderer's px a metre */
const zoomNow = (): number => shared.renderer.PPM / basePpm();

const smooth = (share: number): number => share * share * (3 - 2 * share);

/** The slide at the peak, m: SLIDE_SCREENS of the screen's long side at the peak zoom. */
const slideMetres = (): number => SLIDE_SCREENS
  * Math.max(shared.renderer.W, shared.renderer.H) / (basePpm() * peakZoom);

/**
 * Puts the lift on the camera: slid along the direction (a share of the peak's slide), the zoom
 * a share of the way from the view's own to the peak, the picture blurred.
 * @param move way (+1 / -1), slide and zoomShare 0..1 along the move, blur 0..1
 */
function setLift(move: { way: number; slide: number; zoomShare: number; blur: number }): void {
  const base = zoomNow(), metres = slideMetres() * move.way * move.slide;
  lift.x = DIRECTION.x * metres;
  lift.y = DIRECTION.y * metres;
  lift.zoom = Math.exp(Math.log(base) + (Math.log(peakZoom) - Math.log(base)) * move.zoomShare);
  shared.renderer.setLift(lift);
  const style = shared.canvas.style;
  style.filter = move.blur > 0 ? 'blur(' + (Math.round(move.blur * BLUR_PX * 4) / 4) + 'px) '
    + 'brightness(' + (1 - (1 - DIM) * move.blur).toFixed(3) + ')' : '';
}

/** Takes the lift and the blur off. */
function clearLift(): void {
  shared.renderer.setLift(null);
  shared.canvas.style.filter = '';
}

/**
 * The camera lifts off the view it has (the menu race, or your home) and flies away blurring,
 * with the countryside sliding in near the end, then calls on (the screen is covered; the camera
 * stays at the peak until flyIn: the level swap goes between).
 * @param way +1 flying to the home, -1 flying back to the menu race (the other way along)
 * @param arrived called when the countryside is across the screen
 */
export function flyOut(way: number, arrived: () => void): void {
  // (the home's own zoom is known before it is built: the guess area's)
  const landing = way > 0 ? fitZoom(guessArea()) : Infinity;
  peakZoom = Math.max(FLOOR_ZOOM, PEAK_SHARE * Math.min(zoomNow(), landing));
  const out = (share: number) => setLift({ way, zoomShare: smooth(share),
    slide: Math.pow(share, 2.2), blur: smooth((share - 0.25) / 0.75) });
  // (the level's overview picture and the countryside are painted now, not mid-move)
  warmCountryside();
  out(0);
  let sliding: Animation | null = null;
  runClock(OUT_MS * FLY_SLOW, (share) => {
    out(share);
    if (!sliding && share >= COVER_FROM) sliding = coverIn(way, OUT_MS * (1 - COVER_FROM)
      * FLY_SLOW, FLY_SLOW);
  }, () => sliding!.finished.then(() => {
    coveredAt = performance.now();
    arrived();
  }));
}

/**
 * The new level is ready: the countryside slides out (after its least time) and the camera comes
 * down on the new level's held view from high up, the way the move was going, the blur clearing
 * as it lands.
 * @param way the same way flyOut was given
 * @returns the ms from now at which the landing is a good way down (the menu pieces rock in)
 */
export function flyIn(way: number): number {
  const place = (share: number) => setLift({ way: -way, zoomShare: smooth(1 - share),
    slide: Math.pow(1 - share, 2.2), blur: 1 - smooth((share - 0.05) / 0.75) });
  // (the first frame is placed now, before the new level is drawn once; its overview is painted
  // here, under the countryside)
  place(0);
  const wait = Math.max(0, MIN_COVER_MS * FLY_SLOW - (performance.now() - coveredAt));
  setTimeout(() => {
    coverOut(way, EXIT_MS * FLY_SLOW);
    runClock(IN_MS * FLY_SLOW, place, clearLift);
  }, wait);
  return wait + ROCK_AT * IN_MS * FLY_SLOW;
}
