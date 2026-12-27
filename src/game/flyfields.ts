// game/flyfields.ts - THE STORY FLY OVER ENDLESS FIELDS (?flyfields, needs ?flylive;
// docs/specs/story-fly.md): the camera climbs off the live level and flies straight on until only
// countryside is on the screen; there the layer of strips (game/fieldlayer.ts: the same land,
// painted by the game) carries the motion on while the level changes under it, for as long as that
// takes; the land flown over and the land round the new level are one (world/countryside.ts
// frames), joined at a line between two rows of fields; past that line the live camera takes over
// at the same place and speed, crosses to the view and comes down on it.
//
// The trip is measured in METRES along its straight way. All its work (sheets of ground, strips,
// the new level's tiles) is done in timers between the frames: a little a frame while the game is
// drawn live, flat out while the layer covers it.
import { FIX } from '../core/fixes.ts';
import { DAYLIGHT } from '../world/daylight.ts';
import { WEATHER } from '../world/weather.ts';
import { FY0, FY1 } from '../world/bounds.ts';
import { LEVEL } from '../world/state.ts';
import { BIOME_GONE_M, giveFrame, isCountryOn, joinedLand, landNow, linesFrom, movedLand }
  from '../world/countryside.ts';
import { createFieldLayer } from './fieldlayer.ts';
import { createFieldPath, VIEW_WIDE } from './fieldpath.ts';
import { climbLeg, denseZone, shareAtZoom } from './flydense.ts';
import { applySky, homeSky, moveSky, readSky } from './flysky.ts';
import { smooth, travelMetres, TRAVEL_STEPS, zoomBetween } from './flypath.ts';
import { game, shared } from './state.ts';
import type { Land, LandLine } from '../world/countryside.ts';
import type { RenderGame } from '../render/types.ts';
import type { StripSize } from '../render/flyview.ts';
import type { FieldLayer } from './fieldlayer.ts';
import type { FieldPath } from './fieldpath.ts';
import type { DenseLeg, DenseLook } from './flydense.ts';
import type { SkyTrip } from './flysky.ts';

// strips past the one on the screen before the level is changed: at least so many, and so many s of
// flight (a turned phone's strips are short); and those kept while the level is readied
const STRIPS_AHEAD = 4, STRIPS_AHEAD_S = 4, STRIPS_KEPT = 2;
// screens of ground sheets kept ahead of the live camera, and those the climb starts with
const SHEETS_AHEAD = 2;
// ms of work: between two live frames, under the layer; the longest the climb waits for its tiles
const LIVE_SLICE_MS = 6, COVER_SLICE_MS = 30, CLIMB_CAP_MS = 1000;
// the longest the cruise waits for its strips (a slow device), then the level is changed plainly
const CRUISE_CAP_MS = 8000;
// s ahead of now the follow camera's place is guessed for the climb's line
const LINE_AHEAD_S = 0.8;
// ms the new level's light comes in over the same fields, and the least of it when the join is near
// (it is over before the join shows: past it the old strips have other fields); a trip broken off
// fades away in
const LOOK_FADE_MS = 700, LOOK_FADE_LEAST_MS = 250, DROP_FADE_MS = 380;
// s from the join being laid to that fade, as reckoned for the join's place
const LOOK_WAIT_S = 0.3;
// s of flight before the first strip in the new level's light; s of the old strips that must be
// left for the landing to be readied before more strips are painted
const LOOK_AHEAD_S = 0.4, READY_SPARE_S = 1.8;
// m: past a floor's edge the land is whole (hedges, crowns, the floor's edge band)
const CLEAR_M = 20, JOIN_CLEAR_M = 150;
// m from a level the fields are painted at while neither level is near, and how far along the
// land the new level lies (its own fields: other rows than those flown over)
const STUDIO_M = 25000, FURTHER_M = 8000;
// lattice lines looked at on each side for the join
const JOIN_LINES = 12;
// s the live camera takes to slow when the ground ahead of it is not painted yet
const HOLD_S = 0.5;
// screens of strips past the place the live camera takes over at (the layer must not slow there;
// more than STRIPS_KEPT with the half screen under the camera, or the new look never comes in)
const TAKE_OVER_ROOM = 2;
const FRAME_MAX_MS = 100;
// ?flysharp: the longest step of the trip's clock (ms): only a pause (the page hidden) is cut, a
// slow frame moves the camera as far as the time it took
const PAUSE_MAX_MS = 1000;
// ?flysharp: ms the denser sheet takes to fade off the live ground after the tiles take over, and
// the share of the level's own zoom the denser sheet is kept ready up to (its last frame)
const VEIL_MS = 500, VEIL_TOP_SHARE = 1.02, VEIL_TAP_MS = 100;
// m added round the home's view for the cover field's chunks made ahead of the landing
const HOME_WARM_MARGIN_M = 12;
// ?flysharp: the denser sheet serves from the tiles' hand-over zoom down to this zoom (the stretch
// of the sheets there is at most 1.5 x); the memory it may take (MB); m added round its ground for
// a camera that is only predicted
const DENSE_FROM_ZOOM = 0.19, DENSE_MOST_MB = 14, DENSE_MARGIN_M = 10;
// steps the climb's metres are summed over for the denser sheet's place
const CLIMB_METRE_STEPS = 24;
// the zoom under which the ground drawn is the sheets (render/camera.ts FLY_HANDOVER)
const SHEETS_FROM_ZOOM = 0.28;

