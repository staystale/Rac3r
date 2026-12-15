// carreal.ts - every car's REAL SHAPE at its own size (owner 11-07: "make sure all cars get the
// same attention"; then "the cars need to match the sizes they were ish but in proportional shape
// to size - or it'll change too much"). TRIED: every car at its real size (the F1 5.6 m) - AI F1
// fields crashed twice as often (aifieldsuite d2, 12 races: 56 -> 111, 55 -> 83; the Golf 22 ->
// 35), the tracks being 0.41-0.48 of real. Now each car keeps its length and takes the
// real car's PROPORTIONS - width, wheelbase, the weight split (lf / lr), track - scaled to it
// (realShape). F1_AERO, apart: the single-seaters' real downforce, brakes and wheel weight.
// Cars already within ~3 % are left (Mini, Huracan, 306, Fiesta); the Fastrac has no sure figures.
import { isRoadVersion } from './roadversions.ts';
import { BATCH17_SIZES } from './cars17tables.ts';

/** A real car's size, m: length, width, lf / lr (CG to each axle), track. */
type RealSize = { len: number; wid: number; lf: number; lr: number; trackWidth: number };

// the real cars (EST where the figure varies or is not published)
const REAL_SIZE: Record<string, RealSize> = {
  // Golf GTI Mk7: 4.27 x 1.80, wheelbase 2.63, ~62 % on the front (FWD), track ~1.53
  'hatch-fwd': { len: 4.27, wid: 1.8, lf: 1.0, lr: 1.63, trackWidth: 1.53 },
  // M135i (F20): 4.33 x 1.77, wheelbase 2.69, ~52 % front, track ~1.55
  'hatch-rwd': { len: 4.33, wid: 1.77, lf: 1.29, lr: 1.4, trackWidth: 1.55 },
  // E46 3 Series: 4.47 x 1.74, wheelbase 2.725, 50 / 50, track ~1.48
  'saloon-rwd': { len: 4.47, wid: 1.74, lf: 1.36, lr: 1.365, trackWidth: 1.48 },
  // GD WRX: 4.465 x 1.74, wheelbase 2.525, ~58 % front, track ~1.48
  'wrz-awd': { len: 4.465, wid: 1.74, lf: 1.06, lr: 1.465, trackWidth: 1.48 },
  // V70 R: 4.71 x 1.80, wheelbase 2.755, track ~1.56
  'estate-4x4': { len: 4.71, wid: 1.8, lf: 1.38, lr: 1.375, trackWidth: 1.56 },
  // A4 Avant B8: 4.703 x 1.826, wheelbase 2.808; 60 / 40 and the track EST
  'ordi-a4': { len: 4.703, wid: 1.826, lf: 1.123, lr: 1.685, trackWidth: 1.56 },
  // Chevelle SS 454 (1970 coupe): 5.01 x 1.93, wheelbase 2.845, ~55 % front, track ~1.52
  'muscle-rwd': { len: 5.01, wid: 1.93, lf: 1.28, lr: 1.565, trackWidth: 1.52 },
  // Sport quattro S1 E2: 4.24 x 1.80 (EST), the SHORT wheelbase 2.224, track ~1.5 (EST)
  'rally-4x4': { len: 4.24, wid: 1.8, lf: 1.07, lr: 1.155, trackWidth: 1.5 },
  // F1 2022: 5.6 m, the body ~1.4 wide, wheelbase 3.6, ~45 % front, track ~1.62
  'track-rwd': { len: 5.6, wid: 1.4, lf: 1.98, lr: 1.62, trackWidth: 1.62 },
  // F2 (Dallara 2018): 5.22 m, the body ~1.35 wide, wheelbase 3.135, track ~1.5
  'f2-rwd': { len: 5.22, wid: 1.35, lf: 1.72, lr: 1.415, trackWidth: 1.5 },
  // Next Gen Cup car: 5.1 x 2.0, wheelbase 2.794, track ~1.67 (EST)
  naffcar: { len: 5.1, wid: 2.0, lf: 1.35, lr: 1.444, trackWidth: 1.67 },
  // Micra (K12) R1: 3.72 x 1.66, wheelbase 2.43
  'mikra-r1': { len: 3.72, wid: 1.66, lf: 0.97, lr: 1.46, trackWidth: 1.47 },
  // Silvia S13: 4.52 x 1.69, wheelbase 2.475, track ~1.465
  'drift-s13': { len: 4.52, wid: 1.69, lf: 1.24, lr: 1.235, trackWidth: 1.465 },
  // 911 GT3 R (992): 4.619 x 2.05, wheelbase 2.507, ~39 % front (EST), track ~1.72 (EST)
  'porch-gt3r': { len: 4.619, wid: 2.05, lf: 1.529, lr: 0.978, trackWidth: 1.72 },
  // M4 GT3: 5.02 long with its splitter and wing, wheelbase 2.917; the body's 2.0, 52 / 48 EST
  'bmv-m4gt3': { len: 5.02, wid: 2.0, lf: 1.4, lr: 1.517, trackWidth: 1.7 },
  // Seven 420R (S3): 3.10 (EST) x 1.575, wheelbase 2.225, ~47 % front (EST), track 1.27 / 1.336
  'seven-420r': { len: 3.1, wid: 1.575, lf: 1.179, lr: 1.046, trackWidth: 1.3 },
  // Transit L2 H2: 5.531 x 2.059, wheelbase 3.3, ~58 % front empty (EST), track 1.503 / 1.486
  'transfit-van': { len: 5.531, wid: 2.059, lf: 1.386, lr: 1.914, trackWidth: 1.495 },
  // Transit L3 H3 RWD: 5.981 x 2.059, wheelbase 3.75; 55 / 45 and the track 1.72 EST
  // Transit Mk7 SWB: 4.863 x 1.974, wheelbase 2.933; 58 / 42 and the track 1.70 EST
  'transfit-swb': { len: 4.863, wid: 1.974, lf: 1.232, lr: 1.701, trackWidth: 1.7 },
  // Transit Custom L1: 4.973 x 1.986, wheelbase 2.933; 58 / 42 and the track EST
  'transfit-custom': { len: 4.973, wid: 1.986, lf: 1.232, lr: 1.701, trackWidth: 1.72 },
  'transfit-lwb': { len: 5.981, wid: 2.059, lf: 1.688, lr: 2.062, trackWidth: 1.72 },
  // F-150 Trophy Truck: wheelbase 3.15; the size, 50 / 50 and track 2.0 EST
  'vee-dub-transporta': { len: 4.892, wid: 1.904, lf: 1.26, lr: 1.74, trackWidth: 1.62 },
  'citrone-berlingoh': { len: 4.135, wid: 1.82, lf: 1.132, lr: 1.563, trackWidth: 1.5 },
  'vaxhaul-vivarro': { len: 4.782, wid: 1.904, lf: 1.301, lr: 1.797, trackWidth: 1.62 },
  'fjord-connectt': { len: 4.278, wid: 1.795, lf: 1.119, lr: 1.545, trackWidth: 1.54 },
  'gravedigga-monsta': { len: 5.2, wid: 3.5, lf: 1.65, lr: 1.65, trackWidth: 2.4 },
  'stadyum-sst1': { len: 4.09, wid: 2.0, lf: 1.2, lr: 1.5, trackWidth: 1.75 },
  'stadyum-sst2': { len: 3.9, wid: 1.95, lf: 1.15, lr: 1.45, trackWidth: 1.7 },
  'effing-tt': { len: 5.6, wid: 2.35, lf: 1.575, lr: 1.575, trackWidth: 2.0 },
  // Civic Type R BTCC (FK8): 4.557 long, 1.875 wide (NGTC), wheelbase 2.70; 58 / 42, track 1.68 EST
  'civvic-btcc': { len: 4.557, wid: 1.875, lf: 1.134, lr: 1.566, trackWidth: 1.68 },
  // E36 Peak: the E36 coupe's 4.433 and its 2.7 wheelbase on ~1.95 of flares; 52 / 48 EST
  'bmv-e36peak': { len: 4.433, wid: 1.95, lf: 1.296, lr: 1.404, trackWidth: 1.66 },
  // Corolla BTCC: the road hatch's 4.37 x its 2.64 wheelbase on NGTC's 1.875; 58 / 42 EST
  'toyoter-corolla': { len: 4.37, wid: 1.875, lf: 1.109, lr: 1.531, trackWidth: 1.68 },
  // Defender 110 Station Wagon: 4.785 (with the spare) x 1.79, wheelbase 2.794; 52 / 48 and the
  // track 1.486 EST
  'defunder-110': { len: 4.785, wid: 1.79, lf: 1.341, lr: 1.453, trackWidth: 1.486 },
  // Focus ST Mk4: 4.388 x 1.825, wheelbase 2.70, track 1.567 / 1.556; 61 / 39 EST
  'focust-st': { len: 4.388, wid: 1.825, lf: 1.053, lr: 1.647, trackWidth: 1.562 },
  // Clio Cup V: 4.05 x 1.798, wheelbase 2.579, track 1.55 / 1.49; 60 / 40 EST
  'cleo-cup': { len: 3.986, wid: 1.8, lf: 1.034, lr: 1.551, trackWidth: 1.53 },
  // Clio 200 Cup (Clio III): 4.017 x 1.768, wheelbase 2.585, track 1.52; 61 / 39 EST
  // Routemaster RM: 8.38 x 2.44; the wheelbase 5.08, 40 / 60 and the track 2.0 EST
  // school bus (EST): ~10.9 x 2.44, wheelbase 5.6, the front track 2.05
  // Scanyah R 450 4x2 (EST): ~6.0 x 2.55, wheelbase 3.75, the front track 2.05
  'scanyah-r450': { len: 6.0, wid: 2.55, lf: 1.313, lr: 2.437, trackWidth: 2.05 },
  'skool-bus': { len: 10.9, wid: 2.44, lf: 2.464, lr: 3.136, trackWidth: 2.05 },
  routemonster: { len: 8.38, wid: 2.44, lf: 3.048, lr: 2.032, trackWidth: 2.05 },
  // Saxo Kit Car: 3.717 x 1.74 (EST of 1.72-1.74), wheelbase 2.385; 62 / 38 and the track EST
  // Range Rover L322: 4.95 x 2.009, wheelbase 2.88; 50 / 50 and the track 1.63 EST
  // Saxo VTR: 3.718 x 1.62, wheelbase 2.385, track 1.401 / 1.321; 62 / 38 EST
  'saxo-vtr': { len: 3.718, wid: 1.62, lf: 0.906, lr: 1.479, trackWidth: 1.36 },
  // Ibiza Mk4: 4.052 x 1.693, wheelbase 2.469, track 1.465 / 1.457; 61 / 39 EST
  'seat-ibiza': { len: 4.052, wid: 1.693, lf: 0.963, lr: 1.506, trackWidth: 1.46 },
  // Fiesta Mk7 5-door: 3.950 x 1.722, wheelbase 2.489; 61 / 39 and the track EST
  'fiester-mk7': { len: 3.95, wid: 1.722, lf: 0.971, lr: 1.518, trackWidth: 1.47 },
  // Corsa C 5-door: 3.817 x 1.646, wheelbase 2.491 (auto-data); 62 / 38 and the track EST
  'coarsa-c': { len: 3.817, wid: 1.646, lf: 0.947, lr: 1.544, trackWidth: 1.42 },
  // Polo 6R 5-door: 3.970 x 1.682, wheelbase 2.470 (auto-data); 62 / 38 and the track EST
  'pollo-6r': { len: 3.97, wid: 1.682, lf: 0.939, lr: 1.531, trackWidth: 1.45 },
  // Astra J 5-door: 4.419 x 1.814, wheelbase 2.685 (auto-data); 60 / 40 and the track EST
  'ashtray-j': { len: 4.419, wid: 1.814, lf: 1.074, lr: 1.611, trackWidth: 1.55 },
  // Qashqai J11: 4.377 x 1.806, wheelbase 2.646 (auto-data); 60 / 40 and the track EST
  'cashcow-j11': { len: 4.377, wid: 1.806, lf: 1.058, lr: 1.588, trackWidth: 1.56 },
  // Yaris Mk2: 3.750 long; the width and wheelbase 1.695, 2.460 (auto-data); 62 / 38, the track EST
  'yawris-xp90': { len: 3.75, wid: 1.695, lf: 0.935, lr: 1.525, trackWidth: 1.46 },
  // 106 phase 2: 3.678 x 1.594; the wheelbase 2.385 (auto-data); 63 / 37 and the track EST
  'pugoat-106': { len: 3.678, wid: 1.594, lf: 0.882, lr: 1.503, trackWidth: 1.37 },
  // Sportage QL: 4.480 x 1.855, wheelbase 2.670; 60 / 40 and the track EST
  'sportsage-ql': { len: 4.48, wid: 1.855, lf: 1.068, lr: 1.602, trackWidth: 1.6 },
  // Octavia Mk3 Estate: 4.659 long; the width and wheelbase 1.814, 2.686 (auto-data); 60 / 40 EST
  'octayevia-mk3': { len: 4.659, wid: 1.814, lf: 1.074, lr: 1.612, trackWidth: 1.54 },
  // Sprinter W906 MWB: 5.91 x 1.993, the 3.665 wheelbase (Mercedes UK); an empty van's 57 / 43 EST
  'sprintah-w906': { len: 5.91, wid: 1.993, lf: 1.576, lr: 2.089, trackWidth: 1.71 },
  // MX-5 NA: 3.975 x 1.675, wheelbase 2.265 (autodata.bg); 52 / 48 and the track EST
  'mxfiver-na': { len: 3.975, wid: 1.675, lf: 1.087, lr: 1.178, trackWidth: 1.41 },
  // M3 E46 coupe: 4.492 x 1.780 (auto-data), wheelbase 2.731 (autoevolution); 50 / 50, track EST
  'em3-e46': { len: 4.492, wid: 1.78, lf: 1.366, lr: 1.365, trackWidth: 1.51 },
  // Lancer Evo VI: 4.350 x 1.770, wheelbase 2.510, track 1.510 / 1.505 (auto-data); 60 / 40 EST
  'lanced-evo6': { len: 4.35, wid: 1.77, lf: 1.004, lr: 1.506, trackWidth: 1.51 },
  // Civic Type R FK8: 4.557 long, 1.877 wide, wheelbase 2.700 (auto-data); 62 / 38, track EST
  'civvic-fk8': { len: 4.557, wid: 1.877, lf: 1.026, lr: 1.674, trackWidth: 1.6 },
  // AE86 Trueno: 4.205 long, 1.625 wide, wheelbase 2.400, 53 / 47 (Wikipedia, FastestLaps); the
  // track EST
  'truenoh-ae86': { len: 4.205, wid: 1.625, lf: 1.128, lr: 1.272, trackWidth: 1.36 },
  // Nova GTE / GSi 1.6: 3.622 long, 1.535 wide, wheelbase 2.343, tracks 1.32 / 1.30 (auto-data);
  // 62 / 38 EST (a front-drive small hatch)
  'novice-gte': { len: 3.622, wid: 1.535, lf: 0.89, lr: 1.453, trackWidth: 1.31 },
  // Golf GTI Mk2 8v: 3.985 long, 1.68 wide, wheelbase 2.475, tracks 1.427 / 1.422 (auto-data);
  // 62 / 38 EST
  'gulf-mk2': { len: 3.985, wid: 1.68, lf: 0.94, lr: 1.535, trackWidth: 1.42 },
  // Escort Mk2: wheelbase 2.40, 1.57 wide (Wikipedia); the RS2000's droop snoot ~4.1 long EST;
  // 53 / 47 EST
  'escourt-rs2000': { len: 4.1, wid: 1.57, lf: 1.128, lr: 1.272, trackWidth: 1.3 },
  // Celica GT-Four ST205: 4.42 long, 1.75 wide, wheelbase 2.45, tracks 1.51 / 1.49 (auto-data);
  // 60 / 40 EST
  'silica-st205': { len: 4.42, wid: 1.75, lf: 0.98, lr: 1.47, trackWidth: 1.5 },
  // Sierra RS Cosworth: 4.459 long, 1.728 wide, wheelbase 2.608, tracks 1.438 / 1.446
  // (cars-data); 55 / 45 EST
  'sierrah-cossie': { len: 4.459, wid: 1.728, lf: 1.174, lr: 1.434, trackWidth: 1.44 },
  // 205 GTI 1.9: 3.705 long, 1.572 wide (zeperfs); wheelbase 2.42, the track and 63 / 37 EST
  'pugoat-205': { len: 3.705, wid: 1.572, lf: 0.895, lr: 1.525, trackWidth: 1.37 },
  // R5 GT Turbo: all EST (no sourced dimensions): 3.66 long with its kit, 1.6 wide, wheelbase
  // 2.41, 62 / 38
  'cinq-gtturbo': { len: 3.66, wid: 1.6, lf: 0.916, lr: 1.494, trackWidth: 1.36 },
  // car batch 3 (rally; newcars4.ts gives the sources and the estimates)
  'sixcento-kit': { len: 3.337, wid: 1.6, lf: 0.814, lr: 1.386, trackWidth: 1.36 },
  'sharade-gtti': { len: 3.61, wid: 1.63, lf: 0.842, lr: 1.498, trackWidth: 1.375 },
  'adumb-r2': { len: 3.698, wid: 1.72, lf: 0.855, lr: 1.456, trackWidth: 1.468 },
  'pugoat-208r4': { len: 4.055, wid: 1.765, lf: 0.965, lr: 1.575, trackWidth: 1.5 },
  'swiff-s1600': { len: 3.695, wid: 1.805, lf: 0.908, lr: 1.482, trackWidth: 1.593 },
  'pumah-s1600': { len: 3.984, wid: 1.802, lf: 0.929, lr: 1.517, trackWidth: 1.62 },
  'meggarn-maxi': { len: 3.952, wid: 1.823, lf: 0.939, lr: 1.531, trackWidth: 1.64 },
  'coupay-kit': { len: 4.34, wid: 1.77, lf: 0.94, lr: 1.535, trackWidth: 1.458 },
  'flabia-r5': { len: 3.994, wid: 1.82, lf: 1.037, lr: 1.433, trackWidth: 1.6 },
  'delta-integrale': { len: 3.9, wid: 1.77, lf: 0.992, lr: 1.488, trackWidth: 1.57 },
  'lunchia-037': { len: 3.915, wid: 1.85, lf: 1.464, lr: 0.976, trackWidth: 1.5 },
  // Model 3: 4.694 x 1.849, wheelbase 2.875; 47 / 53 and the track EST
  'tesla-m3': { len: 4.694, wid: 1.849, lf: 1.524, lr: 1.351, trackWidth: 1.58 },
  'strange-l322': { len: 4.95, wid: 2.009, lf: 1.44, lr: 1.44, trackWidth: 1.63 },
  'saxo-kit': { len: 3.717, wid: 1.74, lf: 0.906, lr: 1.479, trackWidth: 1.55 },
  'cleo-rs200': { len: 4.017, wid: 1.768, lf: 1.008, lr: 1.577, trackWidth: 1.52 },
  // TS010: 4.8 x 2.0, wheelbase 2.75; 42 / 58 and the track 1.6 EST
  ts010: { len: 4.8, wid: 2.0, lf: 1.595, lr: 1.155, trackWidth: 1.6 },
  // R13: 4.645 x 1.895 (the rule's 1.9), wheelbase 2.905; 45 / 55 and the track EST
  'rebelion-r13': { len: 4.645, wid: 1.895, lf: 1.598, lr: 1.307, trackWidth: 1.65 },
  // CAR BATCH 4 (research-batch4.md; the RX cars' width over their arches EST where none given)
  'ordi-s1rx': { len: 3.975, wid: 1.83, lf: 1.037, lr: 1.432, trackWidth: 1.61 },
  'citrone-ds3rx': { len: 3.948, wid: 1.82, lf: 1.034, lr: 1.427, trackWidth: 1.618 },
  'volvoh-c30rx': { len: 4.252, wid: 1.85, lf: 1.109, lr: 1.531, trackWidth: 1.6 },
  'olsbugs-rxlite': { len: 3.8, wid: 1.8, lf: 1.369, lr: 1.12, trackWidth: 1.58 },
  'citrone-c2s16': { len: 3.666, wid: 1.795, lf: 0.93, lr: 1.396, trackWidth: 1.6 },
  'larder-kalina': { len: 3.85, wid: 1.78, lf: 0.988, lr: 1.482, trackWidth: 1.56 },
  'fyat-puntos16': { len: 3.8, wid: 1.782, lf: 0.984, lr: 1.476, trackWidth: 1.58 },
  'volvoh-240folk': { len: 4.78, wid: 1.72, lf: 1.272, lr: 1.378, trackWidth: 1.4 },
  'sarb-900folk': { len: 4.68, wid: 1.69, lf: 0.956, lr: 1.559, trackWidth: 1.435 },
  'volvoh-740folk': { len: 4.785, wid: 1.75, lf: 1.33, lr: 1.44, trackWidth: 1.465 },
  // CAR BATCH 5 (research-batch5.md; the splits EST but the 2CV's and the Cappuccino's)
  'citrone-2cv': { len: 3.83, wid: 1.48, lf: 0.982, lr: 1.418, trackWidth: 1.26 },
  'fyat-126': { len: 3.054, wid: 1.378, lf: 1.104, lr: 0.736, trackWidth: 1.15 },
  'trabunt-601': { len: 3.555, wid: 1.505, lf: 0.808, lr: 1.212, trackWidth: 1.23 },
  'fjord-kar': { len: 3.62, wid: 1.639, lf: 0.93, lr: 1.518, trackWidth: 1.4 },
  'honder-jass': { len: 3.83, wid: 1.675, lf: 0.956, lr: 1.494, trackWidth: 1.45 },
  'darcia-sandyro': { len: 4.02, wid: 1.746, lf: 0.983, lr: 1.605, trackWidth: 1.475 },
  'kiya-seed': { len: 4.235, wid: 1.79, lf: 1.034, lr: 1.616, trackWidth: 1.545 },
  'madza-free': { len: 4.42, wid: 1.755, lf: 1.03, lr: 1.61, trackWidth: 1.52 },
  'suzooki-jimminy': { len: 3.665, wid: 1.6, lf: 1.08, lr: 1.17, trackWidth: 1.36 },
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { len: 4.432, wid: 1.706, lf: 1.014, lr: 1.586, trackWidth: 1.435 },
  'fjord-mondayo': { len: 4.481, wid: 1.749, lf: 1.055, lr: 1.65, trackWidth: 1.495 },
  'toyoter-emarrtoo': { len: 3.925, wid: 1.665, lf: 1.322, lr: 0.998, trackWidth: 1.44 },
  'aerial-atomm': { len: 3.41, wid: 1.89, lf: 1.36, lr: 0.985, trackWidth: 1.55 },
  'volvoh-fh460': { len: 6.0, wid: 2.5, lf: 1.33, lr: 2.47, trackWidth: 2.05 },
  'volvoh-850t5r': { len: 4.709, wid: 1.761, lf: 1.041, lr: 1.629, trackWidth: 1.495 },
  'pugoat-406est': { len: 4.736, wid: 1.76, lf: 1.053, lr: 1.647, trackWidth: 1.49 },
  'darcia-loggan': { len: 4.473, wid: 1.74, lf: 1.162, lr: 1.743, trackWidth: 1.468 },
  'nissun-jook': { len: 4.135, wid: 1.765, lf: 0.961, lr: 1.569, trackWidth: 1.535 },
  'adl-enviro400': { len: 10.5, wid: 2.55, lf: 3.596, lr: 2.204, trackWidth: 2.1 },
  // CAR BATCH 6 PART B (newcars8.ts; the splits EST)
  'fjord-mustung': { len: 4.663, wid: 1.801, lf: 1.179, lr: 1.564, trackWidth: 1.476 },
  'doge-chargah': { len: 5.283, wid: 1.948, lf: 1.278, lr: 1.694, trackWidth: 1.5 },
  'nissun-350zed': { len: 4.31, wid: 1.816, lf: 1.2455, lr: 1.4045, trackWidth: 1.54 },
  'toyoter-soopra': { len: 4.52, wid: 1.81, lf: 1.1985, lr: 1.3515, trackWidth: 1.54 },
  'mitsubushy-showgun': { len: 4.775, wid: 1.845, lf: 1.307, lr: 1.473, trackWidth: 1.56 },
  'ordi-arr8': { len: 4.435, wid: 1.904, lf: 1.484, lr: 1.166, trackWidth: 1.61 },
  'nissun-gtarr': { len: 4.656, wid: 1.895, lf: 1.279, lr: 1.501, trackWidth: 1.595 },
  'bmv-em5': { len: 4.783, wid: 1.801, lf: 1.415, lr: 1.415, trackWidth: 1.525 },
  'honder-ess2000': { len: 4.12, wid: 1.75, lf: 1.224, lr: 1.176, trackWidth: 1.49 },
  'toyoter-hylux': { len: 5.325, wid: 1.855, lf: 1.419, lr: 1.666, trackWidth: 1.545 },
  'lend-discoverer': { len: 4.54, wid: 1.79, lf: 1.283, lr: 1.257, trackWidth: 1.486 },
  'nissun-patroll': { len: 4.965, wid: 1.84, lf: 1.366, lr: 1.602, trackWidth: 1.565 },
  'pugoat-405mi16': { len: 4.408, wid: 1.714, lf: 1.014, lr: 1.655, trackWidth: 1.447 },
  'citrone-zx16v': { len: 4.085, wid: 1.718, lf: 0.965, lr: 1.575, trackWidth: 1.45 },
  'minnie-countryman': { len: 4.11, wid: 1.789, lf: 1.038, lr: 1.557, trackWidth: 1.5 },
  'kamass-4326': { len: 7.935, wid: 2.5, lf: 2.2, lr: 2.0, trackWidth: 2.0 },
  'mershady-unimug': { len: 5.9, wid: 2.3, lf: 1.85, lr: 2.0, trackWidth: 1.65 },
  'ordi-kwattro': { len: 4.404, wid: 1.723, lf: 1.01, lr: 1.514, trackWidth: 1.455 },
  'emgee-metro': { len: 3.403, wid: 1.546, lf: 0.855, lr: 1.395, trackWidth: 1.33 },
  'fjord-rs200': { len: 4.0, wid: 1.753, lf: 1.29, lr: 1.24, trackWidth: 1.5 },
  'bmv-em3e30': { len: 4.345, wid: 1.68, lf: 1.281, lr: 1.281, trackWidth: 1.418 },
  'alpha-155ts': { len: 4.443, wid: 1.7, lf: 0.965, lr: 1.575, trackWidth: 1.444 },
  'honder-accord': { len: 4.595, wid: 1.75, lf: 1.015, lr: 1.655, trackWidth: 1.5 },
  'nissun-primerah': { len: 4.4, wid: 1.7, lf: 1.02, lr: 1.53, trackWidth: 1.465 },
  'vaxhaul-vectrah': { len: 4.495, wid: 1.71, lf: 1.055, lr: 1.582, trackWidth: 1.466 },
  'renolt-lagoona': { len: 4.508, wid: 1.752, lf: 1.041, lr: 1.629, trackWidth: 1.476 },
  'citrone-xsarah': { len: 4.188, wid: 1.705, lf: 0.965, lr: 1.575, trackWidth: 1.44 },
  'fyat-uno11': { len: 3.645, wid: 1.549, lf: 0.898, lr: 1.464, trackWidth: 1.33 },
  'renolt-cleo12': { len: 3.709, wid: 1.616, lf: 0.939, lr: 1.533, trackWidth: 1.4 },
  'fyat-pandah4x4': { len: 3.435, wid: 1.5, lf: 0.825, lr: 1.345, trackWidth: 1.256 },
  'toyoter-aygoh': { len: 3.405, wid: 1.615, lf: 0.9, lr: 1.44, trackWidth: 1.4 },
  'nissun-mikra13': { len: 3.745, wid: 1.585, lf: 0.9, lr: 1.46, trackWidth: 1.38 },
  'fjord-fiestah': { len: 3.832, wid: 1.634, lf: 0.93, lr: 1.516, trackWidth: 1.42 },
  'fjord-fokuss': { len: 4.175, wid: 1.7, lf: 1, lr: 1.615, trackWidth: 1.48 },
  'honder-crex': { len: 3.99, wid: 1.695, lf: 0.95, lr: 1.42, trackWidth: 1.46 },
  'nissun-pulsah': { len: 3.975, wid: 1.69, lf: 0.923, lr: 1.507, trackWidth: 1.434 },
  'pugoat-306est': { len: 4.338, wid: 1.68, lf: 0.98, lr: 1.6, trackWidth: 1.43 },
  'folks-passatt20': { len: 4.681, wid: 1.74, lf: 1.027, lr: 1.676, trackWidth: 1.5 },
  'fjord-mondayoest': { len: 4.83, wid: 1.886, lf: 1.083, lr: 1.767, trackWidth: 1.59 },
  'ordi-arrs4avant': { len: 4.525, wid: 1.799, lf: 0.99, lr: 1.617, trackWidth: 1.52 },
  'lotuss-eleven': { len: 3.822, wid: 1.735, lf: 1.38, lr: 0.92, trackWidth: 1.46 },
  'bak-monno': { len: 3.952, wid: 1.8, lf: 1.539, lr: 1.026, trackWidth: 1.5 },
  'lamburghini-diabolo': { len: 4.46, wid: 2.04, lf: 1.5105, lr: 1.1395, trackWidth: 1.54 },
  'freeari-f355': { len: 4.249, wid: 1.9, lf: 1.4216, lr: 1.0294, trackWidth: 1.55 },
  'doge-challenga383': { len: 4.859, wid: 1.933, lf: 1.229, lr: 1.565, trackWidth: 1.59 },
  'bmv-eks5d': { len: 4.666, wid: 1.872, lf: 1.41, lr: 1.41, trackWidth: 1.6 },
  'naffcar-chevvy': { len: 4.912, wid: 1.996, lf: 1.35, lr: 1.444, trackWidth: 1.85 },
  'naffcar-fjord': { len: 4.912, wid: 1.996, lf: 1.35, lr: 1.444, trackWidth: 1.85 },
  'naffcar-toyoter': { len: 4.912, wid: 1.996, lf: 1.35, lr: 1.444, trackWidth: 1.85 },
  'f1t-freeari': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-maclaren': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-sowber': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-renolt': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-toyoter': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-rossa': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-bullock': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-willums': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-honder': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'f1t-indya': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },
  'jagwar-xjr9': { len: 4.78, wid: 2, lf: 1.6124, lr: 1.1676, trackWidth: 1.6 },
  'sowber-c9': { len: 4.8, wid: 2, lf: 1.6066, lr: 1.1634, trackWidth: 1.6 },
  'ordi-r18': { len: 4.65, wid: 2, lf: 1.6225, lr: 1.3275, trackWidth: 1.65 },
  'pugoat-908': { len: 4.65, wid: 2, lf: 1.652, lr: 1.298, trackWidth: 1.65 },
  'chevvy-silverardo': { len: 5.6, wid: 2.35, lf: 1.575, lr: 1.575, trackWidth: 2 },
  'bigfut-monsta': { len: 5.2, wid: 3.5, lf: 1.65, lr: 1.65, trackWidth: 2.4 },
  'fent-942': { len: 5.5, wid: 2.55, lf: 1.7325, lr: 1.4175, trackWidth: 1.9 },
  'massie-8s265': { len: 5.2, wid: 2.5, lf: 1.6775, lr: 1.3725, trackWidth: 1.85 },
  'fyat-500f': { len: 2.97, wid: 1.32, lf: 1.104, lr: 0.736, trackWidth: 1.12 },
  'renolt-four': { len: 3.663, wid: 1.485, lf: 0.9272, lr: 1.5128, trackWidth: 1.24 },
  'mershady-citarro': { len: 12.135, wid: 2.55, lf: 3.658, lr: 2.242, trackWidth: 2.1 },
  'seat-leeon': { len: 4.271, wid: 1.816, lf: 0.9998, lr: 1.6312, trackWidth: 1.536 },
  'hiyundai-i30n': { len: 4.455, wid: 1.795, lf: 1.007, lr: 1.643, trackWidth: 1.573 },
  'mershady-amggt': { len: 4.546, wid: 1.939, lf: 1.3939, lr: 1.2361, trackWidth: 1.68 },
  'aston-vantage': { len: 4.465, wid: 1.942, lf: 1.379, lr: 1.325, trackWidth: 1.66 },
  'maclaren-720s': { len: 4.544, wid: 1.93, lf: 1.5486, lr: 1.1214, trackWidth: 1.64 },
  'mershady-190e': { len: 4.54, wid: 1.72, lf: 1.1988, lr: 1.4652, trackWidth: 1.43 },
  'renolt-cinqt2': { len: 3.66, wid: 1.75, lf: 1.5309, lr: 0.8991, trackWidth: 1.42 },
  'hiyundai-i20n': { len: 4.04, wid: 1.82, lf: 1.0752, lr: 1.4848, trackWidth: 1.6 },
  'citrone-see3': { len: 3.996, wid: 1.82, lf: 1.0781, lr: 1.4889, trackWidth: 1.618 },
  'kiya-pickanto': { len: 3.595, wid: 1.595, lf: 0.9063, lr: 1.4787, trackWidth: 1.4 },
  'fyat-tiposw': { len: 4.571, wid: 1.792, lf: 1.0552, lr: 1.5828, trackWidth: 1.545 },
  'ordi-aye3': { len: 4.152, wid: 1.735, lf: 0.9801, lr: 1.5329, trackWidth: 1.513 },
  'ordi-arrs2avant': { len: 4.49, wid: 1.73, lf: 1.0179, lr: 1.5921, trackWidth: 1.46 },
  'vaxhaul-manta400': { len: 4.4, wid: 1.76, lf: 1.2086, lr: 1.3094, trackWidth: 1.5 },
  'sylvya-s15': { len: 4.445, wid: 1.695, lf: 1.1615, lr: 1.3635, trackWidth: 1.47 },
  'madza-rx7': { len: 4.28, wid: 1.76, lf: 1.2125, lr: 1.2125, trackWidth: 1.49 },
  'toyoter-chasah': { len: 4.73, wid: 1.76, lf: 1.269, lr: 1.431, trackWidth: 1.48 },
  'nissun-skylane': { len: 4.6, wid: 1.72, lf: 1.2259, lr: 1.4391, trackWidth: 1.48 },
  'pugoat-206': { len: 3.835, wid: 1.76, lf: 0.928, lr: 1.514, trackWidth: 1.55 },
  'smurt-roadstar': { len: 3.427, wid: 1.615, lf: 1.345, lr: 1.015, trackWidth: 1.4 },
  ...BATCH17_SIZES,
};

