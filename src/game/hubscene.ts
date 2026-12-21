// game/hubscene.ts - THE STORY HUB'S VIEW (?storyhub; docs/specs/story-hub.md): the camera is held
// on your pitch, zoomed out, in the part of the screen the menu does not cover; GARAGE eases in on
// your vehicle and back. The hub level is the game's own level (world/levels/storyhub.ts), run in
// the menu mode with no driver: the vehicle stands, held (game/sim.ts), engine off. Nothing here
// runs unless the hub is up (shared.hub).
import { releaseCar } from '../ai/standing.ts';
import { myPitch } from '../world/levels/storyhubmap.ts';
import { ZOOM_MIN, PPM_MIN, PPM_MAX, PPM_DIV } from '../render.ts';
import { shared, game } from './state.ts';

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
  if (easing) return;
  put(viewAt(pitchMiddle(), fitZoom(area), area));
}

/**
 * A first view for the moment the hub is up and its menu is not laid out yet (then holdPitch
 * measures): the park in the part of the screen the menu will leave.
 */
export function holdGuess(): void {
  const size = { w: shared.renderer.W, h: shared.renderer.H }, wide = size.w > size.h;
  holdPitch(wide ? { x: size.w * 0.36, y: 54, w: size.w * 0.64, h: size.h - 112 }
    : { x: 0, y: 54, w: size.w, h: size.h * 0.5 });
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
 * Eases the view from one to another on the wall clock (a requestAnimationFrame loop that ends
 * with the move).
 * @param from the view now
 * @param goal the view to reach
 * @param done called when it arrives
 */
function ease(from: Scene, goal: Scene, done: () => void): void {
  const began = performance.now();
  easing++;
  const tick = (now: number) => {
    const share = Math.min(1, (now - began) / (EASE_S * 1000));
    const eased = share < 0.5 ? 2 * share * share : 1 - Math.pow(-2 * share + 2, 2) / 2;
    put({ x: from.x + (goal.x - from.x) * eased,
      y: from.y + (goal.y - from.y) * eased,
      zoom: Math.exp(Math.log(from.zoom) + (Math.log(goal.zoom) - Math.log(from.zoom)) * eased) });
    if (share < 1 && shared.hub) requestAnimationFrame(tick);
    else {
      easing--;
      done();
    }
  };
  requestAnimationFrame(tick);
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

/** Eases the view back out to the pitch (the garage was left). */
export function zoomBack(): void {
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

// THE VEIL (owner 12-21: "a camera fly from the menu race to your house"): the hub is another map,
// so the game's picture is zoomed out and blurred on the wall clock (CSS, not the sim) before the
// level changes and settled back after it: held blurred while the hub loads, never a frozen sharp
// frame. Quick and subtle, no banner. The same, reversed, going back to the menu race.
// (?veilms=N slows it for the photo tool)
const VEIL_MS = Number(new URLSearchParams(location.search).get('veilms')) || 500;
const VEIL_OUT = 'scale(0.86)', VEIL_FILTER = 'blur(7px) brightness(0.75)';

/**
 * Zooms the picture out and blurs it, then calls on (the picture stays that way).
 * @param arrived called when the picture is fully veiled
 */
export function veilOut(arrived: () => void): void {
  const style = shared.canvas.style;
  style.transition = 'transform ' + VEIL_MS + 'ms ease-in, filter ' + VEIL_MS + 'ms ease-in';
  style.transform = VEIL_OUT;
  style.filter = VEIL_FILTER;
  setTimeout(arrived, VEIL_MS);
}

/** Settles the picture back: from slightly zoomed in and blurred to sharp, in VEIL_MS. */
export function veilIn(): void {
  const style = shared.canvas.style;
  style.transition = 'none';
  style.transform = 'scale(1.1)';
  style.filter = VEIL_FILTER;
  // (a frame later, so the start is painted before the move)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    style.transition = 'transform ' + VEIL_MS + 'ms ease-out, filter ' + VEIL_MS + 'ms ease-out';
    style.transform = '';
    style.filter = '';
    setTimeout(() => {
      style.transition = '';
    }, VEIL_MS);
  }));
}
