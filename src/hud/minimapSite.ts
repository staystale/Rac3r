// hud/minimapSite.ts - THE SITE'S MINIMAP (?tcminimap): at a level with a road network and no
// single lap to follow (the Test Centre: Level.learners) the minimap's window shows the SITE ROADS
// around the car - every lane of the level and its ring that lies in the window - instead of the
// lap's centreline ahead, and the learner cars near you as dots. The roads are the level's own
// (the lanes and the ring the traffic's road graph, ai/roadGraph.ts, is cut from), drawn in the
// minimap's own two strokes: the ring as the main road, the lanes thin as the highway's side roads
// (hud/minimapHighway.ts). The window's orientation, scale and lead are hud/minimap.ts's.
// Roads are cut once per level into short chunks with a box each, so a frame tests the chunks, not
// the roads (no work scaling with cars x roads).
import { FIX } from '../core/fixes.ts';
import type { HudGame } from './hudtypes.ts';
import type { Level, Point } from '../world/types.ts';

// points in a chunk of road; m: the ring's points are thinned to about this apart; m of padding a
// chunk's box gets for the stroke
const CHUNK_PTS = 10, RING_STEP_M = 6, BOX_PAD_M = 4;
// css px: a learner car's dot (a rival's is 3)
const LEARNER_R_PX = 2.6;

/** A short run of road with the box it lies in. */
interface Chunk { pts: Point[]; minX: number; minY: number; maxX: number; maxY: number }

/** A level's roads, cut. */
interface SiteRoads { lanes: Chunk[]; ring: Chunk[] }

const CUT = new WeakMap<Level, SiteRoads>();

/**
 * Whether the minimap shows the site's roads on this level.
 * @param level the level
 * @returns true at a learner site with the switch on
 */
export const isSiteMap = (level: Level): boolean => FIX.tcminimap && !!level.learners
  && (level.lanes?.length ?? 0) > 0;

/**
 * A polyline cut into chunks that share their end points.
 * @param pts the points
 * @returns the chunks
 */
function chunksOf(pts: Point[]): Chunk[] {
  const out: Chunk[] = [];
  for (let from = 0; from < pts.length - 1; from += CHUNK_PTS - 1) {
    const run = pts.slice(from, from + CHUNK_PTS);
    const across = run.map((point) => point[0]), down = run.map((point) => point[1]);
    out.push({ pts: run, minX: Math.min(...across) - BOX_PAD_M, minY: Math.min(...down) - BOX_PAD_M,
      maxX: Math.max(...across) + BOX_PAD_M, maxY: Math.max(...down) + BOX_PAD_M });
  }
  return out;
}

/**
 * The level's roads cut into chunks (once per level).
 * @param level the level
 * @returns the lanes' and the ring's chunks
 */
function siteRoadsOf(level: Level): SiteRoads {
  let roads = CUT.get(level);
  if (roads) return roads;
  const lanes = (level.lanes ?? []).filter((lane) => lane.pts.length > 1)
    .flatMap((lane) => chunksOf(lane.pts));
  const ringPts: Point[] = [];
  let lastX = Infinity, lastY = Infinity;
  const sub = level.subtrack?.pts ?? [];
  sub.forEach((point, i) => {
    const isEnd = i === sub.length - 1;
    if (Math.hypot(point.x - lastX, point.y - lastY) < RING_STEP_M && !isEnd) return;
    ringPts.push([point.x, point.y]);
    lastX = point.x;
    lastY = point.y;
  });
  if (sub.length) ringPts.push([sub[0].x, sub[0].y]);
  roads = { lanes, ring: chunksOf(ringPts) };
  CUT.set(level, roads);
  return roads;
}

/**
 * Strokes the chunks near a spot, in the given strokes.
 * @param ctx the HUD context (world transform set)
 * @param chunks the chunks
 * @param car where the car is, m
 * @param reach m from the car
 * @param scale css px per m
 * @param strokes the stroke widths (css px) and colours
 */
function strokeChunks(ctx: CanvasRenderingContext2D, chunks: Chunk[], car: { x: number; y: number },
  reach: number, scale: number, strokes: [number, string][]) {
  const near = chunks.filter((chunk) => chunk.maxX > car.x - reach && chunk.minX < car.x + reach
    && chunk.maxY > car.y - reach && chunk.minY < car.y + reach);
  for (const [width, colour] of strokes) {
    ctx.lineWidth = width / scale;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    for (const chunk of near) {
      chunk.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    }
    ctx.stroke();
  }
}

/**
 * Draws the site's roads in the window (the window's world transform is set): the lanes thin, the
 * ring over them as the main road.
 * @param ctx the HUD context
 * @param level the level
 * @param car where your car is, m
 * @param reach m from your car the window shows
 * @param scale css px per m
 * @param strokes [the lanes' strokes, the ring's strokes]
 */
export function drawSiteRoads(ctx: CanvasRenderingContext2D, level: Level,
  car: { x: number; y: number }, reach: number, scale: number,
  strokes: [[number, string][], [number, string][]]) {
  const roads = siteRoadsOf(level);
  strokeChunks(ctx, roads.lanes, car, reach, scale, strokes[0]);
  strokeChunks(ctx, roads.ring, car, reach, scale, strokes[1]);
}

/**
 * Draws the learner cars near you as dots (the window's world transform is set): the ones with
 * their engines on.
 * @param ctx the HUD context
 * @param game the game (your car, the traffic)
 * @param reach m from your car
 * @param scale css px per m
 */
export function drawSiteLearners(ctx: CanvasRenderingContext2D, game: HudGame, reach: number,
  scale: number) {
  const world = game.traffic?.roamWorld?.();
  if (!world) return;
  const car = game.car;
  for (const entry of world.cars) {
    const learner = entry.car;
    if (learner.engineOff || Math.hypot(learner.x - car.x, learner.y - car.y) > reach) continue;
    ctx.beginPath();
    ctx.arc(learner.x, learner.y, LEARNER_R_PX / scale, 0, Math.PI * 2);
    ctx.fillStyle = '#e9e9ec';
    ctx.fill();
    ctx.lineWidth = 1.2 / scale;
    ctx.strokeStyle = '#141416';
    ctx.stroke();
  }
}
