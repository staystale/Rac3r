// The CAMERA of the renderer: follow, speed zoom, keeping the HUD clear, the level fly-in, the
// overview picture (painted in bands) and the menu thumbnail.
import { FIT_BOTTOM_PX, FIT_TOP_PX, FIT_W_SHARE, lapAheadM, lapZoomCap, leadAheadM, leadCam,
  leadZoomCap } from "./leadcam.ts";
import { FX0, FX1, FY0, FY1 } from "../world/bounds.ts";
import { LEVEL } from "../world/state.ts";
import { meterEvent } from "../ui/meter.ts";
// LOOKAHEAD, ZOOM_MIN: read only inside functions (draw time), so the import cycle is harmless
import { LOOKAHEAD, ZOOM_MIN } from "../render.ts";
import type { Cam, CamCar, CamState, Fly, Overview, TileBudget, View } from "./types.ts";
import { trackCanvas } from '../core/memorybudget.ts';
import { keptFlyPicture } from './flypicture.ts';
import { followPush, freeArea, hudClearPush } from './hudclear.ts';
import { fitBox, isReversing, leadForRig, longRig, pushLimits, rigZoom, type Area }
  from './longcam.ts';
import type { ClearRect, PushAxis } from './hudclear.ts';
import { countryRing } from '../world/countryside.ts';
import { FIX } from '../core/fixes.ts';
import { FLY_PREP_STATS } from './landing.ts';
import { overviewPixels, startOverviewJob, paintNextBand, overviewOf } from './overviewjob.ts';

// what createCamera destructures from the renderer
interface CameraHelpers {
  PPMz: () => number;
  drawFloor: () => void;
  drawZones: () => void;
  drawLanes: () => void;
  drawTrackRibbon: () => void;
  drawPatches: () => void;
  drawCovers: () => void;
  drawCurvedKerbs: () => void;
  prefetch: (k: number, cx: number, cy: number, z: number, budget: TileBudget) => void;
}

// what the moved functions share
interface CameraCtx {
  view: View;
  cam: Cam;
  // the camera state other layers read: fly (the fly-in, or null), ovCache (the overview
  // picture), vZoom (the slow-averaged speed), pinZoom (tools only: debugZoom - the photo tools
  // pin the wide view)
  camState: CamState;
  PPMz: () => number;
  drawFloor: () => void;
  drawZones: () => void;
  drawLanes: () => void;
  drawTrackRibbon: () => void;
  drawPatches: () => void;
  drawCovers: () => void;
  drawCurvedKerbs: () => void;
  // the HUD pieces the car keeps out from under (hudclear; main.ts sets it), or null
  keepout: ((width: number, height: number) => ClearRect[]) | null;
  // the push on screen now, css px (eased toward what the HUD asks); the car's place last frame,
  // m (NaN before the first: a teleport - RESET, RESTART - takes the push whole)
  clear: { x: PushAxis; y: PushAxis; carX: number; carY: number };
}

// m in one frame: further than any car drives, so the car was put somewhere (a teleport)
const CLEAR_TELEPORT_M = 15;

/** What the HUD clearance reads of the followed car. */
export interface ClearCar extends CamCar {
  heading: number;
  spec: { len: number; wid: number };
}

// SPEED ZOOM. Asked for by the user and by the playtesters: above ~120 km/h the car was running
// off the screen because the view showed a fixed number of metres however fast you were going.
// Zoom out with speed so the distance you can SEE scales with the distance you cover. Smoothed on
// the WALL CLOCK (rule 5) - a zoom is something the player watches, and an unsmoothed one pumps
// on every gearchange. LEVEL FLY-IN: every level start opens on the WHOLE level, then eases in to
// the car over FLY_TIME, so you see what is around before you drive. Wall clock (rule 5: the
// player watches it). The player can drive during it.
const FLY_HOLD = 0.45;          // s held on the whole-level view before moving
const FLY_TIME = 1.5;           // s of the move itself (ease-in-out, in log zoom)
// s a fly-in takes in all (game/rollpreroll.ts counts the rolling start's clock by it)
export const FLY_IN_S = FLY_HOLD + FLY_TIME;

// the whole level painted flat once (the fly-in's picture), kept per level: the stand-in while
// new ground tiles are painted THE ENDLESS ROAD MOVES ON: the overview was painted once over the
// FIRST road window, so after ~1 km every stand-in frame showed dark "nothing" squares where the
// new ground was still to come. On an endless level it is repainted over the CURRENT window once
// the road has moved on OV_REPAINT m since (the window reaches 1100 m ahead, so the view never
// outruns it; 512 px - it only stands in for a frame or two). Off the road the stand-in is the
// base colour (standInFill), so a view wider than the overview shows grass, not a hole.
const OV_REPAINT = 500;

