import { BASE_FLOOR, inStandardFloor, setFloor, setRect } from "./bounds.ts";
import { cutTapeAtSolids, tooTightForTape } from './tapefair.ts';
import { looseSmallRocks } from './looserocks.ts';
import { addSmallStones, moveStonesOffSolids } from './morestones.ts';
import { spaceOutDressing } from './spaceout.ts';
import { placeSpaced } from './placespaced.ts';
import { crestSignPass } from './crestsigns.ts';
import { trackDressingPass } from './trackdressing.ts';
import { menuCatOf } from './levels/category.ts';
import { LEVEL, setActiveLevel } from "./state.ts";
import { SURFACES, SURFACE_TRAP } from "./surfaces.ts";
import { alongTrack, prepBarriers, solidsFromProps } from "./barriers.ts";
import { autoKerbs } from "./subtrack.ts";
import { laneAt } from "./zones.ts";
import { resetNatLevel } from "./terrain.ts";
import {
  PATCH_CELL, patchKey, PATCH_GRID, PATCH_ORDER, resetPATCH_GRID, HEAT_OFFROAD,
} from "./wear.ts";
import { onTrack, querySubtrack } from "./tyrewall.ts";
import { buildBlend, seededRng, buildInclusions } from "./blend.ts";
import { LEVELS } from "./levels/index.ts";
import { staticCovers } from "./puddles.ts";
import { planBushes } from "./bushplan.ts";
import { makeRoom, noteLevelBuilt, noteLevelPlayed } from "../core/memorybudget.ts";
import type { Barrier, Cone, Lane, Level, Patch, Point, Prop, Subtrack } from "./types.ts";
/**
 * Build (or reuse) the level's blend patches and surface inclusions.
 * Sets LEVEL._blend, LEVEL._coversBase, LEVEL._incl and LEVEL.covers.
 */
function buildLevelPatchSets(): void {
  // ENDLESS levels get NO blend (MEASURED BUG, tools/_dirtroad.mjs: the highway's
  // blend was built ONCE, against whatever road window existed at the first setLevel, then
  // cached through every restart / road type / reseed - 8209 long grass / dirt squares, many on
  // the CURRENT carriageway, which then wore to dirt: "dirt in the road on highway levels". Its
  // zone-edge pass also ignores a zone's rotation, and the fields are all rotated.) The highway
  // draws its own verges; inclusions are skipped there for the same reason.
  if (LEVEL.endless) LEVEL._blend = [];
  if (!LEVEL._blend)
    LEVEL._blend = buildBlend(LEVEL, LEVEL.randomise ? Math.random : seededRng(LEVEL.id));
  // inclusions: built once per level (per layout on a re-randomising level), patches + covers
  if (LEVEL._coversBase === undefined) LEVEL._coversBase = LEVEL.covers || [];
  if (LEVEL.randomise || !LEVEL._incl) {
    LEVEL.covers = LEVEL._coversBase;
    LEVEL._incl = buildInclusions(
      LEVEL,
      LEVEL.randomise ? Math.random : seededRng(LEVEL.id + ':incl'),
    );
  }
  // with the weather the level's own puddles go: the cover field lays its water
  LEVEL._staticCovers = staticCovers(LEVEL, [...LEVEL._coversBase, ...LEVEL._incl.covers]);
  LEVEL.covers = LEVEL._staticCovers;
}
/**
 * Does a generated patch stay clear of every lane (centre and eight points round its reach)?
 * @param patch the patch
 * @returns true when no lane touches it
 */
function isPatchOffLane(patch: Patch): boolean {
  const reach = Math.max(patch.w, patch.h) / 2 + 1;
  for (const offset of [
    [0, 0], [reach, 0], [-reach, 0], [0, reach], [0, -reach],
    [reach, reach], [-reach, -reach], [reach, -reach], [-reach, reach],
  ]) if (laneAt(patch.x + offset[0], patch.y + offset[1])) return false;
  return true;
}
/**
 * Index every patch of LEVEL.allPatches in the patch grid (PATCH_GRID is reset first).
 */
