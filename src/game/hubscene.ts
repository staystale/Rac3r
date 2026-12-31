// game/hubscene.ts - THE STORY HUB'S VIEW (?storyhub; docs/specs/story-hub.md): the camera is held
// on your pitch, zoomed out, in the part of the screen the menu does not cover; GARAGE eases in on
// your vehicle and back. The hub level is the game's own level (levels/homes/build.ts), run in
// the menu mode with no driver: the vehicle stands, held (game/sim.ts), engine off. Nothing here
// runs unless the hub is up (shared.hub).
import { releaseCar } from '../ai/standing.ts';
import { homeScene, homeRackSpots } from '../world/levels/homes/scene.ts';
import { wearLook } from '../hurtwear.ts';
import { ZOOM_MIN, PPM_MIN, PPM_MAX, PPM_DIV } from '../render.ts';
import { shared, game } from './state.ts';
import { warmTransit, startTransit, setTransitEdge, endTransit, FEATHER } from './transit.ts';
import { FX0, FX1, FY0, FY1 } from '../world/bounds.ts';
import { FIX } from '../core/fixes.ts';
import { stacksOut } from './hubrack.ts';
import { LEVEL } from '../world/state.ts';
import type { FieldsPlan } from './flyfields.ts';
import { startHandOver, fadeHandOver } from './handover.ts';
import { dropAhead, stepAhead } from './flyahead.ts';
import { canFlyFields, dropFields, flyInFields, flyOutFields, settleFlyTail } from './flyfields.ts';
import { timeLevelChange } from './flyreport.ts';
import { smooth, travelMetres, TRAVEL_STEPS, zoomBetween } from './flypath.ts';

/** A rectangle of the screen, css px. */
export interface Free { x: number; y: number; w: number; h: number }
/** A held view: its centre (m) and zoom. */
interface Scene { x: number; y: number; zoom: number }

// the zoom the garage eases in to; s the ease takes (the view's centre and the ground it wants
// to show are the home scene's: world/levels/homes)
const GARAGE_ZOOM = 1.15, EASE_S = 0.7;
// where a hub with no vehicle keeps the (hidden) player car: on the public road, out of view
const HIDDEN = { x: 190, y: 70 };

let free: Free | null = null;
// the garage or the tyre rack holds the view (the home sounds duck: game/homesounds.ts)
let isGarageOn = false;

/** @returns true while a garage or tyre-rack screen holds the view */
export const isGarageHeld = (): boolean => isGarageOn;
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

/** @returns the home's view centre, m: the point the view centres on */
const pitchMiddle = () => ({ x: homeScene().view.x, y: homeScene().view.y });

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
  const ppm = basePpm(), { wantW, wantH, minZoom } = homeScene().view;
  return Math.max(minZoom ?? ZOOM_MIN, Math.min(1, area.w / (ppm * wantW), area.h / (ppm * wantH)));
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

// TYRE RACK: the metres kept clear around the rack's stacks, and the closest the view comes
const RACK_PAD_M = 2, RACK_ZOOM_MAX = 2;

/**
 * TYRE RACK (in the garage): eases the view to the whole rack and the parked cars - every stack
 * and car in view - in the free part of the screen, zooming out only as far as that needs.
 * @param sets how many sets the rack holds
 * @param area the part of the screen the panel leaves free
 * @param cars the corners of the parked cars, m
 */
export function frameRack(sets: number, area: Free, cars: { x: number; y: number }[]): void {
  isGarageOn = true;
  const points = [...homeRackSpots(Math.max(1, sets)).map((spot) => ({ x: spot[0], y: spot[1] })),
    ...cars], ppm = basePpm();
  const columns = points.map((spot) => spot.x), rows = points.map((spot) => spot.y);
  const west = Math.min(...columns) - RACK_PAD_M, east = Math.max(...columns) + RACK_PAD_M;
  const north = Math.min(...rows) - RACK_PAD_M, south = Math.max(...rows) + RACK_PAD_M;
  const zoom = Math.max(FLOOR_ZOOM, Math.min(RACK_ZOOM_MAX, area.w / (ppm * (east - west)),
    area.h / (ppm * (south - north))));
  ease(current ?? viewAt(game.car, GARAGE_ZOOM, { x: 0, y: 0, w: shared.renderer.W,
    h: shared.renderer.H }), viewAt({ x: (west + east) / 2, y: (north + south) / 2 }, zoom, area),
  () => undefined);
}

