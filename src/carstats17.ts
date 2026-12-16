// carstats17.ts - CAR BATCH 17's garage numbers (carstats2.ts spreads them in).
import type { CarStat } from './ai/types.ts';

/** The new cars' numbers by id. */
export const BATCH17_STATS: Record<string, CarStat> = {
  "renolt-twingo": { "topKph": 203, "zeroTo100": 8.5, "brake100": 42.2,
    "gripG": 1.06, "massKg": 1050, "drive": "FWD",
    "aids": { "abs": true, "tcs": true } },
  "honder-s800": { "topKph": 167, "zeroTo100": 14, "brake100": 54.4,
    "gripG": 0.85, "massKg": 770, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "porch-962c": { "topKph": 358, "zeroTo100": 3, "brake100": 28.5,
    "gripG": 1.63, "massKg": 850, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "madza-787b": { "topKph": 349, "zeroTo100": 2.9, "brake100": 29,
    "gripG": 1.65, "massKg": 830, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "ordi-r10": { "topKph": 330, "zeroTo100": 2.5, "brake100": 26.7,
    "gripG": 1.64, "massKg": 900, "drive": "RWD",
    "aids": { "abs": false, "tcs": true } },
  "toyoter-tundratt": { "topKph": 240, "zeroTo100": 6.4, "brake100": 46.5,
    "gripG": 1.03, "massKg": 2500, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } },
  "torro-locko": { "topKph": 124, "zeroTo100": 3.9, "brake100": 47.9,
    "gripG": 0.92, "massKg": 4500, "drive": "4WD",
    "aids": { "abs": false, "tcs": false } },
  "jondear-8r410": { "topKph": 52, "zeroTo100": null, "brake100": 44.8,
    "gripG": 0.97, "massKg": 12000, "drive": "4WD",
    "aids": { "abs": false, "tcs": false } },
  "folks-idr": { "topKph": 262, "zeroTo100": 2.6, "brake100": 27.3,
    "gripG": 1.67, "massKg": 1100, "drive": "4WD",
    "aids": { "abs": false, "tcs": false } },
};