function indexPatchGrid(): void {
  resetPATCH_GRID();
  LEVEL.allPatches!.forEach((patch, order) => PATCH_ORDER.set(patch, order));
  for (const patch of LEVEL.allPatches!) gridPatch(patch);
}
/**
 * Adds one patch to the patch grid's cells.
 * @param patch the patch
 */
function gridPatch(patch: Patch): void {
  const radius = Math.max(patch.w, patch.h) / 2;
  for (let cellX = Math.floor((patch.x - radius) / PATCH_CELL);
    cellX <= Math.floor((patch.x + radius) / PATCH_CELL); cellX++)
    for (let cellY = Math.floor((patch.y - radius) / PATCH_CELL);
      cellY <= Math.floor((patch.y + radius) / PATCH_CELL); cellY++) {
      const key = patchKey(cellX, cellY), cell = PATCH_GRID.get(key);
      if (cell) cell.push(patch);
      else PATCH_GRID.set(key, [patch]);
    }
}
/**
 * Re-indexes the active level's bushes after they changed (the highway's hedges stream with its
 * fields, highway/hedges.ts), and its streamed patches (highway/gorge.ts): the patch list keeps
 * every other patch and takes the bushes and streamed patches now.
 * @param level the level whose bushes changed (nothing to do unless it is the active one)
 */
export function reindexBushes(level: Level): void {
  if (level !== LEVEL || !LEVEL.allPatches) return;
  LEVEL.allPatches = LEVEL.allPatches.filter((patch) => !patch.bush && !patch.streamed)
    .concat(LEVEL._bushes || [], LEVEL._streamed || []);
  indexPatchGrid();
}
/**
 * Adds new bushes to the active level's patches and grid without rebuilding it (the highway's
 * hedges arrive a field at a time): drawn after every patch already there.
 * @param level the level they were added to (nothing to do unless it is the active one)
 * @param bushes the new bushes (already in level._bushes)
 */
export function indexNewBushes(level: Level, bushes: Patch[]): void {
  if (level !== LEVEL || !LEVEL.allPatches) return;
  for (const bush of bushes) {
    PATCH_ORDER.set(bush, LEVEL.allPatches.length);
    LEVEL.allPatches.push(bush);
    gridPatch(bush);
  }
}
/**
 * Builds the current level for driving (or, light, for a menu thumbnail).
 * @param light a THUMBNAIL build: a level whose patches are not built yet skips them. MEASURED
 *   (menu TEST MODE tap, CPU x4): painting the thumbnails spent 2.0 of 3.1 s building every level's
 *   blend squares and inclusions - 0.4-3 m patches, under a pixel on a 320 px thumbnail. The next
 *   full setLevel builds them.
 */
function prepareLevel(light = false): void {
  prepBarriers(LEVEL);
  if (LEVEL.randomise) { LEVEL.randomise(); LEVEL._blend = null; }
  if (light && !LEVEL._blend) {
    LEVEL.allPatches = [...(LEVEL.patches || [])];
    indexPatchGrid();
    return;
  }
  buildLevelPatchSets();
  // KEEP LANES CLEAN (user: Thruston "pits look messy"): blend + inclusion squares
  // picked on the grass next to a lane overlapped onto it and chewed its edge ragged. Drop any
  // generated patch that reaches a lane (authored LEVEL.patches stay).
  const gen = LEVEL.lanes
    ? [...LEVEL._blend!, ...LEVEL._incl!.patches].filter(isPatchOffLane)
    : [...LEVEL._blend!, ...LEVEL._incl!.patches];
  LEVEL.allPatches = [...(LEVEL.patches || []), ...gen];
  indexPatchGrid();
  // BUSHES: planned on the ground just indexed, then drawn over it
  if (!LEVEL._bushes) LEVEL._bushes = planBushes(LEVEL);
  if (!LEVEL._bushes.length) return;
  LEVEL.allPatches.push(...LEVEL._bushes);
  indexPatchGrid();
}