/** Eases the view back on the vehicle, as the garage holds it (the whole screen). */
export function focusCar(): void {
  isGarageOn = true;
  const car = game.car, screen = { x: 0, y: 0, w: shared.renderer.W, h: shared.renderer.H };
  ease(current ?? viewAt(car, GARAGE_ZOOM, screen), viewAt(car, GARAGE_ZOOM, screen),
    () => undefined);
}

/** Eases the view back out to the pitch (the garage was left). */
export function zoomBack(): void {
  isCloseUp = false;
  isGarageOn = false;
  if (!free) {
    stacksOut(false);
    return;
  }
  const area = free, car = game.car, screen = { x: 0, y: 0, w: shared.renderer.W,
    h: shared.renderer.H };
  // (?homegarage: the sets go back in the garage only once the camera is back)
  ease(viewAt(car, GARAGE_ZOOM, screen), viewAt(pitchMiddle(), fitZoom(area), area), () => {
    holdPitch(area);
    stacksOut(false);
  });
}

/**
 * After a change of scene (?homebuy VIEW and the way back): keeps the picture blurred and dimmed,
 * as the fly does, until the ground in the held view is painted (the fly's own tile preparation),
 * so nobody sees unpainted ground; then lets go and calls on.
 * @param done called when the ground is ready
 */
export function readyView(done: () => void): void {
  const view = current, prep = shared.renderer.flyPrep;
  if (!view || !prep) {
    done();
    return;
  }
  shared.canvas.style.filter = filterAt(1);
  readyViews([{ x: view.x, y: view.y, zoom: view.zoom }], PREP_CAP_MS, () => undefined, () => {
    prep.end();
    shared.canvas.style.filter = '';
    done();
  });
}

/**
 * ?houseplate: puts the house number on the plate of the scene on show (the plate is part of the
 * level from the start, with no digits: the number is the menu's, known when the home is shown).
 * @param number your race number, 0 for none
 */
export function setHousePlate(number: number): void {
  const plate = LEVEL.props?.find((prop) => prop.kind === 'houseplate');
  if (plate) plate.label = number > 0 ? String(number) : '';
}

/**
 * The hub is left (a launch, the main menu): the view follows the car again and the vehicle's
 * engine is let go.
 */
export function endHub(): void {
  isGarageOn = false;
  if (!shared.hub) return;
  shared.hub = false;
  isCloseUp = false;
  free = null;
  put(null);
  game.car.exhaustFloor = undefined;
  wearLook(game.car, null);
  releaseCar(game.car);
}

/**
 * Stands the player's vehicle on the pitch (engine off, held), or out of sight when none is shown.
 * @param shown whether a vehicle stands at home
 * @param reset puts the player car at a place (x, y, heading)
 */
export function standVehicle(shown: boolean,
  reset: (x: number, y: number, heading: number) => void): void {
  const mine = homeScene().stand;
  if (shown) {
    // (a rig's trailer lies behind it, west)
    reset(mine.noseX - game.car.spec.len / 2, mine.y, 0);
  } else reset(HIDDEN.x, HIDDEN.y, Math.PI / 2);
}


// THE FLY between the menu race and your home: the hub is another map, so the REAL game camera
// lifts off its view - zooms far out and speeds up northward (back to the menu: southward), the
// picture blurring - and flies on at one CRUISE speed. Real scenery (game/transit.ts: a strip
// photographed from the game itself) comes in behind a soft edge that travels at that same speed,
// so the level seems to run on into the countryside; it covers the screen while the level is
// swapped and built (it keeps moving on the compositor), then leaves the same way at the same speed
// while the new level, already moving at the cruise, comes in behind it; only then does the camera
// slow and come down onto the new level's held view, the blur clearing. One speed for the camera,
// the scenery and its edge; the same blur and scale for both. ?flyslow=N makes it N times slower.
const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const FLY_SLOW = Number(params.get('flyslow')) || 1;
// ms (at real speed): the lift-off (zooming out, speeding up to the cruise); the scenery's edge
// crossing the screen (in, and out again: its travel is the screen's height and the edge, at the
// cruise); the least time the scenery covers the screen; the landing (slowing from the cruise)
const LIFT_MS = 900, EDGE_MS = 700, MIN_COVER_MS = 250, LAND_MS = 1000;
// the share of the landing at which the home's pieces start to rock in
const ROCK_AT = 0.4;
// the peak: the zoom is this share of the smaller of the two views' zooms (the home's is already
// the camera's widest, so its peak is well under ZOOM_MIN: 0.3 x 0.38 = 0.114), never under
// FLOOR_ZOOM (the props are drawn live: MEASURED 9-15 ms at 0.10-0.11 on Spa, 25 at 0.07)
const PEAK_SHARE = 0.38, FLOOR_ZOOM = 0.1;
// at the peak the picture is blurred by BLUR_PX and dimmed to DIM (the scenery carries the same)
const BLUR_PX = 6, DIM = 0.82;

