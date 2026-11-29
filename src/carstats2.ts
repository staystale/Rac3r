// carstats2.ts - THE SWITCHED CAR BATCHES' SAVED NUMBERS (car batches 3, 4 and 5: newcars4.ts,
// newcars5.ts, newcars6.ts): each measured alone with its switch on (tools/carstats.mjs <id>),
// merged into carstats.ts CAR_STATS. tools/carstats.mjs's full run leaves these to this file
// (it writes only the cars it measured, not these). Move a car's row into carstats.ts when its
// switch is passed and deleted.
import type { CarStat } from './ai/types.ts';

export const BATCH_CAR_STATS: Record<string, CarStat> = {
  // (measured alone: tools/carstats.mjs sixcento-kit with SIXCENTO=1; no published rally figures)
  "sixcento-kit": { "topKph": 174, "zeroTo100": 7.8, "brake100": 39.2,
    "gripG": 1.31, "massKg": 810, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs sharade-gtti with SHARADE=1; no published rally figures)
  "sharade-gtti": { "topKph": 179, "zeroTo100": 8, "brake100": 38.6,
    "gripG": 1.27, "massKg": 840, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs adumb-r2 with ADUMB=1; no published figures)
  "adumb-r2": { "topKph": 188, "zeroTo100": 6.5, "brake100": 36.8,
    "gripG": 1.29, "massKg": 1030, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs pugoat-208r4 with PUGOAT208=1; no published figures)
  "pugoat-208r4": { "topKph": 189, "zeroTo100": 5.8, "brake100": 35.2,
    "gripG": 1.31, "massKg": 1080, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs swiff-s1600 with SWIFF=1; no published figures)
  "swiff-s1600": { "topKph": 194, "zeroTo100": 6.2, "brake100": 37.1,
    "gripG": 1.33, "massKg": 1000, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs pumah-s1600 with PUMAH=1; no published top or 0-100)
  "pumah-s1600": { "topKph": 199, "zeroTo100": 6.3, "brake100": 37,
    "gripG": 1.32, "massKg": 980, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs meggarn-maxi with MEGGARN=1; all-andorra 240 km/h)
  "meggarn-maxi": { "topKph": 240, "zeroTo100": 4.7, "brake100": 36,
    "gripG": 1.32, "massKg": 960, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs coupay-kit with COUPAY=1; no published figures)
  "coupay-kit": { "topKph": 212, "zeroTo100": 5, "brake100": 36.1,
    "gripG": 1.32, "massKg": 950, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs flabia-r5 with FLABIA=1; skoda-motorsport ~200 km/h)
  "flabia-r5": { "topKph": 199, "zeroTo100": 3.9, "brake100": 37.4,
    "gripG": 1.3, "massKg": 1230, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs delta-integrale with DELTA=1; no published figures)
  "delta-integrale": { "topKph": 229, "zeroTo100": 3.6, "brake100": 38.1,
    "gripG": 1.28, "massKg": 1100, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs lunchia-037, LUNCHIA037=1; lanciarally037.com ~175 km/h)
  "lunchia-037": { "topKph": 177, "zeroTo100": 3.8, "brake100": 37.7,
    "gripG": 1.29, "massKg": 970, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // CAR BATCH 4 (measured alone: tools/carstats.mjs <id> with its switch, e.g. S1RX=1)
  "ordi-s1rx": { "topKph": 210, "zeroTo100": 3, "brake100": 33.6,
    "gripG": 1.38, "massKg": 1300, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "citrone-ds3rx": { "topKph": 202, "zeroTo100": 3, "brake100": 34.5,
    "gripG": 1.38, "massKg": 1300, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "volvoh-c30rx": { "topKph": 201, "zeroTo100": 3, "brake100": 33.1,
    "gripG": 1.36, "massKg": 1300, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "olsbugs-rxlite": { "topKph": 185, "zeroTo100": 4.5, "brake100": 34.5,
    "gripG": 1.34, "massKg": 1100, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "citrone-c2s16": { "topKph": 186, "zeroTo100": 5.7, "brake100": 37.3,
    "gripG": 1.33, "massKg": 1000, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "larder-kalina": { "topKph": 179, "zeroTo100": 6.7, "brake100": 37.2,
    "gripG": 1.34, "massKg": 1000, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fyat-puntos16": { "topKph": 185, "zeroTo100": 6.1, "brake100": 36.9,
    "gripG": 1.33, "massKg": 1000, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "volvoh-240folk": { "topKph": 178, "zeroTo100": 10.4, "brake100": 49.1,
    "gripG": 0.88, "massKg": 1150, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "sarb-900folk": { "topKph": 194, "zeroTo100": 9.2, "brake100": 49.8,
    "gripG": 0.91, "massKg": 1080, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "volvoh-740folk": { "topKph": 176, "zeroTo100": 10.5, "brake100": 49,
    "gripG": 0.99, "massKg": 1160, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // CAR BATCH 5 (measured alone: tools/carstats.mjs <id> with its switch, e.g. TWOCV=1)
  "citrone-2cv": { "topKph": 108, "zeroTo100": 35.3, "brake100": 52,
    "gripG": 0.85, "massKg": 585, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fyat-126": { "topKph": 111, "zeroTo100": 36.4, "brake100": 56.6,
    "gripG": 0.83, "massKg": 600, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "trabunt-601": { "topKph": 103, "zeroTo100": 32.2, "brake100": 53.1,
    "gripG": 0.84, "massKg": 615, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fjord-kar": { "topKph": 157, "zeroTo100": 13.4, "brake100": 49.9,
    "gripG": 0.92, "massKg": 890, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "honder-jass": { "topKph": 162, "zeroTo100": 12.7, "brake100": 46.1,
    "gripG": 0.93, "massKg": 980, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "darcia-sandyro": { "topKph": 152, "zeroTo100": 13.8, "brake100": 46.6,
    "gripG": 0.91, "massKg": 975, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "kiya-seed": { "topKph": 185, "zeroTo100": 10.9, "brake100": 44.3,
    "gripG": 1, "massKg": 1263, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "madza-free": { "topKph": 177, "zeroTo100": 11.7, "brake100": 44.8,
    "gripG": 0.95, "massKg": 1185, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "suzooki-capuchino": { "topKph": 137, "zeroTo100": 12.4, "brake100": 49.4,
    "gripG": 0.9, "massKg": 725, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "honder-beet": { "topKph": 135, "zeroTo100": 15.7, "brake100": 55.8,
    "gripG": 0.92, "massKg": 760, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "dyehatsu-copenn": { "topKph": 166, "zeroTo100": 12.5, "brake100": 46.3,
    "gripG": 0.94, "massKg": 830, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "suzooki-jimminy": { "topKph": 137, "zeroTo100": 14.5, "brake100": 46.8,
    "gripG": 0.88, "massKg": 1060, "drive": "4WD", "aids": { "abs": true, "tcs": false } }
};
