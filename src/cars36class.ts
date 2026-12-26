// cars36class.ts - the classes of ?cars27=1's five cars (newcars36.ts), by the strict type and
// the engine band (carclass.ts): the R34 and the 930 are Sports over 2.0 L, the F40, the F1 and
// the Countash Supercars. Empty with the switch off.
import { FIX } from './core/fixes.ts';

/** The ids to add to each class's cars, by class (empty when the switch is off). */
export const CARS27_CLASS_CARS: Record<'sports' | 'supercar', string[]> = {
  sports: FIX.cars27 ? ['nissun-gtarr34', 'porch-930'] : [],
  supercar: FIX.cars27 ? ['freeari-f40', 'macaren-f1', 'lamburghini-countash'] : [],
};