/** The lift on the camera now (one object, changed in place each frame). */
const lift = { x: 0, y: 0, zoom: 1 };
// the zoom at the swap (set by flyOut; the landing starts from it: no jump between the two)
let peakZoom = FLOOR_ZOOM;
// when the scenery covered the screen; this fly's cruise speed, css px / s at real speed
let coveredAt = 0, cruise = 1000;

/** @returns the zoom the camera has now (the lift taken off), from the renderer's px a metre */
const zoomNow = (): number => shared.renderer.PPM / basePpm();

/**
 * @returns the canvas's filter at a blur share 0..1 (the scenery layer takes the peak's)
 */
const filterAt = (blur: number): string => {
  if (blur <= 0) return '';
  return 'blur(' + Math.round(blur * BLUR_PX * 4) / 4 + 'px) brightness('
    + (1 - (1 - DIM) * blur).toFixed(3) + ')';
};

/** @returns the zoom a share of the way from a view's own zoom to the peak */
const zoomTo = (base: number, share: number): number =>
  zoomBetween(base, peakZoom, share);

/**
 * Puts the lift on the camera.
 * @param offsetM the camera's offset north (-) or south (+) of its view, m
 * @param zoom the zoom
 * @param blur the blur share 0..1
 * @param isLazy the landing on a new level: the level's overview is taken if it is painted, not
 *   painted here (its bands are painted while the old picture still covers it)
 */
function setLift(offsetM: number, zoom: number, blur: number, isLazy = false): void {
  lift.x = 0;
  lift.y = offsetM;
  lift.zoom = zoom;
  shared.renderer.setLift(lift, isLazy);
  shared.canvas.style.filter = filterAt(blur);
}

/** Takes the lift and the blur off. */
function clearLift(): void {
  shared.renderer.setLift(null);
  shared.canvas.style.filter = '';
}

// css px the scenery's edge is kept past the level's world edge (the camera follows the menu
// race's car, which moves on a little while lifting)
const EDGE_MARGIN_PX = 40;

/**
 * Where the level's world edge is on the screen, as the scenery's edge measures it (css px from
 * the side the scenery comes in at), so the scenery can start there and hide what lies beyond.
 * @param way +1 the scenery comes in at the top (the north edge), -1 at the bottom (the south)
 * @param centreY the view's centre, world m
 * @param ppm css px a metre now
 * @returns the edge's place (-Infinity when the world edge is far off the screen)
 */
function worldEdgePx(way: number, centreY: number, ppm: number): number {
  const height = shared.renderer.H;
  const screenY = (worldY: number) => (worldY - centreY) * ppm + height / 2;
  const place = way > 0 ? screenY(FY0) : height - screenY(FY1);
  return Number.isFinite(place) ? place + EDGE_MARGIN_PX : -Infinity;
}

/**
 * The camera lifts off the view it has (the menu race, or your home), speeds up to the cruise
 * and the scenery comes in behind its edge; then calls on (the screen is covered; the level swap
 * goes between this and flyIn).
 * @param way +1 flying to the home (north: the picture moves down), -1 back to the menu race
 * @param arrived called when the scenery covers the screen
 */
