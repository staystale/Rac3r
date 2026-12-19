// world/trackwear.ts - THE STORED TYRE TRACKS CHANGE THE GROUND (?tracks). A car already through a
// stage has driven it: its ruts, swept gravel and salt turned to mud must be there as if you had
// watched it. When you come within REPLAY_RADIUS_M of a tile (61 m) of the track store, the
// passes in it that were not driven live are replayed into the wear map LAZILY, a little each
// call within a time budget: each stored wheel path is walked at the wear map's own spacing and
// every point goes through the same wear rules as a car's wheel (wear.ts recordWearPoint ->
// passCell), the wear clock moving on past the 0.35 s pass debounce between cars so each car
// counts as its own pass (its wheels' passes over one cell count once, as a car's do). Live
// passes are never replayed: their cars wore the ground as they drove it.

import { WEAR_CELL, replayWearPoint, bumpWearClock } from './wear.ts';
import type { TrackChunk, TrackStore } from './trackline.ts';
import type { MarkTracks } from '../marktrack.ts';

// m: tiles this near you are replayed
export const REPLAY_RADIUS_M = 300;
// s the wear clock moves on between two cars' passes (past wear.ts's 0.35 s debounce)
const PASS_GAP_S = 0.4;
// C: the tyre temperature a replayed pass has (a warm car's)
const REPLAY_TYRE_C = 60;
// s between two looks for tiles to replay
const SCAN_EVERY_S = 0.5;
// ms one call may spend, and cars' passes one call may replay (the count holds where the clock is
// not real: a car's chunks in a tile run whole, the budget is checked between cars)
export const REPLAY_BUDGET_MS = 0.6;
export const REPLAY_CARS_PER_CALL = 1;

/** What the replay has done (the tools read it). */
export interface ReplayStats {
  tiles: number; cars: number; points: number; ms: number; worstCallMs: number; calls: number;
}

interface ReplayState { queue: number[]; at: number; scanClock: number; stats: ReplayStats }
const states = new WeakMap<TrackStore, ReplayState>();

/**
 * The replay state of a store.
 * @param store the store
 * @returns the state (made when new)
 */
export function replayStateOf(store: TrackStore): ReplayState {
  let state = states.get(store);
  if (!state) {
    state = { queue: [], at: 0, scanClock: -Infinity, stats: { tiles: 0, cars: 0, points: 0, ms: 0,
      worstCallMs: 0, calls: 0 } };
    states.set(store, state);
  }
  return state;
}

/**
 * The tile keys within REPLAY_RADIUS_M of a point that hold passes to replay, nearest first.
 * @param tracks the tracks
 * @param x world x, m
 * @param y world y, m
 * @returns the keys
 */
function tilesToReplay(tracks: MarkTracks, x: number, y: number): number[] {
  const { store, tileM } = tracks, reach = Math.ceil(REPLAY_RADIUS_M / tileM);
  const centreX = Math.floor((x + store.originM) / tileM);
  const centreY = Math.floor((y + store.originM) / tileM);
  const found: { key: number; away: number }[] = [];
  for (let tileY = centreY - reach; tileY <= centreY + reach; tileY++) {
    for (let tileX = centreX - reach; tileX <= centreX + reach; tileX++) {
      const entry = store.byTile.get(store.keyOf(tileX, tileY));
      if (!entry || !entry.chunks.some((chunk) => !chunk.replayed)) continue;
      const away = Math.hypot((tileX + 0.5) * tileM - store.originM - x,
        (tileY + 0.5) * tileM - store.originM - y);
      if (away - tileM * 0.71 <= REPLAY_RADIUS_M) found.push({ key: store.keyOf(tileX, tileY),
        away });
    }
  }
  return found.sort((first, second) => first.away - second.away).map((item) => item.key);
}

/**
 * Walks one stored wheel path through the wear map, the points inside its own tile only (a
 * neighbour's chunk carries the rest, so a cell is never passed twice by one car).
 * @param tracks the tracks
 * @param chunk the chunk
 * @returns the wear points passed
 */
