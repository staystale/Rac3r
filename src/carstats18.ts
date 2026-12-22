// carstats18.ts - CAR BATCH 18's garage numbers (carstats2.ts spreads them in).
import type { CarStat } from './ai/types.ts';

/** The new cars' numbers by id. */
export const BATCH18_STATS: Record<string, CarStat> = {
  "citrone-see4": { "topKph": 222, "zeroTo100": 7.9, "brake100": 42.8,
    "gripG": 1.03, "massKg": 1290, "drive": "FWD",
    "aids": { "abs": true, "tcs": true } },
  "lanced-evo9": { "topKph": 250, "zeroTo100": 5.2, "brake100": 37.2,
    "gripG": 1.17, "massKg": 1400, "drive": "4WD",
    "aids": { "abs": true, "tcs": false } },
  "flabia-vrs": { "topKph": 201, "zeroTo100": 9.9, "brake100": 45.3,
    "gripG": 0.96, "massKg": 1215, "drive": "FWD",
    "aids": { "abs": true, "tcs": false } },
  "focust-rs": { "topKph": 258, "zeroTo100": 5.8, "brake100": 37,
    "gripG": 1.2, "massKg": 1467, "drive": "FWD",
    "aids": { "abs": true, "tcs": true } },
  "yawris-gr": { "topKph": 236, "zeroTo100": 4.8, "brake100": 37.5,
    "gripG": 1.21, "massKg": 1280, "drive": "4WD",
    "aids": { "abs": true, "tcs": true } },
  "hiyundai-i20c": { "topKph": 191, "zeroTo100": 9.8, "brake100": 46.1,
    "gripG": 0.95, "massKg": 1100, "drive": "FWD",
    "aids": { "abs": true, "tcs": true } },
  "imprezah-gc8": { "topKph": 229, "zeroTo100": 6.1, "brake100": 39.3,
    "gripG": 1.1, "massKg": 1235, "drive": "4WD",
    "aids": { "abs": true, "tcs": false } },
  "escourt-cossie": { "topKph": 241, "zeroTo100": 5.8, "brake100": 39.6,
    "gripG": 1.1, "massKg": 1275, "drive": "4WD",
    "aids": { "abs": true, "tcs": false } },
  "pollo-gti6c": { "topKph": 236, "zeroTo100": 6.8, "brake100": 41.8,
    "gripG": 1.06, "massKg": 1197, "drive": "FWD",
    "aids": { "abs": true, "tcs": true } },
};
