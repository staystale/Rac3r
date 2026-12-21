// physics/rollshape.ts - HOW A CAR ROLLS BY ITS SHAPE (owner 11-08: "roll and catch / degrade
// chances based on how the car is shaped based on your opinion if the real version of the car is
// smooth or sharp"; "F1 like cars and wide cars should have super low chance to land on the
// side"). round: 0 sharp or boxy, 1 round (render/rollbody.ts draws the body's cross-section by
// it too) - a round body keeps more of its spin at each hit and rolls on; a sharp one keeps less,
// and an edge, a wheel or a wing may DIG IN (the spin all but stops). side: the chance it may
// come to rest on a side - an open car's wheels and wings stand off its tub, a wide low car is a
// tall thin thing on its side: they fall on to their wheels or roof. Every car (highway traffic
// is the roster's cars too).

/** A car's shape as it rolls. */
import { BATCH17_ROLL } from '../cars17tables.ts';
import { BATCH18_ROLL } from '../cars18tables.ts';

export interface RollShape { round: number; side: number }

const SHAPES: Record<string, RollShape> = {
  'hatch-fwd': { round: 0.55, side: 0.8 },   // Golf: a hatch with soft edges
  'hatch-rwd': { round: 0.6, side: 0.8 },   // M135i: a rounded hatch
  'saloon-rwd': { round: 0.5, side: 0.6 },   // 3 Series: a saloon, clear edges
  'wrz-awd': { round: 0.45, side: 0.6 },   // WRX: a saloon, its big wing digs in
  'ordi-a4': { round: 0.35, side: 0.8 },   // A4 Avant: a long estate, rounder than the V70
  'estate-4x4': { round: 0.25, side: 0.85 },   // V70: a boxy estate, its edges dig in
  'muscle-rwd': { round: 0.3, side: 0.35 },   // Chevelle: long, wide and flat
  'rally-4x4': { round: 0.3, side: 0.5 },   // quattro S1: boxy, wide arches, big wings
  'track-rwd': { round: 0.1, side: 0.03 },   // F1: open wheels and wings catch
  naffcar: { round: 0.35, side: 0.35 },   // Naffcar: slab sides, wide and low
  tractor: { round: 0.1, side: 0.95 },   // Fastrac: a tall box on big wheels, tips and stops
  'mini-fwd': { round: 0.75, side: 0.85 },   // Mini: small and round, keeps rolling
  'lambo-awd': { round: 0.65, side: 0.1 },   // Huracan: a wide low wedge, slides on its roof
  'mikra-r1': { round: 0.85, side: 0.9 },   // Micra: a bubble, rolls like a ball
  'kit-2l': { round: 0.6, side: 0.6 },   // 306 Maxi: a rounded hatch on wide arches
  'rx-super': { round: 0.45, side: 0.4 },   // Fiesta RX: wide arches and a wing
  'drift-s13': { round: 0.5, side: 0.5 },   // S13: a low wedge coupe
  'f2-rwd': { round: 0.1, side: 0.03 },   // F2: open wheels and wings catch
  'bmv-m4gt3': { round: 0.5, side: 0.25 },   // M4 GT3: a wide, low coupe, a big wing
  'porch-gt3r': { round: 0.6, side: 0.2 },   // 911 GT3 R: a round coupe, wide and low, a big wing
  'seven-420r': { round: 0.2, side: 0.15 },   // Seven: open, a roll bar, wheels and wings out wide
  'transfit-van': { round: 0.15, side: 0.9 },   // Transit: a tall box, tips and stops on a side
  'transfit-lwb': { round: 0.15, side: 0.9 },   // the long one: the same tall box
  'transfit-custom': { round: 0.2, side: 0.9 },   // Transit Custom: a smaller, rounder box
  'transfit-swb': { round: 0.15, side: 0.9 },   // the Mk7 short one: a tall box too
  'vee-dub-transporta': { round: 0.15, side: 0.9 }, 'citrone-berlingoh': { round: 0.15, side: 0.9 },
  'vaxhaul-vivarro': { round: 0.15, side: 0.9 }, 'fjord-connectt': { round: 0.15, side: 0.9 },
  'gravedigga-monsta': { round: 0.3, side: 0.6 },
  'stadyum-sst1': { round: 0.3, side: 0.5 }, 'stadyum-sst2': { round: 0.3, side: 0.5 },
  'effing-tt': { round: 0.25, side: 0.5 },   // trophy truck: tall, a cage, wheels out wide
  'bmv-e36peak': { round: 0.5, side: 0.5 },   // E36 Peak: a low coupe, flares and a big wing
  'toyoter-corolla': { round: 0.55, side: 0.7 },   // Corolla BTCC: as the Civic
  'civvic-btcc': { round: 0.55, side: 0.7 },   // Civic BTCC: a low hatch, wide arches, a wing
  'defunder-110': { round: 0.15, side: 0.85 },   // Defender: a tall flat-sided box
  'focust-st': { round: 0.55, side: 0.8 },   // Focus: a hatch with soft edges (as the Golf)
  'cleo-cup': { round: 0.6, side: 0.7 },   // Clio III Cup: a round, low hatch, a cage
  'tesla-m3': { round: 0.6, side: 0.6 },   // Model 3: a smooth, rounded saloon
  'seat-ibiza': { round: 0.6, side: 0.75 },   // Ibiza: a small round hatch (as the Golf)
  'fiester-mk7': { round: 0.6, side: 0.75 },   // Fiester: a small round hatch (as the Ibiza)
  'coarsa-c': { round: 0.65, side: 0.75 },   // Coarsa: a small, very round hatch
  'pollo-6r': { round: 0.55, side: 0.75 },   // Pollo: a small, squarer hatch
  'ashtray-j': { round: 0.55, side: 0.78 },   // Ashtray: a family hatch, rounded
  'cashcow-j11': { round: 0.45, side: 0.8 },   // Cashcow: a tall rounded crossover
  'yawris-xp90': { round: 0.65, side: 0.75 },   // Yawris: a small, tall, round hatch
  'pugoat-106': { round: 0.55, side: 0.8 },   // Pugoat 106: a small, light, boxy hatch
  'sportsage-ql': { round: 0.4, side: 0.8 },   // Sportsage: a tall, squarer SUV
  'octayevia-mk3': { round: 0.35, side: 0.8 },   // Octayevia: a long estate (as the A4)
  'sprintah-w906': { round: 0.15, side: 0.9 },   // Sprintah: a tall box, as the Transits
  'em3-e46': { round: 0.45, side: 0.7 },   // Em3: a low coupe (as the 3 Serious)
  'lanced-evo6': { round: 0.4, side: 0.75 },   // Lanced: a boxy saloon (as the WRZ)
  'civvic-fk8': { round: 0.45, side: 0.75 },   // Civvic Type Arr: a low, wide hatch
  'truenoh-ae86': { round: 0.45, side: 0.75 },   // Truenoh: a boxy, light liftback
  'novice-gte': { round: 0.55, side: 0.8 },   // Novice: a small, light, boxy hatch
  'gulf-mk2': { round: 0.55, side: 0.8 },   // Gulf Mk2: a boxy three-door hatch
  'escourt-rs2000': { round: 0.5, side: 0.8 },   // Escourt: a small, light, boxy saloon
  'silica-st205': { round: 0.45, side: 0.7 },   // Silica: a low, round liftback coupe
  'sierrah-cossie': { round: 0.5, side: 0.75 },   // Sierrah: a round three-door, a big wing
  'pugoat-205': { round: 0.55, side: 0.8 },   // Pugoat 205: a small, light hatch
  'cinq-gtturbo': { round: 0.55, side: 0.8 },   // Cinq: a small, light, boxy hatch
  'sixcento-kit': { round: 0.45, side: 0.85 },   // Seicento: a tall narrow box on its flares
  'sharade-gtti': { round: 0.8, side: 0.85 },   // Charade: the egg, rolls like a ball
  'adumb-r2': { round: 0.55, side: 0.75 },   // Adam R2: a small tall hatch on its arches
  'pugoat-208r4': { round: 0.5, side: 0.7 },   // 208 Rally4: a five-door hatch on its arches
  'swiff-s1600': { round: 0.6, side: 0.6 },   // Swift S1600: a small hatch on wide flares
  'pumah-s1600': { round: 0.6, side: 0.6 },   // Puma S1600: a round coupe on wide arches
  'meggarn-maxi': { round: 0.6, side: 0.6 },   // Megane Maxi: a round coupe on wide arches
  'coupay-kit': { round: 0.55, side: 0.6 },   // Coupe Kit: a low fastback on wide arches
  'flabia-r5': { round: 0.5, side: 0.65 },   // Fabia R5: a five-door hatch on wide arches
  'delta-integrale': { round: 0.45, side: 0.7 },   // Delta: a boxy five-door, its bulged arches
  'lunchia-037': { round: 0.5, side: 0.55 },   // 037: a low, wide mid-engined coupe
  'mxfiver-na': { round: 0.6, side: 0.6 },   // MX-Fiver: a low, round roadster (the Seven's kind)
  'saxo-vtr': { round: 0.6, side: 0.8 },   // Saxo VTR: a small round hatch (as the Golf)
  'strange-l322': { round: 0.3, side: 0.8 },   // Range Rover: a tall, square SUV
  'saxo-kit': { round: 0.6, side: 0.6 },   // Saxo kit car: a round hatch on wide arches
  'scanyah-r450': { round: 0.2, side: 0.9 },   // the tractor: a tall square cab
  'skool-bus': { round: 0.2, side: 0.95 },   // the school bus: a long tall box
  'scanyah-trailer': { round: 0.05, side: 0.95 },   // the curtainsider: a long square box
  routemonster: { round: 0.2, side: 0.95 },   // the double-decker: a tall box, lands on a side
  'rebelion-r13': { round: 0.5, side: 0.15 },   // R13: low and wide, a fin and a wing
  ts010: { round: 0.5, side: 0.15 },   // TS010: low and wide, a wing - it falls flat
  'cleo-rs200': { round: 0.6, side: 0.8 },   // Clio III: a round hatch (as the Golf, rounder)
  // CAR BATCH 4: the RX hatches on wide arches with a wing, the folkrace saloons' slab sides
  'ordi-s1rx': { round: 0.45, side: 0.4 },
  'citrone-ds3rx': { round: 0.45, side: 0.4 },
  'volvoh-c30rx': { round: 0.45, side: 0.4 },
  'olsbugs-rxlite': { round: 0.45, side: 0.4 },
  'citrone-c2s16': { round: 0.6, side: 0.6 },
  'larder-kalina': { round: 0.6, side: 0.6 },
  'fyat-puntos16': { round: 0.6, side: 0.6 },
  'volvoh-240folk': { round: 0.4, side: 0.9 },
  'sarb-900folk': { round: 0.55, side: 0.8 },
  'volvoh-740folk': { round: 0.4, side: 0.9 },
  // CAR BATCH 5: the tall narrow city cars and the Jimny roll easily, the kei roadsters sit low
  'citrone-2cv': { round: 0.6, side: 0.9 }, 'fyat-126': { round: 0.6, side: 0.8 },
  'trabunt-601': { round: 0.5, side: 0.85 }, 'fjord-kar': { round: 0.65, side: 0.75 },
  'honder-jass': { round: 0.55, side: 0.85 }, 'darcia-sandyro': { round: 0.5, side: 0.8 },
  'kiya-seed': { round: 0.55, side: 0.8 }, 'madza-free': { round: 0.55, side: 0.8 },
  'suzooki-jimminy': { round: 0.4, side: 0.95 },
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { round: 0.5, side: 0.8 },
  'fjord-mondayo': { round: 0.5, side: 0.8 },
  'toyoter-emarrtoo': { round: 0.5, side: 0.65 },
  'aerial-atomm': { round: 0.2, side: 0.15 },
  'volvoh-fh460': { round: 0.2, side: 0.9 },
  'volvoh-850t5r': { round: 0.5, side: 0.85 },
  'pugoat-406est': { round: 0.5, side: 0.85 },
  'darcia-loggan': { round: 0.5, side: 0.85 },
  'nissun-jook': { round: 0.45, side: 0.8 },
  'adl-enviro400': { round: 0.2, side: 0.95 },
  // CAR BATCH 6 PART B: the long flat muscle cars and coupes, the tall Showgun, the low supercars
  'fjord-mustung': { round: 0.3, side: 0.35 }, 'doge-chargah': { round: 0.3, side: 0.35 },
  'nissun-350zed': { round: 0.45, side: 0.6 }, 'toyoter-soopra': { round: 0.45, side: 0.6 },
  'mitsubushy-showgun': { round: 0.35, side: 1.0 }, 'ordi-arr8': { round: 0.65, side: 0.1 },
  'nissun-gtarr': { round: 0.5, side: 0.5 }, 'bmv-em5': { round: 0.45, side: 0.7 },
  'toyoter-hylux': { round: 0.3, side: 0.8 },
  'lend-discoverer': { round: 0.25, side: 0.9 },
  'nissun-patroll': { round: 0.3, side: 0.85 },
  'pugoat-405mi16': { round: 0.5, side: 0.5 },
  'citrone-zx16v': { round: 0.55, side: 0.5 },
  'minnie-countryman': { round: 0.45, side: 0.6 },
  'kamass-4326': { round: 0.2, side: 0.9 },
  'mershady-unimug': { round: 0.2, side: 0.9 },
  'ordi-kwattro': { round: 0.45, side: 0.55 },
  'emgee-metro': { round: 0.55, side: 0.5 },
  'fjord-rs200': { round: 0.6, side: 0.4 },
  'bmv-em3e30': { round: 0.5, side: 0.5 },
  'alpha-155ts': { round: 0.5, side: 0.5 },
  'honder-accord': { round: 0.5, side: 0.5 },
  'nissun-primerah': { round: 0.5, side: 0.5 },
  'vaxhaul-vectrah': { round: 0.5, side: 0.5 },
  'renolt-lagoona': { round: 0.5, side: 0.5 },
  'citrone-xsarah': { round: 0.55, side: 0.5 },
  'fyat-uno11': { round: 0.5, side: 0.6 },
  'renolt-cleo12': { round: 0.5, side: 0.55 },
  'fyat-pandah4x4': { round: 0.5, side: 0.9 },
  'toyoter-aygoh': { round: 0.5, side: 0.5 },
  'nissun-mikra13': { round: 0.55, side: 0.5 },
  'fjord-fiestah': { round: 0.5, side: 0.55 },
  'fjord-fokuss': { round: 0.5, side: 0.5 },
  'honder-crex': { round: 0.6, side: 0.4 },
  'nissun-pulsah': { round: 0.5, side: 0.5 },
  'pugoat-306est': { round: 0.5, side: 0.5 },
  'folks-passatt20': { round: 0.5, side: 0.5 },
  'fjord-mondayoest': { round: 0.5, side: 0.5 },
  'ordi-arrs4avant': { round: 0.5, side: 0.5 },
  'lotuss-eleven': { round: 0.2, side: 0.15 },
  'bak-monno': { round: 0.2, side: 0.15 },
  'lamburghini-diabolo': { round: 0.6, side: 0.4 },
  'freeari-f355': { round: 0.6, side: 0.4 },
  'doge-challenga383': { round: 0.5, side: 0.5 },
  'bmv-eks5d': { round: 0.5, side: 0.7 },
  'naffcar-chevvy': { round: 0.35, side: 0.35 },
  'naffcar-fjord': { round: 0.35, side: 0.35 },
  'naffcar-toyoter': { round: 0.35, side: 0.35 },
  'f1t-freeari': { round: 0.1, side: 0.03 },
  'f1t-maclaren': { round: 0.1, side: 0.03 },
  'f1t-sowber': { round: 0.1, side: 0.03 },
  'f1t-renolt': { round: 0.1, side: 0.03 },
  'f1t-toyoter': { round: 0.1, side: 0.03 },
  'f1t-rossa': { round: 0.1, side: 0.03 },
  'f1t-bullock': { round: 0.1, side: 0.03 },
  'f1t-willums': { round: 0.1, side: 0.03 },
  'f1t-honder': { round: 0.1, side: 0.03 },
  'f1t-indya': { round: 0.1, side: 0.03 },
  'jagwar-xjr9': { round: 0.5, side: 0.15 },
  'sowber-c9': { round: 0.5, side: 0.15 },
  'ordi-r18': { round: 0.5, side: 0.15 },
  'pugoat-908': { round: 0.5, side: 0.15 },
  'chevvy-silverardo': { round: 0.25, side: 0.5 },
  'bigfut-monsta': { round: 0.3, side: 0.6 },
  'fent-942': { round: 0.1, side: 0.95 },
  'massie-8s265': { round: 0.1, side: 0.95 },
  'fyat-500f': { round: 0.6, side: 0.8 },
  'renolt-four': { round: 0.55, side: 0.6 },
  'mershady-citarro': { round: 0.2, side: 0.95 },
  'seat-leeon': { round: 0.5, side: 0.5 },
  'hiyundai-i30n': { round: 0.5, side: 0.5 },
  'mershady-amggt': { round: 0.5, side: 0.45 },
  'aston-vantage': { round: 0.5, side: 0.45 },
  'maclaren-720s': { round: 0.6, side: 0.4 },
  'mershady-190e': { round: 0.5, side: 0.5 },
  'renolt-cinqt2': { round: 0.5, side: 0.55 },
  'hiyundai-i20n': { round: 0.5, side: 0.65 },
  'citrone-see3': { round: 0.5, side: 0.65 },
  'kiya-pickanto': { round: 0.55, side: 0.6 },
  'fyat-tiposw': { round: 0.35, side: 0.8 },
  'ordi-aye3': { round: 0.5, side: 0.6 },
  'ordi-arrs2avant': { round: 0.5, side: 0.5 },
  'vaxhaul-manta400': { round: 0.5, side: 0.55 },
  'pugoat-206': { round: 0.55, side: 0.6 },
  'sylvya-s15': { round: 0.5, side: 0.5 }, 'madza-rx7': { round: 0.5, side: 0.5 },
  'toyoter-chasah': { round: 0.4, side: 0.7 }, 'nissun-skylane': { round: 0.45, side: 0.6 },
  'honder-ess2000': { round: 0.55, side: 0.6 }, 'smurt-roadstar': { round: 0.6, side: 0.6 },
  ...BATCH17_ROLL, ...BATCH18_ROLL,
};

// the dig: its chance at round 0, and the share of the spin it leaves
const DIG_P = 0.35, DIG_KEEP = 0.3;

/**
 * A car's rolling shape (the Golf's for a car not listed).
 * @param carId the car's id
 * @returns its shape
 */
export const rollShapeOf = (carId: string | undefined): RollShape =>
  SHAPES[String(carId || '').split('#')[0]] ?? SHAPES['hatch-fwd'];

/**
 * A quarter-turn hit by the car's shape: the spin it keeps (a dig leaves little) and the share of
 * its speed.
 * @param shape the car's shape
 * @param rnd the random source
 * @returns the spin share and the speed share
 */
export function shapedHit(shape: RollShape, rnd: () => number): { spin: number; speed: number } {
  let spin = 0.45 + 0.4 * shape.round + (rnd() - 0.5) * 0.16;
  if (rnd() < DIG_P * (1 - shape.round)) spin *= DIG_KEEP;
  return { spin, speed: 0.86 - 0.08 * (1 - shape.round) };
}
