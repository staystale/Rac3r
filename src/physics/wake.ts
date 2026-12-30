// physics/wake.ts - THE WAKE (towplus, passed 11-02; owner: "you can do 1-4 behind a single
// switch": the slipstream ideas). Replaced contact.ts slipstream (AI stage 3) and keeps its tow:
// a car in another's wake loses up to DRAFT_MAX of its drag, most right behind.
//   1 DIRTY AIR  the follower's wings lose up to DIRTY_MAX of their downforce in the wake, so a
//                single-seater (big downforce) loses front and rear grip close behind; a road car
//                (almost none) barely notices. car.wakeDown, read by loads.ts.
//   2 THE PUSH   a car with another's nose within PUSH_GAP of its tail loses up to PUSH_MAX of
//                its own drag (the follower fills the low pressure behind it, as in a draft line).
//   3 THE SHAPE  the wake runs longer the faster the car making it goes (WAKE_LEN at WAKE_V,
//                x0.6 .. x1.6) and with a wider car; it is as wide as that car.
//   4 THE CUE    (gone 11-09, owner: "the side of the car slip stream waves lines should go I
//                don't like how they look"): nothing draws the tow.
//   5 THE SIDE DRAFT (owner 11-08: "side drafting, Naffcar first"; passed 11-08): two cars door to
//                door at speed - the one with the other's nose alongside its rear quarter loses
//                the clean air over its tail (up to SIDE_DRAG more drag, most with the nose at its
//                rear quarter), the one alongside gets a little pull (up to SIDE_TOW less) - so a
//                car can slow the one it is passing. Gone by SIDE_GAP m between their doors, from
//                DRAFT_V up to full at SIDE_V, as much as the car's flanks and tail catch the air
//                (SIDE_AIR: a stock car's flat flanks and spoiler most, a single-seater least).
// THE FADE (owner: "shouldn't the effectiveness of slipstreaming reduce the further away you
// are" / "make it more realistic please shorter tows"): it fell in a straight line to the wake's
// end (25 m behind at 200 km/h still cut 21 %); a real tow is strong within a car length or two
// and falls away fast, so it decays exponentially over WAKE_DECAY of the wake's length: at
// 200 km/h 8 m behind cuts ~28 %, 15 m ~15 %, 25 m ~6 %; at 100 km/h 8 m ~21 %, 15 m ~8 %.
// Every racer, the player too (sim.js: with AI on the track). Only a car moving at DRAFT_V or more
// is in a wake or a side draft (owner 11-09: "woosh marks next to the car when I'm parked still":
// a car parked on the grid as the field drove off was in their wakes, and so in the tow cue's
// streaks - since removed).

import { BATCH17_WAKE } from '../cars17tables.ts';
import { BATCH18_WAKE } from '../cars18tables.ts';

