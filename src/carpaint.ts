// carpaint.ts - (owner 11-07, item 4): the stock look of every car's new paint parts and
// the rims' finishes (cars.ts applyLivery / stockPaint, render/carsprite.ts).
import { isRoadVersion } from './roadversions.ts';
import { FIX } from './core/fixes.ts';
import { BATCH17_PAINT, BATCH17_TYRES } from './cars17tables.ts';
// CHROME and GOLD: two finishes beside the palette, for every part (owner 11-07: "add gold and
// chrome too"; "can chrome and gold be for every colour body second n 3rd too")
export const RIM_FINISH: Record<string, string> = { chrome: '#d6d9df', gold: '#c9a227' };
// each car's STOCK second (trim), third and rims where the new parts need them -
// the real car's look (a roof in body colour where the real car has one). The roster's own trim
// stays for the old sprites, where it barely shows on most cars.
export const PAINT_STOCK: Record<string, { trim?: string; third?: string; rim?: string }> = {
  'hatch-fwd': { trim: '#4a8fd4', third: '#c8342a' },
  'hatch-rwd': { trim: '#e0603a', third: '#16181d' },
  'saloon-rwd': { trim: '#a9aeb6', third: '#4a4f58' },
  'wrz-awd': { trim: '#1d3f9a', third: '#1d3f9a' },
  'estate-4x4': { trim: '#4f6b52', third: '#2f4433' },
  'ordi-a4': { third: '#9aa0a8' },
  'muscle-rwd': { third: '#b3252f' },
  'rally-4x4': { trim: '#f0f0ea', third: '#12325f' },
  'track-rwd': { third: '#e23b2e' },
  'f2-rwd': { third: '#e23b2e' },
  naffcar: { trim: '#1d3f8f', third: '#d23b2a' },
  tractor: { trim: '#2e7d32', third: '#2e7d32', rim: '#fbc02d' },
  'mini-fwd': { third: '#f0f0ea' },
  'lambo-awd': { third: '#16181d' },
  'mikra-r1': { trim: '#f0f0ea', third: '#c8342a' },
  'kit-2l': { third: '#c8342a' },
  'rx-super': { trim: '#e0603a', third: '#16181d' },
  'drift-s13': { trim: '#f0f0ea', third: '#e86fa8' },
  'porch-gt3r': { third: '#16181d' },
  'bmv-m4gt3': { third: '#16181d' },
  'seven-420r': { third: '#f2a900' },
  'transfit-van': { third: '#1d3f9a' },
  'transfit-lwb': { third: '#1d3f9a' },
  'transfit-swb': { third: '#1d3f9a' },
  'transfit-custom': { third: '#1d3f9a' },
  'effing-tt': { third: '#e0603a' },
  'vee-dub-transporta': { third: '#c9ccd4' }, 'citrone-berlingoh': { third: '#c42a22' },
  'vaxhaul-vivarro': { third: '#c42a22' }, 'fjord-connectt': { third: '#1d3f9a' },
  'gravedigga-monsta': { third: '#16181d' },
  'stadyum-sst1': { third: '#16181d' }, 'stadyum-sst2': { third: '#16181d' },
  'civvic-btcc': { third: '#16181d' },
  'toyoter-corolla': { third: '#16181d' },
  'bmv-e36peak': { third: '#1c69d4' },
  'defunder-110': { third: '#16181d' },
  'focust-st': { third: '#16181d' },
  'cleo-cup': { third: '#16181d' },
  'cleo-rs200': { third: '#16181d' },
  routemonster: { third: '#e8dcb0' },
  'skool-bus': { third: '#16181d' },
  'scanyah-r450': { third: '#16181d' },
  'scanyah-trailer': { third: '#16181d' },
  'saxo-kit': { third: '#1d3f9a' },
  'strange-l322': { third: '#c9ccd4' },
  'saxo-vtr': { third: '#16181d' },
  'seat-ibiza': { third: '#16181d' },
  'fiester-mk7': { third: '#16181d' },
  'coarsa-c': { third: '#16181d' },
  'pollo-6r': { third: '#16181d' },
  'ashtray-j': { third: '#16181d' },
  'cashcow-j11': { third: '#16181d' },
  'yawris-xp90': { third: '#16181d' },
  'pugoat-106': { third: '#16181d' },
  'sportsage-ql': { third: '#16181d' },
  'octayevia-mk3': { third: '#9aa0a8' },
  'sprintah-w906': { third: '#c9ccd4' },
  'mxfiver-na': { third: '#16181d' },
  'em3-e46': { third: '#9aa0a8' },
  'lanced-evo6': { third: '#16181d' },
  'civvic-fk8': { third: '#d8102e' },
  'truenoh-ae86': { third: '#16181d' },
  'novice-gte': { third: '#16181d' },
  'gulf-mk2': { third: '#c8102e' },
  'escourt-rs2000': { third: '#1f4fa8' },
  'silica-st205': { third: '#16181d' },
  'sierrah-cossie': { third: '#16181d' },
  'pugoat-205': { third: '#c8102e' },
  'cinq-gtturbo': { third: '#c8102e' },
  'sixcento-kit': { third: '#c8342a' }, 'sharade-gtti': { third: '#1d3f9a' },
  'adumb-r2': { third: '#16181d' }, 'pugoat-208r4': { third: '#c8e04a' },
  'swiff-s1600': { third: '#f2c81e' },
  'pumah-s1600': { third: '#16181d' }, 'meggarn-maxi': { third: '#f0f0ea' },
  'coupay-kit': { third: '#2f9e44' }, 'flabia-r5': { third: '#16181d' },
  'delta-integrale': { third: '#c8342a' }, 'lunchia-037': { third: '#c8342a' },
  'tesla-m3': { third: '#16181d' },
  ts010: { third: '#16181d' },
  'rebelion-r13': { third: '#c8342a' },
  // CAR BATCH 4 (EST: the liveries are the class's colours, to check against photos)
  'ordi-s1rx': { third: '#e8c21a' }, 'citrone-ds3rx': { third: '#6cc04a' },
  'volvoh-c30rx': { third: '#16181d' }, 'olsbugs-rxlite': { third: '#16181d' },
  'citrone-c2s16': { third: '#1d3f9a' }, 'larder-kalina': { third: '#c8102e' },
  'fyat-puntos16': { third: '#2f8f46' },
  'volvoh-240folk': { third: '#f2f2ee' }, 'sarb-900folk': { third: '#f2f2ee' },
  'volvoh-740folk': { third: '#f2f2ee' },
  // CAR BATCH 5
  'citrone-2cv': { third: '#16181d' }, 'fyat-126': { third: '#16181d' },
  'trabunt-601': { third: '#16181d' }, 'fjord-kar': { third: '#16181d' },
  'honder-jass': { third: '#b9bdc4' }, 'darcia-sandyro': { third: '#16181d' },
  'kiya-seed': { third: '#22252b' }, 'madza-free': { third: '#9c2a2a' },
  'suzooki-jimminy': { third: '#16181d' },
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { third: '#16181d' },
  'fjord-mondayo': { third: '#16181d' },
  'toyoter-emarrtoo': { third: '#c8102e' },
  'aerial-atomm': { third: '#f2a900' },
  'volvoh-fh460': { third: '#16181d' },
  'volvoh-850t5r': { third: '#c9ccd4' },
  'pugoat-406est': { third: '#16181d' },
  'darcia-loggan': { third: '#16181d' },
  'nissun-jook': { third: '#16181d' },
  'adl-enviro400': { third: '#f2a900' },
  // CAR BATCH 6 PART B
  'fjord-mustung': { third: '#16181d' }, 'doge-chargah': { third: '#16181d' },
  'nissun-350zed': { third: '#16181d' }, 'toyoter-soopra': { third: '#16181d' },
  'mitsubushy-showgun': { third: '#16181d' }, 'ordi-arr8': { third: '#16181d' },
  'nissun-gtarr': { third: '#16181d' }, 'bmv-em5': { third: '#16181d' },
  'toyoter-hylux': { third: '#16181d' },
  'lend-discoverer': { third: '#16181d' },
  'nissun-patroll': { third: '#4a4d52' },
  'pugoat-405mi16': { third: '#16181d' },
  'citrone-zx16v': { third: '#16181d' },
  'minnie-countryman': { third: '#e8e8ea' },
  'kamass-4326': { third: '#7f8a55' },
  'mershady-unimug': { third: '#7f8a55' },
  'ordi-kwattro': { third: '#16181d' },
  'emgee-metro': { third: '#c9ccd4' },
  'fjord-rs200': { third: '#1f4e8c' },
  'bmv-em3e30': { third: '#16181d' },
  'alpha-155ts': { third: '#16181d' },
  'honder-accord': { third: '#16181d' },
  'nissun-primerah': { third: '#16181d' },
  'vaxhaul-vectrah': { third: '#16181d' },
  'renolt-lagoona': { third: '#16181d' },
  'citrone-xsarah': { third: '#16181d' },
  'fyat-uno11': { third: '#16181d' },
  'renolt-cleo12': { third: '#c9ccd4' },
  'fyat-pandah4x4': { third: '#16181d' },
  'toyoter-aygoh': { third: '#16181d' },
  'nissun-mikra13': { third: '#c9ccd4' },
  'fjord-fiestah': { third: '#c9ccd4' },
  'fjord-fokuss': { third: '#16181d' },
  'honder-crex': { third: '#16181d' },
  'nissun-pulsah': { third: '#16181d' },
  'pugoat-306est': { third: '#c9ccd4' },
  'folks-passatt20': { third: '#c9ccd4' },
  'fjord-mondayoest': { third: '#c9ccd4' },
  'ordi-arrs4avant': { third: '#16181d' },
  'lotuss-eleven': { third: '#f2a900' },
  'bak-monno': { third: '#16181d' },
  'lamburghini-diabolo': { third: '#16181d' },
  'freeari-f355': { third: '#16181d' },
  'doge-challenga383': { third: '#16181d' },
  'bmv-eks5d': { third: '#c9ccd4' },
  'naffcar-chevvy': { third: '#16181d' },
  'naffcar-fjord': { third: '#f0f0f0' },
  'naffcar-toyoter': { third: '#16181d' },
  'f1t-freeari': { third: '#16181d' },
  'f1t-maclaren': { third: '#16181d' },
  'f1t-sowber': { third: '#1f4e9c' },
  'f1t-renolt': { third: '#16181d' },
  'f1t-toyoter': { third: '#16181d' },
  'f1t-rossa': { third: '#f0f0f0' },
  'f1t-bullock': { third: '#f2c500' },
  'f1t-willums': { third: '#e0a000' },
  'f1t-honder': { third: '#f0f0f0' },
  'f1t-indya': { third: '#f0f0f0' },
  'jagwar-xjr9': { third: '#f0f0ea' },
  'sowber-c9': { third: '#00a0c8' },
  'ordi-r18': { third: '#c8102e' },
  'pugoat-908': { third: '#16181d' },
  'chevvy-silverardo': { third: '#f2c200' },
  'bigfut-monsta': { third: '#d62a1f' },
  'fent-942': { third: '#c9ccd2' },
  'massie-8s265': { third: '#2b2f33' },
  'fyat-500f': { third: '#16181d' },
  'renolt-four': { third: '#16181d' },
  'mershady-citarro': { third: '#f2a900' },
  'seat-leeon': { third: '#b87333' },
  'hiyundai-i30n': { third: '#c8102e' },
  'mershady-amggt': { third: '#16181d' },
  'aston-vantage': { third: '#16181d' },
  'maclaren-720s': { third: '#16181d' },
  'mershady-190e': { third: '#16181d' },
  'renolt-cinqt2': { third: '#c8102e' },
  'hiyundai-i20n': { third: '#c8102e' },
  'citrone-see3': { third: '#16181d' },
  'kiya-pickanto': { third: '#16181d' },
  'fyat-tiposw': { third: '#16181d' },
  'ordi-aye3': { third: '#16181d' },
  'ordi-arrs2avant': { third: '#16181d' },
  'vaxhaul-manta400': { third: '#16181d' },
  'pugoat-206': { third: '#c8102e' },
  'sylvya-s15': { third: '#16181d' }, 'madza-rx7': { third: '#16181d' },
  'toyoter-chasah': { third: '#16181d' }, 'nissun-skylane': { third: '#16181d' },
  'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar': { third: '#b9bdc4' },
  ...BATCH17_PAINT,
};

