// hud/minimap.ts — THE MINIMAP (owner, 2026-10-16, mockup B of three): a small round window under
// the top-left buttons showing the road AHEAD of the car ("so it's always clear which corner etc is
// next"). It faces the SAME WAY AS THE MAIN VIEW (owner: "the car on the mini map should face the
// same direction as the actual car, the road matching too"; it was turned heading-up at first): the
// window follows the car, pushed ahead of it in the direction of travel like the camera's lead. The
// road ahead (the level's centreline) fades out at its far end; your car is the chevron, pointing
// where the car points, rivals in the window are dots, and a thin bar under it is the stage / lap
// progress. No box, see-through,
// never touchable. Levels without a road (the lab floors) get none; the endless highway shows the
// road ahead without a progress bar (owner: "highway levels should have a minimap too"; approved).
// ON / OFF lives in the pause menu, remembered per difficulty mode: on in MOBILE, GAME and REALISH,
// off in RICH, and locked off in REAL (owner).
// THE PROGRESS BAR: with the pause menu's HUD list (the default) it is a choice of its own,
// remembered per difficulty mode with the minimap's defaults (never locked); with the minimap
// off it shows alone at the top of the window's place. Without the list it comes and goes with
// the window.

import { LEVEL } from '../world/state.ts';
import { FIX } from '../core/fixes.ts';
import { progressNow as testProgressNow } from '../missions/progressnow.ts';
import { MARGIN } from './widgets.ts';
import { COMPASS_PX, drawCompass } from './compass.ts';
import { nextGateHeading } from '../game/gates.ts';
import { jokerLane } from '../world/joker.ts';
import { COL } from '../world/colours.ts';
import { HUDCOL } from './hudpalette.ts';
import type { PitLevel } from '../world/pitlane.ts';
import { inTrackUnderpass } from '../world/trackunder.ts';
import { drawHighwayMarks, drawHighwaySideRoads, SIDE_STROKES } from './minimapHighway.ts';
import { drawSiteLearners, drawSiteRoads, isSiteMap } from './minimapSite.ts';
import type { HudState, HudGame } from './hudtypes.ts';
import type { HudRects } from './layout.ts';
import type { HudRect } from './widgets.ts';
import type { Level, TrackPoint } from '../world/types.ts';

const SIZE = 120;            // css px, the window's diameter
const GAP = 10;              // css px under the buttons above it
const LEAD_SHARE = 0.45;     // of the window's radius: how far ahead of the car its centre sits
// ZOOMS WITH THE CAMERA (owner: "the mini map should zoom in n out with the camera / car speed"):
// its scale is the main view's divided by MAP_SHRINK, so it shows ~140 m ahead fully zoomed in and
// ~450 m fully out, and follows the camera's own smooth zoom
const MAP_SHRINK = 30;
const FADE_SHARE = 0.35;     // of the road ahead: the far end that fades out
// 1/s: the lead turns after the direction of travel (a slide does not swing it)
const LEAD_EASE = 4;
const ROAD_WIND = 1.4;       // x the straight-line reach: road shown ahead, as it winds
const NEAR_POINTS = 40;      // centreline points searched round the last match each frame
const LOST_M = 40;           // m off the matched point: search the whole centreline again
const OPACITY = 0.85;
// m past the window's reach a side road's sampled points may lie and still have a piece in view
const SIDE_ROAD_PAD_M = 120;

// DIFFICULTY MODES (menu/setup.ts DIFF: MOBILE, GAME, REALISH, RICH, REAL): the default per mode,
// and the one mode where it is locked off. REALISH counts as easy (owner, 2026-10-16: it is the
// default difficulty)
// (owner 11-10: "Hud should be on automatically if it can be on for that difficulty level") on in
// every mode; the choices kept under new keys - the device's earlier ones started afresh once
const DEFAULT_ON = [true, true, true, true, true];
const KEY_V = 'v2.';
const LOCKED_MODE = 4;
const MINIMAP_KEY = 'rac3r.minimap.', PROGRESS_KEY = 'rac3r.progress.';

// the road's two strokes, css px wide: a dark rim, then the pale road (the lap and the joker lane)
const ROAD_STROKES: [number, string][] = [[7, 'rgba(20,20,22,0.55)'], [3.5,
  'rgba(236,231,220,0.95)']];