// THE GAP is bumper to bumper - the follower's nose to the tail in front, a hitched trailer's tail
// for a rig - so a long lorry's wake starts at its tail. It is written as the distance between two
// REF_LEN cars' middles with that gap, which is what the figures below were measured in.
const REF_LEN = 4.5;
const DRAFT_V = 12, DRAFT_MAX = 0.45, NOSE_GAP = 3;
const WAKE_LEN = 28, WAKE_V = 30, WAKE_WID_REF = 1.8;
const WAKE_DECAY = 0.25;
const DIRTY_MAX = 0.4;
const PUSH_GAP = 6, PUSH_MAX = 0.08;
const SIDE_DRAG = 0.2, SIDE_TOW = 0.06, SIDE_GAP = 1.2, SIDE_V = 30;
const SIDE_AIR: Record<string, number> = {
  naffcar: 1, 'muscle-rwd': 0.85, 'saloon-rwd': 0.7, 'estate-4x4': 0.7,
  'wrz-awd': 0.65, 'rally-4x4': 0.65, 'rx-super': 0.65, 'drift-s13': 0.6, 'hatch-fwd': 0.55,
  'hatch-rwd': 0.55, 'kit-2l': 0.5, 'mini-fwd': 0.5, 'mikra-r1': 0.5, 'lambo-awd': 0.45,
  tractor: 0.3, 'track-rwd': 0.15, 'f2-rwd': 0.15,
  'porch-gt3r': 0.5, 'bmv-m4gt3': 0.55, 'seven-420r': 0.3, 'transfit-van': 1,
  'transfit-lwb': 1, 'transfit-swb': 1, 'transfit-custom': 1,
  'vee-dub-transporta': 1, 'citrone-berlingoh': 0.9, 'vaxhaul-vivarro': 1, 'fjord-connectt': 0.9,
  'gravedigga-monsta': 1,
  'stadyum-sst1': 0.7, 'stadyum-sst2': 0.65,
  'effing-tt': 0.85, 'civvic-btcc': 0.55, 'toyoter-corolla': 0.55,
  'bmv-e36peak': 0.6, 'skool-bus': 1, 'scanyah-r450': 1, 'defunder-110': 0.95,
  'focust-st': 0.55, 'cleo-cup': 0.5, 'cleo-rs200': 0.5, ts010: 0.4, routemonster: 1,
  'rebelion-r13': 0.4,
  'saxo-kit': 0.5, 'strange-l322': 0.8, 'saxo-vtr': 0.5, 'tesla-m3': 0.6,
  'seat-ibiza': 0.55, 'ordi-a4': 0.7, 'fiester-mk7': 0.55,
  'coarsa-c': 0.55, 'pollo-6r': 0.55, 'ashtray-j': 0.6,
  'cashcow-j11': 0.7, 'yawris-xp90': 0.55, 'pugoat-106': 0.5,
  'sportsage-ql': 0.72, 'octayevia-mk3': 0.7,
  'sprintah-w906': 1, 'mxfiver-na': 0.45, 'em3-e46': 0.65, 'lanced-evo6': 0.65, 'civvic-fk8': 0.6,
  'truenoh-ae86': 0.55,
  'novice-gte': 0.5,
  'gulf-mk2': 0.55,
  'escourt-rs2000': 0.55,
  'silica-st205': 0.6,
  'sierrah-cossie': 0.7,
  'pugoat-205': 0.5,
  'cinq-gtturbo': 0.5,
  'sixcento-kit': 0.5, 'sharade-gtti': 0.5, 'adumb-r2': 0.5, 'pugoat-208r4': 0.55,
  'swiff-s1600': 0.5,
  'pumah-s1600': 0.5, 'meggarn-maxi': 0.5, 'coupay-kit': 0.5, 'flabia-r5': 0.55,
  'delta-integrale': 0.55, 'lunchia-037': 0.45,
  // CAR BATCH 4 (the RX Supercars and the RX Lite as the Fiester RX; the S1600s as the kit cars;
  // the folkrace saloons as the big saloons)
  'ordi-s1rx': 0.65, 'citrone-ds3rx': 0.65, 'volvoh-c30rx': 0.65, 'olsbugs-rxlite': 0.65,
  'citrone-c2s16': 0.5, 'larder-kalina': 0.5, 'fyat-puntos16': 0.5,
  'volvoh-240folk': 0.6, 'sarb-900folk': 0.55, 'volvoh-740folk': 0.6,
  // CAR BATCH 5
  'citrone-2cv': 0.5, 'fyat-126': 0.45, 'trabunt-601': 0.5, 'fjord-kar': 0.5,
  'honder-jass': 0.55, 'darcia-sandyro': 0.55, 'kiya-seed': 0.55, 'madza-free': 0.55,
  'suzooki-jimminy': 0.6,
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': 0.6,
  'fjord-mondayo': 0.6,
  'toyoter-emarrtoo': 0.45,
  'aerial-atomm': 0.25,
  'volvoh-fh460': 1,
  'volvoh-850t5r': 0.7,
  'pugoat-406est': 0.7,
  'darcia-loggan': 0.7,
  'nissun-jook': 0.65,
  'adl-enviro400': 1,
  // CAR BATCH 6 PART B
  'fjord-mustung': 0.7, 'doge-chargah': 0.85, 'nissun-350zed': 0.55, 'toyoter-soopra': 0.55,
  'mitsubushy-showgun': 0.8, 'ordi-arr8': 0.45, 'nissun-gtarr': 0.55, 'bmv-em5': 0.65,
  'toyoter-hylux': 0.8,
  'lend-discoverer': 0.85,
  'nissun-patroll': 0.85,
  'pugoat-405mi16': 0.5,
  'citrone-zx16v': 0.45,
  'minnie-countryman': 0.6,
  'kamass-4326': 1,
  'mershady-unimug': 0.95,
  'ordi-kwattro': 0.5,
  'emgee-metro': 0.4,
  'fjord-rs200': 0.45,
  'bmv-em3e30': 0.5,
  'alpha-155ts': 0.5,
  'honder-accord': 0.5,
  'nissun-primerah': 0.5,
  'vaxhaul-vectrah': 0.5,
  'renolt-lagoona': 0.5,
  'citrone-xsarah': 0.45,
  'fyat-uno11': 0.45,
  'renolt-cleo12': 0.45,
  'fyat-pandah4x4': 0.4,
  'toyoter-aygoh': 0.4,
  'nissun-mikra13': 0.4,
  'fjord-fiestah': 0.45,
  'fjord-fokuss': 0.5,
  'honder-crex': 0.45,
  'nissun-pulsah': 0.5,
  'pugoat-306est': 0.5,
  'folks-passatt20': 0.5,
  'fjord-mondayoest': 0.5,
  'ordi-arrs4avant': 0.5,
  'lotuss-eleven': 0.25,
  'bak-monno': 0.2,
  'lamburghini-diabolo': 0.4,
  'freeari-f355': 0.4,
  'doge-challenga383': 0.5,
  'bmv-eks5d': 0.6,
  'naffcar-chevvy': 1,
  'naffcar-fjord': 1,
  'naffcar-toyoter': 1,
  'f1t-freeari': 0.15,
  'f1t-maclaren': 0.15,
  'f1t-sowber': 0.15,
  'f1t-renolt': 0.15,
  'f1t-toyoter': 0.15,
  'f1t-rossa': 0.15,
  'f1t-bullock': 0.15,
  'f1t-willums': 0.15,
  'f1t-honder': 0.15,
  'f1t-indya': 0.15,
  'jagwar-xjr9': 0.4,
  'sowber-c9': 0.4,
  'ordi-r18': 0.4,
  'pugoat-908': 0.4,
  'chevvy-silverardo': 0.85,
  'bigfut-monsta': 1,
  'fent-942': 0.3,
  'massie-8s265': 0.3,
  'fyat-500f': 0.45,
  'renolt-four': 0.5,
  'mershady-citarro': 1,
  'seat-leeon': 0.5,
  'hiyundai-i30n': 0.5,
  'mershady-amggt': 0.45,
  'aston-vantage': 0.45,
  'maclaren-720s': 0.4,
  'mershady-190e': 0.5,
  'renolt-cinqt2': 0.45,
  'hiyundai-i20n': 0.55,
  'citrone-see3': 0.55,
  'kiya-pickanto': 0.6,
  'fyat-tiposw': 0.7,
  'ordi-aye3': 0.55,
  'ordi-arrs2avant': 0.5,
  'vaxhaul-manta400': 0.5,
  'pugoat-206': 0.55,
  'sylvya-s15': 0.55, 'madza-rx7': 0.5, 'toyoter-chasah': 0.7, 'nissun-skylane': 0.6,
  'honder-ess2000': 0.4, 'smurt-roadstar': 0.4,
  ...BATCH17_WAKE, ...BATCH18_WAKE,
};