// THE FLY-IN DOES NOT USE THE TILES WHILE ZOOMED OUT. The fly sweeps ~11 tile zoom steps in
// 1.5 s, each needing a fresh screenful of tiles, so the screen showed over-stretched stand-ins or
// stalled painting. Instead the whole level is painted ONCE into an overview image (in the hold,
// when nothing moves), drawn scaled while zoom < FLY_HANDOVER, while the close-up tiles round the
// car are pre-painted FLY_PREFETCH per frame - so by the hand-over they are already there.
export const FLY_HANDOVER = 0.28;
const FLY_PREFETCH = 2, OVERVIEW_PX = 2048;
// px: the longest side an overview may have. The width is OVERVIEW_PX, so a tall level made a
// tall picture: a 48 m x 30 km straight asked for 1.3 million px and ran out of memory. Every
// other level is under this (the lab, the tallest, is 3938).
const OVERVIEW_MAX_PX = 4096;

/**
 * The part of the screen the rig is kept in with ?hudrig: the HUD's free area (the screen less its
 * panels and the touch controls), or none (the switch is off, the fly-in or the menu's view).
 * @param ctx camera context
 * @returns the free area, css px, or null
 */
function hudArea(ctx: CameraCtx): Area | null {
  const { view, camState } = ctx;
  if (!FIX.hudrig || !ctx.keepout || camState.fly || camState.menuView || camState.scene) {
    return null;
  }
  return freeArea(ctx.keepout(view.W, view.H), view.W, view.H);
}

/**
 * (?clearlessons, lesson 2) The whole course held in view: the scene the lesson asks for, as big as
 * fits the screen (render/leadcam.ts); handed back to following the car when it is cleared.
 * @param ctx camera context
 */
function syncLessonScene(ctx: CameraCtx) {
  const { view, camState } = ctx, fit = leadCam.fit;
  if (fit && !camState.scene) camState.lessonScene = true;
  if (!camState.lessonScene) return;
  if (!fit) {
    camState.scene = null;
    camState.lessonScene = false;
    return;
  }
  const room = view.H - FIT_TOP_PX - FIT_BOTTOM_PX;
  const zoom = Math.min(1, view.W * FIT_W_SHARE / fit.w / view.PPM, room / fit.h / view.PPM);
  // (the course sits below the top buttons: the camera looks a little higher than its middle)
  camState.scene = { x: fit.x, y: fit.y - (FIT_TOP_PX - FIT_BOTTOM_PX) / 2 / (view.PPM * zoom),
    zoom };
}

/**
 * (?clearlessons) The look-ahead a lesson asks for: along the road the car goes (lesson 4), or
 * along
 * the lesson's own direction (lesson 1).
 * @param ctx camera context
 * @param car the followed car
 * @returns the lead, m, or null for none
 */
function lessonLead(ctx: CameraCtx, car: CamCar): [number, number] | null {
  const { view, camState } = ctx;
  if (camState.menuView || (!leadCam.lap && !leadCam.on)) return null;
  if (!leadCam.lap) {
    const ahead = leadAheadM(view.H, ctx.PPMz());
    return [leadCam.dirX * ahead, leadCam.dirY * ahead];
  }
  const speed = Math.hypot(car.vx, car.vy), heading = (car as CamCar & { heading: number }).heading;
  const dirX = speed > 1.5 ? car.vx / speed : Math.cos(heading);
  const dirY = speed > 1.5 ? car.vy / speed : Math.sin(heading);
  const ahead = lapAheadM(dirX, dirY, view.W, view.H, ctx.PPMz());
  return [dirX * ahead, dirY * ahead];
}

/**
 * Camera follows with a lead in the direction of travel, smoothed on the WALL CLOCK (rule 5 -
 * this is something the player watches, so it must not run on sim time).
 * @param ctx camera context
 * @param car the followed car
 * @param wallDt wall-clock frame time
 */