/**
 * A HUD piece's setting in a difficulty mode (the minimap, its progress bar, the track temp
 * gauge): the device's choice, else the mode's default (DEFAULT_ON); off and locked in
 * LOCKED_MODE when the piece is lockable.
 * @param prefix the storage key's prefix, e.g. 'rac3r.minimap.'
 * @param mode difficulty 0 (MOBILE) .. 4 (REAL)
 * @param lockable whether REAL locks it off
 * @returns {{on: boolean, locked: boolean}} on, and whether the mode allows a change
 */
export function modeSetting(prefix: string, mode: number, lockable: boolean) {
  if (lockable && mode >= LOCKED_MODE) return { on: false, locked: true };
  let shown = DEFAULT_ON[mode] ?? false;
  try {
    const stored = localStorage.getItem(prefix + KEY_V + mode);
    if (stored !== null) shown = stored === '1';
  } catch { /* no storage: the default */ }
  return { on: shown, locked: false };
}

/**
 * Remembers a HUD piece's choice for a difficulty mode (not where the mode locks it).
 * @param prefix the storage key's prefix
 * @param mode difficulty 0..4
 * @param shown shown or not
 * @param lockable whether REAL locks it off
 */
export function setModeSetting(prefix: string, mode: number, shown: boolean, lockable: boolean) {
  if (lockable && mode >= LOCKED_MODE) return;
  try {
    localStorage.setItem(prefix + KEY_V + mode, shown ? '1' : '0');
  } catch { /* no storage: this session only */ }
}

/**
 * The minimap setting of a difficulty mode (locked off in REAL).
 * @param mode difficulty 0..4
 * @returns {{on: boolean, locked: boolean}} on, and whether the mode allows a change
 */
export const minimapSetting = (mode: number) => modeSetting(MINIMAP_KEY, mode, true);

/**
 * Remembers the minimap choice for a difficulty mode.
 * @param mode difficulty 0..4
 * @param shown shown or not
 */
export const setMinimapSetting = (mode: number, shown: boolean) => setModeSetting(MINIMAP_KEY, mode,
  shown, true);

/**
 * The progress bar's setting of a difficulty mode (the minimap's defaults, never locked).
 * @param mode difficulty 0..4
 * @returns shown
 */
export const progressSetting = (mode: number) => modeSetting(PROGRESS_KEY, mode, false).on;

/**
 * Remembers the progress bar choice for a difficulty mode.
 * @param mode difficulty 0..4
 * @param shown shown or not
 */
export const setProgressSetting = (mode: number, shown: boolean) =>
  setModeSetting(PROGRESS_KEY, mode, shown, false);

// across frames: the matched centreline point and the eased heading (one HUD, one minimap)
const mapState: { idx: number; heading: number | null; level: Level | null } =
  { idx: 0, heading: null, level: null };
// is it shown: main.ts hands in the source (?minimap=0, the mode, the pause setting)
let shownNow = () => false;
// is the progress bar shown: null = with the window (no HUD list); main.ts hands in the source
let progressNow: (() => boolean) | null = null;
// the endless highway too (not there)

/** @returns whether a lesson's or test's own progress box takes the bar's place (?testprogress) */
const barHidden = (): boolean => FIX.testprogress && testProgressNow() !== null;
// the main view's css px per m (the camera zoom included)
let viewScale = () => 20;

/**
 * Sets what decides, every frame, whether the minimap shows.
 * @param source true when shown
 */
export function setMinimapSource(source: () => boolean) {
  shownNow = source;
}

/**
 * Sets what decides, every frame, whether the progress bar shows (the HUD list); null = with the
 * window.
 * @param source true when shown
 */
export function setProgressSource(source: () => boolean) {
  progressNow = source;
}

// css px: your pit box's dot on the minimap (?pitstops)
const BOX_DOT_PX = 3.5;

/**
 * Draws the level's joker lane as road (the same two strokes as the lap), under the lap so the
 * junctions read as one road; or (?pitstops, a race with pit stops) the pit lane the same, with
 * your box a dot over it (drawPitBoxDot).
 * @param ctx the HUD context, in world units
 * @param game the game (pitBox: pit stops on)
 * @param scale css px per m
 */
