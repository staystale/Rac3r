// carstats2.ts - THE SWITCHED CAR BATCHES' SAVED NUMBERS (car batches 3, 4 and 5: newcars4.ts,
// newcars5.ts, newcars6.ts): each measured alone with its switch on (tools/carstats.mjs <id>),
// merged into carstats.ts CAR_STATS. tools/carstats.mjs's full run leaves these to this file
// (it writes only the cars it measured, not these). Move a car's row into carstats.ts when its
// switch is passed and deleted.
import type { CarStat } from './ai/types.ts';
import { FIX } from './core/fixes.ts';
import { BATCH17_STATS } from './carstats17.ts';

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
  "suzooki-jimminy": { "topKph": 137, "zeroTo100": 14.5, "brake100": 46.8,
    "gripG": 0.88, "massKg": 1060, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  // CAR BATCH 6 (measured alone: tools/carstats.mjs <id> with its switch, e.g. CAVALEER=1)
  "vaxhaul-cavaleer": { "topKph": 218, "zeroTo100": 8.4, "brake100": 47.6,
    "gripG": 0.96, "massKg": 1215, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fjord-mondayo": { "topKph": 203, "zeroTo100": 9.5, "brake100": 47.3,
    "gripG": 0.95, "massKg": 1277, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "toyoter-emarrtoo": { "topKph": 204, "zeroTo100": 8.9, "brake100": 49.9,
    "gripG": 0.94, "massKg": 1003, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "aerial-atomm": { "topKph": 248, "zeroTo100": 3.5, "brake100": 43.4,
    "gripG": 1.23, "massKg": 520, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "volvoh-fh460": { "topKph": 90, "zeroTo100": null, "brake100": 53.9,
    "gripG": 0.81, "massKg": 8170, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  "volvoh-850t5r": { "topKph": 241, "zeroTo100": 6.7, "brake100": 43,
    "gripG": 1.01, "massKg": 1451, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "pugoat-406est": { "topKph": 194, "zeroTo100": 10.3, "brake100": 45.3,
    "gripG": 0.94, "massKg": 1420, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "darcia-loggan": { "topKph": 157, "zeroTo100": 13.5, "brake100": 46.7,
    "gripG": 0.91, "massKg": 1165, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "nissun-jook": { "topKph": 178, "zeroTo100": 10.9, "brake100": 45.6,
    "gripG": 0.98, "massKg": 1213, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  "adl-enviro400": { "topKph": 100, "zeroTo100": null, "brake100": 54.7,
    "gripG": 0.72, "massKg": 11000, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  // CAR BATCH 6 PART B (measured alone: tools/carstats.mjs <id> with its switch, e.g. MUSTUNG=1)
  "fjord-mustung": { "topKph": 198, "zeroTo100": 6.7, "brake100": 45.5,
    "gripG": 0.94, "massKg": 1345, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "doge-chargah": { "topKph": 204, "zeroTo100": 6.9, "brake100": 45.2,
    "gripG": 0.92, "massKg": 1670, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "nissun-350zed": { "topKph": 249, "zeroTo100": 6.1, "brake100": 39.7,
    "gripG": 1.09, "massKg": 1545, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "toyoter-soopra": { "topKph": 249, "zeroTo100": 5.3, "brake100": 39.2,
    "gripG": 1.07, "massKg": 1570, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "mitsubushy-showgun": { "topKph": 170, "zeroTo100": 11.3, "brake100": 48.5,
    "gripG": 0.9, "massKg": 2155, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  "ordi-arr8": { "topKph": 323, "zeroTo100": 3.7, "brake100": 34.6,
    "gripG": 1.28, "massKg": 1620, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "nissun-gtarr": { "topKph": 315, "zeroTo100": 3.6, "brake100": 34.4,
    "gripG": 1.26, "massKg": 1740, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "bmv-em5": { "topKph": 250, "zeroTo100": 5.1, "brake100": 38.7,
    "gripG": 1.12, "massKg": 1795, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  "honder-ess2000": { "topKph": 250, "zeroTo100": 6.3, "brake100": 40.5,
    "gripG": 1.06, "massKg": 1274, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "smurt-roadstar": { "topKph": 174, "zeroTo100": 11.1, "brake100": 44.9,
    "gripG": 0.96, "massKg": 790, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-freeari with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-freeari": { "topKph": 328, "zeroTo100": 2.5, "brake100": 31,
    "gripG": 1.91, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-maclaren with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-maclaren": { "topKph": 328, "zeroTo100": 2.5, "brake100": 31.1,
    "gripG": 1.91, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-sowber with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-sowber": { "topKph": 327, "zeroTo100": 2.5, "brake100": 31.2,
    "gripG": 1.9, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-renolt with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-renolt": { "topKph": 327, "zeroTo100": 2.5, "brake100": 31.4,
    "gripG": 1.89, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-toyoter with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-toyoter": { "topKph": 327, "zeroTo100": 2.5, "brake100": 31.5,
    "gripG": 1.89, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-rossa with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-rossa": { "topKph": 327, "zeroTo100": 2.5, "brake100": 31.6,
    "gripG": 1.88, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-bullock with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-bullock": { "topKph": 327, "zeroTo100": 2.5, "brake100": 31.7,
    "gripG": 1.88, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-willums with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-willums": { "topKph": 326, "zeroTo100": 2.5, "brake100": 31.8,
    "gripG": 1.87, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-honder with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-honder": { "topKph": 326, "zeroTo100": 2.5, "brake100": 31.8,
    "gripG": 1.87, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs f1t-indya with F1TEAMS=1; 2008 pre-KERS team car)
  "f1t-indya": { "topKph": 325, "zeroTo100": 2.5, "brake100": 32,
    "gripG": 1.86, "massKg": 605, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone at the rally levels, LEVELS=engine:7,body:7,suspension:8,drivetrain:8,
  // quality:8: tools/carstats.mjs hiyundai-i20n with I20N=1)
  "hiyundai-i20n": { "topKph": 195, "zeroTo100": 3.5, "brake100": 32.7,
    "gripG": 1.38, "massKg": 1213, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  // (measured alone at the rally levels, LEVELS=engine:7,body:7,suspension:8,drivetrain:8,
  // quality:8: tools/carstats.mjs citrone-see3 with SEE3=1)
  "citrone-see3": { "topKph": 192, "zeroTo100": 3.2, "brake100": 36.8,
    "gripG": 1.23, "massKg": 1088, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  // (measured alone at the rally levels, LEVELS=engine:7,body:8,suspension:8,
  // drivetrain:8,quality:8: tools/carstats.mjs vaxhaul-manta400 with MANTA400=1)
  "vaxhaul-manta400": { "topKph": 202, "zeroTo100": 4.8, "brake100": 38.9,
    "gripG": 1.16, "massKg": 1000, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone at the rally levels, LEVELS=engine:6,body:7,suspension:7,
  // drivetrain:7,quality:8: tools/carstats.mjs pugoat-206 with PUG206=1)
  "pugoat-206": { "topKph": 183, "zeroTo100": 5.3, "brake100": 37.2,
    "gripG": 1.2, "massKg": 1030, "drive": "FWD", "aids": { "abs": true, "tcs": false } }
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
    "gripG": 0.94, "massKg": 1260, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // CAR BATCH 7 (newcars9.ts; measured alone: tools/carstats.mjs <id> with its switch on)
  "toyoter-hylux": { "topKph": 175, "zeroTo100": 10.4, "brake100": 48.5,
    "gripG": 0.91, "massKg": 2200, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "lend-discoverer": { "topKph": 147, "zeroTo100": 17.7, "brake100": 47.6,
    "gripG": 0.87, "massKg": 2100, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "nissun-patroll": { "topKph": 154, "zeroTo100": 16.1, "brake100": 47.8,
    "gripG": 0.92, "massKg": 2410, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  "pugoat-405mi16": { "topKph": 214, "zeroTo100": 8.7, "brake100": 46.1,
    "gripG": 0.99, "massKg": 1085, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "citrone-zx16v": { "topKph": 218, "zeroTo100": 8.1, "brake100": 45,
    "gripG": 1.01, "massKg": 1150, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "minnie-countryman": { "topKph": 209, "zeroTo100": 8.6, "brake100": 42,
    "gripG": 1.07, "massKg": 1455, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "kamass-4326": { "topKph": 90, "zeroTo100": null, "brake100": 56.3,
    "gripG": 0.77, "massKg": 8300, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "mershady-unimug": { "topKph": 91, "zeroTo100": null, "brake100": 55.6,
    "gripG": 0.82, "massKg": 5000, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // CAR BATCH 9 (newcars10.ts; measured alone: tools/carstats.mjs <id> with its switch on)
  "ordi-kwattro": { "topKph": 227, "zeroTo100": 7.3, "brake100": 45,
    "gripG": 1, "massKg": 1290, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "emgee-metro": { "topKph": 181, "zeroTo100": 10.8, "brake100": 47.5,
    "gripG": 0.98, "massKg": 840, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fjord-rs200": { "topKph": 239, "zeroTo100": 6.2, "brake100": 39.4,
    "gripG": 1.15, "massKg": 1180, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "bmv-em3e30": { "topKph": 238, "zeroTo100": 6.7, "brake100": 42.1,
    "gripG": 1.08, "massKg": 1200, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "alpha-155ts": { "topKph": 215, "zeroTo100": 9.1, "brake100": 44.7,
    "gripG": 1, "massKg": 1300, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "honder-accord": { "topKph": 204, "zeroTo100": 9.6, "brake100": 43.6,
    "gripG": 0.98, "massKg": 1400, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "nissun-primerah": { "topKph": 216, "zeroTo100": 8.9, "brake100": 46.3,
    "gripG": 0.99, "massKg": 1249, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "vaxhaul-vectrah": { "topKph": 202, "zeroTo100": 9.8, "brake100": 46.4,
    "gripG": 0.97, "massKg": 1345, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "renolt-lagoona": { "topKph": 208, "zeroTo100": 9.4, "brake100": 47.1,
    "gripG": 0.97, "massKg": 1280, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs stadyum-sst1,stadyum-sst2)
  "stadyum-sst1": { "topKph": 226, "zeroTo100": 5.6, "brake100": 40.4,
    "gripG": 1.13, "massKg": 1300, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "stadyum-sst2": { "topKph": 204, "zeroTo100": 5.6, "brake100": 40.6,
    "gripG": 1.18, "massKg": 1200, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs, TRANSPORTA=1 BERLINGOH=1 VIVARRO=1 CONNECTT=1 MONSTA=1)
  "vee-dub-transporta": { "topKph": 164, "zeroTo100": 13.1, "brake100": 51.7,
    "gripG": 0.81, "massKg": 1850, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "citrone-berlingoh": { "topKph": 158, "zeroTo100": 13.1, "brake100": 52.3,
    "gripG": 0.83, "massKg": 1230, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "vaxhaul-vivarro": { "topKph": 155, "zeroTo100": 15.1, "brake100": 51.5,
    "gripG": 0.82, "massKg": 1800, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "fjord-connectt": { "topKph": 153, "zeroTo100": 14.6, "brake100": 51.7,
    "gripG": 0.82, "massKg": 1330, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "gravedigga-monsta": { "topKph": 124, "zeroTo100": 4.1, "brake100": 48,
    "gripG": 0.92, "massKg": 4536, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs, the nine batch 10 switches on)
  "fyat-uno11": { "topKph": 152, "zeroTo100": 15, "brake100": 48.4,
    "gripG": 0.95, "massKg": 780, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "renolt-cleo12": { "topKph": 147, "zeroTo100": 17.3, "brake100": 47.7,
    "gripG": 0.94, "massKg": 930, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fyat-pandah4x4": { "topKph": 140, "zeroTo100": 16.5, "brake100": 55.5,
    "gripG": 0.91, "massKg": 800, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "toyoter-aygoh": { "topKph": 158, "zeroTo100": 13.5, "brake100": 44.2,
    "gripG": 0.96, "massKg": 840, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "nissun-mikra13": { "topKph": 168, "zeroTo100": 11.6, "brake100": 48.2,
    "gripG": 0.98, "massKg": 850, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fjord-fiestah": { "topKph": 164, "zeroTo100": 13.3, "brake100": 47.7,
    "gripG": 0.96, "massKg": 960, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "fjord-fokuss": { "topKph": 179, "zeroTo100": 11.6, "brake100": 42.7,
    "gripG": 1.01, "massKg": 1180, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "honder-crex": { "topKph": 219, "zeroTo100": 7.9, "brake100": 42.9,
    "gripG": 1.12, "massKg": 1000, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "nissun-pulsah": { "topKph": 245, "zeroTo100": 5.7, "brake100": 40.8,
    "gripG": 1.05, "massKg": 1220, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs, the ten batch 11 switches on)
  "pugoat-306est": { "topKph": 171, "zeroTo100": 12.4, "brake100": 47.9,
    "gripG": 0.96, "massKg": 1120, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  "folks-passatt20": { "topKph": 197, "zeroTo100": 10.2, "brake100": 42.7,
    "gripG": 1.01, "massKg": 1400, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "fjord-mondayoest": { "topKph": 198, "zeroTo100": 10.1, "brake100": 42.6,
    "gripG": 1.01, "massKg": 1402, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  "ordi-arrs4avant": { "topKph": 250, "zeroTo100": 4.8, "brake100": 39.3,
    "gripG": 1.1, "massKg": 1620, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  "lotuss-eleven": { "topKph": 237, "zeroTo100": 3.9, "brake100": 42.1,
    "gripG": 1.14, "massKg": 670, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "bak-monno": { "topKph": 285, "zeroTo100": 2.9, "brake100": 34.4,
    "gripG": 1.39, "massKg": 540, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "lamburghini-diabolo": { "topKph": 329, "zeroTo100": 4.3, "brake100": 41.8,
    "gripG": 1.06, "massKg": 1625, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  "freeari-f355": { "topKph": 290, "zeroTo100": 5.1, "brake100": 36.8,
    "gripG": 1.18, "massKg": 1490, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "doge-challenga383": { "topKph": 205, "zeroTo100": 7.6, "brake100": 47.4,
    "gripG": 0.9, "massKg": 1655, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  "bmv-eks5d": { "topKph": 203, "zeroTo100": 8.8, "brake100": 47.1,
    "gripG": 0.93, "massKg": 2065, "drive": "4WD", "aids": { "abs": true, "tcs": true } },
  "citrone-xsarah": { "topKph": 222, "zeroTo100": 7.8, "brake100": 42.1,
    "gripG": 1.03, "massKg": 1165, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs jagwar-xjr9 with XJR9=1)
  "jagwar-xjr9": { "topKph": 395, "zeroTo100": 3.2, "brake100": 28.4,
    "gripG": 1.64, "massKg": 880, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs sowber-c9 with C9=1)
  "sowber-c9": { "topKph": 389, "zeroTo100": 3, "brake100": 28.4,
    "gripG": 1.64, "massKg": 905, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs ordi-r18 with R18TDI=1)
  "ordi-r18": { "topKph": 329, "zeroTo100": 3, "brake100": 27,
    "gripG": 1.63, "massKg": 900, "drive": "RWD", "aids": { "abs": false, "tcs": true } },
  // (measured alone: tools/carstats.mjs pugoat-908 with P908=1)
  "pugoat-908": { "topKph": 333, "zeroTo100": 2.4, "brake100": 27.2,
    "gripG": 1.64, "massKg": 930, "drive": "RWD", "aids": { "abs": false, "tcs": true } },
  // (measured alone: tools/carstats.mjs chevvy-silverardo with SILVERARDO=1)
  "chevvy-silverardo": { "topKph": 240, "zeroTo100": 6.4, "brake100": 46.4,
    "gripG": 1, "massKg": 2800, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs bigfut-monsta with BIGFUT=1)
  "bigfut-monsta": { "topKph": 124, "zeroTo100": 4.1, "brake100": 48,
    "gripG": 0.92, "massKg": 4536, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs fent-942 with FENT942=1)
  "fent-942": { "topKph": 51, "zeroTo100": null, "brake100": 44.8,
    "gripG": 0.97, "massKg": 11780, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs massie-8s265 with MF8S=1)
  "massie-8s265": { "topKph": 51, "zeroTo100": null, "brake100": 43.1,
    "gripG": 0.96, "massKg": 8700, "drive": "4WD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs fyat-500f with NOVA500=1)
  "fyat-500f": { "topKph": 94, "zeroTo100": null, "brake100": 59.4,
    "gripG": 0.81, "massKg": 520, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs renolt-four with RENOLT4=1)
  "renolt-four": { "topKph": 119, "zeroTo100": 24.5, "brake100": 52.2,
    "gripG": 0.83, "massKg": 700, "drive": "FWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs mershady-citarro with CITARRO=1)
  "mershady-citarro": { "topKph": 100, "zeroTo100": 59.1, "brake100": 54.9,
    "gripG": 0.72, "massKg": 11300, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs seat-leeon with LEEON=1)
  "seat-leeon": { "topKph": 249, "zeroTo100": 5.4, "brake100": 37.1,
    "gripG": 1.22, "massKg": 1320, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs hiyundai-i30n with I30N=1)
  "hiyundai-i30n": { "topKph": 251, "zeroTo100": 6, "brake100": 37.3,
    "gripG": 1.22, "massKg": 1480, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs mershady-amggt with AMGGT=1)
  "mershady-amggt": { "topKph": 310, "zeroTo100": 3.8, "brake100": 32.9,
    "gripG": 1.3, "massKg": 1600, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs aston-vantage with VANTAGE=1)
  "aston-vantage": { "topKph": 320, "zeroTo100": 3.7, "brake100": 32.8,
    "gripG": 1.34, "massKg": 1630, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs maclaren-720s with S720=1)
  "maclaren-720s": { "topKph": 336, "zeroTo100": 3.2, "brake100": 30.1,
    "gripG": 1.35, "massKg": 1419, "drive": "RWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs mershady-190e with W190EVO2=1)
  "mershady-190e": { "topKph": 253, "zeroTo100": 6.6, "brake100": 41.3,
    "gripG": 1.07, "massKg": 1340, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs renolt-cinqt2 with CINQ2=1)
  "renolt-cinqt2": { "topKph": 202, "zeroTo100": 7.2, "brake100": 53,
    "gripG": 0.98, "massKg": 970, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs hiyundai-i20n with I20N=1)
  "hiyundai-i20n": { "topKph": 234, "zeroTo100": 6.6, "brake100": 38.3,
    "gripG": 1.18, "massKg": 1213, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs citrone-see3 with SEE3=1)
  "citrone-see3": { "topKph": 187, "zeroTo100": 9.4, "brake100": 45,
    "gripG": 0.99, "massKg": 1088, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs kiya-pickanto with PICKANTO=1)
  "kiya-pickanto": { "topKph": 161, "zeroTo100": 13.1, "brake100": 47,
    "gripG": 0.93, "massKg": 860, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs fyat-tiposw with TIPOSW=1)
  "fyat-tiposw": { "topKph": 193, "zeroTo100": 10, "brake100": 43.9,
    "gripG": 1.02, "massKg": 1345, "drive": "FWD", "aids": { "abs": true, "tcs": true } },
  // (measured alone: tools/carstats.mjs ordi-aye3 with A3T=1)
  "ordi-aye3": { "topKph": 213, "zeroTo100": 8.4, "brake100": 41.4,
    "gripG": 1.05, "massKg": 1200, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs ordi-arrs2avant with RS2AVANT=1)
  "ordi-arrs2avant": { "topKph": 264, "zeroTo100": 5.6, "brake100": 39.2,
    "gripG": 1.08, "massKg": 1595, "drive": "4WD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs vaxhaul-manta400 with MANTA400=1)
  "vaxhaul-manta400": { "topKph": 202, "zeroTo100": 7, "brake100": 43.6,
    "gripG": 1.02, "massKg": 1000, "drive": "RWD", "aids": { "abs": false, "tcs": false } },
  // (measured alone: tools/carstats.mjs pugoat-206 with PUG206=1)
  "pugoat-206": { "topKph": 190, "zeroTo100": 10, "brake100": 43.6,
    "gripG": 0.99, "massKg": 1030, "drive": "FWD", "aids": { "abs": true, "tcs": false } },
  // (measured alone: tools/carstats.mjs <id> with its switch: S15=1, RX7=1, CHASER=1, SKYLINE=1)
  "sylvya-s15": { "topKph": 258, "zeroTo100": 6.5, "brake100": 40.2,
    "gripG": 1.14, "massKg": 1240, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "madza-rx7": { "topKph": 271, "zeroTo100": 5.6, "brake100": 39.9,
    "gripG": 1.09, "massKg": 1280, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "toyoter-chasah": { "topKph": 240, "zeroTo100": 6.7, "brake100": 43.1,
    "gripG": 0.97, "massKg": 1500, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  "nissun-skylane": { "topKph": 254, "zeroTo100": 6.2, "brake100": 40,
    "gripG": 1.08, "massKg": 1330, "drive": "RWD", "aids": { "abs": true, "tcs": false } },
  // (the S13 road car's own: with ?s13road the road version, the drift car's numbers otherwise)
  ...(FIX.s13road ? { "drift-s13": { "topKph": 240, "zeroTo100": 6.6, "brake100": 42,
    "gripG": 1.06, "massKg": 1200, "drive": "RWD",
    "aids": { "abs": false, "tcs": false } } } : {}),
};

/** The batches' numbers (the road versions' over their rally rows). */
export const BATCH_CAR_STATS: Record<string, CarStat> = { ...BATCH_ROWS, ...BATCH17_STATS,
  ...ROAD_ROWS };
