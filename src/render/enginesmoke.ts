// render/enginesmoke.ts - what the ENGINE throws out (car systems C3 / C5; mockup
// approved): EXHAUST from each car's pipe - more on the throttle and in the cold (white at 2 C,
// faint at 15 C, almost nothing at 30 C), none from a seized engine; BACKFIRES (an orange pop and
// dark puffs) at a power cut - the moment it seizes, now and then while the heat fades the
// power, and sometimes a lift-off near the redline; STEAM from a cracked radiator while
// there is water to boil; DARK SMOKE from an overheating engine, thinning after it seizes (a
// DEAD engine - physics/enginedeath.ts - smokes grey, then black, for as long as it is dead).
// Puffs go into the particle layer's pools (render/particles.ts emitPuff): exhaust and backfires
// at road level under the cars, steam and engine smoke OVER them (they rise off the bonnet). The
// dice are the drawing's own (fxRandom), never the race's. Wall clock (rule 5).
import { fxRandom } from './shared.ts';
import { WEATHER } from '../world/weather.ts';
import { isRadiatorExposed, radiatorAt, sumpAt } from '../physics/leakplaces.ts';
import { hasLook } from '../upgradelooks.ts';
import { stockLevels } from '../carlevels.ts';

/** A puff's look, as render/particles.ts emitPuff takes it (size / lift m, life s). */
interface PuffLook { rgb: string; size: number; lift: number; life: number; grow: number }
/** Throws one puff at (x, y), flung against (vx, vy) as emitPuff does. */
export type PuffAt = (x: number, y: number, vx: number, vy: number, look: PuffLook,
  scale: number) => void;
/** What this file reads of a car (physics/engineheat.ts, vehicle.ts). */
export interface SmokeCar {
  x: number; y: number; vx: number; vy: number; heading: number; rpm?: number; gear?: number;
  spec: { kind?: string; len: number; wid: number; redline?: number; id?: string; looks?: string };
  partLost?: string;
  throttleUsed?: number;
  exhaustFloor?: number;   // ?homecars: the least cold share the exhaust shows at (0..1)
  engineOff?: boolean;   // parked, engine off (ai/standing.ts): no exhaust, backfires or pops
  // backfires so far (the sound's pops: audionew.ts counts them)
  backfires?: number;
  engT?: number; engWater?: number; engLeak?: number; engSeized?: boolean; engPowerK?: number;
  engDead?: boolean;   // killed by SEVERE damage (physics/enginedeath.ts)
  faultPowerS?: number;   // s left of a QUALITY fault's power loss (physics/faults.ts)
  engOil?: number; oilLeak?: number;
  _exDebt?: number; _stDebt?: number; _esDebt?: number; _exThr?: number; _popGear?: number;
  _wasSeized?: boolean; _seizeAge?: number;
  levels?: { engine?: number } | null;   // its upgrade levels (none on a fixed-spec car)
}

