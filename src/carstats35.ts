// carstats35.ts - ?cars26=1's garage numbers (carstats18.ts spreads them in), measured with
// tools/carstats.mjs (CARS26=1 node tools/carstats.mjs <ids>).
import type { CarStat } from './ai/types.ts';
import { FIX } from './core/fixes.ts';

/** The six cars' numbers by id. */
const ALL_STATS: Record<string, CarStat> = {
  "jagwar-etype": { "topKph": 236, "zeroTo100": 6.7, "brake100": 52.5,
    "gripG": 0.8, "massKg": 1315, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "jagwar-xtype": { "topKph": 238, "zeroTo100": 7, "brake100": 42.7,
    "gripG": 1.04, "massKg": 1570, "drive": "4WD",
    "aids": { "abs": true, "tcs": true } },
  "lotuss-eliss": { "topKph": 240, "zeroTo100": 5.6, "brake100": 45.8,
    "gripG": 1.09, "massKg": 860, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "lotuss-espree": { "topKph": 281, "zeroTo100": 4.9, "brake100": 38.1,
    "gripG": 1.13, "massKg": 1330, "drive": "RWD",
    "aids": { "abs": true, "tcs": false } },
  "aston-db5": { "topKph": 233, "zeroTo100": 7.3, "brake100": 52.6,
    "gripG": 0.9, "massKg": 1502, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "aston-dbs": { "topKph": 308, "zeroTo100": 4.3, "brake100": 33.7,
    "gripG": 1.29, "massKg": 1695, "drive": "RWD",
    "aids": { "abs": true, "tcs": true } },
};

/** The numbers in use (none with ?cars26 off). */
export const CARS35_STATS: Record<string, CarStat> = FIX.cars26 ? ALL_STATS : {};