export function flyOut(way: number, arrived: () => void): void {
  settleFlyTail();
  if (canFlyFields()) {
    flyOutFields(fieldsPlan(way), () => timeLevelChange(arrived));
    return;
  }
  if (FIX.flylive) {
    flyOutLive(way, arrived);
    return;
  }
  // (the home's own zoom is known before it is built: the guess area's)
  const landing = way > 0 ? fitZoom(guessArea()) : Infinity;
  const base = zoomNow(), height = shared.renderer.H, feather = FEATHER * height;
  peakZoom = Math.max(FLOOR_ZOOM, PEAK_SHARE * Math.min(base, landing));
  cruise = (height + feather) / (EDGE_MS / 1000);
  warmTransit();
  const startY = shared.renderer.cam.y;
  let offset = 0, before = 0, isUp = false, edge = -Infinity;
  runClock((LIFT_MS + EDGE_MS) * FLY_SLOW, (share) => {
    const time = share * (LIFT_MS + EDGE_MS), lifting = Math.min(1, time / LIFT_MS);
    const zoom = zoomTo(base, smooth(lifting));
    // (the picture's speed on the screen grows to the cruise, then holds: metres by the zoom now)
    const speed = cruise * lifting * lifting;
    offset -= way * speed * ((time - before) / 1000) / (basePpm() * zoom);
    before = time;
    setLift(offset, zoom, smooth((lifting - 0.2) / 0.8));
    // the scenery's edge: at the cruise once the lift-off is done, and never behind the level's
    // own edge (a small level's edge comes into view while lifting: the scenery runs on from it)
    const cruiseEdge = time < LIFT_MS ? -Infinity : -feather + cruise * (time - LIFT_MS) / 1000;
    edge = Math.max(edge, cruiseEdge, worldEdgePx(way, startY + offset, basePpm() * zoom));
    if (edge <= -feather) return;
    if (!isUp) {
      isUp = true;
      startTransit({ way, speed: cruise, peakPpm: basePpm() * peakZoom, filter: filterAt(1) },
        FLY_SLOW);
    }
    setTransitEdge('in', edge, way);
  }, () => {
    coveredAt = performance.now();
    arrived();
  });
}

/**
 * The metres the camera travels from the scenery's departure to the landing: the edge's time at
 * the cruise, then the landing slowing to a stop as the zoom comes down.
 * @param base the new view's zoom
 * @param edgeMs ms at the cruise before the landing starts
 * @returns cumulative metres at each step of the move (TRAVEL_STEPS + 1 of them)
 */
function travelTable(base: number, edgeMs: number): number[] {
  return travelMetres({ cruise, cruiseMs: edgeMs, landMs: LAND_MS },
    (landing) => basePpm() * zoomTo(base, 1 - smooth(landing)));
}

/**
 * The new level is ready: the scenery leaves the way it was going at the cruise (after its least
 * time), the new level coming in behind its edge already moving; then the camera slows and comes
 * down on the new level's held view, the blur clearing.
 * @param way the same way flyOut was given
 * @param rock called with the ms from then at which the landing is a good way down (the menu
 *   pieces rock in)
 */
export function flyIn(way: number, rock: (delayMs: number) => void): void {
  // (?flyfields: false when the trip over the fields was broken off, or there was none)
  if (FIX.flyfields && flyInFields(rock, () => rock(flyInLive(way)))) return;
  rock(FIX.flylive ? flyInLive(way) : flyInBlurred(way));
}

/** @returns the zoom the fly over the fields goes up to, coming down on a view of a zoom */
const peakOver = (landing: number): number =>
  Math.max(FLOOR_ZOOM, PEAK_SHARE * Math.min(zoomNow(), landing));

/**
 * ?flyworld: a frame of the home is drawn: a piece of the next fly's first fields is painted if
 * there is time (game/flyahead.ts). Not over the menu race: that has no frame time to spare.
 * @param frameMs ms from the last frame to this one
 * @param workMs ms of it the game's own work took
 */
export function stepFlyAhead(frameMs: number, workMs: number): void {
  if (shared.mode !== 'menu' || !shared.hub || !canFlyFields()) {
    if (!shared.flyStep) dropAhead();
    return;
  }
  if (!current) return;
  stepAhead({ way: -1, size: shared.renderer.flyView.size(peakOver(Infinity)), lineX: current.x },
    frameMs, workMs);
}

/**
 * What the trip over the fields (game/flyfields.ts) needs of this level's view and the fly.
 * @param way +1 flying to the home, -1 back to the menu race
 * @returns the plan
 */
function fieldsPlan(way: number): FieldsPlan {
  const { W: width, H: height } = shared.renderer;
  const landing = way > 0 ? fitZoom(guessArea()) : Infinity;
  peakZoom = peakOver(landing);
  cruise = Math.max(height, Math.sqrt(width * height)) * LIVE_CRUISE;
  return { way, peakZoom, cruise, slow: FLY_SLOW, liftMs: LIFT_MS, landMs: LAND_MS,
    rockAt: ROCK_AT, climbViews: () => viewsAlong((share) => ({ offset: 0,
      zoom: zoomTo(zoomNow(), smooth(share * CLIMB_SHARE)) }), CLIMB_AHEAD_S),
    landViews: (place) => viewsAlong(place, CAR_AHEAD_S), zoomNow, basePpm,
    view: () => current ?? { x: game.car.x, y: game.car.y } };
}