// EXHAUST SPOTS by car kind: along the car (share of its length from the centre, + forward) and
// across it (share of its width, + right), one entry per pipe; 'up' for a stack that puffs
// straight up (no throw back). Every kind in cars.ts has a row (tools/scratch/_engine.mjs checks).
type Pipe = [along: number, across: number];
export const EXHAUST_SPOTS: Record<string, { pipes: Pipe[]; up?: boolean }> = {
  hatch: { pipes: [[-0.5, -0.28]] },
  saloon: { pipes: [[-0.5, -0.3]] },
  wrz: { pipes: [[-0.5, 0.3]] },
  estate: { pipes: [[-0.5, -0.3]] },
  muscle: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  rally: { pipes: [[-0.5, 0.3]] },
  track: { pipes: [[-0.5, 0]] },
  tractor: { pipes: [[0.28, -0.3]], up: true },
  mini: { pipes: [[-0.5, -0.25]] },
  lambo: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  mikra: { pipes: [[-0.5, -0.25]] },
  kit: { pipes: [[-0.5, 0.3]] },
  rxcar: { pipes: [[-0.42, 0.42]] },
  drift: { pipes: [[-0.5, -0.15], [-0.5, 0.15]] },
  porch: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },
  // the M4 GT3's side pipes ahead of the rear wheels (EST)
  m4gt3: { pipes: [[-0.2, -0.5], [-0.2, 0.5]] },
  // the Seven's side pipe, ending ahead of the right rear wheel
  seven: { pipes: [[-0.22, 0.42]] },
  van: { pipes: [[-0.48, -0.35]] },
  custom: { pipes: [[-0.48, -0.35]] },
  trophy: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  monsta: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  sst1: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] }, sst2: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  // the Civic BTCC's side exit, ahead of the left rear wheel (EST)
  btcc: { pipes: [[-0.22, -0.5]] },
  corolla: { pipes: [[-0.22, -0.5]] },
  e36peak: { pipes: [[-0.2, -0.5], [-0.2, 0.5]] },
  // the Defender's pipe on the left, behind the rear wheel (EST)
  defunder: { pipes: [[-0.4, -0.45]] },
  focust: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  // the Clio Cup's one pipe, left of centre (EST)
  // the Clio III Cup's twin pipes in the middle, as the road car's
  cleo: { pipes: [[-0.5, -0.06], [-0.5, 0.06]] },
  // the Clio 200's twin pipes in the middle of its diffuser
  cleors: { pipes: [[-0.5, -0.06], [-0.5, 0.06]] },
  // the Routemaster's pipe under the left side, behind the front axle (EST)
  bus: { pipes: [[0.05, -0.5]] },
  schoolbus: { pipes: [[-0.25, 0.5]] },
  scanyah: { pipes: [[0.08, 0.42]], up: true },
  // the Saxo kit car's side pipe on the right, ahead of the rear wheel (EST)
  saxo: { pipes: [[-0.2, 0.5]] },
  rrover: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  saxovtr: { pipes: [[-0.5, -0.3]] },
  ibiza: { pipes: [[-0.5, -0.3]] },
  a4avant: { pipes: [[-0.5, -0.3]] },
  fiester7: { pipes: [[-0.5, -0.3]] },
  coarsa: { pipes: [[-0.5, -0.3]] },
  pollo: { pipes: [[-0.5, -0.3]] },
  ashtray: { pipes: [[-0.5, -0.3]] },
  cashcow: { pipes: [[-0.5, -0.3]] },
  yawris: { pipes: [[-0.5, -0.3]] },
  pugoat106: { pipes: [[-0.5, -0.3]] },
  sportsage: { pipes: [[-0.5, -0.3]] },
  octayevia: { pipes: [[-0.5, -0.3]] },
  sprintah: { pipes: [[-0.48, -0.35]] },
  mxfiver: { pipes: [[-0.5, 0.3]] },
  em3: { pipes: [[-0.5, -0.33], [-0.5, -0.25], [-0.5, 0.25], [-0.5, 0.33]] },
  lanced: { pipes: [[-0.5, 0.3]] },
  civvicr: { pipes: [[-0.5, -0.06], [-0.5, 0], [-0.5, 0.06]] },
  truenoh: { pipes: [[-0.5, 0.3]] },
  novice: { pipes: [[-0.5, -0.3]] },
  gulfmk2: { pipes: [[-0.5, -0.3]] },
  escourt: { pipes: [[-0.5, 0.3]] },
  silica: { pipes: [[-0.5, 0.3]] },
  sierrah: { pipes: [[-0.5, 0.3]] },
  pugoat205: { pipes: [[-0.5, -0.3]] },
  cinq: { pipes: [[-0.5, 0.3]] },
  sixcento: { pipes: [[-0.5, 0.3]] },
  sharade: { pipes: [[-0.5, -0.1]] },
  adumb: { pipes: [[-0.5, 0]] },
  pugoat208: { pipes: [[-0.5, 0.3]] },
  swiff: { pipes: [[-0.5, 0.3]] },
  pumah: { pipes: [[-0.5, 0.3]] },
  meggarn: { pipes: [[-0.5, 0.3]] },
  coupay: { pipes: [[-0.5, 0.3]] },
  flabia: { pipes: [[-0.5, 0.3]] },
  delta: { pipes: [[-0.5, 0.3]] },
  l037: { pipes: [[-0.5, -0.15], [-0.5, 0.15]] },
  // the Tesla: no exhaust (no puffs, no backfires)
  tesla: { pipes: [] },
  // the TS010's twin pipes in its diffuser (EST)
  proto: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },
  lmp1: { pipes: [[-0.45, -0.06], [-0.45, 0.06]] },
  // CAR BATCH 4 (the RX rules: out at the rear): the tail's right, the C2's centre
  s1rx: { pipes: [[-0.5, 0.3]] }, ds3rx: { pipes: [[-0.5, 0.3]] },
  c30rx: { pipes: [[-0.5, 0.3]] }, rxlite: { pipes: [[-0.5, 0.3]] },
  c2s16: { pipes: [[-0.5, 0]] }, kalina: { pipes: [[-0.5, 0.3]] },
  puntos16: { pipes: [[-0.5, 0.3]] },
  folk240: { pipes: [[-0.5, 0.3]] }, folk900: { pipes: [[-0.5, 0.3]] },
  folk740: { pipes: [[-0.5, 0.3]] },
  // CAR BATCH 5 (EST: under the tail's right)
  twocv: { pipes: [[-0.5, 0.3]] }, fyat126: { pipes: [[-0.5, 0.2]] },
  trabunt: { pipes: [[-0.5, 0.3]] }, kar: { pipes: [[-0.5, 0.3]] }, jass: { pipes: [[-0.5, 0.3]] },
  sandyro: { pipes: [[-0.5, 0.3]] }, kiyaseed: { pipes: [[-0.5, 0.3]] },
  madzafree: { pipes: [[-0.5, 0.3]] },
  jimminy: { pipes: [[-0.5, 0.3]] },
  // CAR BATCH 6 (newcars7.ts)
  cavaleer: { pipes: [[-0.5, 0.3]] },
  mondayo: { pipes: [[-0.5, 0.3]] },
  emarrtoo: { pipes: [[-0.5, 0.3]] },
  atomm: { pipes: [[-0.5, 0.3]] },
  fh460: { pipes: [[0.08, 0.42]], up: true },
  v850: { pipes: [[-0.5, -0.3]] },
  p406: { pipes: [[-0.5, -0.3]] },
  loggan: { pipes: [[-0.5, 0.3]] },
  jook: { pipes: [[-0.5, 0.3]] },
  envyro: { pipes: [[-0.5, -0.3]] },
  // CAR BATCH 6 PART B (EST: the muscle cars' pair, the M5's quad, the GT-R's four)
  mustung: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, chargah: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  zed350: { pipes: [[-0.5, -0.25], [-0.5, 0.25]] },
  soopra: { pipes: [[-0.5, -0.25], [-0.5, 0.25]] },
  showgun: { pipes: [[-0.5, 0.3]] }, arr8: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  gtarr: { pipes: [[-0.5, -0.15], [-0.5, -0.05], [-0.5, 0.05], [-0.5, 0.15]] },
  em5: { pipes: [[-0.5, -0.33], [-0.5, -0.25], [-0.5, 0.25], [-0.5, 0.33]] },
  hylux: { pipes: [[-0.5, 0.3]] },
  discoverer: { pipes: [[-0.5, 0.3]] },
  patroll: { pipes: [[-0.5, 0.3]] },
  p405: { pipes: [[-0.5, 0.3]] },
  zx16v: { pipes: [[-0.5, 0.3]] },
  countryman: { pipes: [[-0.5, 0.3]] },
  kamass: { pipes: [[0.08, 0.42]], up: true },
  unimug: { pipes: [[0.08, 0.42]], up: true },
  kwattro: { pipes: [[-0.5, 0.3]] },
  metro: { pipes: [[-0.5, 0.3]] },
  rs200: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  em3e30: { pipes: [[-0.5, 0.3]] },
  alfa155: { pipes: [[-0.5, 0.3]] },
  accord: { pipes: [[-0.5, 0.3]] },
  primerah: { pipes: [[-0.5, 0.3]] },
  vectrah: { pipes: [[-0.5, 0.3]] },
  lagoona: { pipes: [[-0.5, 0.3]] },
  xsarah: { pipes: [[-0.5, 0.3]] },
  uno: { pipes: [[-0.5, 0.3]] },
  cleo12: { pipes: [[-0.5, 0.3]] },
  pandah: { pipes: [[-0.5, 0.3]] },
  aygoh: { pipes: [[-0.5, 0.3]] },
  mikra13: { pipes: [[-0.5, 0.3]] },
  fiestah: { pipes: [[-0.5, 0.3]] },
  fokuss: { pipes: [[-0.5, 0.3]] },
  crex: { pipes: [[-0.5, 0.3]] },
  pulsah: { pipes: [[-0.5, 0.3]] },
  break306: { pipes: [[-0.5, 0.3]] },
  passatt: { pipes: [[-0.5, 0.3]] },
  mondayoest: { pipes: [[-0.5, 0.3]] },
  rs4: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  eleven: { pipes: [[-0.5, 0.3]] },
  monno: { pipes: [[-0.5, 0.3]] },
  diabolo: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  f355: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  challenga: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  eks5: { pipes: [[-0.5, 0.3]] },
  xjr9: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },
  c9: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },
  r18: { pipes: [[-0.45, -0.06], [-0.45, 0.06]] },
  p908: { pipes: [[-0.45, -0.06], [-0.45, 0.06]] },
  silverardo: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  bigfut: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  fent942: { pipes: [[0.28, -0.3]], up: true },
  mf8s: { pipes: [[0.28, -0.3]], up: true },
  nova500: { pipes: [[-0.5, 0.3]] },
  renolt4: { pipes: [[-0.5, 0.3]] },
  citarro: { pipes: [[-0.5, -0.3]] },
  twingo: { pipes: [[-0.5, 0.3]] },
  see4: { pipes: [[-0.5, 0.3]] }, evo9: { pipes: [[-0.5, 0.3]] },
  flabia1: { pipes: [[-0.5, 0.3]] }, focusrs: { pipes: [[-0.5, 0]] },
  gryaris: { pipes: [[-0.5, 0.3]] }, i20c: { pipes: [[-0.5, 0.3]] },
  gc8: { pipes: [[-0.5, 0.3]] }, escosworth: { pipes: [[-0.5, 0.3]] },
  pollogti: { pipes: [[-0.5, 0.3]] }, g20: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  tourer: { pipes: [[-0.5, 0.3]] }, levvorg: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  avensiss: { pipes: [[-0.5, 0.3]] }, emgee6: { pipes: [[-0.5, 0.3]] },
  ayeclass: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  contigt: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, f488: { pipes: [[-0.5, -0.2], [-0.5, 0.2]] },
  nsx: { pipes: [[-0.5, -0.2], [-0.5, 0.2]] }, z06: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  porch992: { pipes: [[-0.5, -0.25], [-0.5, 0.25]] },
  m4comp: { pipes: [[-0.5, -0.4], [-0.5, -0.2], [-0.5, 0.2], [-0.5, 0.4]] },
  gti208: { pipes: [[-0.5, 0.3]] }, focusrx: { pipes: [[-0.5, 0.3]] },
  velostar: { pipes: [[-0.5, 0.3]] }, dartt: { pipes: [[-0.5, 0.3]] },
  wrxsti: { pipes: [[-0.5, 0.3]] }, meggarnrs: { pipes: [[-0.5, 0.3]] },
  aye1: { pipes: [[-0.5, 0.3]] },
  gt86: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, sylvya14: { pipes: [[-0.5, 0.3]] },
  rx8: { pipes: [[-0.5, -0.35], [-0.5, -0.15], [-0.5, 0.15], [-0.5, 0.35]] },
  s550: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, escoodo: { pipes: [[-0.5, 0.3]] },
  normalm20: { pipes: [[-0.45, -0.08], [-0.45, 0.08]] }, ohsellapa: { pipes: [[-0.45, 0]] },
  pugoat107: { pipes: [[-0.5, 0.3]] }, c1: { pipes: [[-0.5, 0.3]] },
  twingo1: { pipes: [[-0.5, 0.3]] },
  cleo5: { pipes: [[-0.5, 0.3]] }, coarsaf: { pipes: [[-0.5, 0.3]] },
  abarth500: { pipes: [[-0.5, 0.3]] }, cleo2: { pipes: [[-0.5, 0.3]] },
  ibiza6k: { pipes: [[-0.5, 0.3]] }, escortz: { pipes: [[-0.5, 0.3]] },
  deltas4: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] }, t16: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  m6r4: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] }, bx4tc: { pipes: [[-0.5, 0.3]] },
  s800: { pipes: [[-0.5, 0.3]] },
  etype: { pipes: [[-0.5, -0.12], [-0.5, 0.12]] }, xtype: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  f40: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] }, f1road: { pipes: [[-0.5, -0.12], [-0.5, 0.12]] },
  gtr34: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, countash: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  p930: { pipes: [[-0.5, 0]] },
  eliss: { pipes: [[-0.5, 0]] }, espree: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  db5: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] }, dbs: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  p962: { pipes: [[-0.45, -0.08], [-0.45, 0.08]] },
  m787b: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },
  r10: { pipes: [[-0.45, -0.06], [-0.45, 0.06]] },
  idr: { pipes: [] },
  tundratt: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  locko: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },
  dear8r: { pipes: [[0.28, -0.3]], up: true },
  leeon: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  i30n: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  amggt: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  vantage: { pipes: [[-0.5, -0.12], [-0.5, 0.12]] },
  s720: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  w190: { pipes: [[-0.5, 0.3]] },
  cinqt2: { pipes: [[-0.5, 0.3]] },
  i20n: { pipes: [[-0.5, 0.3]] },
  see3: { pipes: [[-0.5, 0.3]] },
  pickanto: { pipes: [[-0.5, 0.3]] },
  tiposw: { pipes: [[-0.5, 0.3]] },
  a3t: { pipes: [[-0.5, 0.3]] },
  rs2: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  manta400: { pipes: [[-0.5, 0.3]] },
  p206: { pipes: [[-0.5, 0.3]] },
  sylvya15: { pipes: [[-0.5, 0.3]] },
  rx7: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  chaser: { pipes: [[-0.5, 0.3]] },
  skyline25: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  // the GT3 cars: as their road twins'
  amggt3: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] }, s720gt3: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  arr8lms: { pipes: [[-0.5, -0.1], [-0.5, 0.1]] },
  contigt3: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  f488gt3: { pipes: [[-0.5, -0.2], [-0.5, 0.2]] }, nsxgt3: { pipes: [[-0.5, -0.2], [-0.5, 0.2]] },
  z06gt3: { pipes: [[-0.5, -0.3], [-0.5, 0.3]] },
  // the stock cars' side pipes, ahead of the rear wheels (EST)
  stock: { pipes: [[-0.2, -0.5], [-0.2, 0.5]] },
  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar: { pipes: [[-0.5, 0.3]] },
};
const DEFAULT_SPOT = EXHAUST_SPOTS.hatch;