/**
 * a car's real shape at its own length - width, lf / lr and track scaled by the length.
 * @param carId the car
 * @param len its length in the game, m
 * @returns the spec fields, or none
 */
export function realShape(carId: string, len: number): Partial<RealSize> {
  // (a road version's row is its real road car already)
  const real = isRoadVersion(carId) ? null : REAL_SIZE[carId];
  if (!real) return {};
  const scale = len / real.len, round = (value: number) => Math.round(value * scale * 1000) / 1000;
  return { wid: round(real.wid), lf: round(real.lf), lr: round(real.lr),
    trackWidth: round(real.trackWidth) };
}

/**
 * A car's length against its real one (its tyres are drawn to the same scale: render/cars.ts).
 * @param carId the car
 * @param len its length in the game, m
 * @returns the scale (1 for a car with no real figures)
 */
export const realScale = (carId: string, len: number) =>
  (REAL_SIZE[carId] && !isRoadVersion(carId) ? len / REAL_SIZE[carId].len : 1);

// THE SINGLE-SEATERS' REAL AERO (passed 11-07): their real aero, brakes and wheels (MEASURED
// before, _f1grip.mjs: the F1's braking 1.8-2.3 g - every car shared the 1.8 g brake limit, a real
// F1 ~4-5 g at speed; its
// downforce its weight at 200 km/h, real ~1.3-1.5x). F1: ClA 5.6 (EST: 1.35x its weight at 200
// km/h, 3x at 300), 40 / 60; brakes able to use it (~6 g of clamp, EST); 18-inch wheels and tyres
// ~18 / 21 kg (EST) - 27 kg an axle at the tread. F2: ~65 % of that downforce (ClA 3.6), brakes ~5
// g, ~24 kg an axle (EST). MEASURED with the real size: F1 braking 1.7 / 2.4 / 4.3 g at 80 / 200 /
// 300 km/h, cornering 3.2 / 4.2 / 4.9 g at 200 / 250 / 300; no ABS - full pedal locks.
export const F1_AERO: Record<string, Record<string, number>> = {
  'track-rwd': { downforceF: 2.24, downforceR: 3.36, brakeMaxDecel: 6.0, wheelMass: 27 },
  'f2-rwd': { downforceF: 1.44, downforceR: 2.16, brakeMaxDecel: 5.0, wheelMass: 24 },
  // the 2008 teams' cars: 85 % of the Formula Won's downforce, brakes ~5.5 g, a 13-inch wheel's
  // weight (EST)
  'f1t-freeari': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-maclaren': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-sowber': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-renolt': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-toyoter': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-rossa': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-bullock': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-willums': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-honder': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },
  'f1t-indya': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },

};
