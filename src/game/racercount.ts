// game/racercount.ts - HOW MANY RACERS A START FIELDS: the AI count, except in a level with learner
// traffic (Level.learners), where the setting does nothing: its cars are traffic, not
// a racer grid (docs/specs/tctraffic.md).
import { LEVEL } from '../world/state.ts';
import { shared } from './state.ts';

/**
 * The racers to field now (the AI count setting is set to 0 where learner traffic runs instead).
 * @returns the count
 */
export function racerCount(): number {
  if (LEVEL.learners) shared.aiCount = 0;
  return shared.aiCount;
}
