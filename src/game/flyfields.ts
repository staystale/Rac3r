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
import { noteWork } from '../render/flyview.ts';
import { DAYLIGHT } from '../world/daylight.ts';
import { levelSteps } from './racewarm.ts';
import { reachFieldSteps } from '../world/reachfield.ts';
import { holdWeather, WEATHER } from '../world/weather.ts';
import { FY0, FY1 } from '../world/bounds.ts';
import { LEVEL } from '../world/state.ts';
import { farmlandFrom, giveFrame, isCountryOn, joinedLand, landNow, linesFrom, movedLand }
  from '../world/countryside.ts';
import { createFieldLayer } from './fieldlayer.ts';
import { resetLookMs } from '../render/ground/flylook.ts';
import { createFieldPath, VIEW_WIDE } from './fieldpath.ts';
import { beginHand, endHand, handRoom, lagMetres, newHand, noteFrame, settleLayer, stepHand }
  from './flyhand.ts';
import { denseLook, DENSE_FROM_ZOOM, paintDense, veilAt, VEIL_TOP_SHARE, warmHome }
  from './flydensework.ts';
import { landingPlace, SHEETS_FROM_ZOOM } from './flytrip.ts';
import { applySky, carrySky, homeSky, moveSky, readSky } from './flysky.ts';
import { easeFly, smooth, speedShare, travelMetres, TRAVEL_STEPS, zoomBetween } from './flypath.ts';
import { game, shared } from './state.ts';
import type { LandLine } from '../world/countryside.ts';
import type { FieldsPlan, Phase, Spot, Trip } from './flytrip.ts';

export type { FieldsPlan } from './flytrip.ts';
import type { RenderGame } from '../render/types.ts';