function drawJokerLane(ctx: CanvasRenderingContext2D, game: HudGame, scale: number) {
  const pits = game.pitBox ? (LEVEL as PitLevel).pits : null;
  const lane = LEVEL.joker ? jokerLane(LEVEL) : pits;
  if (!lane) return;
  for (const [width, colour] of ROAD_STROKES) {
    ctx.lineWidth = width / scale;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    lane.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
}

/**
 * ?pitstops: your pit box as a dot on the minimap, over the road, in its marking's colour (the
 * theme orange: render/pitbox.ts).
 * @param ctx the HUD context, in world units
 * @param game the game (pitBox)
 * @param scale css px per m
 */
function drawPitBoxDot(ctx: CanvasRenderingContext2D, game: HudGame, scale: number) {
  if (!game.pitBox) return;
  ctx.fillStyle = COL.theme;
  ctx.beginPath();
  ctx.arc(game.pitBox.x, game.pitBox.y, BOX_DOT_PX / scale, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Sets where the minimap reads the main view's scale, so it zooms with the camera.
 * @param source the main view's css px per m
 */
export function setMinimapView(source: () => number) {
  viewScale = source;
}

/**
 * The centreline point nearest the car: round the last match, or everywhere when lost.
 * @param pts the centreline points
 * @param x car x, m
 * @param y car y, m
 * @returns the point's index
 */
function nearestPoint(pts: TrackPoint[], x: number, y: number, under: boolean) {
  let best = mapState.idx, bestD = Infinity;
  const segs = LEVEL.subtrack && LEVEL.subtrack.under ? LEVEL.subtrack.segs : null;
  const look = (i: number) => {
    const index = (i + pts.length) % pts.length, point = pts[index];
    // at a crossover only the road the car is on (world/trackunder.ts)
    if (segs && !!segs[index]?.under !== under) return;
    const distSq = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distSq < bestD) { bestD = distSq; best = index; }
  };
  for (let i = mapState.idx - NEAR_POINTS; i <= mapState.idx + NEAR_POINTS; i++) look(i);
  if (bestD > LOST_M * LOST_M) for (let i = 0; i < pts.length; i++) look(i);
  mapState.idx = best;
  return best;
}

/**
 * The window's place: under the lowest button of the top-left column.
 * @param rects the HUD layout
 * @returns {{x: number, y: number}} the window's top-left corner, css px
 */
function minimapAt(rects: HudRects) {
  let bottom = MARGIN;
  // under the buttons in its column (the RESTART row; the ? when it drops to row two)
  for (const rect of [rects.restart, rects.reset, rects.help])
    if (rect.x < MARGIN + SIZE) bottom = Math.max(bottom, rect.y + rect.h);
  return { x: MARGIN, y: bottom + GAP };
}

/**
 * Draws the road ahead (the fading centreline), turned so the car's heading is up.
 * @param ctx the HUD context, centred on the car, scaled to m
 * @param pts the centreline points
 * @param from index of the car's point
 * @param lap a lap circuit's length (it wraps), or null on a stage
 * @param scale css px per m
 * @param span m of road drawn ahead of the car and behind it
 */
function drawRoad(ctx: CanvasRenderingContext2D, pts: TrackPoint[], from: number,
  lap: number | null,
  scale: number, span: { ahead: number; behind: number }) {
  const fade = span.ahead * FADE_SHARE;
  const startDist = pts[from].dist;
  // m from the car's point along the road, forward (> 0) or back; a lap wraps at the line
  const ahead = (point: TrackPoint) =>
    (lap ? (point.dist - startDist + lap) % lap : point.dist - startDist);
  const behind = (point: TrackPoint) =>
    (lap ? (startDist - point.dist + lap) % lap : startDist - point.dist);
  const pointAt = (i: number) => (lap ? pts[(i + pts.length) % pts.length] : pts[i]);
  let first = from, last = from;
  const half = pts.length / 2;
  while (first > from - half && pointAt(first - 1) && behind(pointAt(first - 1)) <= span.behind)
    first--;
  while (last < from + half && pointAt(last + 1) && ahead(pointAt(last + 1)) <= span.ahead)
    last++;
  // the solid stretch is one path; only the fading far end is stroked a segment at a time
  const solidTo = span.ahead - fade, base = ctx.globalAlpha;   // base: the window's opacity
  let solidEnd = first;
  while (solidEnd < last && (solidEnd + 1 <= from || ahead(pointAt(solidEnd + 1)) <= solidTo))
    solidEnd++;
  for (const [width, colour] of ROAD_STROKES) {
    ctx.lineWidth = width / scale;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.moveTo(pointAt(first).x, pointAt(first).y);
    for (let i = first + 1; i <= solidEnd; i++) ctx.lineTo(pointAt(i).x, pointAt(i).y);
    ctx.stroke();
    for (let i = solidEnd + 1; i <= last; i++) {
      const point = pointAt(i), prev = pointAt(i - 1);
      ctx.globalAlpha = base * Math.max(0, Math.min(1, (span.ahead - ahead(point)) / fade));
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
    ctx.globalAlpha = base;
  }
}

/**
 * Draws the rivals within reach of your car as dots (world units: the window's transform is set).
 * @param ctx the HUD context
 * @param game the game (car, ai)
 * @param reach m from your car
 * @param scale css px per m
 */
function drawRivals(ctx: CanvasRenderingContext2D, game: HudGame, reach: number, scale: number) {
  const car = game.car;
  for (const entry of game.ai || []) {
    const rival = entry.car;
    if (Math.hypot(rival.x - car.x, rival.y - car.y) > reach) continue;
    ctx.beginPath();
    ctx.arc(rival.x, rival.y, 3 / scale, 0, Math.PI * 2);
    ctx.fillStyle = '#e9e9ec';
    ctx.fill();
    ctx.lineWidth = 1.2 / scale;
    ctx.strokeStyle = '#141416';
    ctx.stroke();
  }
}

/**
 * Draws your car: the chevron, pointing where the car points.
 * @param ctx the HUD context (css px)
 * @param carX the car's place in the window, css px
 * @param carY the car's place in the window, css px
 * @param heading the car's heading, rad
 */
function drawCarMark(ctx: CanvasRenderingContext2D, carX: number, carY: number, heading: number) {
  ctx.save();
  ctx.translate(carX, carY);
  ctx.rotate(heading + Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(0, -6.5);
  ctx.lineTo(5, 4);
  ctx.lineTo(0, 1.2);
  ctx.lineTo(-5, 4);
  ctx.closePath();
  ctx.fillStyle = HUDCOL.mapArrow;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the progress bar under the window: along the stage to the finish, or round the lap. The
 * endless road has no finish, so none there.
 * @param ctx the HUD context (css px)
 * @param x the bar's left edge, css px
 * @param y the bar's top edge, css px
 * @param dist m along the road of the car's point
 * @param lap m in a lap of the road
 */
function drawProgress(ctx: CanvasRenderingContext2D, x: number, y: number, dist: number,
  lap: number) {
  if (LEVEL.endless) return;
  const total = LEVEL.stage ? LEVEL.stage.finish : lap;
  const share = Math.max(0, Math.min(1, dist / total));
  ctx.save();
  ctx.globalAlpha = OPACITY;
  ctx.fillStyle = 'rgba(20,20,22,0.55)';
  ctx.fillRect(x, y, SIZE, 4);
  ctx.fillStyle = HUDCOL.mapProgress;
  ctx.fillRect(x, y, Math.max(2, SIZE * share), 4);
  ctx.restore();
}

/**
 * Draws the minimap and the progress bar, each when shown: road ahead, rivals, your car, progress.
 * They give way to the car list and the tune panel, which open over the same place.
 * @param ctx the HUD context (css px)
 * @param hud the HUD state (expanded, tuneOpen)
 * @param rects the HUD layout
 * @param game the game (car, ai)
 * @param wallDt frame time, s
 */
export function drawHudMinimap(ctx: CanvasRenderingContext2D, hud: HudState, rects: HudRects,
  game: HudGame, wallDt: number) {
  const sub = LEVEL.subtrack;
  // (a Dakar stage: the compass in the minimap's place, no map and no bar - they would show the
  // route: hud/compass.ts)
  if (LEVEL.dakar) {
    const spot = minimapAt(rects);
    drawCompass(ctx, spot.x, spot.y, game.car.heading, nextGateHeading());
    return;
  }
  const mapShown = shownNow(), barShown = !barHidden() && (progressNow ? progressNow() : mapShown);
  if (!mapShown && !barShown) return;
  if (!sub || !sub.pts || sub.pts.length < 2) return;
  if (mapState.level !== LEVEL) Object.assign(mapState, { level: LEVEL, idx: 0, heading: null });
  const idx = nearestPoint(sub.pts, game.car.x, game.car.y, inTrackUnderpass(game.car));
  const { x, y } = minimapAt(rects);
  if (mapShown) drawWindow(ctx, game, x, y, idx, wallDt);
  if (barShown) drawProgress(ctx, x, mapShown ? y + SIZE + 5 : y, sub.pts[idx].dist, sub.totalDist);
}

/**
 * The screen box the minimap and its progress bar take now (the car keeps out of it, hud/
 * keepclear.ts), or null while neither is drawn - the same test as drawHudMinimap.
 * @param rects the layout rectangles
 * @returns the box, css px, or null
 */
export function minimapBox(rects: HudRects): HudRect | null {
  if (LEVEL.dakar) {
    const spot = minimapAt(rects);
    return { x: spot.x, y: spot.y, w: COMPASS_PX, h: COMPASS_PX + 14 };
  }
  const sub = LEVEL.subtrack;
  const mapShown = shownNow(), barShown = !barHidden() && (progressNow ? progressNow() : mapShown);
  if ((!mapShown && !barShown) || !sub || !sub.pts || sub.pts.length < 2) return null;
  const { x, y } = minimapAt(rects), bar = barShown && !LEVEL.endless ? 4 : 0;
  return { x, y, w: SIZE, h: (mapShown ? SIZE + 5 : 0) + bar };
}

/**
 * Draws the minimap's window: the road ahead, rivals and your car.
 * @param ctx the HUD context (css px)
 * @param game the game (car, ai)
 * @param x the window's left edge, css px
 * @param y the window's top edge, css px
 * @param idx the centreline point nearest the car
 * @param wallDt frame time, s
 */
function drawWindow(ctx: CanvasRenderingContext2D, game: HudGame, x: number, y: number, idx: number,
  wallDt: number) {
  const sub = LEVEL.subtrack!, car = game.car, pts = sub.pts;
  const closed = !LEVEL.stage && !LEVEL.endless;
  // the lead follows the direction of travel (the heading when nearly still), eased the short way
  const moving = Math.hypot(car.vx, car.vy) > 2;
  const dir = moving ? Math.atan2(car.vy, car.vx) : car.heading;
  if (mapState.heading === null) mapState.heading = dir;
  const off = dir - mapState.heading, turn = Math.atan2(Math.sin(off), Math.cos(off));
  mapState.heading += turn * (1 - Math.exp(-LEAD_EASE * wallDt));
  const radius = SIZE / 2, centreX = x + radius, centreY = y + radius;
  const lead = radius * LEAD_SHARE, scale = viewScale() / MAP_SHRINK;
  const carX = centreX - lead * Math.cos(mapState.heading);
  const carY = centreY - lead * Math.sin(mapState.heading);
  const span = { ahead: ROAD_WIND * (radius + lead) / scale, behind: (radius - lead) / scale };
  ctx.save();
  ctx.globalAlpha = OPACITY;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius - 1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,20,22,0.32)';
  ctx.fill();
  ctx.clip();
  // world -> window: the main view's way up, the car at (carX, carY)
  ctx.save();
  ctx.translate(carX, carY);
  ctx.scale(scale, scale);
  ctx.translate(-car.x, -car.y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawJokerLane(ctx, game, scale);
  // (the roads leaving the motorway, under it; a side road's points are ~30 m apart)
  const reach = (radius + lead) / scale;
  drawHighwaySideRoads(ctx, game, reach + SIDE_ROAD_PAD_M, scale);
  // (a learner site: its roads round the car, not the lap's line ahead)
  const isSite = isSiteMap(LEVEL);
  if (isSite) drawSiteRoads(ctx, LEVEL, car, reach, scale, [SIDE_STROKES, ROAD_STROKES]);
  else drawRoad(ctx, pts, idx, closed ? sub.totalDist : null, scale, span);
  drawPitBoxDot(ctx, game, scale);
  ctx.globalAlpha = OPACITY;
  drawRivals(ctx, game, reach, scale);
  if (isSite) drawSiteLearners(ctx, game, reach, scale);
  ctx.restore();
  // (the petrol stations and the police, over the road)
  drawHighwayMarks(ctx, game, carX, carY, scale, reach);
  drawCarMark(ctx, carX, carY, car.heading);
  ctx.restore();
}