// RALLY TAPE (requirement: rally tape should be contactable and easy to snap — give it POSTS and
// tape SECTIONS — a chance to STICK to cars; used more liberally and CLOSE to the track edge on
// rally / rallycross stages): a tape is a run of light POSTS (loose objects, kind
// 'tapepost', every TAPE_STEP m; cones.ts strings the sections between them and snaps them). On
// every stage / joker level: the old red spectator lines become tape, and BOTH sides of every
// corner get a run close to the edge (inside at half width + 2.5 m, outside beyond the dressing
// at half width + 5.5 m). Pit / painted lines stay lines.
// m: tape posts keep this far beyond a road lane's edge
const TAPE_STEP = 4, LANE_CLEAR = 2.5;
// m a tape post keeps inside the floor's edge: past it a loose object is held on the edge
// (cones/coneStep.ts), so a post placed there jumped onto it as the level began (MEASURED,
// tools/objcheck.mjs: Killder's 6 posts by a corner near the map's edge, moved 1.3-4 m)
const FLOOR_CLEAR = 0.5;
let tapeId = 0;

/**
 * Is a point on a level's floor, FLOOR_CLEAR inside its edge (LEVEL.bounds, else the square
 * +-floor)? The level's own: tape is laid as it is built, before its floor is applied.
 * @param level the level
 * @param x world x
 * @param y world y
 * @returns true when on the floor
 */
function isOnFloor(level: Level, x: number, y: number): boolean {
  const floor = level.floor || BASE_FLOOR, rect = level.bounds;
  const left = rect ? rect.x0 : -floor, right = rect ? rect.x1 : floor,
    bottom = rect ? rect.y0 : -floor, top = rect ? rect.y1 : floor;
  return x > left + FLOOR_CLEAR && x < right - FLOOR_CLEAR && y > bottom + FLOOR_CLEAR
    && y < top - FLOOR_CLEAR;
}
/**
 * Is a point within a road lane (half width + LANE_CLEAR)?
 * @param roads the road lanes (not gravel traps)
 * @param x world x
 * @param y world y
 * @returns true when on a road lane
 */
function isOnRoadLane(roads: Lane[], x: number, y: number): boolean {
  return roads.some((lane) => {
    for (let i = 0; i + 1 < lane.pts.length; i++) {
      const [segX0, segY0] = lane.pts[i], [segX1, segY1] = lane.pts[i + 1],
        vx = segX1 - segX0, vy = segY1 - segY0, lenSq = vx * vx + vy * vy || 1;
      const along = Math.max(0, Math.min(1, ((x - segX0) * vx + (y - segY0) * vy) / lenSq));
      if (Math.hypot(x - segX0 - along * vx, y - segY0 - along * vy)
        < lane.width / 2 + LANE_CLEAR) return true;
    }
    return false;
  });
}
/**
 * The test of a place on one of a level's road lanes (not its gravel traps).
 * @param level the level
 * @returns the test, of a world x and y
 */
export function laneTest(level: Level): (x: number, y: number) => boolean {
  const roads = (level.lanes || []).filter((lane: Lane) => lane.out == null);
  return (x, y) => isOnRoadLane(roads, x, y);
}
/**
 * Collect the tape runs: the old red spectator lines (removed from the barriers) and a run on
 * both sides of every corner.
 * @param level the level (barriers are filtered)
 * @param subtrack the level's subtrack
 * @returns the polylines of the runs
 */