function followCar(ctx: CameraCtx, car: CamCar, wallDt: number) {
  const { view, cam, PPMz, camState } = ctx;
  syncLessonScene(ctx);
  // Lead scaled by the zoom: at 50 m/s a flat 0.35 s lead is 18 m, which on a zoomed-in view
  // shoves the car to the edge of the screen. Zoomed out there is room for it, zoomed in there
  // is not.
  // (?storyhub: the hub scene holds its own view)
  if (camState.scene) {
    cam.x = camState.scene.x; cam.y = camState.scene.y; cam.lx = cam.ly = 0; cam.initialised = true;
    return;
  }
  const lead = 0.35 * view.zoom;
  // LOCKED TO THE CAR, ONLY THE LEAD IS SMOOTHED. The camera used to chase car + lead with an
  // exponential lerp. MEASURED: with uneven frame times the lerp's lag changes by ~v*dt/2 - half
  // a metre at 200 km/h - so the car twitched against the camera even after the render
  // interpolation made the car itself smooth. Now the camera sits RIGIDLY on the (interpolated)
  // car and only the look-ahead offset eases, so the car holds still on screen and the view only
  // drifts as speed / direction change.
  let leadX = car.vx * lead, leadY = car.vy * lead;
  // THE TREADMILL (endless highway): the camera stays rigid on the car (as everywhere) but the
  // lead points UP THE ROAD (highway.ts camDir, the next ~60 m), not along the velocity, and is a
  // share of the view: the car sits ~3/4 down the screen with the road ahead above it. Capped
  // sideways so a 60 deg bend cannot push the car off the side of a narrow portrait screen.
  const hwy = LEVEL.endless && LEVEL._hw;
  // (not behind the menu: there the car is watched, not driven - camState.menuView)
  if (hwy && hwy.camDir && !ctx.camState.menuView) {
    const ppm = PPMz(), ahead = 0.26 * view.H / ppm,
    sideLimit = 0.2 * view.W / ppm;
    leadX = Math.max(-sideLimit, Math.min(sideLimit, hwy.camDir.x * ahead));
    leadY = hwy.camDir.y * ahead; }
  // (?lessonpath, lesson 1: the same look-ahead, along the lesson's direction: render/leadcam.ts)
  else {
    const asked = lessonLead(ctx, car);
    if (asked) [leadX, leadY] = asked;
  }
  // (a long vehicle keeps the whole rig in view and, reversing, leans toward its rear -
  // as a change to this look-ahead, which the blend below eases like any other)
  const rig = longRig(car);
  camState.reversing = rig ? isReversing(car, camState.reversing === true) : false;
  if (rig) {
    const goal = leadForRig({ x: leadX, y: leadY },
      car as CamCar & { heading: number }, rig, { W: view.W, H: view.H, ppm: PPMz() },
      camState.reversing, hudArea(ctx));
    leadX = goal.x;
    leadY = goal.y;
  }
  if (!cam.initialised) { cam.lx = leadX; cam.ly = leadY; cam.initialised = true; }
  // hand-over from the fly-in
  if (cam.lx === undefined) { cam.lx = cam.x - car.x; cam.ly = cam.y - car.y; }
  const blend = 1 - Math.exp(-4 * wallDt);
  // cam.ly! throughout: set together with lx just above
  cam.lx += (leadX - cam.lx) * blend; cam.ly! += (leadY - cam.ly!) * blend;
  cam.x = car.x + cam.lx; cam.y = car.y + cam.ly!;
}

/**
 * The level's extent: the circuit plus a margin, or the whole floor (shared by the fly-in and
 * the menu thumbnails).
 * @returns [left, top, right, bottom] in world metres
 */
function levelBounds() {
  // the floor rectangle (S-B: the lab is 520 x 1000)
  let left = FX0, right = FX1, top = FY0, bottom = FY1;
  if (LEVEL.subtrack) {
    left = top = Infinity; right = bottom = -Infinity;
    for (const point of LEVEL.subtrack.pts) { left = Math.min(left, point.x);
      right = Math.max(right, point.x); top = Math.min(top, point.y);
      bottom = Math.max(bottom, point.y);
      }
    const margin = LEVEL.subtrack.width + 12; left -= margin; right += margin; top -= margin;
    bottom += margin;
  }
  return [left, top, right, bottom];
}

/**
 * The arc length of the first road point of an endless level.
 * @returns s of the first point, or 0 off the highway
 */
function roadS0() {
  return (LEVEL.endless && LEVEL._hw && LEVEL._hw.pts.length ? LEVEL._hw.pts[0].s : 0);
}

/**
 * Paint the world rectangle flat into a fresh canvas, then restore the live view.
 * @param ctx camera context
 * @param left world left
 * @param top world top
 * @param right world right
 * @param bottom world bottom
 * @param size canvas width in pixels
 * @returns the picture and its world rectangle
 */