// exhaust puffs a second per pipe in the cold (mockup: 26 at 2 C), scaled by the cold share and
// the throttle; the cold share is 1 at COLD_C and below, EXHAUST_MIN at HOT_C
const EXHAUST_RATE = 26, COLD_C = 2, HOT_C = 25, EXHAUST_MIN = 0.04;
const EXHAUST = { rgb: '236,238,242', size: 0.16, lift: 0.35, life: 1.2, grow: 0.55 };
// the pipe's push: puffs leave it at ~1.4 m/s (emitPuff throws at 0.28 of what it is given)
const PIPE_PUSH = 5;
// a backfire: the flash, its core and the dark puffs after it
const POP_FLASH = { rgb: '255,179,71', size: 0.2, lift: 0.1, life: 0.09, grow: 0.12 };
const POP_CORE = { rgb: '255,241,194', size: 0.09, lift: 0, life: 0.07, grow: 0.05 };
const POP_SMOKE = { rgb: '24,24,30', size: 0.22, lift: 0.6, life: 1.0, grow: 0.7 };
// pops a second while the heat takes power, per unit of power lost; a lift-off from LIFT_FROM+
// throttle with the revs over LIFT_REVS of the redline pops LIFT_POP of the time
const FADE_POPS = 3, LIFT_FROM = 0.4, LIFT_REVS = 0.85, LIFT_POP = 0.35;
// DRIVETRAIN's bigger pops (level 9+): a lift at revs pops this share of the time
const BIG_LIFT_POP = 0.8;
// ?upgradepops (owner 12-06): the lift-off backfire needs an ENGINE level of this or more
const POPS_FROM_ENGINE = 8;
// steam from a cracked radiator: puffs a second for a leak, white, over STEAM_FROM_C
const STEAM_BASE = 6, STEAM_PER_LEAK = 400, STEAM_FROM_C = 60;
const STEAM = { rgb: '246,248,252', size: 0.18, lift: 1.4, life: 0.7, grow: 0.6 };
// standing still the puffs pile up: STEAM_STILL of the rate, all of it from STEAM_FULL_MPS
const STEAM_STILL = 0.3, STEAM_FULL_MPS = 10;
// the steam of a radiator out in the open (its panel lost), x the seeping one's (owner:
// "denser steam when exposed")
const STEAM_EXPOSED = 1.5;
// dark engine smoke: from SMOKE_FROM_C, SMOKE_RATE a second when fully over; a seized engine
// smokes on at SEIZED_RATE, thinning to nothing over SEIZED_FADE_S
const SMOKE_FROM_C = 112, SMOKE_SPAN_C = 18, SMOKE_RATE = 18, SEIZED_RATE = 14,
  SEIZED_FADE_S = 20;
