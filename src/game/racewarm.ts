// game/racewarm.ts - A RACE'S FIRST STEP MADE READY OUT OF SIGHT (?flyworld): what the first step
// of a race builds once and keeps - the drivers' speed plans on their line - is built while the
// Story fly's fields cover the race, not in the first frame it runs in. Only kept answers are
// filled in, by the same calls the drivers make: no car moves, no dice are dealt, no time passes,
// so the race that follows is the same one.
import { planBrakeOf, profileOf } from '../ai/line.ts';
import { noteStartBands } from '../world/coverfield.ts';
import { mergedCoverSteps } from '../render/ground/covers.ts';
import { game, shared } from './state.ts';

/**
 * ?flyworld: the level just come to made ready a slice at a time, before its first picture under
 * the fields: its waters merged, its ground's surfaces put on the GPU.
 * @returns works till a time (performance.now ms); true when all is done
 */
export function levelSteps(): (until: number) => boolean {
  const merge = mergedCoverSteps(), { flyView } = shared.renderer;
  return (until) => {
    if (!merge(until)) return false;
    while (performance.now() < until) if (!flyView.bakeNext()) return true;
    return false;
  };
}

type Driver = NonNullable<typeof shared.demo>;

/** Makes a driver's speed plan for a car on the line it starts on. */
function warmPlan(driver: Driver, spec: Parameters<typeof profileOf>[1]): void {
  const { traits, state } = driver, main = state.path;
  profileOf(main, spec, main, planBrakeOf(main, traits), traits.paceK, traits.tipShare);
}

/** Makes the speed plans of the whole field and of the menu's own driver, in the weather now. */
export function warmPlans(): void {
  noteStartBands();
  for (const { car, drv } of game.ai) warmPlan(drv, car.spec);
  if (shared.demo) warmPlan(shared.demo, game.car.spec);
}