function paintOverview(
  ctx: CameraCtx, left: number, top: number, right: number, bottom: number, size = OVERVIEW_PX,
) {
  const { view, cam } = ctx;
  const { drawFloor, drawZones, drawLanes, drawTrackRibbon, drawPatches, drawCovers,
    drawCurvedKerbs } = ctx;
  const [width, height] = overviewPixels([left, top, right, bottom], size, OVERVIEW_MAX_PX);
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = width; canvas.height = height;
  const c2d = canvas.getContext('2d')!;   // a fresh canvas always gives a 2d context
  const keep = { ctx: view.ctx, W: view.W, H: view.H, zoom: view.zoom, cx: cam.x, cy: cam.y };
  view.ctx = c2d; view.W = width; view.H = height;
  view.zoom = width / (view.PPM * (right - left)); cam.x = (left + right) / 2;
  cam.y = (top + bottom) / 2;
  view.noPatterns = true;
  try { drawFloor(); drawZones(); drawLanes(); drawTrackRibbon(); drawPatches(); drawCovers();
    drawCurvedKerbs(); }
  finally { view.ctx = keep.ctx; view.W = keep.W; view.H = keep.H; view.zoom = keep.zoom;
    cam.x = keep.cx; cam.y = keep.cy; view.noPatterns = false; }
  return { c: canvas, x0: left, y0: top, x1: right, y1: bottom };
}

// px across the countryside's picture under the lift's overview (?flylive): its fields are coarse
const RING_PX = 1024;

/**
 * The overview kept for the level now, when it is still good (the layout is the one painted, the
 * endless road has not moved on).
 * @param ctx camera context
 * @returns the overview, or null
 */
function keptOverview(ctx: CameraCtx): Overview | null {
  const cache = ctx.camState.ovCache;
  const layout = LEVEL.subtrack ? LEVEL.subtrack.layoutId || 0 : 0;
  const isGood = cache && cache.level === LEVEL && cache.layout === layout
    && (!LEVEL.endless || Math.abs(roadS0() - cache.s0) < OV_REPAINT);
  return isGood ? cache.ov : null;
}

/**
 * Paints bands of the level's overview (and, ?flylive, the countryside's picture under it): the
 * job is started if there is none, and the overview kept when its last band is down.
 * @param ctx camera context
 * @param bands how many bands to paint now
 * @returns true when the overview is kept (nothing to paint)
 */
function warmOverview(ctx: CameraCtx, bands: number): boolean {
  const { view, camState } = ctx;
  if (keptOverview(ctx)) return true;
  if (!(view.W > 0)) return false;
  const layout = LEVEL.subtrack ? LEVEL.subtrack.layoutId || 0 : 0;
  let job = camState.ovJob;
  if (!job || job.level !== LEVEL || job.layout !== layout) {
    meterEvent('overview');
    const ring = LEVEL.endless ? null : countryRing();
    const [left, top, right, bottom] = levelBounds();
    const rects: { rect: [number, number, number, number]; size: number }[] = [
      { rect: [left, top, right, bottom], size: LEVEL.endless ? 512 : 1024 }];
    // (?flylive: the floor and the countryside round it, coarse, under the sharp picture)
    if (ring) rects.push({ rect: [ring.x0, ring.y0, ring.x1, ring.y1], size: RING_PX });
    job = camState.ovJob = startOverviewJob({ level: LEVEL, layout, s0: roadS0() }, rects,
      OVERVIEW_MAX_PX);
  }
  const paint = (left: number, top: number, right: number, bottom: number, width: number) =>
    paintOverview(ctx, left, top, right, bottom, width);
  for (let band = 0; band < bands && !job.isDone; band++) paintNextBand(job, paint);
  if (!job.isDone) return false;
  camState.ovCache = { level: LEVEL, layout, s0: job.s0, ov: overviewOf(job) };
  camState.ovJob = null;
  return true;
}

/**
 * The whole level painted flat, cached per level (repainted when the endless road moved on): the
 * rest of its bands painted now if a lift asks before the idle frames finished it.
 * @param ctx camera context
 * @returns the overview picture, or null while the screen is unmeasured
 */
function getLevelOverview(ctx: CameraCtx) {
  if (!keptOverview(ctx) && ctx.view.W > 0) FLY_PREP_STATS.lateLifts++;
  warmOverview(ctx, Infinity);
  return keptOverview(ctx);
}

/**
 * MENU THUMBNAIL of the CURRENT level (Test Mode track select): the same flat painter as the
 * fly-in, small.
 * @param ctx camera context
 * @param size canvas width in pixels
 * @returns the thumbnail canvas
 */
function paintThumbnail(ctx: CameraCtx, size = 320) {
  const [left, top, right, bottom] = levelBounds();
  return paintOverview(ctx, left, top, right, bottom, size).c;
}