function collectTapeRuns(level: Level, subtrack: Subtrack): Point[][] {
  const runs: Point[][] = [], halfWidth = subtrack.width / 2;
  for (const barrier of level.barriers || [])
    if (barrier.kind === 'line' && barrier.col === '#e23b2e') runs.push(barrier.pts);
  level.barriers = (level.barriers || []).filter(
    (barrier: Barrier) => !(barrier.kind === 'line' && barrier.col === '#e23b2e'));
  for (const corner of autoKerbs(subtrack,
    { maxR: 70, exitR: 0, minTurn: 18, mergeGap: 10 })) {
    if (level.stage && corner.startDist > level.stage.finish) continue;
    if (tooTightForTape(subtrack, corner.startDist, corner.endDist)) continue;
    const rotIn = onTrack(subtrack, corner.startDist, 0, {}).rot,
      rotOut = onTrack(subtrack, corner.endDist, 0, {}).rot;
    let turn = rotOut - rotIn;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const out = turn > 0 ? -1 : 1;
    runs.push(
      alongTrack(subtrack, corner.startDist - 15, corner.endDist + 15,
        out * (halfWidth + 5.5), TAPE_STEP),
      alongTrack(subtrack, corner.startDist - 10, corner.endDist + 10,
        -out * (halfWidth + 2.5), TAPE_STEP),
    );
  }
  return runs;
}
// m: a tape post this near a tyre stack is left out
const TAPE_WALL_M = 1.6;
function tapePass(level: Level): void {
  if (!level.subtrack || !(level.stage || level.joker)) return;
  // (a hill climb is not a rally stage - no tape at its corners)
  if (menuCatOf(level) === 'hillclimb') return;
  const halfWidth = level.subtrack.width / 2;
  const runs = collectTapeRuns(level, level.subtrack);
  // ...but NEVER across a ROAD LANE (requirement: tape covering joker track section entries on
  // Knobhill): a post within half a lane width + LANE_CLEAR of the joker / RX start / pit / service
  // lane is left out, and the run's idx gap leaves that section open (cones.ts
  // strings consecutive idx only). Gravel traps (lanes with an 'out' side) are run-off, not
  // road: tape may cross them.
  const roads = (level.lanes || []).filter((lane: Lane) => lane.out == null);
  const posts: Cone[] = [];
  const solids = [...(level.solids || []), ...solidsFromProps(level.props || [])];
  // (no tape through a tyre wall: the wall does its work there)
  const walls = (level.cones || []).filter((cone) => cone.kind === 'tyrestack');
  const isAtWall = (x: number, y: number) => walls.some((tyre) =>
    Math.hypot(tyre.x - x, tyre.y - y) < TAPE_WALL_M);
  // (this level's runs from 0, not on from every level's taped before it)
  tapeId = 0;
  for (const pts of runs) {
    const runId = tapeId++, run: Cone[] = [];
    pts.forEach(([x, y]: Point, i: number) => {
      if (querySubtrack(level.subtrack!, x, y).dist > halfWidth + 1.5 && !isOnRoadLane(roads, x, y)
        && isOnFloor(level, x, y) && !isAtWall(x, y))
        run.push({ x, y, kind: 'tapepost', tape: runId, idx: i });
    });
    // (the fair rule: the tape never runs through or over a solid prop - the run is cut there)
    posts.push(...cutTapeAtSolids(run, solids));
  }
  level.cones = [...(level.cones || []), ...posts];
}
// CHEVRONS + FLAGS are KNOCKABLE (requirement: heavy but impactable): every level's chevron boards
// and flag poles move from the static props (drawn into the scenery, solid until
// today) into its loose objects (cones.ts: mass, topple, slide, lie flat)
function knockPass(level: Level): void {
  const movable = (level.props || []).filter(
    (prop: Prop) => prop.kind === 'chevron' || prop.kind === 'flag');
  if (!movable.length) return;
  level.props = level.props!.filter(
    (prop: Prop) => !(prop.kind === 'chevron' || prop.kind === 'flag'));
  level.cones = [
    ...(level.cones || []),
    ...movable.map((prop: Prop) => (
      { x: prop.x, y: prop.y, kind: prop.kind, rot: prop.rot || 0, col: prop.col })),
  ];
}
// PIT GARAGES SOLID (passed 11-03; owner: "the back side of the garages in the pits from the
// track? You seem to be able to drive thru them"): a garage row's only solid was one line along
// its pit-lane face (Brands Snatch, Thruston), so from the track side you drove in through the
// back. Every garage row is solid all round: its drawn outline, front, back and both ends, is a
// building wall.
function garagePass(level: Level): void {
  for (const prop of level.props || []) {
    if (prop.kind !== 'garagerow' || !prop.front || !prop.back || prop._walled) continue;
    prop._walled = true;
    const outline = [...prop.front, ...prop.back.slice().reverse(), prop.front[0]];
    level.barriers = [...(level.barriers || []), { kind: 'building', pts: outline }];
  }
}
// the post-passes every level gets (tape, knockable signs) — exported for generated levels
// (stagegen.ts)
export function finishLevel(level: Level): Level {
  // (the small static rocks become loose stones - before the tape, which they do not stop)
  looseSmallRocks(level);
  tapePass(level);
  garagePass(level);
  knockPass(level);
  // (no stone inside a solid prop, whoever laid it)
  moveStonesOffSolids(level);
  // (it keeps clear of everything the passes above laid)
  addSmallStones(level);
  // (last: what still stands in something else, moved out of it: its place is in the table; only a
  // stage just drawn from a seed has none, and gets its places here, as it is made)
  if (level.gen && !level.fixed) spaceOutDressing(level, laneTest(level));
  else placeSpaced(level);
  return level;
}
// the floor rectangle of the current level (S-B): LEVEL.bounds, else the square +-FLOOR
function applyBounds(): void {
  setRect(LEVEL.bounds);
}
/**
 * Builds a level that waits for its first use, in place (the rally stages: stagegen.ts
 * addStageLevels): its _build makes the whole level. Anything else is returned as it is.
 * @param level the level
 * @returns the level, built
 */