/** A view: its centre, m. */
interface Spot { x: number; y: number }
/** The camera over a share of the climb or the landing: m south of the view, the zoom. */
type PathPlace = (share: number) => { offset: number; zoom: number };

/** What the trip takes from the fly (game/hubscene.ts). */
export interface FieldsPlan {
  way: number;
  peakZoom: number;
  /** css px / s at real speed */
  cruise: number;
  slow: number;
  liftMs: number;
  landMs: number;
  /** the share of the landing at which the menu's pieces rock in */
  rockAt: number;
  /** the views of the climb and the landing whose tiles are readied */
  climbViews: () => (Spot & { zoom: number })[];
  landViews: (place: PathPlace) => (Spot & { zoom: number })[];
  zoomNow: () => number;
  basePpm: () => number;
  /** the level's own view now */
  view: () => Spot;
}

type Phase = 'ready' | 'climb' | 'cruise' | 'leaving' | 'look' | 'joining' | 'over' | 'landing';

/** A trip under way. */
interface Trip {
  plan: FieldsPlan;
  size: StripSize;
  path: FieldPath;
  layer: FieldLayer;
  phase: Phase;
  arrived: () => void;
  rock: ((delayMs: number) => void) | null;
  /** fly on without the fields (a turned screen, no countryside, no GPU) */
  plain: (() => void) | null;
  /** m / s on the wall clock at the peak */
  speed: number;
  /** m along the trip (live phases); ms: the last frame, the cruise's start, the phase so far */
  metres: number;
  lastMs: number;
  cruiseAt: number;
  phaseMs: number;
  /** the climb's middle of the follow camera */
  from: Spot;
  /** the first strip, and the next one to be painted */
  firstStrip: number;
  nextStrip: number;
  landFrom: Land;
  /** the level flown to: its view, the metres there; the metres the live camera takes over at */
  home: Spot;
  homeMetres: number;
  takeOver: number;
  landing: number[];
  /** the trip's line is laid (once the climb's tiles are ready: the car drives on till then) */
  isAimed: boolean;
  isPrepLeft: boolean;
  /** which leg the denser sheet was started for ('' none yet) */
  denseKind: '' | 'climb' | 'landing';
  /** ?flysharp: when the landing's zoom reached the tiles' hand-over (ms into the phase), or -1 */
  veilFromMs: number;
  /** ?flysharp: a tap in the veil's tail: when (ms into the phase) and how much veil was left */
  tapMs: number;
  tapVeil: number;
  /** ?flysharp, the way to the home: the sky left and the home's (null: not moved) */
  sky: SkyTrip | null;
  /** m along the trip the old look's strips reach; the land flown over is joined to the level's */
  oldReach: number;
  /** m along the trip where the two lands meet */
  joinAt: number;
  isJoined: boolean;
  isPumping: boolean;
  isBroken: boolean;
  isUncovering: boolean;
  /** the level is being changed, or was */
  isLeft: boolean;
}
let trip: Trip | null = null;
const isLive = (one: Trip): boolean => !shared.flyCovers && !one.isBroken;

/** @returns true when the trip can go over the fields (the level now has countryside) */
export const canFlyFields = (): boolean => FIX.flyfields && isCountryOn()
  && shared.renderer.flyView.canPaint() && !trip;

const setPhase = (one: Trip, phase: Phase): void => {
  one.phase = phase;
  one.phaseMs = 0;
  shared.renderer.flyView.stats.phase = phase;
};

/**
 * Starts the trip: the climb is readied, then flown.
 * @param plan the fly
 * @param arrived called when the fields cover the screen (the level is changed in it)
 */
export function flyOutFields(plan: FieldsPlan, arrived: () => void): void {
  const { renderer } = shared, { flyView } = renderer, from = { x: 0, y: 0 };
  const size = flyView.size(plan.peakZoom);
  const speed = plan.cruise / size.cssPerM / plan.slow;
  const path = createFieldPath(flyView, size, plan.way);
  trip = { plan, size, path, arrived, speed, from, firstStrip: 0, nextStrip: 0,
    isAimed: false,
    layer: createFieldLayer({ size, way: plan.way, speed, isSharp: FIX.flysharp }, flyView),
    phase: 'ready', cruiseAt: 0, rock: null,
    plain: null, metres: 0, lastMs: performance.now(), phaseMs: 0, landFrom: landNow()!,
    home: from, homeMetres: Infinity, takeOver: Infinity, landing: [], isPrepLeft: true,
    denseKind: '', veilFromMs: -1, tapMs: -1, tapVeil: 0, sky: null,
    oldReach: 0, joinAt: Infinity, isJoined: false,
    isPumping: false, isBroken: false, isUncovering: false, isLeft: false };
  Object.assign(flyView.stats, { way: plan.way, trips: flyView.stats.trips + 1, stripMs: 0,
    stripsPainted: 0, sheetMs: 0, waits: 0, slowed: 0, lateLooks: 0, mostStripMb: 0, mostSheetMb: 0,
    sideSlackM: Infinity, denseMb: 0, denseDraws: 0, denseMissed: 0, denseSkipped: 0,
    phase: 'ready' });
  const home = plan.way > 0 ? homeSky() : null;
  if (home) trip.sky = { from: readSky(), to: home, setAt: 0, isHome: false };
  renderer.flyPrep.begin(plan.climbViews(), false);
  addEventListener('resize', noteTurn);
  document.addEventListener('visibilitychange', noteHidden);
  shared.flyStep = step;
}