// strips past the one on the screen before the level is changed: at least so many, and so many s of
// flight (a turned phone's strips are short); and those kept while the level is readied
const STRIPS_AHEAD = 4, STRIPS_AHEAD_S = 4, STRIPS_KEPT = 2;
// ?flyjoin: the share of the trip's way to the join by which the weather has moved to the home's
const SKY_DONE_SHARE = 0.45;
// screens of ground sheets kept ahead of the live camera, and those the climb starts with
const SHEETS_AHEAD = 2;
// ?flyworld: the sheets kept painted ahead under the fields (with the strips well under the memory
// the strips alone took before)
const SHEETS_MOST = 11;
// ms of work: between two live frames, under the layer; the longest the climb waits for its tiles
const LIVE_SLICE_MS = FIX.flyworld ? 4 : 6, COVER_SLICE_MS = FIX.flyworld ? 8 : 30;
const CLIMB_CAP_MS = 1000;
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
// ?flyworld: how far before the screen a strip may still be painted again: so many times what a
// strip has taken on this device so far, within these s of flight
const REPAINT_TIMES = 6, REPAINT_LEAST_S = 0.7, REPAINT_MOST_S = 1.8;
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
// ?flyworld: physics steps between a rival's thoughts while the race is seen from high up (1/30 s)
const THINK_STEPS = 4;
// ?flysharp: the longest step of the trip's clock (ms): only a pause (the page hidden) is cut, a
// slow frame moves the camera as far as the time it took
const PAUSE_MAX_MS = 1000;
// ?flywarm: ms and frames into the live flight over the home's land before the denser sheet is put
// on the GPU
const DENSE_WARM_MS = 300, DENSE_WARM_FRAMES = 12;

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
    layer: createFieldLayer({ size, way: plan.way, speed, isSharp: FIX.flysharp,
      isSpread: FIX.flywarm }, flyView),
    phase: 'ready', cruiseAt: 0, rock: null,
    plain: null, metres: 0, lastMs: performance.now(), phaseMs: 0, landFrom: landNow()!,
    home: from, homeMetres: Infinity, takeOver: Infinity, landing: [], isPrepLeft: true,
    denseKind: '', veilFromMs: -1, tapMs: -1, tapVeil: 0, sky: null, skyLeft: null,
    overFrames: 0, oldReach: 0, joinAt: Infinity, isJoined: false,
    isPumping: false, isBroken: false, isRocked: false, isPainted: false, isLandReady: false,
    warmLevel: null, warmWalls: null,
    isUncovering: false, isLeft: false, lead: null, hand: newHand() };
  resetLookMs();
  Object.assign(flyView.stats, { way: plan.way, trips: flyView.stats.trips + 1, stripMs: 0,
    stripsPainted: 0, sheetMs: 0, waits: 0, slowed: 0, lateLooks: 0, mostStripMb: 0, mostSheetMb: 0,
    pieceMs: 0, pieces: 0, pieceMost: 0, sheetMost: 0, stripMost: 0, landMs: 0, landMost: 0,
    sideSlackM: Infinity, denseMb: 0, denseDraws: 0, denseMissed: 0, denseSkipped: 0,
    handFrame: 0, handLagMs: 0, handOffsetPx: 0, handFrames: 0, handCapped: 0, handUp: false,
    phase: 'ready' });
  const home = plan.way > 0 ? homeSky() : null;
  if (home) trip.sky = { from: readSky(), to: home, setAt: 0, isHome: false };
  renderer.flyPrep.begin(plan.climbViews(), false);
  // (the strips' own shading and water are set up now, before anything moves)
  flyView.inFarLand(() => {});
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
  else if (FIX.flyworld && one.skyLeft) one.sky = carrySky(one.skyLeft);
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
  if (FIX.flyworld) shared.renderer.flyView.newLand();
  if (FIX.flyworld) {
    // (one land, one light: the strips in hand stay, the next ones go on from the last of them)
    setPhase(one, 'joining');
    one.warmLevel = levelSteps();
    one.warmWalls = reachFieldSteps();
    pumpSoon(one);
    return true;
  }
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
  shared.thinkSteps = 1;
  shared.renderer.flyView.dropFarLand();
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
  if (one.sky && one.plan.way < 0) moveSky(one.sky, 1, performance.now(), true);
  holdWeather(false);
  one.path.enter(one.path.leg());
  shared.renderer.flyView.stats.dropped++;
  shared.flyCovers = shared.flyHold = false;
  shared.thinkSteps = 1;
  shared.flyStep = null;
  shared.renderer.setLift(null);
  if (plain) plain();
  else leave(one);
}