/**
 * Start the level fly-in: open on the whole level (no fly when the screen is unmeasured).
 * @param ctx camera context
 */
function startFlyIn(ctx: CameraCtx) {
  const { view, cam, camState } = ctx;
  const [left, top, right, bottom] = levelBounds();
  const zFit = Math.min(view.W / (view.PPM * (right - left)),
    view.H / (view.PPM * (bottom - top)));
  // MEASURED BUG: on a ?level= link the level loads BEFORE the canvas is measured (W = 0), so
  // zFit was 0, log(0) = -Infinity, and the zoom went NaN - "createRadialGradient: non-finite"
  // from every prop. Not measured yet = no fly-in; the tap-to-start restart runs it again with a
  // real screen.
  if (!(zFit > 0 && Number.isFinite(zFit))) { camState.fly = null; return; }
  const paint = () => paintOverview(ctx, left, top, right, bottom);
  // (a restart on the same ground reuses the last start's: render/flypicture.ts)
  camState.fly = { t: 0, cx: (left + right) / 2, cy: (top + bottom) / 2, z0: Math.min(1, zFit),
    ov: keptFlyPicture(view.PPM, paint) };
  cam.x = camState.fly.cx; cam.y = camState.fly.cy; cam.initialised = true;
  view.zoom = camState.fly.z0;
  // the zoom hold: a new start forgets the last car's speed. MEASURED (menu -> LAUNCH Thruston):
  // the averaged speed still held the menu demo's 79 km/h, so after the fly-in landed fully in, the
  // zoom went back out with the car standing still, then in again - the owner's "bounce" at the
  // start
  camState.vZoom = null;
  camState.zoomSpring = null;
}

/**
 * Where a fly-in's view is at a point of its move (render/flylayers.ts reads the path ahead).
 * @param fly the fly-in
 * @param car the car it ends on
 * @param progress 0 (the hold, the whole level) to 1 (on the car)
 * @returns the view's centre (m) and zoom
 */
export function flyViewAt(fly: Fly, car: CamCar, progress: number) {
  // ease-in-out cubic
  const eased = progress < 0.5 ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
  const lead = 0.35, targetX = car.x + car.vx * lead, targetY = car.y + car.vy * lead;
  // the PAN leads the zoom (ease-out), so by the tile hand-over the view is already round the
  // car, where its tiles were pre-painted
  const pan = 1 - Math.pow(1 - progress, 3);
  return {
    x: fly.cx + (targetX - fly.cx) * pan,
    y: fly.cy + (targetY - fly.cy) * pan,
    // ease in log space: even feel
    zoom: Math.exp(Math.log(fly.z0) + (Math.log(fly.zEnd ?? 1) - Math.log(fly.z0)) * eased),
  };
}

/**
 * Advance the fly-in one frame.
 * @param ctx camera context
 * @param car the followed car
 * @param wallDt wall-clock frame time
 * @returns true while the fly-in runs
 */
function stepFly(ctx: CameraCtx, car: CamCar, wallDt: number) {
  const { view, cam, camState } = ctx;
  if (!camState.fly) return false;
  camState.fly.t += wallDt;
  // (it lands at the zoom the rig fits at, the speed zoom's own spring takes over there)
  const rig = longRig(car);
  camState.fly.zEnd = rig ? Math.max(ZOOM_MIN, Math.min(1, rigZoom(rig, view, false))) : 1;
  const progress = Math.min(1, Math.max(0, camState.fly.t - FLY_HOLD) / FLY_TIME);
  const place = flyViewAt(camState.fly, car, progress);
  cam.x = place.x;
  cam.y = place.y;
  view.zoom = place.zoom;
  if (progress >= 1) camState.fly = null;
  cam.lx = undefined;
  return true;
}

/**
 * Ease the zoom out with speed (or hold the pinned zoom).
 * @param ctx camera context
 * @param car the followed car
 * @param wallDt wall-clock frame time
 */