/** Lays the trip's line from where the level's own view will be half way up the climb. */
function aim(one: Trip): void {
  const { path, size, plan, from } = one, { cam } = shared.renderer, { car } = game;
  Object.assign(from, shared.hub ? plan.view()
    : { x: cam.x + car.vx * LINE_AHEAD_S, y: cam.y + car.vy * LINE_AHEAD_S });
  path.enter({ x: from.x, y0: from.y, land: null, viewY: from.y });
  // the first strip that has nothing of the level's floor in it
  const exit = path.metresAt(plan.way > 0 ? FY0 - CLEAR_M : FY1 + CLEAR_M);
  one.firstStrip = one.nextStrip = Math.ceil(exit / size.stepM + 0.5);
  one.isAimed = true;
}

/**
 * The new level is up: the trip goes on over the same land in its light, and lands on it.
 * @param rock called when the landing starts, with the ms to the menu pieces' rocking in
 * @param plain lands without the fields (the trip had to be broken off)
 * @returns false when there is no trip to go on with (the caller lands)
 */
export function flyInFields(rock: (delayMs: number) => void, plain: () => void): boolean {
  const one = trip;
  if (!one) return false;
  one.rock = rock;
  one.plain = plain;
  if (one.sky) applySky(one.sky.to, true);
  shared.flyHold = true;
  if (one.isBroken || !isCountryOn() || !shared.renderer.flyView.canPaint()) {
    breakOff(one);
    return true;
  }
  const { path, size, plan } = one, { way } = plan, view = plan.view(), leg = path.leg();
  // (moved by whole art pixels: the fields of the two looks lie exactly over each other)
  const whole = (metres: number) => Math.round(metres * size.artPerM) / size.artPerM;
  const x = leg.x + whole(view.x - leg.x), dy = whole(-way * STUDIO_M);
  one.home = { x, y: view.y };
  const studio = movedLand(one.landFrom, x - leg.x, dy);
  giveFrame(LEVEL.id, { seed: studio.seed, offX: studio.offX,
    offY: one.landFrom.offY - way * FURTHER_M });
  path.enter({ x, y0: leg.y0 + dy, land: studio, viewY: null });
  // the first strip of the new look: a little ahead, but before the end of the strips in hand
  const { layer } = one, ahead = layer.placeNow() + one.speed * LOOK_AHEAD_S;
  one.oldReach = layer.reach();
  const atMost = Math.floor((one.oldReach - size.highM / 2) / size.stepM + 0.5);
  one.firstStrip = one.nextStrip = Math.min(atMost, Math.ceil(ahead / size.stepM));
  layer.beginLook();
  setPhase(one, 'look');
  pump(one);
  return true;
}

/**
 * The fields still over the screen after a broken trip fade away (the plain landing starts).
 * @param slow the fly's slow-down
 */
export function dropFields(slow: number): void {
  if (!trip) return;
  trip.layer.end(DROP_FADE_MS * slow);
  finish();
}

/** The trip is over: everything it held is let go. */
function finish(): void {
  trip = null;
  shared.flyStep = null;
  shared.flyCovers = shared.flyHold = false;
  shared.renderer.flyView.stats.phase = '';
  removeEventListener('resize', noteTurn);
  document.removeEventListener('visibilitychange', noteHidden);
  document.removeEventListener('pointerdown', noteTailTap, true);
}

/** A tap while the veil is fading (the home is up): the veil goes in a moment. */
function noteTailTap(): void {
  const one = trip;
  if (!one || one.tapMs >= 0) return;
  one.tapVeil = veilAt(one, SHEETS_FROM_ZOOM);
  one.tapMs = one.phaseMs;
}

/**
 * The trip's tail is ended at once: a new fly is starting (hubscene.ts flyOut), or the level is
 * going to change, while the veil of a landing still fades.
 */
export function settleFlyTail(): void {
  const one = trip;
  if (!one || one.phase !== 'landing' || one.phaseMs < one.plan.landMs * one.plan.slow) return;
  shared.renderer.flyPrep.end();
  shared.renderer.setLift(null);
  one.path.enter(one.path.leg());
  finish();
}

