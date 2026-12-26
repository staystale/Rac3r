// cars35class.ts - the classes of ?cars26=1's six cars (newcars35.ts), by the strict type and the
// engine band (carclass.ts): the E-Typo and the DB5 are Sports over 2.0 L, the X-Typo a Saloon
// over 2.0 L, the Eliss (1.8 L) a Sports 2.0 L, the Espree and the DBS V12 Supercars. Empty
// with the switch off, so the class tables are as before.
import { FIX } from './core/fixes.ts';

/** The ids to add to each class's cars, by class (empty when the switch is off). */
export const CARS26_CLASS_CARS: Record<'sports' | 'sports20' | 'saloon' | 'supercar',
  string[]> = {
  sports: FIX.cars26 ? ['jagwar-etype', 'aston-db5'] : [],
  sports20: FIX.cars26 ? ['lotuss-eliss'] : [],
  saloon: FIX.cars26 ? ['jagwar-xtype'] : [],
  supercar: FIX.cars26 ? ['lotuss-espree', 'aston-dbs'] : [],
};