// a misfiring engine (a QUALITY fault's power loss) smokes this share of an overheating one's rate
const FAULT_SMOKE_SHARE = 0.5;
const ENGINE_SMOKE = { rgb: '30,30,36', size: 0.5, lift: 0.7, life: 1.4, grow: 1.6 };
// a DEAD engine (killed by damage) smokes at SEIZED_RATE for as long as it is dead,
// grey for its first DEAD_GREY_S s (the crushed block's dust and steam), black after
const DEAD_GREY_S = 3;
const DEAD_SMOKE_GREY = { rgb: '132,132,140', size: 0.5, lift: 0.7, life: 1.4, grow: 1.6 };

/**
 * A point on the car, from the car frame (along +forward, across +right, m) to the world.
 * @param car the car
 * @param along m ahead of the centre
 * @param across m right of the centre
 * @returns world x and y, m
 */
function carPoint(car: SmokeCar, along: number, across: number): [number, number] {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  return [car.x + cosH * along - sinH * across, car.y + sinH * along + cosH * across];
}

/**
 * A point of the car by shares of its length (ahead) and width (right).
 * @param car the car
 * @param shares [along, across]
 * @returns world [x, y]
 */
function partPoint(car: SmokeCar, shares: [number, number]): [number, number] {
  return carPoint(car, car.spec.len * shares[0], car.spec.wid * shares[1]);
}