/** The trip cannot go on over the fields: the level is changed at once, or landed on plainly. */
function breakOff(one: Trip): void {
  const { plain } = one;
  one.isBroken = true;
  one.path.enter(one.path.leg());
  shared.renderer.flyView.stats.dropped++;
  shared.flyCovers = shared.flyHold = false;
  shared.flyStep = null;
  shared.renderer.setLift(null);
  if (plain) plain();
  else leave(one);
}

/** The level is changed now (once a trip). */
function leave(one: Trip): void {
  if (one.isLeft) return;
  one.isLeft = true;
  setPhase(one, 'leaving');
  setTimeout(one.arrived, 0);
}

/** The screen has turned: the strips and sheets are of the old shape. */
function noteTurn(): void {
  const one = trip;
  if (!one || one.isBroken) return;
  // (after the renderer's own resize)
  setTimeout(() => {
    const { W: width, H: height } = shared.renderer, { size } = one;
    if (trip !== one || (width === size.cssWide
      && Math.abs(height - size.highM * size.cssPerM) < 2)) return;
    one.layer.cover();
    if (one.phase === 'landing') return;
    breakOff(one);
  }, 0);
}

/** The page went to the background, or came back: the fields stand still meanwhile. */
function noteHidden(): void {
  trip?.layer.setPaused(document.hidden);
}

/**
 * One frame of the trip, before the game is drawn (game/loop.ts).
 * @param now the frame's time, ms
 */
function step(now: number): void {
  const one = trip;
  if (!one) return;
  const dt = Math.min(FIX.flysharp ? PAUSE_MAX_MS : FRAME_MAX_MS, Math.max(0, now - one.lastMs));
  one.lastMs = now;
  one.phaseMs += dt;
  if (one.phase === 'ready') stepReady(one);
  else if (one.phase === 'climb') stepClimb(one, dt);
  else if (one.phase === 'cruise') stepCruise(one, dt);
  else if (one.phase === 'over') stepOver(one, dt);
  else if (one.phase === 'landing') stepLanding(one);
  else stepCovered(one, dt);
  if (trip !== one) return;
  stepSky(one);
  note(one);
  if (!shared.flyCovers) one.path.dropBehind(one.metres);
  pumpSoon(one);
}

/**
 * ?flysharp, the way to the home: the weather moves from the level left to the home's by the
 * trip's progress (all of it by the earliest metres the level can be changed at), and is the
 * home's from then on.
 * @param one the trip
 */
function stepSky(one: Trip): void {
  // (after the level is changed the home's own weather goes on from the sky it was given)
  if (!one.sky || (one.isLeft && one.phase !== 'leaving')) return;
  const end = one.isAimed ? coveredFrom(one, one.firstStrip) : Infinity;
  const metres = one.phase === 'ready' ? 0 : one.metres;
  moveSky(one.sky, smooth(Math.min(1, metres / end)), performance.now());
}

/** Writes where the camera is, for the tools. */
function note(one: Trip): void {
  const { stats } = shared.renderer.flyView, isCovered = !!shared.flyCovers;
  const metres = isCovered || one.isUncovering ? one.layer.placeNow() : one.metres;
  const place = one.path.placeAt(metres);
  Object.assign(stats, { metres, x: place.x, y: place.y, ppm: one.size.cssPerM, isCovered });
}

/** Between the tap and the climb: the race goes on, the climb's ground is painted. */
function stepReady(one: Trip): void {
  if (one.isPrepLeft && one.phaseMs < CLIMB_CAP_MS * one.plan.slow) return;
  if (!one.isAimed) aim(one);
  if (!one.path.isWhole(0) || !one.path.isWhole(1)) return;
  setPhase(one, 'climb');
  stepClimb(one, 0);
}

/** @returns the metres the live camera moves in a frame: less when the ground ahead is short */
function liveMetres(one: Trip, wanted: number, dt: number): number {
  const { path, size } = one;
  let index = Math.floor(one.metres / size.stepM + 0.5);
  while (path.isWhole(index)) index++;
  const room = Math.max(0, (index - 0.5) * size.stepM - size.highM / 2 - one.metres);
  const most = room / HOLD_S * dt / 1000 / one.plan.slow;
  if (most < wanted) shared.renderer.flyView.stats.waits++;
  return Math.min(wanted, most);
}

/** The climb: from the level's own moving view onto the trip's line, up to the peak and cruise. */
function stepClimb(one: Trip, dt: number): void {
  const { plan, from } = one, share = Math.min(1, one.phaseMs / (plan.liftMs * plan.slow));
  const zoom = zoomBetween(plan.zoomNow(), plan.peakZoom, smooth(share));
  one.metres += plan.cruise * share * share / plan.slow * (dt / 1000) / (plan.basePpm() * zoom);
  const left = 1 - smooth(share);
  const look = denseLook(one, zoom, { x: from.x + (plan.view().x - from.x) * left,
    y: from.y + (plan.view().y - from.y) * left - plan.way * one.metres });
  if (FIX.flysharp && zoom < DENSE_FROM_ZOOM) one.path.dense.drop();
  shared.renderer.flyView.hold({ ...from, zoom }, one.path.ground(look),
    { shareX: left, shareY: left, south: -plan.way * one.metres });
  noteSlack(from, left, zoom, one);
  if (share < 1) return;
  shared.renderer.flyPrep.end();
  one.cruiseAt = one.lastMs;
  setPhase(one, 'cruise');
}