interface WakeCar {
  x: number; y: number; vx: number; vy: number; heading: number;
  spec: { wid: number; len?: number; id?: string };
  dragMul?: number; wakeDown?: number;
  trailer?: (WakeCar & { pinFree?: boolean }) | null;
}

/**
 * What a wake pass reads of a car again and again, worked out once a step: its speed and the
 * heading's cosine and sine, and the same for the body that makes its wake (a rig's trailer).
 */
interface WakeFacts {
  speed: number; cos: number; sin: number;
  last: WakeCar; lastCos: number; lastSin: number;
}

/**
 * A car's facts for one wake pass.
 * @param car the car
 * @returns its speed, heading cosine and sine, and its wake body's
 */
function factsOf(car: WakeCar): WakeFacts {
  const last = car.trailer && !car.trailer.pinFree ? car.trailer : car;
  return { speed: Math.hypot(car.vx, car.vy), cos: Math.cos(car.heading),
    sin: Math.sin(car.heading), last, lastCos: Math.cos(last.heading),
    lastSin: Math.sin(last.heading) };
}

// a car that is in nobody's wake (shared: not to be changed)
const NO_WAKE = { along: 0, across: 0, gap: Infinity };

/**
 * Where one car sits in another's wake.
 * @param car the car behind (maybe)
 * @param other the car in front (maybe)
 * @param carFacts the car's facts (factsOf)
 * @param otherFacts the other car's facts
 * @returns closeness along the wake (1 at the tail, decaying) and across it (0: not in it),
 *   and the gap ahead, m (as between two REF_LEN cars' middles)
 */
