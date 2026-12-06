// carstats2.ts - THE SWITCHED CAR BATCHES' SAVED NUMBERS (car batches 3, 4 and 5: newcars4.ts,
// newcars5.ts, newcars6.ts): each measured alone with its switch on (tools/carstats.mjs <id>),
// merged into carstats.ts CAR_STATS. tools/carstats.mjs's full run leaves these to this file
// (it writes only the cars it measured, not these). Move a car's row into carstats.ts when its
// switch is passed and deleted.
import type { CarStat } from './ai/types.ts';

const BATCH_ROWS: Record<string, CarStat> = {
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
    "gripG": 0.88, "massKg": 1060, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  // CAR BATCH 6 PART B (measured alone: tools/carstats.mjs <id> with its switch, e.g. MUSTUNG=1)
  "fjord-mustung": { "topKph": 198, "zeroTo100": 6.7, "brake100": 45.5,
    "gripG": 0.94, "massKg": 1345, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "doge-chargah": { "topKph": 204, "zeroTo100": 6.9, "brake100": 45.2,
    "gripG": 0.92, "massKg": 1670, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "nissun-350zed": { "topKph": 249, "zeroTo100": 6.1, "brake100": 39.7,
    "gripG": 1.09, "massKg": 1545, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "toyoter-soopra": { "topKph": 249, "zeroTo100": 5.6, "brake100": 39.2,
    "gripG": 1.07, "massKg": 1570, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "mitsubushy-showgun": { "topKph": 170, "zeroTo100": 11.3, "brake100": 48.5,
    "gripG": 0.9, "massKg": 2155, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  "ordi-arr8": { "topKph": 323, "zeroTo100": 3.5, "brake100": 34.4,
    "gripG": 1.28, "massKg": 1620, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "nissun-gtarr": { "topKph": 315, "zeroTo100": 4, "brake100": 34.7,
    "gripG": 1.28, "massKg": 1740, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "bmv-em5": { "topKph": 250, "zeroTo100": 5.1, "brake100": 38.7,
    "gripG": 1.12, "massKg": 1795, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  "honder-ess2000": { "topKph": 250, "zeroTo100": 6.3, "brake100": 40.5,
    "gripG": 1.06, "massKg": 1274, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "smurt-roadstar": { "topKph": 174, "zeroTo100": 11.1, "brake100": 44.9,
    "gripG": 0.96, "massKg": 790, "drive": "RWD", "aids": { "abs": true, "tcs": false } }
};

// The road versions' numbers, each measured as its road version
// (tools/carstats.mjs <ids> with ROADVERSIONS=1 and the cars' switches; roadrows.ts)
const ROAD_ROWS: Record<string, CarStat> = {
  "sixcento-kit": { "topKph": 149, "zeroTo100": 14.5, "brake100": 50.6,
    "gripG": 0.93, "massKg": 735, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "sharade-gtti": { "topKph": 188, "zeroTo100": 9.6, "brake100": 48.2,
    "gripG": 0.96, "massKg": 810, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "adumb-r2": { "topKph": 208, "zeroTo100": 8.4, "brake100": 44.3,
    "gripG": 1.01, "massKg": 1103, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "pugoat-208r4": { "topKph": 203, "zeroTo100": 8.6, "brake100": 45.1,
    "gripG": 1, "massKg": 1134, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "swiff-s1600": { "topKph": 197, "zeroTo100": 9.2, "brake100": 44.2,
    "gripG": 1.01, "massKg": 1030, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "pumah-s1600": { "topKph": 199, "zeroTo100": 9.2, "brake100": 44.5,
    "gripG": 1, "massKg": 1040, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "meggarn-maxi": { "topKph": 212, "zeroTo100": 8.5, "brake100": 44.7,
    "gripG": 0.97, "massKg": 1095, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "coupay-kit": { "topKph": 208, "zeroTo100": 9.1, "brake100": 44.7,
    "gripG": 0.96, "massKg": 1175, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "flabia-r5": { "topKph": 186, "zeroTo100": 9.2, "brake100": 45.2,
    "gripG": 0.96, "massKg": 1057, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "delta-integrale": { "topKph": 228, "zeroTo100": 6.6, "brake100": 43.5,
    "gripG": 0.98, "massKg": 1300, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  "lunchia-037": { "topKph": 237, "zeroTo100": 6.7, "brake100": 48.9,
    "gripG": 0.95, "massKg": 1170, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "ordi-s1rx": { "topKph": 243, "zeroTo100": 5.7, "brake100": 42.8,
    "gripG": 1.07, "massKg": 1315, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "citrone-ds3rx": { "topKph": 237, "zeroTo100": 6.5, "brake100": 43.1,
    "gripG": 1.05, "massKg": 1165, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "volvoh-c30rx": { "topKph": 240, "zeroTo100": 7.2, "brake100": 43.6,
    "gripG": 1.03, "massKg": 1347, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "citrone-c2s16": { "topKph": 200, "zeroTo100": 9.6, "brake100": 44.7,
    "gripG": 0.98, "massKg": 1084, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "larder-kalina": { "topKph": 176, "zeroTo100": 11.1, "brake100": 49.3,
    "gripG": 0.93, "massKg": 1080, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fyat-puntos16": { "topKph": 202, "zeroTo100": 8.5, "brake100": 44.7,
    "gripG": 0.97, "massKg": 1040, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "volvoh-240folk": { "topKph": 168, "zeroTo100": 11.2, "brake100": 50.4,
    "gripG": 0.97, "massKg": 1275, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "sarb-900folk": { "topKph": 186, "zeroTo100": 10, "brake100": 48.1,
    "gripG": 0.91, "massKg": 1200, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "volvoh-740folk": { "topKph": 174, "zeroTo100": 11, "brake100": 47.1,
    "gripG": 0.94, "massKg": 1260, "drive": "RWD", "aids": { "abs": false, "tcs": false } }
};

/** The batches' numbers (the road versions' over their rally rows). */
export const BATCH_CAR_STATS: Record<string, CarStat> = { ...BATCH_ROWS,
  ...ROAD_ROWS };