/** Notes the least ground painted past the screen's side near a level's own view (the tools). */
function noteSlack(line: Spot, share: number, zoom: number, one: Trip): void {
  const { stats } = shared.renderer.flyView, aside = Math.abs(one.plan.view().x - line.x) * share;
  if (zoom >= SHEETS_FROM_ZOOM) return;
  const half = shared.renderer.W / 2 / (one.plan.basePpm() * zoom);
  stats.sideSlackM = Math.min(stats.sideSlackM, one.size.wideM * VIEW_WIDE / 2 - half - aside);
}

/** Puts the live camera on the trip's line at the peak. */
function holdCruise(one: Trip): void {
  shared.renderer.flyView.hold({ ...one.path.placeAt(one.metres), zoom: one.plan.peakZoom },
    one.path.ground(), { shareX: 0, shareY: 0, south: 0 });
}

/** @returns how many strips are kept in hand past the one on the screen */
const stripsAhead = ({ speed, plan, size }: Trip): number =>
  Math.max(STRIPS_AHEAD, Math.ceil(STRIPS_AHEAD_S * speed * plan.slow / size.stepM));

/** @returns the metres at which strips from an index on cover the whole screen */
const coveredFrom = (one: Trip, index: number): number =>
  (index - 0.5) * one.size.stepM + one.size.highM / 2;

/** Live over the level's land at the peak, until its floor is past and the strips are in hand. */
function stepCruise(one: Trip, dt: number): void {
  one.metres += liveMetres(one, one.speed * dt / 1000, dt);
  holdCruise(one);
  if (one.lastMs - one.cruiseAt > CRUISE_CAP_MS * one.plan.slow) return void breakOff(one);
  const inHand = one.nextStrip - Math.floor(one.metres / one.size.stepM + 0.5);
  if (one.metres < coveredFrom(one, one.firstStrip) || inHand <= stripsAhead(one)) return;
  one.layer.start(one.metres);
  shared.flyCovers = shared.flyHold = true;
  setPhase(one, 'leaving');
  // (the fields are on the screen and moving before the page is busy with the level)
  requestAnimationFrame(() => leave(one));
}

/** The layer covers the screen: the rain on it, the new look, the change back to live. */
function stepCovered(one: Trip, dt: number): void {
  const { layer } = one;
  layer.drawRain(dt / 1000, { rain: WEATHER.rain, snow: WEATHER.snow,
    darkness: DAYLIGHT.darkness });
  if (one.isUncovering) {
    // (the live game has drawn the same place under the fields: they go)
    one.metres = layer.placeNow();
    one.isUncovering = false;
    layer.end(0);
    setPhase(one, 'over');
    stepOver(one, 0);
    return;
  }
  const place = layer.placeNow();
  if (one.phase === 'look' && place >= coveredFrom(one, one.firstStrip)
    && one.nextStrip - place / one.size.stepM > STRIPS_KEPT) {
    layer.showLook(lookFadeMs(one, place));
    setPhase(one, 'joining');
  }
  if (one.phase !== 'joining' || layer.isFading() || place < one.takeOver
    || !isGroundAhead(one, place)) return;
  one.metres = place;
  one.isUncovering = true;
  shared.flyCovers = false;
  // (from here on the land is the level's own: the same fields)
  holdCruise(one);
}

/** @returns ms for the new look to come in: over before the join is on the screen */
function lookFadeMs(one: Trip, place: number): number {
  const left = (one.joinAt - one.size.highM / 2 - place) / one.speed * 1000, { slow } = one.plan;
  if (left < LOOK_FADE_LEAST_MS * slow) shared.renderer.flyView.stats.lateLooks++;
  return Math.max(LOOK_FADE_LEAST_MS * slow, Math.min(LOOK_FADE_MS * slow, left));
}

/** @returns true when the ground sheets the live camera needs from a place on are painted */
function isGroundAhead(one: Trip, metres: number): boolean {
  const index = Math.floor(metres / one.size.stepM + 0.5);
  for (let ahead = 0; ahead <= SHEETS_AHEAD; ahead++) {
    if (!one.path.isWhole(index + ahead)) return false;
  }
  return true;
}

/** Live again over the new level's land, on to where the landing starts. */
function stepOver(one: Trip, dt: number): void {
  const start = one.homeMetres - one.landing[TRAVEL_STEPS];
  one.metres = Math.min(start, one.metres + liveMetres(one, one.speed * dt / 1000, dt));
  holdCruise(one);
  if (one.metres < start) return;
  const { plan } = one;
  setPhase(one, 'landing');
  shared.flyHold = false;
  one.rock!(plan.rockAt * plan.landMs * plan.slow);
}