export function buildLevel(level: Level): Level {
  const build = level._build;
  if (!build) return level;
  // its stub kept, so the memory budget can put it back (core/memorybudget.ts)
  noteLevelBuilt(level);
  delete level._build;
  // in the standard world, whatever level is current (bounds.ts inStandardFloor)
  return inStandardFloor(() => finishLevel(Object.assign(level, build())));
}
/**
 * Makes a level the current one.
 * @param levelId the level
 * @param opts light: a menu-thumbnail build (prepareLevel)
 * @returns the current level
 */
export function setLevel(levelId: string, opts: { light?: boolean } = {}): Level {
  const next = LEVELS.find((level) => level.id === levelId);
  if (!next) return LEVEL;
  // room made before a new level is built for play; a thumbnail's is not
  if (!opts.light) {
    if (next._build) makeRoom(LEVEL, next);
    noteLevelPlayed(next);
  }
  buildLevel(next);
  setActiveLevel(next);
  // (the warning boards read the ground of the active level)
  crestSignPass(next);
  // (the sponsor boards read the active level's ground and its barriers)
  trackDressingPass(next);
  // WORLD SIZE per level
  setFloor(LEVEL.floor || 260);
  applyBounds();
  prepareLevel(opts.light);
  // natural-ground amplitudes are per layout (the Grass Track re-randomises every load)
  resetNatLevel();
  return LEVEL;
}

let worldReady = false;
// builds the world: called once (main.ts, lab.ts), not as a side effect of importing
export function initWorld(): void {
  if (worldReady) return;
  worldReady = true;
  setActiveLevel(LEVELS[0]);
  for (const level of LEVELS) finishLevel(level);

  // TYRE HEAT SHARE per surface (vehicle.js TYRE_HEAT): hard ground 1, loose ground HEAT_OFFROAD.
  // Here, at the end, because the run-off trap surfaces are built after SURFACES. Puddles copy
  // their base's value (surfaceOf).
  for (const surface of [...Object.values(SURFACES), ...SURFACE_TRAP])
    if (surface.heatK === undefined) surface.heatK = surface.hard ? 1 : HEAT_OFFROAD;

  // The first level is active from module load without a setLevel call, so prepare it here — at
  // the END of the module, after every const it reads exists (calling it earlier threw "Cannot
  // access tri before initialization").
  applyBounds();
  prepareLevel();
  crestSignPass(LEVELS[0]);
}