/**
 * The share of exhaust the air temperature lets show: 1 cold .. EXHAUST_MIN hot.
 * @returns 0..1
 */
function coldShare(): number {
  const share = (HOT_C - WEATHER.tempC) / (HOT_C - COLD_C);
  return Math.max(EXHAUST_MIN, Math.min(1, share));
}

/**
 * A backfire at each pipe: a flash and a few dark puffs.
 * @param puffAt the particle layer's emitter
 * @param car the car
 */
function backfire(puffAt: PuffAt, car: SmokeCar) {
  car.backfires = (car.backfires || 0) + 1;
  const spot = EXHAUST_SPOTS[car.spec.kind || ''] || DEFAULT_SPOT;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  for (const [along, across] of spot.pipes) {
    const [x, y] = carPoint(car, along * car.spec.len, across * car.spec.wid);
    puffAt(x, y, cosH * PIPE_PUSH, sinH * PIPE_PUSH, POP_FLASH, 1);
    puffAt(x, y, 0, 0, POP_CORE, 0);
    for (let i = 0; i < 3; i++) puffAt(x, y, cosH * PIPE_PUSH, sinH * PIPE_PUSH, POP_SMOKE, 1);
  }
}

/**
 * The exhaust's puffs from each pipe, by throttle and air temperature.
 * @param puffAt the particle layer's emitter
 * @param car the car
 * @param wallDt wall-clock frame time, s
 */