/** @returns the camera at a share of the landing: m south of the view, the zoom */
function landingPlace(one: Trip, share: number): { offset: number; zoom: number } {
  const { landing, plan } = one;
  const index = Math.min(1, share) * TRAVEL_STEPS;
  const low = Math.min(TRAVEL_STEPS - 1, Math.floor(index));
  const done = landing[low] + (landing[low + 1] - landing[low]) * (index - low);
  return { offset: plan.way * (landing[TRAVEL_STEPS] - done),
    zoom: zoomBetween(plan.zoomNow(), plan.peakZoom, 1 - smooth(share)) };
}

/** The landing: the camera slows and comes down onto the level's own (moving) view. */
function stepLanding(one: Trip): void {
  const share = Math.min(1, one.phaseMs / (one.plan.landMs * one.plan.slow));
  const { offset, zoom } = landingPlace(one, share), taken = smooth(share);
  one.metres = one.homeMetres - Math.abs(offset);
  // (?flysharp: the denser sheet stays up past the landing's end while the veil fades)
  const look = denseLook(one, zoom, { x: one.home.x, y: one.home.y + offset },
    Math.max(SHEETS_FROM_ZOOM, one.plan.zoomNow() * VEIL_TOP_SHARE));
  const sheet = one.path.ground(look);
  const veil = one.path.dense.wasUsed() ? veilAt(one, zoom) : 0;
  shared.renderer.flyView.stats.veil = veil;
  if (share >= 1 && veil > 0 && one.tapMs < 0) {
    document.addEventListener('pointerdown', noteTailTap, { capture: true, once: true });
  }
  if (share >= 1 && veil <= 0) {
    shared.renderer.flyPrep.end();
    shared.renderer.setLift(null);
    one.path.enter(one.path.leg());
    finish();
    return;
  }
  shared.renderer.flyView.hold({ ...one.home, zoom }, sheet,
    { shareX: taken, shareY: taken, south: offset }, veil);
  noteSlack(one.home, taken, zoom, one);
}

/** Lets the trip's work run between this frame and the next. */
function pumpSoon(one: Trip): void {
  if (one.isPumping || one.isBroken) return;
  one.isPumping = true;
  setTimeout(() => {
    one.isPumping = false;
    if (trip === one && !one.isBroken) pump(one);
  }, 0);
}

/** Works for a slice; under the layer again at once while there is more to do. */
function pump(one: Trip): void {
  if (!shared.renderer.flyView.canPaint()) {
    breakOff(one);
    return;
  }
  const until = performance.now() + (isLive(one) ? LIVE_SLICE_MS : COVER_SLICE_MS);
  let isMore = work(one);
  while (isMore && performance.now() < until) isMore = work(one);
  if (isMore && shared.flyCovers) pumpSoon(one);
}

/**
 * Does the next piece of work.
 * @param one the trip
 * @returns true when there may be more
 */
function work(one: Trip): boolean {
  if (one.phase === 'ready') return workReady(one);
  if (one.phase === 'leaving' || one.phase === 'landing') return false;
  if (isLive(one)) return workLive(one);
  const here = Math.floor(one.layer.placeNow() / one.size.stepM + 0.5);
  if (one.isJoined) return workJoined(one, here);
  const isShort = one.nextStrip - Math.max(here, one.firstStrip) <= STRIPS_KEPT + 1;
  // (the first strip of the new look, then the landing while the old strips last, then the rest)
  const isSpare = one.phase === 'look' && one.nextStrip > one.firstStrip
    && one.oldReach - one.layer.placeNow() > READY_SPARE_S * one.speed * one.plan.slow;
  return isShort && !isSpare ? paintStrip(one) : workReadying(one);
}

/** Paints the first ground sheet missing among so many from a place on; false: none is. */
function paintAhead(one: Trip, first: number, count: number): boolean {
  for (let index = first; index < first + count; index++) {
    if (one.path.isWhole(index)) continue;
    one.path.paint(index);
    return true;
  }
  return false;
}

/** Between live frames: the ground ahead, then (over the level left) the first strips. */
function workLive(one: Trip): boolean {
  const here = Math.floor(one.metres / one.size.stepM + 0.5);
  if (paintAhead(one, here, SHEETS_AHEAD + 1)) return true;
  if (one.phase === 'over') return paintDense(one, 'landing') || warmHome(one);
  if (one.phase === 'climb' && paintDense(one, 'climb')) return true;
  return one.nextStrip - Math.max(here, one.firstStrip) <= stripsAhead(one) + 1 && paintStrip(one);
}

/** The climb's tiles, and the sheets its top and its first metres show. */
function workReady(one: Trip): boolean {
  if (one.isAimed) return paintAhead(one, 0, 2) || paintDense(one, 'climb');
  one.isPrepLeft = shared.renderer.flyPrep.step(LIVE_SLICE_MS);
  return one.isPrepLeft;
}

