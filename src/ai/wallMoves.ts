// ai/wallMoves.ts - ?wallmoves (owner 11-29: "If lanes blocked cars should wait for gaps use the
// hard shoulder or squeeze thru / make gaps / flash traffic to ask them to move ect all depending
// on skill / risk factors"), step 1 of 4: FLASH. A racer on the endless road held behind traffic
// with no way past (WALLED: the gap picker's boxed cap holding it below its plan -
// ai/driverTraffic.ts gapStep) for longer than its patience flashes its lights at the car ahead in
// its lane, as you can (game/flashes.ts hands the flash to ai/trafficYield.ts noteFlash: half move
// over; the same car flashed three times inside 20 s gets angry - the player's rule). The bolder
// the driver, the sooner and the more often it flashes.
import { FIX } from '../core/fixes.ts';
import type { CircuitState, Traits } from './types.ts';

// s a racer waits walled before it flashes, at a risk of 0.5 (x 1.5 - risk: 2 s .. 4 s across
// risk 1 .. 0); s between its flashes, the same scale (at least FLASH_S apart: ai/policeHeat.ts)
const WALL_WAIT_S = 3, FLASH_GAP_S = 4;

/** The walled clock and the flash asked for, on the driver's state. */
type WallState = Pick<CircuitState, 'followWhy' | 'capBinds' | 'roadRead' | 't' | 'walledS'
  | 'flashWant' | 'flashAt'>;

/**
 * ?wallmoves: steps a racer's walled clock and asks for a flash when its patience runs out (the
 * game sends it: game/flashes.ts stepFlashes); off, nothing.
 * @param state the driver's state (its hold, the road it reads, its clock)
 * @param traits its traits (risk)
 * @param dt the step, s
 */
export function stepWalled(state: WallState, traits: Pick<Traits, 'risk'>, dt: number): void {
  if (!FIX.wallmoves) return;
  const walled = !!state.roadRead && state.followWhy === 'boxed' && !!state.capBinds;
  state.walledS = walled ? (state.walledS ?? 0) + dt : 0;
  const scale = 1.5 - (traits.risk ?? 0.5);
  if (!walled || state.walledS < WALL_WAIT_S * scale) return;
  if (state.t - (state.flashAt ?? -Infinity) < FLASH_GAP_S * scale) return;
  state.flashAt = state.t;
  state.flashWant = true;
}
