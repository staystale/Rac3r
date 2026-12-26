// carstats36.ts - ?cars27=1's garage numbers (carstats18.ts spreads them in), measured with
// tools/carstats.mjs (CARS27=1 node tools/carstats.mjs <ids>).
import type { CarStat } from './ai/types.ts';
import { FIX } from './core/fixes.ts';

const ALL_STATS: Record<string, CarStat> = {
  "freeari-f40": { "topKph": 324, "zeroTo100": 4.2, "brake100": 36.7,
    "gripG": 1.26, "massKg": 1254, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "macaren-f1": { "topKph": 369, "zeroTo100": 2.9, "brake100": 33.5,
    "gripG": 1.36, "massKg": 1260, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "nissun-gtarr34": { "topKph": 276, "zeroTo100": 4.7, "brake100": 38.1,
    "gripG": 1.13, "massKg": 1560, "drive": "4WD",
    "aids": { "abs": true, "tcs": false } },
  "lamburghini-countash": { "topKph": 296, "zeroTo100": 4.3, "brake100": 46.5,
    "gripG": 0.97, "massKg": 1488, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "porch-930": { "topKph": 265, "zeroTo100": 5.7, "brake100": 46.4,
    "gripG": 0.98, "massKg": 1300, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
};

/** The numbers in use (none with ?cars27 off). */
export const CARS36_STATS: Record<string, CarStat> = FIX.cars27 ? ALL_STATS : {};