function emitExhaust(puffAt: PuffAt, car: SmokeCar, wallDt: number) {
  const spot = EXHAUST_SPOTS[car.spec.kind || ''] || DEFAULT_SPOT;
  const cold = Math.max(coldShare(), car.exhaustFloor ?? 0), throttle = car.throttleUsed || 0;
  car._exDebt = (car._exDebt || 0) + EXHAUST_RATE * cold * (0.3 + throttle) * wallDt;
  if (car._exDebt > 4) car._exDebt = 4;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const pushX = spot.up ? 0 : cosH * PIPE_PUSH, pushY = spot.up ? 0 : sinH * PIPE_PUSH;
  const scale = 0.6 + 0.4 * cold;
  while (car._exDebt >= 1) {
    car._exDebt--;
    for (const [along, across] of spot.pipes) {
      const [x, y] = carPoint(car, along * car.spec.len, across * car.spec.wid);
      puffAt(x, y, pushX + car.vx * 0.3, pushY + car.vy * 0.3, EXHAUST, scale);
    }
  }
}

/**
 * Whether the car may pop on a lift-off: always, or with ?upgradepops only on ENGINE level 8+
 * (the level as the sound reads it: its own levels, else its stock level; none = none).
 * @param car the car
 * @returns true when it may
 */