/**
 * A car's stock paint parts (PAINT_STOCK's row; none for a road version: its own paint, not its
 * rally livery's - ).
 * @param carId the roster id
 * @returns the parts
 */
export const paintStockOf = (carId: string): { trim?: string; third?: string; rim?: string } =>
  (isRoadVersion(carId) ? {} : PAINT_STOCK[carId] || {});
/**
 * A rim choice's colour: a palette colour, a RIM_FINISH name, or empty for the stock rims.
 * @param rims the choice
 * @returns the colour, or undefined (stock)
 */
export const rimColour = (rims?: string) => (rims ? RIM_FINISH[rims] || rims : undefined);
// car batch 15's race tyres: the GT3 slicks (30/68-18 front, 31/71-18 rear), the BTCC slicks
// (265/660 R18), the Group B gravel set (EST 205/65 R15), the Super 1600's 17/63-17
const GT3_SLICKS = { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 };
const BTCC_SLICKS = { wF: 0.265, wR: 0.265, dia: 0.66, rim: 0.457 };
const GRAVEL = { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 };
const DRIFT_TYRES = { wF: 0.235, wR: 0.255, dia: 0.62, rim: 0.432 };
const S1600_TYRES = { wF: 0.17, wR: 0.17, dia: 0.629, rim: 0.432 };
// each car's REAL TYRES, for drawing only (owner 11-07: "vehicles tyres / rims should be
// realistic along with tyre profile"; the physics' own wheelR / tyreWidth are untouched - several
// are still the shared default): front width, rear width, tyre diameter, rim diameter, all m.
// From the size on the real car (width / profile R rim); EST where it varies by event.
export const TYRE_LOOK: Record<string, { wF: number; wR: number; dia: number; rim: number }> = {
  'hatch-fwd': { wF: 0.225, wR: 0.225, dia: 0.639, rim: 0.457 },   // 225/40 R18
  'hatch-rwd': { wF: 0.225, wR: 0.245, dia: 0.629, rim: 0.457 },   // 225/40 + 245/35 R18
  'saloon-rwd': { wF: 0.225, wR: 0.245, dia: 0.634, rim: 0.432 },   // 225/45 + 245/40 R17
  'wrz-awd': { wF: 0.225, wR: 0.225, dia: 0.634, rim: 0.432 },   // 225/45 R17
  'estate-4x4': { wF: 0.235, wR: 0.235, dia: 0.645, rim: 0.457 },   // 235/40 R18
  'ordi-a4': { wF: 0.225, wR: 0.225, dia: 0.654, rim: 0.406 },   // EST 225/55 R16
  'muscle-rwd': { wF: 0.215, wR: 0.215, dia: 0.657, rim: 0.356 },   // F70-14 ~ 215/70 R14
  'rally-4x4': { wF: 0.225, wR: 0.225, dia: 0.613, rim: 0.406 },   // EST 225/45 R16 (tarmac)
  'track-rwd': { wF: 0.305, wR: 0.405, dia: 0.720, rim: 0.457 },   // F1 2022: 305 / 405, 720 mm
  'f2-rwd': { wF: 0.270, wR: 0.370, dia: 0.700, rim: 0.457 },   // EST F2 18-inch
  naffcar: { wF: 0.330, wR: 0.330, dia: 0.712, rim: 0.457 },   // EST Next Gen 18-inch
  tractor: { wF: 0.600, wR: 0.600, dia: 1.551, rim: 0.711 },   // 600/70 R28, all four the same
  'mini-fwd': { wF: 0.145, wR: 0.145, dia: 0.486, rim: 0.254 },   // 145/80 R10
  'lambo-awd': { wF: 0.245, wR: 0.305, dia: 0.672, rim: 0.508 },   // 245/30 + 305/30 R20
  'mikra-r1': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 },   // 195/50 R15
  'kit-2l': { wF: 0.205, wR: 0.205, dia: 0.607, rim: 0.381 },   // EST 205/55 R15
  'rx-super': { wF: 0.235, wR: 0.235, dia: 0.620, rim: 0.432 },   // EST 235/40 R17
  'drift-s13': { wF: 0.215, wR: 0.235, dia: 0.626, rim: 0.432 },   // EST 215/45 + 235/40 R17
  // 30/68-18 + 31/71-18 (one diameter: the mean of 680 and 710 mm)
  'porch-gt3r': { wF: 0.300, wR: 0.310, dia: 0.695, rim: 0.457 },
  'bmv-m4gt3': { wF: 0.300, wR: 0.310, dia: 0.71, rim: 0.457 },   // 30/68-18, 31/71-18
  'seven-420r': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 },   // 195/50 R15
  'transfit-van': { wF: 0.215, wR: 0.215, dia: 0.660, rim: 0.381 },   // 215/65 R15
  'transfit-lwb': { wF: 0.235, wR: 0.235, dia: 0.712, rim: 0.406 },   // EST 235/65 R16
  'transfit-swb': { wF: 0.195, wR: 0.195, dia: 0.654, rim: 0.381 },   // EST 195/70 R15
  'transfit-custom': { wF: 0.215, wR: 0.215, dia: 0.686, rim: 0.406 },   // EST 215/65 R16
  'vee-dub-transporta': { wF: 0.205, wR: 0.205, dia: 0.6955, rim: 0.406 },   // 205/65 R16
  'citrone-berlingoh': { wF: 0.175, wR: 0.175, dia: 0.5685, rim: 0.356 },   // 175/65 R14
  'vaxhaul-vivarro': { wF: 0.205, wR: 0.205, dia: 0.6955, rim: 0.406 },   // EST 205/65 R16
  'fjord-connectt': { wF: 0.195, wR: 0.195, dia: 0.6325, rim: 0.381 },   // EST 195/65 R15
  'gravedigga-monsta': { wF: 1.09, wR: 1.09, dia: 1.676, rim: 0.635 },   // 66 x 43 R25
  'stadyum-sst1': { wF: 0.318, wR: 0.318, dia: 0.838, rim: 0.381 },   // EST 33 x 12.5 R15
  'stadyum-sst2': { wF: 0.318, wR: 0.318, dia: 0.838, rim: 0.381 },
  'effing-tt': { wF: 0.343, wR: 0.343, dia: 0.991, rim: 0.432 },   // EST 39 x 13.5 R17
  'civvic-btcc': { wF: 0.265, wR: 0.265, dia: 0.66, rim: 0.457 },   // 265/660 R18
  'toyoter-corolla': { wF: 0.265, wR: 0.265, dia: 0.66, rim: 0.457 },   // 265/660 R18
  'bmv-e36peak': { wF: 0.33, wR: 0.33, dia: 0.68, rim: 0.457 },   // EST 330/680-18
  'defunder-110': { wF: 0.235, wR: 0.235, dia: 0.806, rim: 0.406 },   // 235/85 R16
  'focust-st': { wF: 0.235, wR: 0.235, dia: 0.647, rim: 0.483 },   // 235/35 R19
  'cleo-cup': { wF: 0.2, wR: 0.2, dia: 0.62, rim: 0.432 },   // 20/62-17
  routemonster: { wF: 0.27, wR: 0.54, dia: 1.03, rim: 0.508 },   // 10.00-20, twin at the rear
  'skool-bus': { wF: 0.28, wR: 0.56, dia: 1.05, rim: 0.572 },   // 11R22.5, twin at the rear
  'scanyah-r450': { wF: 0.315, wR: 0.63, dia: 1.01, rim: 0.572 },   // 315/70 R22.5, twins
  'scanyah-trailer': { wF: 0.385, wR: 0.385, dia: 1.07, rim: 0.572 },   // 385/65 R22.5
  'saxo-kit': { wF: 0.205, wR: 0.205, dia: 0.607, rim: 0.381 },   // EST 205/55 R15
  'strange-l322': { wF: 0.255, wR: 0.255, dia: 0.763, rim: 0.483 },   // EST 255/55 R19
  'saxo-vtr': { wF: 0.185, wR: 0.185, dia: 0.559, rim: 0.356 },   // 185/55 R14
  'seat-ibiza': { wF: 0.185, wR: 0.185, dia: 0.603, rim: 0.381 },   // EST 185/60 R15
  'fiester-mk7': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 },   // EST 195/50 R15
  'coarsa-c': { wF: 0.175, wR: 0.175, dia: 0.583, rim: 0.356 },   // EST 175/65 R14
  'ashtray-j': { wF: 0.205, wR: 0.205, dia: 0.632, rim: 0.406 },   // EST 205/55 R16
  'cashcow-j11': { wF: 0.215, wR: 0.215, dia: 0.69, rim: 0.432 },   // EST 215/60 R17
  'yawris-xp90': { wF: 0.175, wR: 0.175, dia: 0.583, rim: 0.356 },   // EST 175/65 R14
  'pugoat-106': { wF: 0.165, wR: 0.165, dia: 0.545, rim: 0.33 },   // EST 165/65 R13
  'sportsage-ql': { wF: 0.225, wR: 0.225, dia: 0.702, rim: 0.432 },   // EST 225/60 R17
  'octayevia-mk3': { wF: 0.205, wR: 0.205, dia: 0.632, rim: 0.406 },   // EST 205/55 R16
  'sprintah-w906': { wF: 0.235, wR: 0.235, dia: 0.712, rim: 0.406 },   // EST 235/65 R16
  'mxfiver-na': { wF: 0.185, wR: 0.185, dia: 0.578, rim: 0.356 },   // EST 185/60 R14
  'em3-e46': { wF: 0.225, wR: 0.255, dia: 0.661, rim: 0.457 },   // 225/45 R18, 255/40 R18
  'lanced-evo6': { wF: 0.225, wR: 0.225, dia: 0.634, rim: 0.432 },   // 225/45 R17
  'civvic-fk8': { wF: 0.245, wR: 0.245, dia: 0.655, rim: 0.508 },   // 245/30 R20
  'truenoh-ae86': { wF: 0.185, wR: 0.185, dia: 0.578, rim: 0.356 },   // EST 185/60 R14
  'novice-gte': { wF: 0.175, wR: 0.175, dia: 0.583, rim: 0.356 },   // 175/65 R14
  'gulf-mk2': { wF: 0.175, wR: 0.175, dia: 0.575, rim: 0.33 },   // 175/70 R13
  'escourt-rs2000': { wF: 0.175, wR: 0.175, dia: 0.575, rim: 0.33 },   // EST 175/70 R13
  'silica-st205': { wF: 0.215, wR: 0.215, dia: 0.621, rim: 0.406 },   // 215/50 R16
  'sierrah-cossie': { wF: 0.205, wR: 0.205, dia: 0.586, rim: 0.381 },   // 205/50 R15
  'pugoat-205': { wF: 0.185, wR: 0.185, dia: 0.585, rim: 0.381 },   // 185/55 R15
  'cinq-gtturbo': { wF: 0.195, wR: 0.195, dia: 0.545, rim: 0.33 },   // 195/55 R13
  'sixcento-kit': { wF: 0.175, wR: 0.175, dia: 0.584, rim: 0.356 },   // EST 175/65 R14
  'sharade-gtti': { wF: 0.175, wR: 0.175, dia: 0.584, rim: 0.356 },   // EST 175/65 R14
  'adumb-r2': { wF: 0.195, wR: 0.195, dia: 0.634, rim: 0.381 },   // EST 195/65 R15 gravel
  'pugoat-208r4': { wF: 0.175, wR: 0.175, dia: 0.626, rim: 0.381 },   // 17/65-15 gravel
  'swiff-s1600': { wF: 0.195, wR: 0.195, dia: 0.654, rim: 0.381 },   // 195/70 R15 gravel
  'pumah-s1600': { wF: 0.195, wR: 0.195, dia: 0.634, rim: 0.381 },   // EST 195/65 R15 gravel
  'meggarn-maxi': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'coupay-kit': { wF: 0.205, wR: 0.205, dia: 0.627, rim: 0.381 },   // EST 205/60 R15 gravel
  'flabia-r5': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'delta-integrale': { wF: 0.185, wR: 0.185, dia: 0.665, rim: 0.406 },   // 185/660-16 gravel
  'lunchia-037': { wF: 0.205, wR: 0.265, dia: 0.669, rim: 0.457 },   // 205/50 R15, 265/40 R18
  'tesla-m3': { wF: 0.235, wR: 0.235, dia: 0.669, rim: 0.457 },   // EST 235/45 R18
  'cleo-rs200': { wF: 0.215, wR: 0.215, dia: 0.625, rim: 0.432 },   // 215/45 R17
  ts010: { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 },   // EST 290/640-17, 355/710-18
  'rebelion-r13': { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 },   // EST 30/68-18, 31/71-18
  // CAR BATCH 4
  'ordi-s1rx': { wF: 0.235, wR: 0.235, dia: 0.620, rim: 0.432 },   // EST 235/40 R17 (Cooper)
  'citrone-ds3rx': { wF: 0.235, wR: 0.235, dia: 0.620, rim: 0.432 },   // EST 235/40 R17 (8x17)
  'volvoh-c30rx': { wF: 0.235, wR: 0.235, dia: 0.620, rim: 0.432 },   // EST 235/40 R17
  'olsbugs-rxlite': { wF: 0.225, wR: 0.225, dia: 0.634, rim: 0.432 },   // EST 225/45 R17 (8x17)
  'citrone-c2s16': { wF: 0.17, wR: 0.17, dia: 0.629, rim: 0.432 },   // 17/63-17
  'larder-kalina': { wF: 0.17, wR: 0.17, dia: 0.629, rim: 0.432 },   // EST 17/63-17
  'fyat-puntos16': { wF: 0.17, wR: 0.17, dia: 0.629, rim: 0.432 },   // 17/63-17 (Michelin)
  'volvoh-240folk': { wF: 0.185, wR: 0.185, dia: 0.615, rim: 0.356 },   // 185/70 R14
  'sarb-900folk': { wF: 0.185, wR: 0.185, dia: 0.621, rim: 0.381 },   // 185/65 R15
  'volvoh-740folk': { wF: 0.185, wR: 0.185, dia: 0.615, rim: 0.356 },   // 185/70 R14
  // CAR BATCH 5
  'citrone-2cv': { wF: 0.125, wR: 0.125, dia: 0.581, rim: 0.381 },   // 125 R15
  'fyat-126': { wF: 0.135, wR: 0.135, dia: 0.521, rim: 0.305 },   // 135 R12
  'trabunt-601': { wF: 0.145, wR: 0.145, dia: 0.562, rim: 0.330 },   // 145/80 SR13
  'fjord-kar': { wF: 0.165, wR: 0.165, dia: 0.554, rim: 0.356 },   // 165/60 R14
  'honder-jass': { wF: 0.185, wR: 0.185, dia: 0.585, rim: 0.381 },   // 185/55 R15
  'darcia-sandyro': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },   // 185/65 R15
  'kiya-seed': { wF: 0.205, wR: 0.205, dia: 0.632, rim: 0.406 },   // EST 205/55 R16
  'madza-free': { wF: 0.205, wR: 0.205, dia: 0.632, rim: 0.406 },   // 205/55 R16
  'suzooki-jimminy': { wF: 0.205, wR: 0.205, dia: 0.668, rim: 0.381 },   // 205/70 R15
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { wF: 0.195, wR: 0.195, dia: 0.615, rim: 0.381 },   // 195/60 R15
  'fjord-mondayo': { wF: 0.185, wR: 0.185, dia: 0.597, rim: 0.356 },   // 185/65 R14
  'toyoter-emarrtoo': { wF: 0.185, wR: 0.185, dia: 0.578, rim: 0.356 },   // 185/60 R14
  'aerial-atomm': { wF: 0.195, wR: 0.225, dia: 0.586, rim: 0.406 },   // 195/50 R15 / 225/40 R16
  'volvoh-fh460': { wF: 0.315, wR: 0.63, dia: 1.01, rim: 0.572 },   // 315/70 R22.5, twins
  'volvoh-850t5r': { wF: 0.205, wR: 0.205, dia: 0.617, rim: 0.432 },   // 205/45 R17
  'pugoat-406est': { wF: 0.195, wR: 0.195, dia: 0.636, rim: 0.381 },   // 195/65 R15
  'darcia-loggan': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },   // 185/65 R15
  'nissun-jook': { wF: 0.205, wR: 0.205, dia: 0.652, rim: 0.406 },   // 205/60 R16
  'adl-enviro400': { wF: 0.275, wR: 0.55, dia: 0.957, rim: 0.572 },   // 275/70 R22.5, twins
  // CAR BATCH 6 PART B
  'fjord-mustung': { wF: 0.205, wR: 0.205, dia: 0.643, rim: 0.356 },   // EST 205/70 R14 (E70)
  'doge-chargah': { wF: 0.215, wR: 0.215, dia: 0.657, rim: 0.356 },   // F70-14 ~ 215/70 R14
  'nissun-350zed': { wF: 0.225, wR: 0.245, dia: 0.678, rim: 0.457 },   // 225/50 + 245/45 R18
  'toyoter-soopra': { wF: 0.235, wR: 0.255, dia: 0.638, rim: 0.432 },   // 235/45 + 255/40 ZR17
  'mitsubushy-showgun': { wF: 0.235, wR: 0.235, dia: 0.782, rim: 0.406 },   // 235/80 R16
  'ordi-arr8': { wF: 0.235, wR: 0.295, dia: 0.66, rim: 0.483 },   // 235/35 + 295/30 R19
  'nissun-gtarr': { wF: 0.255, wR: 0.285, dia: 0.708, rim: 0.508 },   // 255/40 + 285/35 R20
  'bmv-em5': { wF: 0.245, wR: 0.275, dia: 0.661, rim: 0.457 },   // 245/40 + 275/35 ZR18
  'honder-ess2000': { wF: 0.205, wR: 0.225, dia: 0.63, rim: 0.406 },   // 205/55 + 225/50 R16
  'toyoter-hylux': { wF: 0.265, wR: 0.265, dia: 0.776, rim: 0.432 },   // 265/65 R17
  'lend-discoverer': { wF: 0.205, wR: 0.205, dia: 0.734, rim: 0.406 },   // 205/80 R16
  'nissun-patroll': { wF: 0.235, wR: 0.235, dia: 0.782, rim: 0.406 },   // 235/80 R16
  'pugoat-405mi16': { wF: 0.195, wR: 0.195, dia: 0.596, rim: 0.381 },   // 195/55 R15
  'citrone-zx16v': { wF: 0.195, wR: 0.195, dia: 0.596, rim: 0.381 },   // 195/55 R15
  'minnie-countryman': { wF: 0.205, wR: 0.205, dia: 0.657, rim: 0.432 },   // 205/55 R17
  'kamass-4326': { wF: 0.425, wR: 0.425, dia: 1.256, rim: 0.533 },   // 425/85 R21
  'mershady-unimug': { wF: 0.318, wR: 0.318, dia: 1.112, rim: 0.508 },   // EST 12.5 R20
  'ordi-kwattro': { wF: 0.205, wR: 0.205, dia: 0.627, rim: 0.381 },   // 205/60 R15
  'emgee-metro': { wF: 0.165, wR: 0.165, dia: 0.528, rim: 0.33 },   // 165/60 R13
  'fjord-rs200': { wF: 0.225, wR: 0.225, dia: 0.631, rim: 0.406 },   // 225/50 R16
  'bmv-em3e30': { wF: 0.205, wR: 0.205, dia: 0.6065, rim: 0.381 },   // 205/55 R15
  'alpha-155ts': { wF: 0.205, wR: 0.205, dia: 0.586, rim: 0.381 },   // 205/50 R15
  'honder-accord': { wF: 0.195, wR: 0.195, dia: 0.615, rim: 0.381 },   // 195/60 R15
  'nissun-primerah': { wF: 0.195, wR: 0.195, dia: 0.59, rim: 0.356 },   // 195/60 R14
  'vaxhaul-vectrah': { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 },   // 195/65 R15
  'renolt-lagoona': { wF: 0.195, wR: 0.195, dia: 0.615, rim: 0.381 },   // 195/60 R15
  'fyat-uno11': { wF: 0.145, wR: 0.145, dia: 0.5332, rim: 0.33 },   // 145/70 R13
  'renolt-cleo12': { wF: 0.155, wR: 0.155, dia: 0.5472, rim: 0.33 },   // 155/70 R13
  'fyat-pandah4x4': { wF: 0.145, wR: 0.145, dia: 0.5332, rim: 0.33 },   // 145/70 R13
  'toyoter-aygoh': { wF: 0.155, wR: 0.155, dia: 0.5571, rim: 0.356 },   // 155/65 R14
  'nissun-mikra13': { wF: 0.155, wR: 0.155, dia: 0.5317, rim: 0.33 },   // 155/65 R13
  'fjord-fiestah': { wF: 0.165, wR: 0.165, dia: 0.5447, rim: 0.33 },   // 165/65 R13
  'fjord-fokuss': { wF: 0.195, wR: 0.195, dia: 0.615, rim: 0.381 },   // 195/60 R15
  'honder-crex': { wF: 0.195, wR: 0.195, dia: 0.5955, rim: 0.381 },   // 195/55 R15
  'nissun-pulsah': { wF: 0.195, wR: 0.195, dia: 0.5701, rim: 0.356 },   // 195/55 R14
  'pugoat-306est': { wF: 0.185, wR: 0.185, dia: 0.5961, rim: 0.356 },   // 185/65 R14
  'folks-passatt20': { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 },   // 195/65 R15
  'fjord-mondayoest': { wF: 0.205, wR: 0.205, dia: 0.6319, rim: 0.406 },   // 205/55 R16
  'ordi-arrs4avant': { wF: 0.255, wR: 0.255, dia: 0.6357, rim: 0.457 },   // 255/35 R18
  'lotuss-eleven': { wF: 0.215, wR: 0.215, dia: 0.5999, rim: 0.406 },   // 215/45 R16
  'bak-monno': { wF: 0.265, wR: 0.265, dia: 0.6438, rim: 0.432 },   // 265/40 R17
  'lamburghini-diabolo': { wF: 0.335, wR: 0.335, dia: 0.6663, rim: 0.432 },   // 335/35 R17
  'freeari-f355': { wF: 0.265, wR: 0.265, dia: 0.6692, rim: 0.457 },   // 265/40 R18
  'doge-challenga383': { wF: 0.225, wR: 0.225, dia: 0.6706, rim: 0.356 },   // 225/70 R14
  'bmv-eks5d': { wF: 0.235, wR: 0.235, dia: 0.7373, rim: 0.432 },   // 235/65 R17
  'naffcar-chevvy': { wF: 0.33, wR: 0.33, dia: 0.712, rim: 0.457 },   // EST Next Gen 18-inch
  'naffcar-fjord': { wF: 0.33, wR: 0.33, dia: 0.712, rim: 0.457 },   // EST Next Gen 18-inch
  'naffcar-toyoter': { wF: 0.33, wR: 0.33, dia: 0.712, rim: 0.457 },   // EST Next Gen 18-inch
  'f1t-freeari': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-maclaren': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-sowber': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-renolt': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-toyoter': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-rossa': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-bullock': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-willums': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-honder': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'f1t-indya': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm
  'jagwar-xjr9': { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 },   // EST sizes
  'sowber-c9': { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 },   // EST sizes
  'ordi-r18': { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 },   // EST sizes
  'pugoat-908': { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 },   // EST sizes
  'chevvy-silverardo': { wF: 0.34, wR: 0.34, dia: 1, rim: 0.432 },   // EST sizes
  'bigfut-monsta': { wF: 1.09, wR: 1.09, dia: 1.676, rim: 0.635 },   // EST sizes
  'fent-942': { wF: 0.65, wR: 0.65, dia: 1.8102, rim: 0.965 },   // EST sizes
  'massie-8s265': { wF: 0.6, wR: 0.6, dia: 1.7452, rim: 0.965 },   // EST sizes
  'fyat-500f': { wF: 0.125, wR: 0.125, dia: 0.5048, rim: 0.305 },   // EST sizes
  'renolt-four': { wF: 0.135, wR: 0.135, dia: 0.5462, rim: 0.33 },   // EST sizes
  'mershady-citarro': { wF: 0.275, wR: 0.275, dia: 0.9565, rim: 0.572 },   // EST sizes
  'seat-leeon': { wF: 0.225, wR: 0.225, dia: 0.6372, rim: 0.457 },   // 225 40 18
  'hiyundai-i30n': { wF: 0.235, wR: 0.235, dia: 0.6471, rim: 0.483 },   // 235 35 19
  'mershady-amggt': { wF: 0.265, wR: 0.295, dia: 0.668, rim: 0.483 },   // 265 35 19 (rear wider)
  'aston-vantage': { wF: 0.255, wR: 0.295, dia: 0.712, rim: 0.508 },   // 255 40 20 (rear wider)
  'maclaren-720s': { wF: 0.245, wR: 0.305, dia: 0.657, rim: 0.483 },   // 245 35 19 (rear wider)
  'mershady-190e': { wF: 0.245, wR: 0.245, dia: 0.6278, rim: 0.432 },   // 245 40 17
  'renolt-cinqt2': { wF: 0.195, wR: 0.225, dia: 0.545, rim: 0.33 },   // 195 55 13 (rear wider)
  'hiyundai-i20n': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'citrone-see3': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'kiya-pickanto': { wF: 0.165, wR: 0.165, dia: 0.5536, rim: 0.356 },   // 165 60 14
  'fyat-tiposw': { wF: 0.205, wR: 0.205, dia: 0.6319, rim: 0.406 },   // 205 55 16
  'ordi-aye3': { wF: 0.205, wR: 0.205, dia: 0.6319, rim: 0.406 },   // 205 55 16
  'ordi-arrs2avant': { wF: 0.245, wR: 0.245, dia: 0.6278, rim: 0.432 },   // 245 40 17
  'vaxhaul-manta400': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'pugoat-206': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },   // EST 205/65 R15 gravel
  'smurt-roadstar': { wF: 0.185, wR: 0.205, dia: 0.576, rim: 0.381 },   // 185/55 + 205/50 R15
  // car batch 14: the race builds' gravel tyres of the roster cars that gain one
  'citrone-xsarah': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 },
  'pollo-6r': { wF: 0.235, wR: 0.235, dia: 0.6198, rim: 0.4318 },
  // car batch 15: the race builds' tyres of the roster cars that gain one, while their switch is
  // on
  ...(FIX.gtrgt3 ? { 'nissun-gtarr': GT3_SLICKS } : {}),
  ...(FIX.huragt3 ? { 'lambo-awd': GT3_SLICKS } : {}),
  ...(FIX.vantgt3 ? { 'aston-vantage': GT3_SLICKS } : {}),
  ...(FIX.astrabtcc ? { 'ashtray-j': BTCC_SLICKS } : {}),
  ...(FIX.i30btcc ? { 'hiyundai-i30n': BTCC_SLICKS } : {}),
  ...(FIX.rs200gb ? { 'fjord-rs200': GRAVEL } : {}),
  ...(FIX.cinqmaxi ? { 'renolt-cinqt2': GRAVEL } : {}),
  // car batch 16's drift builds' set (EST 235/40 front, 255/40 rear, R17), while a switch is on
  ...(FIX.s15 ? { 'sylvya-s15': DRIFT_TYRES } : {}),
  ...(FIX.rx7 ? { 'madza-rx7': DRIFT_TYRES } : {}),
  ...(FIX.chaser ? { 'toyoter-chasah': DRIFT_TYRES } : {}),
  ...(FIX.skyline ? { 'nissun-skylane': DRIFT_TYRES } : {}),
  ...(FIX.supradrift ? { 'toyoter-soopra': DRIFT_TYRES } : {}),
  ...(FIX.zdrift ? { 'nissun-350zed': DRIFT_TYRES } : {}),
  ...(FIX.e46drift ? { 'em3-e46': DRIFT_TYRES } : {}),
  ...(FIX.corsas1600 ? { 'coarsa-c': S1600_TYRES } : {}),
  // car batch 17: the Twingo's and the Fiester's race (gravel) set, the new cars' own
  ...BATCH17_TYRES,
};