function stepZoom(ctx: CameraCtx, car: CamCar, wallDt: number) {
  const { view, camState } = ctx;
  syncLessonScene(ctx);
  if (camState.scene) { view.zoom = camState.scene.zoom; return; }
  if (camState.pinZoom) { view.zoom = camState.pinZoom; return; }
  // PROPORTIONAL TO SPEED, properly: hold the TIME-to-horizon constant rather than easing along
  // an arbitrary curve. You always see LOOKAHEAD seconds of road, so the distance visible scales
  // directly with how fast you are covering it - which is what "zoom out proportional to speed"
  // actually means for a driver. visible = W / (PPM * zoom) = v * LOOKAHEAD  =>  zoom = W /
  // (PPM*v*T). from a SLOW-AVERAGED speed (time constant ~1.5 s): braking into a corner and
  // powering out no longer breathes the view
  const vNow = Math.hypot(car.vx, car.vy);
  camState.vZoom = camState.vZoom === null ? vNow
    : camState.vZoom + (vNow - camState.vZoom) * (1 - Math.exp(-0.65 * wallDt));
  const speed = camState.vZoom;
  // the zoom hold looks further ahead (owner: "it could maybe zoom out a bit easier with speed")
  const lookahead = LOOKAHEAD * ZOOM_SPRING_LOOKAHEAD;
  const want = speed > 1 ? view.W / (view.PPM * speed * lookahead) : 1;
  // (a long vehicle's fit is a second ceiling on the target, eased by the same spring)
  const rig = longRig(car);
  const ceiling = rig ? rigZoom(rig, view, camState.reversing === true, hudArea(ctx)) : 1;
  const lap = lapCap(ctx, car, Math.max(speed, vNow));
  const cap = Math.min(leadZoomCap(view.H, view.PPM, car.y), lap);
  const target = Math.max(ZOOM_MIN, Math.min(1, want, ceiling, cap));
  springZoom(ctx, target, wallDt);
}

/** (?clearlessons, lesson 4) The zoom that keeps 2.4 s of the road ahead in view, clear of the HUD.
 * */
function lapCap(ctx: CameraCtx, car: CamCar, speed: number): number {
  if (!leadCam.lap) return 1;
  const heading = (car as CamCar & { heading: number }).heading;
  const moving = Math.hypot(car.vx, car.vy);
  const dirX = moving > 1.5 ? car.vx / moving : Math.cos(heading);
  const dirY = moving > 1.5 ? car.vy / moving : Math.sin(heading);
  return lapZoomCap(ctx.view.W, ctx.view.H, ctx.view.PPM, speed, dirX, dirY);
}

// ZOOM HOLD. An eased zoom moved a little almost every frame while driving (tools/wobblecheck,
// sandbox ~100 km/h: the zoom alone moved the screen edge 0.83 px a frame), so the ground swelled
// and shrank under a car that stayed still: motion sickness. Here the zoom HOLDS until the speed
// target is more than ZOOM_HOLD_BAND away (ZOOM_OUT_BAND for a zoom-out), then MOVES, and holds
// again.
// The move is a critically damped spring on the zoom's log, chasing the target as it is NOW (owner
// 2026-10-16, "chunky lumpy zoom out"; approved "zooms good"). It was a fixed eased glide to the
// target of its start: under hard acceleration the target ran on, so the zoom went out in a
// staircase (a long straight from rest: ~0.8 s glides with 0.3-1.6 s stops between, some ending and
// the next starting at once - a lump). The spring keeps its speed while the target keeps moving and
// starts with no jump in speed (from rest to full zoom-out: one move). It STOPS (eases to a halt,
// then holds) once within ZOOM_CATCH of the target, or when the target turns back behind it (a lift
// or a brake on a zoom-out): chasing to the last per cent crept after a target that drifts on for a
// second or two after every speed change (it follows the smoothed speed). Under hard acceleration
// the spring trails the target by more than ZOOM_CATCH, so it does not stop. wobblecheck sandbox:
// still in 45 % of frames (the glides 64 %: each move now ends smoothly instead of where it was
// aimed). A brisker spring (3.5) brought a stop back on the straight.
const ZOOM_HOLD_BAND = 0.2;       // fraction of the target zoom
const ZOOM_CATCH = 0.05;          // fraction of the target zoom: near enough, ease to a stop
// owner: "zoom out a bit easier with speed": a zoom-out starts sooner (a zoom-in keeps the wider
// ZOOM_HOLD_BAND, so lifting into a corner stays calm), and the view keeps more road ahead
const ZOOM_OUT_BAND = 0.12;       // fraction of the target zoom
const ZOOM_SPRING_LOOKAHEAD = 1.2;  // x LOOKAHEAD: full zoom-out at ~140 km/h, not ~170
const ZOOM_SPRING = 2.5;          // 1/s, the spring's rate (a step is ~90 % caught in 1.6 s)
const ZOOM_RATE_MAX = 1.2;        // halvings per s, the fastest the zoom moves
const ZOOM_STILL = 0.05;          // halvings per s: slow enough to let go

/**
 * Holds the zoom, or moves it toward the speed target (a critically damped spring on log2 zoom).
 * @param ctx camera context
 * @param target the speed zoom wanted now
 * @param wallDt wall-clock frame time, s
 */
