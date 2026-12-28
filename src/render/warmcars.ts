// render/warmcars.ts - ?warmcars: the field's car pictures made behind the loading screen. A car's
// sprite, its worn variant and its shadow silhouette are made the first frame it comes near the
// view; a rival or traffic car that reaches the screen later made them in that frame. The loading
// screen asks for them early (game/loading.ts), the same pictures from the same calls the draw
// makes, so nothing is drawn differently, only sooner.
import type { RenderCar } from './types.ts';

/** Makes the pictures one car's draw would make first. */
type Warmer = (car: RenderCar) => void;
let warmer: Warmer | null = null;

/**
 * Registers what makes a car's pictures (render/cars.ts createCars).
 * @param make the maker
 */
export function setCarWarmer(make: Warmer): void {
  warmer = make;
}

/**
 * Makes the pictures of every rival and traffic car now in the game.
 * @param game the game (its rivals and traffic)
 * @returns how many cars were asked
 */
export function warmCars(game: { ai?: { car: RenderCar }[];
  traffic?: { cars: RenderCar[] } | null }): number {
  if (!warmer) return 0;
  let count = 0;
  for (const rival of game.ai || []) { warmer(rival.car); count++; }
  for (const car of game.traffic ? game.traffic.cars : []) { warmer(car); count++; }
  return count;
}