function replayChunk(tracks: MarkTracks, chunk: TrackChunk): number {
  const data = chunk.data;
  let points = 0;
  for (let seg = 1; seg < chunk.n; seg++) {
    const fromX = data[seg * 4 - 4], fromY = data[seg * 4 - 3], destX = data[seg * 4];
    const destY = data[seg * 4 + 1], length = Math.hypot(destX - fromX, destY - fromY);
    const steps = Math.max(1, Math.ceil(length / (WEAR_CELL * 0.45)));
    for (let step = seg === 1 ? 0 : 1; step <= steps; step++) {
      const pointX = fromX + (destX - fromX) * step / steps;
      const pointY = fromY + (destY - fromY) * step / steps;
      if (tracks.keyAt(pointX, pointY) !== chunk.key) continue;
      replayWearPoint(pointX, pointY, REPLAY_TYRE_C);
      points++;
    }
  }
  return points;
}

/**
 * Replays the unreplayed passes of one tile, a car at a time, until the time is up.
 * @param tracks the tracks
 * @param key the tile key
 * @param until performance.now() at which to stop
 * @param stats the stats
 * @param left the cars' passes this call may still replay (counted down)
 * @returns true when the tile is done
 */
function replayTile(tracks: MarkTracks, key: number, until: number, stats: ReplayStats,
  left: { cars: number }): boolean {
  const entry = tracks.store.byTile.get(key);
  if (!entry) return true;
  const byCar = new Map<number, TrackChunk[]>();
  for (const chunk of entry.chunks) if (!chunk.replayed) {
    const group = byCar.get(chunk.car);
    if (group) group.push(chunk);
    else byCar.set(chunk.car, [chunk]);
  }
  // (the earliest car first: the order the cars drove it)
  const groups = [...byCar.values()].sort((first, second) => first[0].firstT - second[0].firstT);
  for (const group of groups) {
    if (performance.now() >= until || left.cars <= 0) return false;
    left.cars--;
    for (const chunk of group) {
      stats.points += replayChunk(tracks, chunk);
      chunk.replayed = true;
    }
    bumpWearClock(PASS_GAP_S);
    stats.cars++;
  }
  stats.tiles++;
  return true;
}

/**
 * One call of the lazy replay: every SCAN_EVERY_S the tiles near you with passes to replay are
 * listed, nearest first, and the next of them is replayed within the budget.
 * @param tracks the tracks (null: ?tracks is off)
 * @param x the player's world x, m
 * @param y the player's world y, m
 */
export function stepTrackWear(tracks: MarkTracks | null | undefined, x: number, y: number): void {
  if (!tracks) return;
  const state = replayStateOf(tracks.store), clock = tracks.now();
  if (clock - state.scanClock >= SCAN_EVERY_S || clock < state.scanClock) {
    state.scanClock = clock;
    state.queue = tilesToReplay(tracks, x, y);
    state.at = 0;
  }
  if (state.at >= state.queue.length) return;
  const began = performance.now(), until = began + REPLAY_BUDGET_MS;
  const left = { cars: REPLAY_CARS_PER_CALL };
  while (state.at < state.queue.length && performance.now() < until && left.cars > 0) {
    if (replayTile(tracks, state.queue[state.at], until, state.stats, left)) state.at++;
  }
  const took = performance.now() - began;
  state.stats.ms += took;
  state.stats.calls++;
  if (took > state.stats.worstCallMs) state.stats.worstCallMs = took;
}

/**
 * Replays the stored passes within REPLAY_RADIUS_M of a point NOW, a slice at a time (the loading
 * screen: the laid ruts are in the ground before the fly-in, not worn in as you play).
 * @param tracks the tracks (null: ?tracks is off)
 * @param x world x, m
 * @param y world y, m
 * @param budgetMs ms this call may take
 * @returns true when more is left to replay
 */
export function replayNear(tracks: MarkTracks | null | undefined, x: number, y: number,
  budgetMs: number): boolean {
  if (!tracks) return false;
  const state = replayStateOf(tracks.store), until = performance.now() + budgetMs;
  const queue = tilesToReplay(tracks, x, y), left = { cars: Infinity };
  for (const key of queue) {
    if (performance.now() >= until) return true;
    if (!replayTile(tracks, key, until, state.stats, left)) return true;
  }
  return false;
}