function springZoom(ctx: CameraCtx, target: number, wallDt: number) {
  const { view, camState } = ctx;
  let move = camState.zoomSpring;
  // something else moved the zoom (the fly-in, a restart): start again from where it is
  if (move && view.zoom !== move.last) move = camState.zoomSpring = null;
  if (!move) {
    const band = target < view.zoom ? ZOOM_OUT_BAND : ZOOM_HOLD_BAND;
    if (Math.abs(target - view.zoom) <= band * target) return;
    move = camState.zoomSpring = {
      rate: 0, way: Math.sign(target - view.zoom), caught: false, last: view.zoom };
  }
  // a long frame (a hitch, a hidden tab) moves no further than a tenth of a second
  const dt = Math.min(wallDt, 0.1);
  if (Math.abs(target - view.zoom) <= ZOOM_CATCH * target) move.caught = true;
  // the gap counts only on the move's own way (a target back behind it stops the move), and not
  // at all once caught: the spring then only brakes
  const gap = move.caught ? 0
    : move.way * Math.max(0, move.way * Math.log2(target / view.zoom));
  move.rate += (ZOOM_SPRING * ZOOM_SPRING * gap - 2 * ZOOM_SPRING * move.rate) * dt;
  move.rate = Math.max(-ZOOM_RATE_MAX, Math.min(ZOOM_RATE_MAX, move.rate));
  view.zoom *= Math.pow(2, move.rate * dt);
  move.last = view.zoom;
  if (gap === 0 && Math.abs(move.rate) < ZOOM_STILL) camState.zoomSpring = null;
}

/**
 * A set of world points as a box on the screen.
 * @param points the corners, world m
 * @param cam the camera
 * @param view the view
 * @param ppm pixels per metre now
 * @returns the box's centre and half extents, css px
 */
function screenBoxOf(points: [number, number][], cam: Cam, view: View, ppm: number) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [worldX, worldY] of points) {
    const x = (worldX - cam.x) * ppm + view.W / 2, y = (worldY - cam.y) * ppm + view.H / 2;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { centreX: (minX + maxX) / 2, centreY: (minY + maxY) / 2, halfX: (maxX - minX) / 2,
    halfY: (maxY - minY) / 2 };
}

/**
 * The car kept out from under the HUD: after the follow and the zoom, the camera
 * moves just enough that the car's box on screen (its length x width at its heading) clears
 * every HUD piece (render/hudclear.ts), moved toward that with its speed changing smoothly
 * (followPush: the fly-in's hand-over and a piece that appears too - MEASURED, taken whole at the
 * hand-over it jumped 33 px at 667x375); taken whole after a teleport. Not in the fly-in or the
 * menu's view. The push reads the car where the follow put it, never where the
 * push moved it, so it cannot fight the look-ahead.
 * @param ctx camera context
 * @param car the followed car
 * @param wallDt the wall-clock frame time, s
 */
function clearHud(ctx: CameraCtx, car: ClearCar, wallDt: number) {
  const { view, cam, camState, clear } = ctx;
  if (!ctx.keepout || camState.fly || camState.menuView || camState.scene) return;
  const rects = ctx.keepout(view.W, view.H);
  const ppm = ctx.PPMz(), cos = Math.abs(Math.cos(car.heading)),
    sin = Math.abs(Math.sin(car.heading)), halfLen = car.spec.len / 2 * ppm,
    halfWid = car.spec.wid / 2 * ppm;
  let box = { centreX: (car.x - cam.x) * ppm + view.W / 2,
    centreY: (car.y - cam.y) * ppm + view.H / 2, halfX: cos * halfLen + sin * halfWid,
    halfY: sin * halfLen + cos * halfWid };
  // ?hudrig: the whole rig is kept clear, and on the highway centred in the free area
  const area = hudArea(ctx);
  let centring = 0;
  if (area) {
    box = screenBoxOf(fitBox(car), cam, view, ppm);
    if (LEVEL.endless && LEVEL._hw) centring = (area.x0 + area.x1) / 2 - box.centreX;
    box.centreX += centring;
  }
  const [pushRight, wantDown] = hudClearPush(box, rects, view.W, view.H);
  const wantRight = pushRight + centring;
  // (the HUD's push never takes the long vehicle's rig off the screen)
  const rig = longRig(car);
  const limits = rig ? pushLimits(rig, cam, view, ppm) : null;
  const right = limits ? Math.max(limits.x[0], Math.min(limits.x[1], wantRight)) : wantRight;
  const down = limits ? Math.max(limits.y[0], Math.min(limits.y[1], wantDown)) : wantDown;
  // (not a number on the first frame: that counts as one too)
  const whole = !(Math.hypot(car.x - clear.carX, car.y - clear.carY) <= CLEAR_TELEPORT_M);
  clear.carX = car.x;
  clear.carY = car.y;
  cam.x -= followPush(clear.x, right, wallDt, whole) / ppm;
  cam.y -= followPush(clear.y, down, wallDt, whole) / ppm;
}