function canLiftPop(car: SmokeCar): boolean {
  const level = car.levels?.engine ?? stockLevels(car.spec.id ?? '')?.engine ?? 0;
  return level >= POPS_FROM_ENGINE;
}

/**
 * The backfires of this frame: the seizing moment, the heat's power cuts, a lift-off at revs.
 * @param puffAt the particle layer's emitter
 * @param car the car
 * @param wallDt wall-clock frame time, s
 */
function emitBackfires(puffAt: PuffAt, car: SmokeCar, wallDt: number) {
  const throttle = car.throttleUsed || 0, lastThrottle = car._exThr ?? throttle;
  car._exThr = throttle;
  if (car.engSeized) return;
  const lost = 1 - (car.engPowerK ?? 1);
  if (lost > 0 && fxRandom() < FADE_POPS * lost * wallDt) backfire(puffAt, car);
  const revs = (car.rpm || 0) / (car.spec.redline || 1);
  const liftPop = hasLook(car.spec, ',bigpops,') ? BIG_LIFT_POP : LIFT_POP;
  if (!canLiftPop(car)) return;
  if (lastThrottle >= LIFT_FROM && throttle < 0.05 && revs >= LIFT_REVS
      && fxRandom() < liftPop) backfire(puffAt, car);
}

/**
 * DRIVETRAIN's sequential box (level 8+): a pop on each upshift.
 * @param puffAt the particle layer's emitter
 * @param car the car
 */
function emitShiftPops(puffAt: PuffAt, car: SmokeCar) {
  const gear = car.gear ?? 0, lastGear = car._popGear ?? gear;
  car._popGear = gear;
  if (gear > lastGear && lastGear >= 1 && hasLook(car.spec, ',pops,')) backfire(puffAt, car);
}

/**
 * Steam from a cracked radiator while there is water to boil: from the radiator where it is,
 * denser out in the open (physics/leakplaces.ts).
 * @param puffAt the particle layer's emitter over the cars
 * @param car the car
 * @param wallDt wall-clock frame time, s
 */
