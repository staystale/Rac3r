// game/laidready.ts - THE LAID TRACKS READY BEFORE THE FLY-IN (?tracks, a rally stage; owner 12-19:
// "in place when the level appears, no pop-in during the camera fly-in"). The passes of the cars
// already through are in the store from the spawn (stagetracks.ts); here, behind the loading
// screen, the marks layer's tiles round the grid are made and drawn from the store (they would be
// made the frame the screen first shows them) and the stored passes there are replayed into the
// wear map (world/trackwear.ts, which otherwise does it a little a frame as you play). A slice a
// task, as the loading screen's other stages (game/loading.ts).
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import { MARK_EXTENT, MARK_PPM } from '../marks.ts';
import { replayNear } from '../world/trackwear.ts';
import { LEVEL } from '../world/state.ts';
import { game } from './state.ts';

// m round the car the tiles are made over (the fly-in's last views and the first seconds' reach)
const READY_RADIUS_M = 400;
// ms a slice may take
const SLICE_MS = 12;

const state = { row: 0, rows: 0, replaying: false };
/** What the work took (the tools read it): ms and slices over the load, tiles made. */
export const laidReadyStats = { ms: 0, slices: 0, tiles: 0 };

/** Starts the work again (a new load). */
export function resetLaidReady(): void {
  state.row = 0;
  state.rows = 0;
  state.replaying = false;
  laidReadyStats.ms = laidReadyStats.slices = laidReadyStats.tiles = 0;
}

/**
 * Whether there are laid tracks to get ready (?tracks on a stage).
 * @returns true when so
 */
// (window.__NOLAID = 1: the tools measure the loading without this work)
export const laidReadyOn = (): boolean => !!(FIX.tracks && LEVEL.stage && game.marks.tracks)
  && !debugValue('NOLAID');

/**
 * One slice of the work: the tiles of a row of the box round the car made and drawn, then (the
 * rows done) the wear replay of the passes round it.
 * @returns true while more is left
 */
export function laidReadySlice(): boolean {
  const began = performance.now(), more = laidSlice();
  laidReadyStats.ms += performance.now() - began;
  laidReadyStats.slices++;
  return more;
}

/**
 * The slice itself.
 * @returns true while more is left
 */
function laidSlice(): boolean {
  const tracks = game.marks.tracks;
  if (!tracks) return false;
  const car = game.car;
  if (state.rows === 0) {
    // (this makes the marks layer a tiled one, as its first step in the world would)
    game.marks.follow(car.x, car.y);
    state.rows = Math.ceil(2 * READY_RADIUS_M * MARK_PPM / game.marks.tilePx) + 1;
  }
  const until = performance.now() + SLICE_MS;
  const lowX = (car.x - READY_RADIUS_M + MARK_EXTENT) * MARK_PPM;
  const highX = (car.x + READY_RADIUS_M + MARK_EXTENT) * MARK_PPM;
  const lowY = (car.y - READY_RADIUS_M + MARK_EXTENT) * MARK_PPM;
  while (state.row < state.rows && performance.now() < until) {
    const top = lowY + state.row * game.marks.tilePx;
    game.marks.forEachTile([lowX, top, highX, top + game.marks.tilePx - 1],
      () => laidReadyStats.tiles++);
    state.row++;
  }
  if (state.row < state.rows) return true;
  state.replaying = replayNear(tracks, car.x, car.y, Math.max(1, until - performance.now()));
  return state.replaying;
}