/**
 * Build the camera layer.
 * @param view the canvas view
 * @param cam the camera
 * @param helpers the floor painters, palette snap and tile prefetch
 * @returns the camera state and the follow / zoom / fly-in entry points
 */
export function createCamera(view: View, cam: Cam, helpers: CameraHelpers) {
  const {
    PPMz, drawFloor, drawZones, drawLanes, drawTrackRibbon, drawPatches, drawCovers,
    drawCurvedKerbs,
  } = helpers;
  const camState: CamState = {
    fly: null, ovCache: null, vZoom: null, pinZoom: null, zoomSpring: null,
  };
  const ctx: CameraCtx = {
    view, cam, camState, PPMz, drawFloor, drawZones, drawLanes, drawTrackRibbon, drawPatches,
    drawCovers, drawCurvedKerbs, keepout: null,
    clear: { x: { pos: 0, vel: 0, goal: 0 }, y: { pos: 0, vel: 0, goal: 0 }, carX: NaN,
      carY: NaN },
  };
  return {
    camState,
    follow: (car: CamCar, wallDt: number) => {
      followCar(ctx, car, wallDt);
      // (?flylive: while the menu race or the home sits idle, the lift's overview is painted a
      // band a frame, so the climb finds it done)
      // (?flyfields: the fly paints its own pictures of the ground; the endless road has none)
      const isOverviewWanted = FIX.flylive && (!FIX.flyfields || !!LEVEL.endless);
      if (isOverviewWanted && !camState.lift && (camState.menuView || camState.scene)) {
        warmOverview(ctx, 1);
      }
    },
    updateFly: (car: CamCar, wallDt: number) => stepFly(ctx, car, wallDt),
    updateZoom: (car: CamCar, wallDt: number) => stepZoom(ctx, car, wallDt),
    clearHud: (car: ClearCar, wallDt: number) => clearHud(ctx, car, wallDt),
    setHudKeepout: (source: (width: number, height: number) => ClearRect[]) => {
      ctx.keepout = source;
    },
    // (?storyhub) the hub scene holds this view (null: follow the car)
    setScene: (scene: CamState['scene']) => {
      camState.scene = scene;
      if (scene) view.zoom = scene.zoom;
    },
    // the fly's lift on this frame's view only (blitWorld puts the zoom back, the follow sets the
    // camera again)
    applyLift: () => {
      const lift = camState.lift;
      camState.shownZoom = lift ? lift.zoom : view.zoom;
      if (!lift) return;
      view.zoom = lift.zoom;
      const hold = lift.hold;
      if (hold) {
        cam.x = hold.x + (cam.x - hold.x) * hold.shareX;
        cam.y = hold.y + (cam.y - hold.y) * hold.shareY;
      }
      cam.x += lift.x;
      cam.y += lift.y;
    },
    // (?storyhub) the fly's lift on the view of the frame (null: none)
    // (the level's overview is painted at the first call, kept per level: camera.ts)
    setLift: (lift: { x: number; y: number; zoom: number } | null, isLazy = false) => {
      if (!lift) {
        camState.lift = null;
        return;
      }
      if (camState.lift) camState.lift.hold = null;
      const kept = camState.lift ??= { x: 0, y: 0, zoom: 1, ov: null };
      // (a lazy lift takes the overview if it is kept and paints none: the landing on a new level,
      // whose bands are painted while the old picture still covers it)
      Object.assign(kept, lift, { ov: isLazy ? keptOverview(ctx) : getLevelOverview(ctx) });
    },
    flyIn: () => startFlyIn(ctx),
    thumbnail: (size = 320) => paintThumbnail(ctx, size),
    // a world rectangle painted flat, size px wide (render/flyview.ts)
    paintFlat: (left: number, top: number, right: number, bottom: number, size: number) =>
      paintOverview(ctx, left, top, right, bottom, size),
    levelOverview: () => getLevelOverview(ctx),
    warmOverview: (bands: number) => warmOverview(ctx, bands),
    FLY_HANDOVER, FLY_PREFETCH,
  };
}
