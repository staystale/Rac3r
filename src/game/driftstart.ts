// game/driftstart.ts - YOUR CAR ON THE START of a drift event's run (?driftevent): mended, the lap
// state and the marks cleared, the lights armed. One place for the qualifying's solo run
// (game/driftqual.ts) and the tandem battle's runs (game/tandem.ts).
import { LEVEL } from '../world/state.ts';
import { repair, resetBill } from '../damage.ts';
import { reset } from '../vehicle.ts';
import { armStart } from './order.ts';
import { game, shared } from './state.ts';

/**
 * Readies your car for a run.
 * @param place true: put it on the level's start spot; false: it has been placed already (a
 *   tandem's pair is placed together)
 */
export function readyPlayerCar(place: boolean): void {
  const spawn = LEVEL.spawn, car = game.car;
  repair(car);
  resetBill(car);
  if (place) reset(car, spawn.x, spawn.y, spawn.heading);
  shared.lapState.lap = 0;
  shared.lapState.lapTime = 0;
  shared.lapState.started = false;
  shared.lapState.halfway = false;
  shared.trackProgress = 0;
  shared.lastOnTrack = null;
  car._driven = null;
  car.prevWheels = null;
  car.simTime = 0;
  game.cones.reset();
  armStart();
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(car);
}