/** Past the join: the strips to where the live camera takes over, and the ground it needs. */
function workJoined(one: Trip, here: number): boolean {
  const { size } = one, needed = Math.max(one.takeOver, one.layer.placeNow())
    + size.highM * (0.5 + TAKE_OVER_ROOM);
  if (one.nextStrip * size.stepM < needed
    && one.nextStrip - Math.max(here, one.firstStrip) <= stripsAhead(one)) return paintStrip(one);
  const takenAt = Math.floor(one.takeOver / size.stepM + 0.5);
  return paintAhead(one, Math.max(here, takenAt), SHEETS_AHEAD + 2)
    || paintDense(one, 'landing') || warmHome(one);
}

/** @returns the ground the camera shows at a zoom where the denser sheet serves, else undefined */
function denseLook(one: Trip, zoom: number, camera: Spot,
  top = SHEETS_FROM_ZOOM): DenseLook | undefined {
  if (!FIX.flysharp || zoom >= top || zoom < DENSE_FROM_ZOOM) return undefined;
  const half = halfGround(one, zoom);
  return { ...camera, halfWideM: half.across, halfHighM: half.down };
}

/**
 * ?flysharp: how much of the denser sheet still lies over the live ground on the landing: all of
 * it when the zoom reaches the one the tiles take over at, none VEIL_MS later (that is past the
 * landing's end when the level's own zoom is near), so the water, snow, stripes and wet look the
 * tiles bring come up as it fades.
 * @param one the trip
 * @param zoom the zoom now
 * @returns 0..1
 */
function veilAt(one: Trip, zoom: number): number {
  if (zoom < SHEETS_FROM_ZOOM) return 0;
  if (one.veilFromMs < 0) {
    one.veilFromMs = one.phaseMs;
    shared.renderer.flyView.stats.fieldMissingAtVeil = shared.renderer.flyView.stats.fieldMissing;
  }
  const veil = 1 - smooth((one.phaseMs - one.veilFromMs) / (VEIL_MS * one.plan.slow));
  if (one.tapMs < 0) return veil;
  // (a tap: what was left goes in VEIL_TAP_MS)
  return Math.min(veil, one.tapVeil * (1 - (one.phaseMs - one.tapMs) / VEIL_TAP_MS));
}

/** @returns half the ground a screen shows at a zoom, across and down (m) */
function halfGround(one: Trip, zoom: number): { across: number; down: number } {
  const ppm = one.plan.basePpm() * zoom, { W: width, H: height } = shared.renderer;
  return { across: width / 2 / ppm, down: height / 2 / ppm };
}

/** @returns the camera over the climb, as stepClimb moves it */
function climbDenseLeg(one: Trip): DenseLeg {
  const { plan, from } = one, start = plan.zoomNow();
  const metresAt = (share: number): number => {
    let metres = 0;
    for (let index = 0; index < CLIMB_METRE_STEPS; index++) {
      const along = (index + 0.5) / CLIMB_METRE_STEPS * share;
      const zoom = zoomBetween(start, plan.peakZoom, smooth(along));
      metres += plan.cruise * along * along * (plan.liftMs / 1000) * (share / CLIMB_METRE_STEPS)
        / (plan.basePpm() * zoom);
    }
    return metres;
  };
  return climbLeg({ startZoom: start, peakZoom: plan.peakZoom, zoomBetween, metresAt,
    line: from, view: plan.view(), way: plan.way });
}

/** @returns the camera over the landing, as stepLanding moves it */
function landDenseLeg(one: Trip): DenseLeg {
  return { zoomAt: (share) => landingPlace(one, share).zoom,
    centreAt: (share) => ({ x: one.home.x, y: one.home.y + landingPlace(one, share).offset }) };
}

/**
 * ?flysharp: makes the cover field's chunks (the water, snow and ice lying) over the home's view
 * at the zoom the tiles take over at, a frame's budget at a time, so the live tiles find them made
 * and the lying cover does not fill in after the landing.
 * @param one the trip
 * @returns true while chunks are still missing
 */
function warmHome(one: Trip): boolean {
  if (!FIX.flysharp || !one.isLeft || !one.landing.length) return false;
  const { stats } = shared.renderer.flyView, leg = landDenseLeg(one);
  const centre = leg.centreAt(shareAtZoom(leg.zoomAt, SHEETS_FROM_ZOOM));
  const half = halfGround(one, SHEETS_FROM_ZOOM);
  const reach = { across: half.across + HOME_WARM_MARGIN_M, down: half.down + HOME_WARM_MARGIN_M };
  stats.fieldMissing = shared.renderer.flyView.warmField({ x0: centre.x - reach.across,
    y0: centre.y - reach.down, x1: centre.x + reach.across, y1: centre.y + reach.down });
  return stats.fieldMissing > 0;
}

/**
 * ?flysharp: paints a band of the denser sheet of a leg (started with its first band).
 * @param one the trip
 * @param kind the leg
 * @returns true when a band was painted
 */