/** The level is changed now (once a trip). */
function leave(one: Trip): void {
  if (one.isLeft) return;
  one.isLeft = true;
  one.skyLeft = readSky();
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
 * @param pacedMs the game time of the frame, whole display refreshes (game/pacing.ts), ms
 */
function step(now: number, pacedMs: number): void {
  const one = trip;
  if (!one) return;
  // (?flyworld: the browser's own frame times are rounded, which shakes an even motion)
  const passed = FIX.flyworld ? pacedMs : now - one.lastMs;
  const dt = Math.min(FIX.flysharp ? PAUSE_MAX_MS : FRAME_MAX_MS, Math.max(0, passed));
  one.lastMs = now;
  one.phaseMs += dt;
  noteFrame(one.hand, dt);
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
  if (one.sky && one.plan.way < 0) {
    // (the way back: over the live flight, all of it by the landing, when the race runs again)
    if (one.phase !== 'over' && one.phase !== 'landing') return;
    const landing = one.homeMetres - one.landing[TRAVEL_STEPS];
    const gone = Math.min(1, (one.metres - one.takeOver) / (landing - one.takeOver));
    moveSky(one.sky, one.phase === 'landing' ? 1 : smooth(gone), performance.now(), true);
    return;
  }
  // (after the level is changed the home's own weather goes on from the sky it was given)
  if (!one.sky || (one.isLeft && one.phase !== 'leaving')) return;
  const whole = one.isAimed ? coveredFrom(one, one.firstStrip) : Infinity;
  const end = FIX.flyjoin ? whole * SKY_DONE_SHARE : whole;
  const metres = one.phase === 'ready' ? 0 : one.metres;
  moveSky(one.sky, smooth(Math.min(1, metres / end)), performance.now());
}

/** Writes where the camera is, for the tools. */
function note(one: Trip): void {
  const { stats } = shared.renderer.flyView, isCovered = !!shared.flyCovers;
  const metres = isCovered || one.isUncovering ? one.layer.placeNow() : one.metres;
  const place = one.path.placeAt(metres);
  // (from up here a driver who looks up every THINK_STEPS steps drives the same to the eye)
  const isHigh = one.phase === 'cruise'
    || (one.phase === 'climb' && (shared.renderer.drawnZoom ?? 1) < SHEETS_FROM_ZOOM);
  shared.thinkSteps = FIX.flyworld && isHigh ? THINK_STEPS : 1;
  Object.assign(stats, { metres, x: place.x, y: place.y, ppm: one.size.cssPerM, isCovered,
    shownPpm: isCovered ? one.size.cssPerM
      : one.plan.basePpm() * (shared.renderer.drawnZoom ?? 1) });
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
  const zoom = zoomBetween(plan.zoomNow(), plan.peakZoom, easeFly(share));
  one.metres += plan.cruise * speedShare(share) / plan.slow * (dt / 1000) / (plan.basePpm() * zoom);
  const left = 1 - easeFly(share);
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
  // (?flyhand: the layer's first frame shows its place a frame on: it starts a frame back, so the
  // land goes on from the last live frame by one frame)
  one.layer.start(one.metres - (FIX.flyhand ? lagMetres(one) : 0));
  shared.flyCovers = shared.flyHold = true;
  setPhase(one, 'leaving');
  // (the fields are on the screen and moving before the page is busy with the level)
  requestAnimationFrame(() => leave(one));
}

/** The layer covers the screen: the rain on it, the new look, the change back to live. */
function stepCovered(one: Trip, dt: number): void {
  const { layer } = one, isSettled = FIX.flyworld && settleLayer(one, dt);
  if (FIX.flywarm) {
    layer.trim();
    shared.renderer.flyView.setWarm(one.path.warmPictures(false));
  }
  rainOn(one, dt);
  if (one.isUncovering) {
    // (the live game has drawn the same place under the fields: they go)
    one.metres = layer.placeNow();
    one.isUncovering = false;
    layer.end(0);
    setPhase(one, 'over');
    stepOver(one, 0);
    return;
  }
  const place = isSettled ? one.metres : layer.placeNow();
  if (one.phase === 'look' && place >= coveredFrom(one, one.firstStrip)
    && one.nextStrip - place / one.size.stepM > STRIPS_KEPT) {
    layer.showLook(lookFadeMs(one, place));
    setPhase(one, 'joining');
  }
  if (one.phase !== 'joining' || layer.isFading() || place < one.takeOver
    || !isGroundAhead(one, place) || (FIX.flyworld && !one.isLandReady)) return;
  one.metres = place;
  shared.flyCovers = false;
  // (from here on the land is the level's own: the same fields)
  holdCruise(one);
  if (FIX.flyhand) {
    // (the live game draws under the fields from this frame; the fields go after smooth frames)
    beginHand(one, place);
    setPhase(one, 'over');
    return;
  }
  one.isUncovering = true;
}

/** Draws the rain and snow on the layer's fields for the frame. */
function rainOn(one: Trip, dt: number): void {
  // (?flyworld: while the level is being changed its weather and light are not set yet)
  if (FIX.flyworld && one.isLeft && one.phase === 'leaving') return;
  one.layer.drawRain(dt / 1000, { rain: WEATHER.rain, snow: WEATHER.snow,
    darkness: DAYLIGHT.darkness });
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
  for (let ahead = FIX.flyworld ? -1 : 0; ahead <= SHEETS_AHEAD; ahead++) {
    if (!one.path.isWhole(index + ahead)) return false;
  }
  return true;
}

/** Live again over the new level's land, on to where the landing starts. */
function stepOver(one: Trip, dt: number): void {
  const start = one.homeMetres - one.landing[TRAVEL_STEPS];
  one.metres = Math.min(start, one.metres + liveMetres(one, one.speed * dt / 1000, dt));
  holdCruise(one);
  if (one.hand.isOn) stepHand(one, dt, () => rainOn(one, dt));
  // (?flywarm: the denser sheet is on the GPU before the landing first draws it, a few frames
  // after the layer's going)
  if (FIX.flywarm && dt > 0) {
    one.overFrames++;
    const isLate = one.phaseMs > DENSE_WARM_MS && one.overFrames > DENSE_WARM_FRAMES;
    shared.renderer.flyView.setWarm(one.path.warmPictures(isLate));
  }
  if (one.metres < start) return;
  const { plan } = one;
  if (one.hand.isOn) endHand(one);
  setPhase(one, 'landing');
  shared.flyHold = false;
  if (!one.isRocked) one.rock!(plan.rockAt * plan.landMs * plan.slow);
}

/**
 * ?flyworld: the menu's pieces are set to rock in now, while the fields cover the screen, for the
 * moment of the landing they are due at (setting them up in its first frame made it a long one).
 */
function rockAhead(one: Trip): void {
  const { plan } = one, left = one.homeMetres - one.landing[TRAVEL_STEPS]
    - one.layer.placeNow();
  one.isRocked = true;
  one.rock!(left / one.speed * 1000 + plan.rockAt * plan.landMs * plan.slow);
}


/** The landing: the camera slows and comes down onto the level's own (moving) view. */
function stepLanding(one: Trip): void {
  const share = Math.min(1, one.phaseMs / (one.plan.landMs * one.plan.slow));
  const { offset, zoom } = landingPlace(one, share), taken = easeFly(share);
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

const { port1: bell, port2: waiting } = new MessageChannel();
/** Runs a piece of work after the frame due (a timer in a chain waits 4 ms more each time). */
function soon(call: () => void): void {
  waiting.onmessage = call;
  bell.postMessage(0);
}

/** Lets the trip's work run between this frame and the next. */
function pumpSoon(one: Trip): void {
  if (one.isPumping || one.isBroken) return;
  one.isPumping = true;
  const next = () => {
    one.isPumping = false;
    if (trip === one && !one.isBroken) pump(one);
  };
  if (FIX.flyworld) soon(next);
  else setTimeout(next, 0);
}

/** Works for a slice; under the layer again at once while there is more to do. */
function pump(one: Trip): void {
  if (!shared.renderer.flyView.canPaint()) {
    breakOff(one);
    return;
  }
  const began = performance.now();
  const until = began + (isLive(one) || one.lead ? LIVE_SLICE_MS : COVER_SLICE_MS);
  let isMore = work(one);
  while (isMore && performance.now() < until) isMore = work(one);
  noteWork('piece', began);
  shared.renderer.flyView.stats.pieces++;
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
  // (?flyworld: the new level's ground, in slices, before the first strip in its light)
  if (one.warmLevel) {
    if (one.warmLevel(performance.now() + COVER_SLICE_MS)) one.warmLevel = null;
    return true;
  }
  const here = Math.floor(one.layer.placeNow() / one.size.stepM + 0.5);
  if (one.isJoined) {
    const isMore = workJoined(one, here);
    // (all that is heavy is painted: the page's own frames can move the fields evenly)
    if (isMore) return true;
    one.isPainted = true;
    // (?flyworld: the ground all the way to the landing, while no live frame waits for it)
    const last = Math.floor(one.homeMetres / one.size.stepM + 0.5);
    return FIX.flyworld && !one.lead
      && paintAhead(one, here, Math.min(SHEETS_MOST, last + 1 - here));
  }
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
    one.path.paint(index, FIX.flyworld && one.phase === 'over');
    return true;
  }
  return false;
}

/** ?flywarm: puts the next finished sheet on the GPU (between frames); true when it did. */
function warmSheets(one: Trip): boolean {
  const { flyView } = shared.renderer;
  return FIX.flywarm && one.path.warmPictures(false).some((sheet) => flyView.warmNow(sheet));
}

/** Between live frames: the ground ahead, then (over the level left) the first strips. */
function workLive(one: Trip): boolean {
  const here = Math.floor(one.metres / one.size.stepM + 0.5);
  if (paintAhead(one, here, SHEETS_AHEAD + 1) || warmSheets(one)) return true;
  if (one.phase === 'over') return paintDense(one, 'landing') || warmHome(one);
  if (one.phase === 'climb' && paintDense(one, 'climb')) return true;
  // (?flyjoin: a strip painted in the weather left would be a shade off the live view at the join)
  if (FIX.flyjoin && one.sky && !one.sky.isHome && !one.isLeft) return false;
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
    + size.highM * (0.5 + TAKE_OVER_ROOM) + (FIX.flyhand ? handRoom(one) : 0);
  if (one.nextStrip * size.stepM < needed
    && one.nextStrip - Math.max(here, one.firstStrip) <= stripsAhead(one)) return paintStrip(one);
  if (FIX.flyworld && !one.isLandReady) {
    readyLand(one);
    return true;
  }
  const takenAt = Math.floor(one.takeOver / size.stepM + 0.5) - (FIX.flyworld ? 1 : 0);
  return paintAhead(one, Math.max(here, takenAt), SHEETS_AHEAD + 2) || warmSheets(one)
    || paintDense(one, 'landing') || warmHome(one);
}

/**
 * ?flyworld: a piece of what a strip needs before it is drawn: its sheet and those it meets (a
 * strip shows a row of each), then the light and shade of its humps and the water lying on it.
 * @returns true while there was some to do
 */
function readyStrip(one: Trip, index: number): boolean {
  const { path, size } = one, { flyView } = shared.renderer;
  for (const near of [index - 1, index, index + 1]) {
    if (path.isWhole(near)) continue;
    path.paint(near);
    return true;
  }
  const { x, y } = path.placeAt(index * size.stepM);
  const box = { x0: x - size.wideM / 2, x1: x + size.wideM / 2, y0: y - size.highM / 2,
    y1: y + size.highM / 2 };
  const began = performance.now();
  let isMade = false;
  path.inLand(() => flyView.inFarLand(() => {
    isMade = flyView.warmShade(box) && !flyView.warmField(box);
  }));
  noteWork('land', began);
  return !isMade;
}

/** Paints the next strip: its ground a band at a time, then the strip itself. */
function paintStrip(one: Trip): boolean {
  const { path, size, plan, layer } = one, index = one.nextStrip, { flyView } = shared.renderer;
  if (FIX.flyworld && readyStrip(one, index)) return true;
  const wasWhole = path.isWhole(index);
  const ground = FIX.flyworld ? path.whole() : path.paint(index);
  // (the strip itself is a piece of work of its own)
  if (!ground || !wasWhole) return true;
  const began = performance.now(), canvas = layer.canvas();
  path.inLand(() => flyView.inFarLand(() => flyView.paintStrip(game as unknown as RenderGame,
    { ...path.placeAt(index * size.stepM), zoom: plan.peakZoom }, ground, canvas)));
  layer.add(index, canvas);
  one.nextStrip++;
  noteWork('strip', began);
  flyView.stats.stripsPainted++;
  if (shared.flyCovers) path.dropBehind(layer.placeNow());
  return true;
}

/**
 * ?flyworld, past the join: the landing's tiles, a slice at a time, then the walls' reach field
 * (the race's first step would build it in the first frame of the landing: 0.3 s).
 */
function readyLand(one: Trip): void {
  const { flyPrep } = shared.renderer;
  if (flyPrep.step(COVER_SLICE_MS)) return;
  if (one.warmWalls && !one.warmWalls(performance.now() + COVER_SLICE_MS)) return;
  flyPrep.finish(one.phaseMs, false);
  one.isLandReady = true;
}

/** Lays the join, and sets what hangs on its place. */
function join(one: Trip): void {
  layJoin(one);
  one.isJoined = true;
  if (FIX.flyworld) rockAhead(one);
}

/** The new level's landing is readied; then the join is laid (?flyworld: the join at once). */
function workReadying(one: Trip): boolean {
  const { plan } = one, { flyPrep } = shared.renderer;
  if (!one.landing.length) {
    const base = plan.zoomNow();
    one.landing = travelMetres({ cruise: plan.cruise, cruiseMs: 0, landMs: plan.landMs },
      (share) => plan.basePpm() * zoomBetween(base, plan.peakZoom, 1 - easeFly(share)));
    flyPrep.begin(plan.landViews((share) => landingPlace(one, share)), false);
    // (the sooner it is laid, the nearer it is, and the shorter the flight)
    if (FIX.flyworld) join(one);
    return true;
  }
  if (flyPrep.step(COVER_SLICE_MS)) return true;
  flyPrep.finish(one.phaseMs, false);
  join(one);
  return true;
}

/** @returns the first strip in hand that is far enough ahead of the screen to be painted again */
function firstUnseen(one: Trip): number {
  const { size, plan } = one, { stats } = shared.renderer.flyView;
  const stripS = (stats.stripMs + stats.sheetMs) / Math.max(1, stats.stripsPainted) / 1000;
  const spareS = Math.max(REPAINT_LEAST_S, Math.min(REPAINT_MOST_S, REPAINT_TIMES * stripS));
  const ahead = one.layer.placeNow() + one.speed * plan.slow * spareS + size.highM / 2;
  return Math.min(one.nextStrip, Math.ceil(ahead / size.stepM + 0.5));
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
  const greenFrom = farmlandFrom(one.landFrom)
    ? Math.abs(leg.y0 - (way > 0 ? leg.land!.floor.y0 : leg.land!.floor.y1))
      + farmlandFrom(one.landFrom) : 0;
  const lookAt = Math.max(one.layer.placeNow(), coveredFrom(one, one.firstStrip))
    + one.speed * plan.slow * (LOOK_WAIT_S + LOOK_FADE_MS / 1000);
  // (?flyworld: the strips in hand well ahead of the screen are painted again, the join in them)
  const painted = FIX.flyworld ? (firstUnseen(one) - 0.5) * size.stepM
    : Math.max((one.nextStrip - 0.5) * size.stepM,
      Math.min(one.oldReach, lookAt) + size.highM / 2);
  const mine = linesFrom(leg.land!, lineFrom(Math.max(greenFrom, painted + CLEAR_M)), way,
    JOIN_LINES);
  // (far enough before the view for the take-over and the landing)
  const clear = Math.max(farmlandFrom(land), JOIN_CLEAR_M);
  const least = home.y + way * (one.landing[TRAVEL_STEPS] + size.highM + CLEAR_M);
  const start = way > 0 ? Math.max(FY1 + clear, least) : Math.min(FY0 - clear, least);
  const theirs = linesFrom(land, start, -way, JOIN_LINES);
  const [first, second] = nearestPair(mine, theirs);
  path.enter({ x: leg.x, y0: leg.y0 + second.y - first.y,
    land: joinedLand(leg.land!, first, land, second, way), viewY: home.y });
  if (FIX.flyworld) shared.renderer.flyView.newLand();
  one.joinAt = path.metresAt(second.y);
  one.homeMetres = path.metresAt(home.y);
  const joinStrip = Math.floor((one.joinAt - CLEAR_M) / size.stepM + 0.5);
  if (FIX.flyworld && joinStrip < one.nextStrip) {
    one.layer.dropFrom(joinStrip);
    one.nextStrip = joinStrip;
  }
  one.takeOver = path.metresAt(second.y) + size.highM / 2 + CLEAR_M;
}