function inWake(car: WakeCar, other: WakeCar, carFacts: WakeFacts, otherFacts: WakeFacts):
  { along: number; across: number; gap: number } {
  const speed = otherFacts.speed;
  if (other === car || speed < DRAFT_V) return NO_WAKE;
  // what makes the wake's tail: a rig's trailer while its pin holds
  const last = otherFacts.last;
  const cosH = carFacts.cos, sinH = carFacts.sin;
  const relX = last.x - car.x, relY = last.y - car.y;
  const gap = relX * cosH + relY * sinH + REF_LEN
    - ((last.spec.len || REF_LEN) + (car.spec.len || REF_LEN)) / 2;
  const align = otherFacts.lastCos * cosH + otherFacts.lastSin * sinH;
  const wid = last.spec.wid || WAKE_WID_REF;
  const len = WAKE_LEN * Math.min(1.6, Math.max(0.6, speed / WAKE_V))
    * Math.sqrt(wid / WAKE_WID_REF);
  const lateral = Math.abs(-relX * sinH + relY * cosH);
  if (gap < NOSE_GAP || gap > len || align < 0.9 || lateral > wid) return NO_WAKE;
  return { along: Math.exp(-(gap - NOSE_GAP) / (WAKE_DECAY * len)), across: 1 - lateral / wid,
    gap };
}

/**
 * How much a car's flanks and tail catch the air beside it (SIDE_AIR; a car not listed: a hatch's).
 * @param car the car
 * @returns 0..1
 */
const sideAir = (car: WakeCar) => SIDE_AIR[String(car.spec.id || '').split('#')[0]] ?? 0.55;

/**
 * How far another car's nose sits alongside a car's rear quarter (the side draft): most at the
 * rear quarter, none past its tail or its middle, fading with the gap between their doors.
 * @param car the car whose tail loses its air
 * @param other the car alongside
 * @param carFacts the car's facts (factsOf)
 * @param otherFacts the other car's facts
 * @returns 0..1 (0: not alongside)
 */
function alongside(car: WakeCar, other: WakeCar, carFacts: WakeFacts, otherFacts: WakeFacts):
  number {
  const speed = carFacts.speed, cosH = carFacts.cos, sinH = carFacts.sin;
  if (other === car || speed < DRAFT_V || otherFacts.speed < DRAFT_V
    || otherFacts.cos * cosH + otherFacts.sin * sinH < 0.9) return 0;
  const relX = other.x - car.x, relY = other.y - car.y, half = (car.spec.len || 4.5) / 2,
    // its nose along the car: -1 at the car's tail, 1 at its nose
    nose = (relX * cosH + relY * sinH + (other.spec.len || 4.5) / 2) / half,
    doors = Math.abs(-relX * sinH + relY * cosH) - (car.spec.wid + other.spec.wid) / 2;
  if (doors > SIDE_GAP || doors < -0.5 || nose < -1.2 || nose > 0.3) return 0;
  const place = nose < -0.5 ? (nose + 1.2) / 0.7 : (0.3 - nose) / 0.8;
  return place * (1 - Math.max(0, doors) / SIDE_GAP)
    * Math.min(1, (speed - DRAFT_V) / (SIDE_V - DRAFT_V));
}

/**
 * The side draft on every racer: more drag on a car with a nose alongside its rear quarter, a
 * little pull for the car alongside it.
 * @param cars the racers
 * @param facts their facts (factsOf), by place
 */
function sideDraft(cars: WakeCar[], facts: WakeFacts[]): void {
  const more = cars.map(() => 0), pull = cars.map(() => 0);
  cars.forEach((car, i) => cars.forEach((other, j) => {
    const side = alongside(car, other, facts[i], facts[j]);
    if (!side) return;
    more[i] = Math.max(more[i], SIDE_DRAG * side * sideAir(car));
    pull[j] = Math.max(pull[j], SIDE_TOW * side * sideAir(other));
  }));
  cars.forEach((car, i) => { car.dragMul = (car.dragMul ?? 1) * (1 + more[i]) * (1 - pull[i]); });
}

/**
 * One step of every racer's wake: the tow, the dirty air and the push.
 * @param cars the racers
 */
export function wakeStep(cars: WakeCar[]): void {
  const push = cars.map(() => 0), facts = cars.map(factsOf);
  cars.forEach((car, i) => {
    let cut = 0, dirty = 0;
    if (facts[i].speed >= DRAFT_V) cars.forEach((other, j) => {
      const wake = inWake(car, other, facts[i], facts[j]);
      if (!wake.along) return;
      cut = Math.max(cut, DRAFT_MAX * wake.along * (0.5 + 0.5 * wake.across));
      dirty = Math.max(dirty, DIRTY_MAX * wake.along * wake.across);
      if (wake.gap < NOSE_GAP + PUSH_GAP) {
        push[j] = Math.max(push[j], PUSH_MAX * (1 - (wake.gap - NOSE_GAP) / PUSH_GAP)
          * wake.across);
      }
    });
    car.dragMul = 1 - cut;
    car.wakeDown = 1 - dirty;
  });
  cars.forEach((car, i) => { car.dragMul = (car.dragMul ?? 1) * (1 - push[i]); });
  sideDraft(cars, facts);
}