function emitSteam(puffAt: PuffAt, car: SmokeCar, wallDt: number) {
  const moving = Math.min(1, Math.hypot(car.vx, car.vy) / STEAM_FULL_MPS);
  const carId = car.spec.id || '';
  const exposed = isRadiatorExposed(carId, car.partLost);
  const steamRate = (STEAM_BASE + STEAM_PER_LEAK * (car.engLeak || 0))
    * (STEAM_STILL + (1 - STEAM_STILL) * moving) * (exposed ? STEAM_EXPOSED : 1);
  car._stDebt = Math.min(4, (car._stDebt || 0) + steamRate * wallDt);
  while (car._stDebt >= 1) {
    car._stDebt--;
    const [steamX, steamY] = partPoint(car, radiatorAt(carId, fxRandom() < 0.5 ? 1 : -1));
    puffAt(steamX, steamY, car.vx * 0.4, car.vy * 0.4, STEAM, 0.6);
  }
}

/**
 * The puffs a second of dark smoke: from heat, thinning after a seize (a dead engine's does not
 * thin), and a misfiring engine's.
 * @param car the car
 * @returns puffs a second
 */
function darkSmokeRate(car: SmokeCar): number {
  let rate = SMOKE_RATE * Math.max(0, Math.min(1, ((car.engT || 0) - SMOKE_FROM_C) / SMOKE_SPAN_C));
  if (car.engSeized) {
    rate = car.engDead ? SEIZED_RATE
      : SEIZED_RATE * Math.max(0, 1 - (car._seizeAge || 0) / SEIZED_FADE_S);
  }
  // a QUALITY fault's power loss smokes as it misfires (physics/faults.ts)
  if ((car.faultPowerS || 0) > 0) rate = Math.max(rate, FAULT_SMOKE_SHARE * SMOKE_RATE);
  return rate;
}

/**
 * Steam from a cracked radiator, and dark smoke from a hot or seized engine, over the car.
 * @param puffAt the particle layer's emitter over the cars
 * @param car the car
 * @param wallDt wall-clock frame time, s
 */
function emitNose(puffAt: PuffAt, car: SmokeCar, wallDt: number) {
  const engT = car.engT || 0;
  if ((car.engLeak || 0) > 0 && (car.engWater || 0) > 0 && engT > STEAM_FROM_C)
    emitSteam(puffAt, car, wallDt);
  const rate = darkSmokeRate(car);
  if (rate <= 0) return;
  car._esDebt = Math.min(4, (car._esDebt || 0) + rate * wallDt);
  // (off the engine where it is - physics/leakplaces.ts)
  const [smokeX, smokeY] = partPoint(car, [sumpAt(car.spec.id || ''), 0]);
  const look = car.engDead && (car._seizeAge || 0) < DEAD_GREY_S ? DEAD_SMOKE_GREY : ENGINE_SMOKE;
  while (car._esDebt >= 1) {
    car._esDebt--;
    puffAt(smokeX, smokeY, car.vx * 0.4, car.vy * 0.4, look, 0.6);
  }
}


/**
 * Everything the engine throws out this frame.
 * @param puffAt the particle layer's emitter at road level
 * @param puffOver its emitter over the cars
 * @param car the car
 * @param wallDt wall-clock frame time, s
 */
export function emitEngineSmoke(puffAt: PuffAt, puffOver: PuffAt, car: SmokeCar,
    wallDt: number): void {
  if (car.engT === undefined) return;
  if (car.engSeized && !car._wasSeized) {
    car._seizeAge = 0;
    backfire(puffAt, car);
  }
  car._wasSeized = !!car.engSeized;
  if (car.engSeized) car._seizeAge = (car._seizeAge || 0) + wallDt;
  // (engine off: only what damage throws - steam and smoke - below)
  else if (!car.engineOff) emitExhaust(puffAt, car, wallDt);
  if (!car.engineOff) {
    emitBackfires(puffAt, car, wallDt);
    if (!car.engSeized) emitShiftPops(puffAt, car);
  }
  emitNose(puffOver, car, wallDt);
}
