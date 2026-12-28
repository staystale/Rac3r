// stickervisible.ts - WHICH STICKER SPOTS SHOW ON EACH CAR, best first (?ranklooks: each rank puts
// one more sticker on a car, so each must be one the player can SEE). Measured from the real
// renderer by tools/scratch/n31-visible.mjs (each car drawn bare and with a sticker on each spot
// in turn: a spot shows where 12 or more pixels change). The order: the bonnet, the boot where it
// is a real boot (100 or more pixels: a saloon, a GT), the windscreen strip, one door, the other,
// then a small boot (a hatch's boot does not show at all). b bonnet, k boot, w windscreen strip,
// l left door, r right door. No DOM: node reads it.
import { spotsOnCar } from './liverypicks.ts';
import type { StickerSpot } from './stickers.ts';

const SPOT_OF: Record<string, StickerSpot> = { b: 'bonnet', k: 'boot', w: 'windscreen',
  l: 'doorL', r: 'doorR' };
// the cars of each order
const CARS_OF_ORDER: Record<string, string[]> = {
  bwlr: [
    'hatch-fwd', 'hatch-rwd', 'estate-4x4', 'naffcar', 'lambo-awd', 'mikra-r1', 'kit-2l',
    'rx-super',
    'porch-gt3r', 'transfit-van', 'civvic-btcc', 'focust-st', 'cleo-cup', 'cleo-rs200',
    'transfit-lwb', 'transfit-swb', 'saxo-kit', 'strange-l322', 'saxo-vtr', 'tesla-m3',
    'bmv-m4gt3',
    'toyoter-corolla', 'seat-ibiza', 'ordi-a4', 'transfit-custom', 'bmv-e36peak',
    'fiester-mk7',
    'coarsa-c', 'pollo-6r', 'ashtray-j', 'cashcow-j11', 'yawris-xp90', 'pugoat-106',
    'sportsage-ql',
    'octayevia-mk3', 'sprintah-w906', 'mxfiver-na', 'em3-e46', 'civvic-fk8',
    'truenoh-ae86',
    'novice-gte', 'gulf-mk2', 'silica-st205', 'sierrah-cossie', 'pugoat-205',
    'cinq-gtturbo',
    'sixcento-kit', 'sharade-gtti', 'adumb-r2', 'pugoat-208r4', 'swiff-s1600',
    'pumah-s1600',
    'meggarn-maxi', 'flabia-r5', 'delta-integrale', 'ordi-s1rx', 'citrone-ds3rx',
    'volvoh-c30rx',
    'olsbugs-rxlite', 'citrone-c2s16', 'larder-kalina', 'fyat-puntos16', 'sarb-900folk',
    'volvoh-740folk', 'fjord-kar', 'honder-jass', 'darcia-sandyro', 'kiya-seed',
    'madza-free',
    'suzooki-jimminy', 'vaxhaul-cavaleer', 'fjord-mondayo', 'toyoter-emarrtoo',
    'volvoh-850t5r', 'pugoat-406est', 'darcia-loggan', 'nissun-jook', 'fjord-mustung',
    'nissun-350zed', 'toyoter-soopra', 'mitsubushy-showgun', 'ordi-arr8', 'nissun-gtarr',
    'bmv-em5', 'lend-discoverer', 'nissun-patroll', 'citrone-zx16v', 'minnie-countryman',
    'ordi-kwattro', 'emgee-metro', 'fjord-rs200', 'bmv-em3e30', 'renolt-lagoona',
    'citrone-xsarah', 'vee-dub-transporta', 'citrone-berlingoh', 'vaxhaul-vivarro',
    'fjord-connectt', 'fyat-uno11', 'renolt-cleo12', 'fyat-pandah4x4', 'toyoter-aygoh',
    'nissun-mikra13', 'fjord-fiestah', 'fjord-fokuss', 'honder-crex', 'nissun-pulsah',
    'pugoat-306est', 'folks-passatt20', 'fjord-mondayoest', 'ordi-arrs4avant',
    'freeari-f355',
    'bmv-eks5d', 'naffcar-chevvy', 'naffcar-fjord', 'naffcar-toyoter', 'fyat-500f',
    'renolt-four',
    'seat-leeon', 'hiyundai-i30n', 'mershady-amggt', 'aston-vantage', 'maclaren-720s',
    'mershady-190e', 'renolt-cinqt2', 'hiyundai-i20n', 'citrone-see3', 'kiya-pickanto',
    'fyat-tiposw', 'ordi-aye3', 'ordi-arrs2avant', 'vaxhaul-manta400', 'pugoat-206',
    'sylvya-s15',
    'toyoter-chasah', 'nissun-skylane', 'renolt-twingo', 'focust-rs', 'citrone-see4',
    'hiyundai-i20c', 'yawris-gr', 'lanced-evo9', 'flabia-vrs', 'imprezah-gc8',
    'escourt-cossie',
    'pollo-gti6c', 'bmv-g20', 'civvic-tourer', 'levvorg-gt', 'avensiss-t27', 'emgee-six',
    'mershady-aye', 'corolla-gr', 'bentlee-contigt', 'porch-911-992', 'bmv-m4-comp',
    'pugoat-208gti', 'focust-rs3', 'hiyundai-velostar', 'doge-dartt', 'subaroo-wrxsti',
    'renolt-meggarnrs', 'ordi-aye1', 'pugoat-107', 'citrone-c1', 'renolt-twingo1',
    'renolt-cleo5',
    'coarsa-f', 'fyat-500abarth', 'renolt-cleo2', 'toyoter-gt86', 'sylvya-s14',
    'madza-rx8',
    'mustung-s550', 'seat-ibiza6k', 'escourt-rs2000z', 'delta-s4', 'pugoat-205t16',
    'emgee-6r4',
    'citrone-bx4tc', 'jagwar-etype', 'jagwar-xtype', 'lotuss-eliss', 'lotuss-espree',
    'aston-db5',
    'aston-dbs', 'macaren-f1', 'nissun-gtarr34', 'porch-930',
  ],
  bkwlr: [
    'saloon-rwd', 'wrz-awd', 'muscle-rwd', 'drift-s13', 'effing-tt', 'lanced-evo6',
    'escourt-rs2000',
    'volvoh-240folk', 'honder-ess2000', 'toyoter-hylux', 'stadyum-sst1', 'stadyum-sst2',
    'gravedigga-monsta', 'chevvy-silverardo', 'bigfut-monsta', 'toyoter-tundratt',
    'torro-locko',
  ],
  bwlrk: [
    'rally-4x4', 'ts010', 'rebelion-r13', 'skool-bus', 'coupay-kit', 'trabunt-601',
    'doge-chargah',
    'pugoat-405mi16', 'alpha-155ts', 'honder-accord', 'nissun-primerah',
    'vaxhaul-vectrah',
    'jagwar-xjr9', 'sowber-c9', 'ordi-r18', 'pugoat-908', 'madza-rx7', 'porch-962c',
    'madza-787b',
    'ordi-r10', 'folks-idr', 'freeari-488', 'honder-nsx', 'chevvy-z06', 'normal-m20',
    'ohsella-pa30',
    'freeari-f40', 'lamburghini-countash',
  ],
  blrk: [
    'track-rwd', 'f2-rwd', 'f1t-freeari', 'f1t-maclaren', 'f1t-sowber', 'f1t-renolt',
    'f1t-toyoter',
    'f1t-rossa', 'f1t-bullock', 'f1t-willums', 'f1t-honder', 'f1t-indya',
  ],
  klr: [
    'tractor', 'scanyah-r450', 'volvoh-fh460',
  ],
  blr: [
    'mini-fwd', 'defunder-110', 'lunchia-037', 'fyat-126', 'lamburghini-diabolo',
  ],
  bk: [
    'seven-420r',
  ],
  wlrk: [
    'routemonster', 'adl-enviro400', 'mershady-unimug', 'mershady-citarro',
  ],
  wlr: [
    'citrone-2cv', 'doge-challenga383', 'suzooki-escoodo',
  ],
  bwk: [
    'aerial-atomm', 'lotuss-eleven',
  ],
  bklr: [
    'smurt-roadstar', 'fent-942', 'massie-8s265', 'jondear-8r410', 'honder-s800',
  ],
  kwlr: [
    'kamass-4326',
  ],
  wk: [
    'bak-monno',
  ],
};
const ORDER_OF = new Map<string, StickerSpot[]>();
for (const [order, cars] of Object.entries(CARS_OF_ORDER)) {
  for (const carId of cars) ORDER_OF.set(carId, [...order].map((letter) => SPOT_OF[letter]));
}

/**
 * The spots of a car that show, best first.
 * @param carId the car's roster id
 * @returns the spots (a car not measured: its spots in the usual order)
 */
export const visibleSpotsOf = (carId: string): StickerSpot[] => ORDER_OF.get(carId)
  ?? (['bonnet', 'windscreen', 'doorL', 'doorR', 'boot'] as StickerSpot[]).filter((spot) =>
    spotsOnCar(carId).some(({ id }) => id === spot));