function paintDense(one: Trip, kind: 'climb' | 'landing'): boolean {
  if (!FIX.flysharp) return false;
  const { stats } = shared.renderer.flyView;
  if (one.denseKind !== kind) {
    one.denseKind = kind;
    const leg = kind === 'climb' ? climbDenseLeg(one) : landDenseLeg(one);
    const high = kind === 'landing' ? Math.max(SHEETS_FROM_ZOOM, one.plan.zoomNow())
      : SHEETS_FROM_ZOOM;
    const zone = denseZone(leg, { high, low: DENSE_FROM_ZOOM },
      (zoom) => halfGround(one, zoom), DENSE_MARGIN_M);
    const artPerM = one.size.artPerM * SHEETS_FROM_ZOOM / one.plan.peakZoom;
    const megabytes = zone ? one.path.dense.start(zone, artPerM, DENSE_MOST_MB) : 0;
    if (zone && !megabytes) stats.denseSkipped++;
    stats.denseMb = Math.max(stats.denseMb, megabytes);
  }
  return one.path.dense.paint();
}

/** Paints the next strip: its ground a band at a time, then the strip itself. */
function paintStrip(one: Trip): boolean {
  const { path, size, plan, layer } = one, index = one.nextStrip, { flyView } = shared.renderer;
  const wasWhole = path.isWhole(index), ground = path.paint(index);
  // (the strip itself is a piece of work of its own)
  if (!ground || !wasWhole) return true;
  const began = performance.now(), canvas = layer.canvas();
  path.inLand(() => flyView.paintStrip(game as unknown as RenderGame,
    { ...path.placeAt(index * size.stepM), zoom: plan.peakZoom }, ground, canvas));
  layer.add(index, canvas);
  one.nextStrip++;
  flyView.stats.stripMs += performance.now() - began;
  flyView.stats.stripsPainted++;
  if (shared.flyCovers) path.dropBehind(layer.placeNow());
  return true;
}

/** The new level's landing is readied; then the join is laid. */
function workReadying(one: Trip): boolean {
  const { plan } = one, { flyPrep } = shared.renderer;
  if (!one.landing.length) {
    const base = plan.zoomNow();
    one.landing = travelMetres({ cruise: plan.cruise, cruiseMs: 0, landMs: plan.landMs },
      (share) => plan.basePpm() * zoomBetween(base, plan.peakZoom, 1 - smooth(share)));
    flyPrep.begin(plan.landViews((share) => landingPlace(one, share)), false);
    return true;
  }
  if (flyPrep.step(COVER_SLICE_MS)) return true;
  flyPrep.finish(one.phaseMs, false);
  layJoin(one);
  one.isJoined = true;
  return true;
}

/** The shortest pair of like lines: of the land flown over and of the land round the level. */
function nearestPair(mine: LandLine[], theirs: LandLine[]): [LandLine, LandLine] {
  let best: [LandLine, LandLine] = [mine[0], theirs[0]], least = Infinity;
  for (const first of mine) for (const second of theirs) {
    const length = Math.abs(first.y - mine[0].y) + Math.abs(second.y - theirs[0].y);
    if (first.isLane !== second.isLane || length >= least) continue;
    least = length;
    best = [first, second];
  }
  return best;
}

/**
 * The land flown over is joined to the new level's own: past the strips painted so far, and off
 * the screen till the new look is in (the old strips show the land flown over to their end).
 */
function layJoin(one: Trip): void {
  const { path, size, plan, home } = one, { way } = plan, land = landNow()!, leg = path.leg();
  const lineFrom = (metres: number) => path.placeAt(metres).y;
  // (where both are plain green fields: a dry or snowy level's own ground reaches further)
  const greenFrom = one.landFrom.biome
    ? Math.abs(leg.y0 - (way > 0 ? leg.land!.floor.y0 : leg.land!.floor.y1)) + BIOME_GONE_M : 0;
  const lookAt = Math.max(one.layer.placeNow(), coveredFrom(one, one.firstStrip))
    + one.speed * plan.slow * (LOOK_WAIT_S + LOOK_FADE_MS / 1000);
  const painted = Math.max((one.nextStrip - 0.5) * size.stepM,
    Math.min(one.oldReach, lookAt) + size.highM / 2);
  const mine = linesFrom(leg.land!, lineFrom(Math.max(greenFrom, painted + CLEAR_M)), way,
    JOIN_LINES);
  // (far enough before the view for the take-over and the landing)
  const clear = land.biome ? BIOME_GONE_M : JOIN_CLEAR_M;
  const least = home.y + way * (one.landing[TRAVEL_STEPS] + size.highM + CLEAR_M);
  const start = way > 0 ? Math.max(FY1 + clear, least) : Math.min(FY0 - clear, least);
  const theirs = linesFrom(land, start, -way, JOIN_LINES);
  const [first, second] = nearestPair(mine, theirs);
  path.enter({ x: leg.x, y0: leg.y0 + second.y - first.y,
    land: joinedLand(leg.land!, first, land, second, way), viewY: home.y });
  one.joinAt = path.metresAt(second.y);
  one.homeMetres = path.metresAt(home.y);
  one.takeOver = path.metresAt(second.y) + size.highM / 2 + CLEAR_M;
}