/** The fly in behind the scenery's edge (?flylive off), as flyIn. */
function flyInBlurred(way: number): number {
  const base = zoomNow(), table = travelTable(base, EDGE_MS), total = table[TRAVEL_STEPS];
  const feather = FEATHER * shared.renderer.H, whole = EDGE_MS + LAND_MS;
  let isDown = false;
  const place = (share: number) => {
    const time = share * whole, landing = Math.max(0, (time - EDGE_MS) / LAND_MS);
    const done = table[Math.min(TRAVEL_STEPS, Math.round(share * TRAVEL_STEPS))];
    setLift(way * (total - done), zoomTo(base, 1 - smooth(landing)),
      1 - smooth((landing - 0.05) / 0.75));
    if (time < EDGE_MS) setTransitEdge('out', -feather + cruise * time / 1000, way);
    else if (!isDown) {
      isDown = true;
      endTransit();
    }
  };
  // (the first frame is placed now, before the new level is drawn once, under the scenery)
  place(0);
  const wait = Math.max(0, MIN_COVER_MS * FLY_SLOW - (performance.now() - coveredAt));
  setTimeout(() => runClock(whole * FLY_SLOW, place, () => {
    if (!isDown) endTransit();
    clearLift();
  }), wait);
  return wait + (EDGE_MS + ROCK_AT * LAND_MS) * FLY_SLOW;
}

// THE LIVE FLY (?flylive; game/handover.ts): the cruise at the peak, screen heights a second (the
// speed the hand-over's picture glides on at)
const LIVE_CRUISE = 0.9;
/**
 * Whether any side of the level's world edge is on the screen (the live fly hands over before it).
 * @param centre the view's centre, world m
 * @param ppm css px a metre now
 * @returns true when an edge shows
 */
function isWorldEdgeShown(centre: { x: number; y: number }, ppm: number): boolean {
  const halfW = shared.renderer.W / 2 / ppm, halfH = shared.renderer.H / 2 / ppm;
  return centre.x - halfW < FX0 || centre.x + halfW > FX1 || centre.y - halfH < FY0
    || centre.y + halfH > FY1;
}

/**
 * THE LIVE FLY's lift-off: the camera climbs and speeds up over the live level (no blur, no
 * scenery picture); at the top - or sooner, before the level's world edge comes into view - the
 * screen as it is is handed over to a gliding picture of itself, and the level changes under it.
 * @param way +1 flying to the home (north: the picture moves down), -1 back to the menu race
 * @param arrived called at the hand-over (the level is changed in it)
 */
function flyOutLive(way: number, arrived: () => void): void {
  const landing = way > 0 ? fitZoom(guessArea()) : Infinity;
  const base = zoomNow(), height = shared.renderer.H;
  peakZoom = Math.max(FLOOR_ZOOM, PEAK_SHARE * Math.min(base, landing));
  cruise = height * LIVE_CRUISE;
  const startY = shared.renderer.cam.y;
  let offset = 0, before = 0, speed = 0, isAtEdge = false;
  const climb = () => runClock(LIFT_MS * FLY_SLOW, (share) => {
    const time = share * LIFT_MS, zoom = zoomTo(base, smooth(share));
    speed = cruise * share * share;
    offset -= way * speed * ((time - before) / 1000) / (basePpm() * zoom);
    before = time;
    setLift(offset, zoom, 0);
    isAtEdge = isWorldEdgeShown({ x: shared.renderer.cam.x, y: startY + offset },
      basePpm() * zoom);
  }, () => {
    shared.renderer.flyPrep.end();
    startHandOver(shared.canvas, { way, speed }, FLY_SLOW);
    arrived();
  }, () => !isAtEdge);
  // (the zooms down to the tiles' hand-over are over tiles: those of the coarser steps are
  // painted first, over where the camera is - it has moved a few metres by then)
  const climbAt = (share: number) => ({ offset: 0,
    zoom: zoomTo(base, smooth(share * CLIMB_SHARE)) });
  const views = viewsAlong(climbAt, CLIMB_AHEAD_S);
  readyViews(views, CLIMB_PREP_CAP_MS, () => undefined, climb);
}

// THE LIVE FLY's landing is readied before it starts (the level's overview painted, the tiles of
// its views painted and uploaded) while the hand-over's picture still glides over it: ms of work
// in a frame, and the longest the picture is held for it past its glide (the fly's own length is
// the glide's: handover.ts GLIDE_MS)
const PREP_SLICE_MS = 30, PREP_CAP_MS = 3000, PREP_ESTIMATE_MS = 600;
// the views of the landing planned for its tiles: samples along the way down, and the seconds
// ahead the moving camera car may be by then (the prep's wait, then the landing)
const LAND_SAMPLES = 12, CAR_AHEAD_S = [0.4, 1.0, 1.8];
// the climb: the share of its way (by the lift's easing) the views are planned for - the zoom is
// under the tiles' hand-over by then - the seconds ahead the car may be, and the longest it is
// waited for
const CLIMB_SHARE = 0.6, CLIMB_AHEAD_S = [0.1, 0.4, 0.8], CLIMB_PREP_CAP_MS = 1000;
// s of the camera's look ahead of a moving car (render/camera.ts followCar: 0.35 s x the zoom)
const LEAD_S = 0.35;

/**
 * Readies the ground of a fly's views before the camera reaches them: their tiles painted and
 * uploaded and the level's overview painted, a slice at a time from timers, not frames (the old
 * level's picture glides on the compositor meanwhile, so the page may be busy), until it is done
 * or the cap; then calls on.
 * @param views the views (centre, m; zoom)
 * @param capMs the longest the readying may take (at the fly's real speed), ms
 * @param each called each frame before its slice (the lift is held in place)
 * @param then called when the readying is over
 */
function readyViews(views: { x: number; y: number; zoom: number }[], capMs: number,
  each: () => void, then: () => void): void {
  const began = performance.now(), prep = shared.renderer.flyPrep;
  prep.begin(views);
  const step = () => {
    each();
    const isLeft = prep.step(PREP_SLICE_MS);
    if (isLeft && performance.now() - began < capMs * FLY_SLOW) {
      setTimeout(step, 0);
      return;
    }
    prep.finish(performance.now() - began, isLeft);
    then();
  };
  step();
}

/**
 * The views a fly's camera passes, for planning their tiles: over the held view of the home, or
 * round where the menu race's car will be.
 * @param place the camera at each share of the way (centre offset north, zoom)
 * @param ahead the seconds ahead of now the moving car may be by then
 * @returns the views (centre, m; zoom)
 */
function viewsAlong(place: (share: number) => { offset: number; zoom: number },
  ahead: number[]) {
  const views: { x: number; y: number; zoom: number }[] = [];
  const car = game.car, held = current;
  for (let sample = 0; sample <= LAND_SAMPLES; sample++) {
    const { offset, zoom } = place(sample / LAND_SAMPLES);
    for (const seconds of held ? [0] : ahead) {
      views.push(held ? { x: held.x, y: held.y + offset, zoom }
        : { x: car.x + car.vx * (seconds + LEAD_S * zoom), y: car.y + car.vy * (seconds
          + LEAD_S * zoom) + offset, zoom });
    }
  }
  return views;
}

/**
 * THE LIVE FLY's landing: the camera is put at the peak over the new level, moving at the cruise;
 * the new level's overview and the tiles of the landing's views are painted while the hand-over's
 * picture still glides over it; then the picture fades into the new level and the camera slows
 * and comes down on its held view.
 * @param way the same way flyOut was given
 * @returns the ms from now at which the landing is a good way down (the menu pieces rock in)
 */
function flyInLive(way: number): number {
  const base = zoomNow(), table = travelTable(base, 0), total = table[TRAVEL_STEPS];
  // (the zoom comes down to the camera's OWN zoom as it is each frame - read between frames,
  // without the lift - so the landing meets a live camera that is still moving, e.g. the menu
  // race's car pulling away from the grid, with no jump when the lift lets go)
  const pathAt = (share: number) => ({
    offset: way * (total - table[Math.min(TRAVEL_STEPS, Math.round(share * TRAVEL_STEPS))]),
    zoom: zoomTo(zoomNow(), 1 - smooth(share)) });
  const place = (share: number) => {
    const { offset, zoom } = pathAt(share);
    setLift(offset, zoom, 0, true);
  };
  place(0);
  const land = () => {
    fadeHandOver(FLY_SLOW);
    dropFields(FLY_SLOW);
    runClock(LAND_MS * FLY_SLOW, place, () => {
      shared.renderer.flyPrep.end();
      clearLift();
    });
  };
  // (two frames of the new level drawn under the picture, then its landing readied a slice a
  // frame, then the picture fades and the landing runs)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    readyViews(viewsAlong(pathAt, CAR_AHEAD_S), PREP_CAP_MS, () => place(0), land);
  }));
  return (PREP_ESTIMATE_MS + ROCK_AT * LAND_MS + 50) * FLY_SLOW;
}
