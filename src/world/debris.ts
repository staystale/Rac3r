// debris.ts - CRASH DEBRIS (car systems C7; mockup approved). Owner: parts come off
// at ~0.3 damage on a corner, likelier the bigger the hit; the car's own look stays (its dents);
// parts STAY all race, capped, the oldest fading out first; glass sparkles and shifts colour
// gently as the view moves.
// PARTS: a hard hit on a corner may knock off that corner's part - a BUMPER (end-on), a WING
// (a corner hit) or a door PANEL (side-on), once per corner until a repair - in the car's paint
// and trim. damage.ts queues it on the car (car.partSpawn); game/sim.ts throws it out of the
// corner as a loose object (the cones system: cars hit and push it, a debris puncture chance by
// kind, physics/punctures.ts). Past LORRY_PART_CAP the oldest fades out over FADE_S and goes.
// GLASS: a hard hit on a car with windows may shatter one: a few wear cells round that corner
// take the cover 'glass' (like the oil and the tyres' water - one cover system; drawn by the GPU
// field, render/glfield.ts, glints moving with the view). It changes no grip; the first tyre
// pass sweeps the cell clean and may puncture that tyre slowly (PASS: world/pass.ts).
import { bitsOf, doorAt, doorsOf, hasNo, isRearWingWelded } from '../carbits.ts';
import { exhaustHangs, knockHanging, ROLL_HANG_SIZE, type HangCar } from './hanging.ts';
import { getCell, wearDirty, WEAR_CELL } from "./wear.ts";
import { PASS } from "./pass.ts";
import { DEBRIS } from "../cones/coneConsts.ts";
import { takeFenceShreds } from "./armcodent.ts";
import { notePart, noteLayer } from '../crashqueue.ts';
import { deckShiftOf } from "./deckwear.ts";
import type { WearCell } from "./types.ts";
import { halfTrackAt } from './wheels.ts';
import { punctureScale } from '../physics/tyrelaw2.ts';

// a corner's hit of PART_HIT+ knocks its part off PART_P_MIN of the time, surely at
// PART_HIT + PART_SPAN; an end-on hit (endW over END_ON) is a bumper, side-on (under SIDE_ON) a
// panel, else a wing
const PART_HIT = 0.3, PART_SPAN = 0.4, PART_P_MIN = 0.35, END_ON = 0.65, SIDE_ON = 0.35;
// a BIG_HIT corner (worse than a part's) throws the car's bits by these chances; the
// engine only from ENGINE_HIT
// (both corners of an end are hit: ~2x these a crash - MEASURED _bittest.mjs)
const BIG_HIT = 0.5, ENGINE_HIT = 0.8, BONNET_P = 0.14, EXHAUST_P = 0.17, REAR_P = 0.12;
const MIRROR_P = 0.12;
// (owner 11-07: "can they have a chance to come off in smaller knocks but keep it low"):
// a corner's hit from SMALL_FROM to PART_HIT knocks its part off at most SMALL_P of the time
const SMALL_FROM = 0.08, SMALL_P = 0.06;
// how long a fade takes, s
const FADE_S = 2.5;
// a lorry's cab and trailer (the Scanyah's, the Volvoh's, the Kamass) shed LORRY_K
// times a car's chances for the same hit - a lorry's size takes the hit's damage down, its mess
// should not - and throw up to LORRY_EXTRA_MAX more pieces of their own panels a hit (a curtain
// section, a skirt, a cab panel), LORRY_EXTRA_PER_AMT a unit of damage; the parts on the ground
// may then reach LORRY_PART_CAP (EST: 2 rigs rolling at once)
const LORRY_IDS = new Set(['scanyah-r450', 'scanyah-trailer', 'volvoh-fh460', 'kamass-4326']);
const LORRY_K = 2.2, LORRY_EXTRA_PER_AMT = 4, LORRY_EXTRA_MAX = 3, LORRY_PART_CAP = 40;
const LORRY_EXTRA_FROM = 0.25;

// the trailer bodies with no curtain and no rear doors: they shed only a mudguard (wing) and the
// under-run bar (bumper); a box keeps its side panels and doors, the curtainsider (no cargo id) all
const BARE_BODIES = /^(tanker|flatbed|haulage|military|transporter)/;

/**
 * A tanker, flatbed, timber, military or transporter trailer has no curtain sections and no rear
 * doors to shed (a tanker's shell is one piece, a deck is open), so those parts never come off it.
 * @param car the car
 * @param kind the part
 * @returns true when this part cannot come off this body
 */
const isMissingPart = (car: DebrisCar, kind: string): boolean =>
  (kind === 'panel' || kind === 'boot') && BARE_BODIES.test(car.spec?.cargo ?? '');

/**
 * How many times a car's debris chances a lorry's are (1 for every other car, or with the switch
 * off).
 * @param car the car
 * @returns the scale
 */
const lorryK = (car: DebrisCar): number =>
  LORRY_IDS.has(String(car.spec?.id || '').split('#')[0]) ? LORRY_K : 1;

/**
 * A lorry's extra pieces for a hit or a roll's impact: its own panels, from its corners.
 * @param car the lorry body
 * @param corner the damage corner hit
 * @param amount the impact's size, 0..1
 * @param rnd the random source
 */
function lorryExtras(car: DebrisCar, corner: number, amount: number, rnd: () => number): void {
  const count = Math.min(LORRY_EXTRA_MAX, Math.floor(amount * LORRY_EXTRA_PER_AMT + rnd()));
  const cab = String(car.spec?.id || '').split('#')[0] !== 'scanyah-trailer';
  for (let piece = 0; piece < count; piece++) {
    (car.partSpawn || (car.partSpawn = [])).push({ corner,
      kind: cab && piece % 2 ? 'wing' : 'panel', extra: true });
  }
}
// a car's parts as bits: a wing or panel per damage corner (1 << corner), and ONE bumper an end
// (a front hit reaches both front corners: one bumper, not two)
const FRONT_BUMPER = 1 << 4, REAR_BUMPER = 1 << 5;
// m/s a part is thrown out sideways from its corner; share of the car's speed it keeps
const THROW_OUT = 3, KEEP_SPEED = 0.7;
// A torn wheel's suspension bits take the hit's momentum - the corner's own velocity
// (the car's yaw included) and an outward kick of THROW_OUT x (1 + SUSP_KICK_GAIN x the hit's
// size) with a spin up to SUSP_SPIN_GAIN x as fast - so they tumble clear, as the loose wheel does
// (measured: at THROW_OUT alone a wishbone stopped 0.6-0.8 m from the body's edge, in line with the
// empty hub, and looked still fitted)
const SUSP_BIT_KINDS = new Set(['wishbone', 'shaft', 'rod', 'strut']);
const SUSP_KICK_GAIN = 2, SUSP_SPIN_GAIN = 2;

/**
 * How hard a thrown part is kicked: 1 for all, but a torn wheel's suspension bit.
 * @param kind the part
 * @param tear the tearing hit's size, 0..1 (none: not from a torn wheel)
 * @returns the outward kick and spin multipliers
 */
function throwKick(kind: string, tear?: number): { out: number; spin: number } {
  const bit = tear !== undefined && SUSP_BIT_KINDS.has(kind);
  return { out: bit ? 1 + SUSP_KICK_GAIN * tear! : 1, spin: bit ? SUSP_SPIN_GAIN : 1 };
}
// a corner's hit of GLASS_HIT+ shatters a window GLASS_P_MIN of the time (more the harder):
// GLASS_CELLS_MIN .. + GLASS_CELLS_MORE cells within GLASS_REACH_M ahead of that corner
const GLASS_HIT = 0.15, GLASS_SPAN = 0.4, GLASS_P_MIN = 0.4;
const GLASS_CELLS_MIN = 3, GLASS_CELLS_MORE = 4, GLASS_REACH_M = 2.5;
// the chance the tyre that sweeps a glass cell is punctured (slowly) - higher than litter's 8 %
const GLASS_PUNCTURE = 0.12;
// a glass puncture is a sudden POP (a burst) GLASS_POP of the time, else the slow leak (owner)
const GLASS_POP = 0.15;
// car kinds with no glass to break: the open-wheel track car, (no other kind)
const NO_GLASS = new Set(['track', 'trailer']);

/** A car as the debris reads it. */
export interface DebrisCar extends Pick<HangCar, 'exhaustHang' | 'bumperHang' | '_exhaustNew'> {
  x?: number; y?: number; vx: number; vy: number; heading: number; crossing?: number;
  spec?: { id?: string; kind?: string; paint?: string; trim?: string; lf?: number; lr?: number;
    trackWidth?: number; trackR?: number; drive?: number; len?: number; cargo?: string };
  // (tear: the size of the hit that threw a suspension piece, 0..1)
  partSpawn?: { corner: number; kind: string; extra?: boolean; tear?: number }[];
  // loose wheels to throw (game/sim.ts; SPARE_CORNER the spare off the rear door)
  wheelSpawn?: number[];
  partsOff?: number;     // a bit per part gone (until a repair): PART_BIT
  // the parts gone, "kind:corner" each joined by "," (render/carparts.ts draws the car without
  // them)
  partLost?: string;
  glassOut?: number;     // a bit per damage corner whose window is gone (until a repair)
  // per corner, the suspension thrown with its wheel (SUSP_* bits; until a repair)
  suspOff?: number[];
  // per corner, the size 0..1 of the hit that tore its wheel off (wheelBits; the frame rail's bend)
  tearSize?: number[];
}
/** A loose part on the ground (a cones.ts object). */
interface PartObject { part?: boolean; fade?: number; fading?: boolean }
/** What this file needs of the loose objects (cones.ts). */
interface LooseObjects {
  list: PartObject[];
  add(extra: object): void;
  cull(keep: (obj: PartObject) => boolean): number;
}

// the parts on the ground, oldest first, and the list they were added to (a reset replaces it)
let parts: PartObject[] = [];
let partsList: unknown = null;


/**
 * A hard hit's share on one corner (damage.ts hardHitCorners): maybe a part off, maybe a window.
 * @param car the car
 * @param corner the damage corner, 0..3
 * @param add the damage the hit added to it
 * @param endW how end-on the hit was, 0..1
 * @param rnd the random source
 */
export function crashDebris(car: DebrisCar, corner: number, add: number, endW: number,
    rnd: () => number): void {
  const lorry = lorryK(car);
  if (lorry > 1) {
    add *= lorry;
    if (add >= LORRY_EXTRA_FROM) lorryExtras(car, corner, add, rnd);
  }
  partOff(car, corner, add, endW, rnd);
  bigParts(car, corner, add, endW, rnd);
  windowOut(car, corner, add, rnd);
}

/**
 * A corner's part may come off: queued on the car (game/sim.ts throws it out).
 * @param car the car
 * @param corner the damage corner
 * @param add the damage the hit added to it
 * @param endW how end-on the hit was, 0..1
 * @param rnd the random source
 */
function partOff(car: DebrisCar, corner: number, add: number, endW: number,
    rnd: () => number) {
  // (a smaller knock now and then - SMALL_FROM up, at most SMALL_P just under PART_HIT)
  if (add < SMALL_FROM) return;
  const kind = endW > END_ON ? 'bumper' : endW < SIDE_ON ? 'panel' : 'wing';
  const bit = kind !== 'bumper' ? 1 << corner : corner < 2 ? FRONT_BUMPER : REAR_BUMPER;
  if ((car.partsOff || 0) & bit || hasNoDoor(car, kind, corner)) return;
  const chance = add < PART_HIT ? SMALL_P * (add - SMALL_FROM) / (PART_HIT - SMALL_FROM)
    : Math.min(1, PART_P_MIN + (add - PART_HIT) / PART_SPAN);
  if (rnd() >= chance) return;
  car.partsOff = (car.partsOff || 0) | bit;
  car.partLost = (car.partLost ? car.partLost + ',' : '') + kind + ':' + corner;
  (car.partSpawn || (car.partSpawn = [])).push({ corner, kind });
}

/**
 * a part asked of a corner where the car has none to throw - a door where it has
 * none (a 2-door's rear), a welded rear wing (it crushes; step 3), bumpers or mirrors it has none
 * of (the Seven; the trophy truck, the TS010).
 * @param car the car
 * @param kind the part
 * @param corner the damage corner
 * @returns no door there
 */
export function hasNoDoor(car: DebrisCar, kind: string, corner: number): boolean {
  const carId = car.spec?.id || '', row = doorsOf(carId);
  if (kind === 'panel') return doorAt(carId, corner) === null;
  // (a towed body's nose has no wings: its wheels are at the back - its mudguards)
  if (kind === 'wing') return corner >= 2 ? isRearWingWelded(carId)
    : !!bitsOf(carId).towed;
  if (kind === 'bumper') return row?.bumper === 'none'
    || (corner < 2 && row?.frontBumper === 'none');
  return kind === 'mirror' && row?.mirrors === 'none';
}

/**
 * a van's rear doors - a pair, each lost on its own side.
 * @param car the car
 * @param kind the part
 * @returns its boot is a pair
 */
const isTwin = (car: DebrisCar, kind: string) => kind === 'boot'
  && (!!doorsOf(car.spec?.id || '')?.twinRear || !!doorsOf(car.spec?.id || '')?.splitTailgate);

/**
 * The part at a car's tail: its bits' boot lid or spoiler, or its own rear lid where
 * its bits have none (the Huracan's engine cover).
 * @param car the car
 * @returns the part's kind, or 'none'
 */
function rearLidKind(car: DebrisCar): string {
  const rear = bitsOf(car.spec?.id || '').rear;
  if (rear !== 'none') return rear;
  return doorsOf(car.spec?.id || '')?.rearLid ? 'boot' : 'none';
}

// the damage "corner" a car's spare wheel is thrown from (game/sim.ts: off the middle of its tail)
export const SPARE_CORNER = 4;
// the chance a hard end-on hit at the back throws a spare wheel off its door
const SPARE_P = 0.25;

/**
 * a hard hit at the back may throw the spare wheel off its rear door (the Defender) -
 * once, as a loose wheel; gone from the sprite ('spare').
 * @param car the car
 * @param rnd the random source
 */
function spareOff(car: DebrisCar, rnd: () => number): void {
  if (!doorsOf(car.spec?.id || '')?.spare) return;
  if ((car.partLost || '').includes('spare') || rnd() >= SPARE_P) return;
  car.partLost = (car.partLost ? car.partLost + ',' : '') + 'spare:2';
  (car.wheelSpawn || (car.wheelSpawn = [])).push(SPARE_CORNER);
}

/**
 * A bad hit at the back: its exhaust, its boot lid or spoiler (or a car's own rear lid), its spare.
 * @param car the car
 * @param off throws a part by its chance
 * @param rnd the random source
 */
function rearParts(car: DebrisCar, off: (kind: string, chance: number) => void,
  rnd: () => number): void {
  off('exhaust', EXHAUST_P);
  const lid = rearLidKind(car);
  if (lid !== 'none') off(lid, REAR_P);
  spareOff(car, rnd);
}

/**
 * a bad hit may throw the car's own BITS (carbits.ts) - each at most once until a
 * repair: end-on at the front its bonnet (BONNET_P from BIG_HIT), at the back its exhaust
 * (EXHAUST_P) and its boot lid or spoiler (REAR_P), from the side a mirror (MIRROR_P from
 * PART_HIT). The engine goes only when the crush reaches it (crushedEngine).
 * @param car the car
 * @param corner the damage corner (0, 1 front)
 * @param add the damage the hit added to it
 * @param endW how end-on the hit was, 0..1
 * @param rnd the random source
 */
function bigParts(car: DebrisCar, corner: number, add: number, endW: number,
    rnd: () => number) {
  if (add < PART_HIT) return;
  const bits = bitsOf(car.spec?.id || ''), front = corner < 2;
  // (what hangs at this end is knocked off - world/hanging.ts)
  knockHanging(car, front);
  const has = (kind: string) => (car.partLost || '').split(',').some((entry) =>
    entry.startsWith(kind));
  const off = (kind: string, chance: number) => {
    if (hasNo(bits, kind) || hasNoDoor(car, kind, corner)
      || has(kind === 'mirror' || isTwin(car, kind) ? kind + ':' + corner
      : kind) || rnd() >= chance) return;
    // (the exhaust may be left hanging instead - world/hanging.ts)
    if (kind === 'exhaust' && exhaustHangs(car, add, rnd)) return;
    car.partLost = (car.partLost ? car.partLost + ',' : '') + kind + ':' + corner;
    (car.partSpawn || (car.partSpawn = [])).push({ corner, kind });
  };
  if (endW < SIDE_ON && front) off('mirror', MIRROR_P);
  if (endW <= END_ON || add < BIG_HIT) return;
  if (front && bits.front === 'bonnet') off('bonnet', BONNET_P);
  if (!front) rearParts(car, off, rnd);
  // (the engine goes only when the crush reaches it - crushedEngine; the draw its old dice made
  // here is still drawn, so a crash's random stream is the one it was)
  if (add >= ENGINE_HIT && front === (bits.engine === 'front') && !hasNo(bits, 'engine')
    && !has('engine')) rnd();
}

/**
 * Whether a part is gone already: an own part (bumper / wing / door) by its bit, the rest by its
 * name - a mirror (and a van's rear door) by its side.
 * @param car the car
 * @param kind the part
 * @param corner its corner
 * @param bit an own part's bit (0: not one)
 * @returns gone already
 */
function isShedAlready(car: DebrisCar, kind: string, corner: number, bit: number): boolean {
  if (bit) return ((car.partsOff || 0) & bit) !== 0;
  const name = kind === 'mirror' || isTwin(car, kind) ? kind + ':' + corner : kind;
  return (car.partLost || '').split(',').some((entry) => entry.startsWith(name));
}

/**
 * one part off by a roll's impact, if still on (a bumper / wing / door by its bit, the
 * rest by its name - a mirror by its side).
 * @param car the car
 * @param kind the part
 * @param corner its corner
 * @param chance the chance
 */
function shedOnRoll(car: DebrisCar, kind: string, corner: number, chance: number): void {
  const own = ['bumper', 'wing', 'panel'].includes(kind);
  const bit = !own ? 0 : kind !== 'bumper' ? 1 << corner : corner < 2 ? FRONT_BUMPER : REAR_BUMPER;
  if (isShedAlready(car, kind, corner, bit) || Math.random() >= chance) return;
  if (kind === 'exhaust' && exhaustHangs(car, ROLL_HANG_SIZE, Math.random)) return;
  if (own) car.partsOff = (car.partsOff || 0) | bit;
  car.partLost = (car.partLost ? car.partLost + ',' : '') + kind + ':' + corner;
  (car.partSpawn || (car.partSpawn = [])).push({ corner, kind });
}

/**
 * a closed car ON ITS ROOF: its boot lid or spoiler (a van's two rear doors), the mirrors, the
 * bonnet, the exhaust.
 * @param car the car
 * @param shed sheds a part by its chance
 */
function roofParts(car: DebrisCar, shed: (part: string, corner: number, chance: number) => void) {
  const bits = bitsOf(car.spec?.id || '');
  const lid = rearLidKind(car);
  if (lid !== 'none') shed(lid, 2, 0.5);
  if (isTwin(car, lid)) shed(lid, 3, 0.5);
  shed('mirror', 0, 0.5); shed('mirror', 1, 0.5);
  if (bits.front === 'bonnet') shed('bonnet', 0, 0.3);
  shed('exhaust', 2, 0.2);
}

/**
 * an OPEN car rolling breaks up (owner 11-08: "f1 like cars should absolutely shed parts and break
 * if rolling"): its wings (its 'bumpers', render/carparts.ts) and sidepods ('panels') - its wheels
 * too (physics/openwheel.ts rollRipWheels).
 * @param shed sheds a part by its chance
 * @param kind 'side', 'roof' or 'wheels'
 * @param front the front corner on the side it hit
 * @param rear the rear corner
 */
function openRollParts(shed: (part: string, corner: number, chance: number) => void, kind: string,
  front: number, rear: number) {
  if (kind === 'side') {
    shed('panel', front, 0.6); shed('panel', rear, 0.5); shed('bumper', 0, 0.35);
  } else if (kind === 'roof') {
    shed('bumper', 2, 0.7); shed('bumper', 0, 0.6);
  } else {
    shed('bumper', 0, 0.4); shed('bumper', 2, 0.3);
  }
}

/**
 * a ROLL is a hectic crash (owner 11-07: "maybe rolling increases the chance for all
 * parts") - each time the body meets the ground (damage.ts hitRoll) it may shed what that face
 * carries, the car's own bits (carbits.ts): ON A SIDE that side's mirror, door and wings, the
 * spoiler; ON THE ROOF the spoiler / boot lid, the mirrors, the bonnet, the exhaust; BACK ON ITS
 * WHEELS the bumpers, the exhaust, rarely the engine. The harder the impact the likelier (scale).
 * @param car the car
 * @param kind 'side', 'roof' or 'wheels'
 * @param side +1 = +y, -1 = -y (a side impact)
 * @param scale the impact's share, 0..1
 */
export function rollParts(car: DebrisCar, kind: string, side: number, scale: number): void {
  if (lorryK(car) > 1) {
    scale = Math.min(1, scale * lorryK(car));
    lorryExtras(car, side > 0 ? 1 : 0, scale, Math.random);
  }
  const bits = bitsOf(car.spec?.id || ''), front = side > 0 ? 1 : 0, rear = side > 0 ? 3 : 2;
  const shed = (part: string, corner: number, chance: number) => {
    if (!hasNo(bits, part) && !hasNoDoor(car, part, corner))
      shedOnRoll(car, part, corner, chance * scale);
  };
  if (car.spec?.kind === 'track') {
    openRollParts(shed, kind, front, rear);
    return;
  }
  if (kind === 'side') {
    // (owner 11-08: "cars should maybe have a high damage from rolling and then also shed more
    // parts / have a higher chance" - about twice the chances of 11-07)
    shed('mirror', front, 0.6); shed('panel', front, 0.45); shed('panel', rear, 0.4);
    shed('wing', front, 0.4); shed('wing', rear, 0.4);
    if (bits.rear === 'spoiler') shed('spoiler', 2, 0.3);
  } else if (kind === 'roof') roofParts(car, shed);
  else {
    shed('bumper', 0, 0.3); shed('bumper', 2, 0.3); shed('exhaust', 2, 0.3);
    shed('engine', bits.engine === 'front' ? 0 : 2, 0.05);
  }
}

// (owner 11-16: "they should all emit true to the amount knocked off the car"): a
// wheel torn off ALWAYS takes its hub, and its suspension by how hard the hit was - no dice. Each
// piece thrown is gone from the car (SUSP_* bits in car.suspOff, render/cars.ts draws what stays,
// snapped); a driven wheel always takes its drive shaft's outer end.
export const SUSP_STRUT = 1, SUSP_WISHBONE = 2, SUSP_SHAFT = 4;
// m in from the car's side where a closed car's arms meet the chassis: its SUBFRAME (owner 11-16:
// "cars should have a sub frame too like real life or the wishbones attach to nothing")
export const SUBFRAME_M = 0.6;
// a wheel torn off (owner 11-16: "the hub is still attached"): its hub went with it; what stayed is
// SNAPPED - the arms (and a driven wheel's inner shaft) end this share of the way out from the
// subframe to where the hub was, shorter when the wishbone went too (render/carcorners.ts draws
// it; it is what DRAGS on the road, dragReach)
export const SNAP_SHARE = 0.6, SNAP_SHARE_NO_WISHBONE = 0.3;
// (owner: "more drag, more pull"): the pull of a corner dragging its snapped arm, and of
// one dragging its subframe (the wishbone gone too), against the toe a lost wheel gave (damage.ts
// TOE_OFF) - the owner's numbers
export const DRAG_PULL_ARM = 0.7, DRAG_PULL_SUBFRAME = 1.4;
// a FRONT wheel torn off takes its TRACK ROD - the steering's part at that corner
// (owner 11-16: rolling throws "steering and suspension parts")
export const SUSP_ROD = 8;
// the tearing hit's size, 0..1 (damage.ts: (add - WHEEL_HIT) / WHEEL_HIT), from which it takes the
// STRUT, and from which the WISHBONE too (a closed car); an open car always its wishbone, from
// OPEN_SECOND a second
export const WISHBONE_FROM = 0.65;
const STRUT_FROM = 0.3, OPEN_SECOND = 0.5;

/**
 * How far out from the car's middle line a torn-off wheel's corner touches the road, m:
 * the snapped arm's end, or with the wishbone gone the subframe's (as render/carcorners.ts draws
 * them).
 * @param car the car (its spec and suspOff)
 * @param corner the damage corner
 * @returns m from the middle line
 */
export function dragReach(car: { spec: { wid?: number; trackWidth?: number; trackR?: number };
  suspOff?: number[] }, corner: number): number {
  const hub = halfTrackAt(car.spec, corner >= 2);
  const inner = (car.spec.wid ?? 1.8) / 2 - SUBFRAME_M;
  const share = (car.suspOff?.[corner] ?? 0) & SUSP_WISHBONE ? SNAP_SHARE_NO_WISHBONE : SNAP_SHARE;
  return inner + (hub - inner) * share;
}

/**
 * The pull of a corner whose wheel was torn off, by what drags.
 * @param car the car (its suspOff)
 * @param corner the damage corner
 * @returns the multiplier on the lost wheel's toe
 */
export function dragPull(car: { suspOff?: number[] }, corner: number): number {
  return (car.suspOff?.[corner] ?? 0) & SUSP_WISHBONE ? DRAG_PULL_SUBFRAME : DRAG_PULL_ARM;
}

/**
 * a wheel torn off takes its suspension with it - an open car's WISHBONES, a closed car's STRUT
 * and maybe its lower arm, a driven wheel its DRIVE SHAFT (damage.ts, physics/openwheel.ts): by
 * the hit's size, recorded (car.suspOff), never rolled.
 * @param car the car
 * @param corner the wheel's corner
 * @param size the tearing hit's size, 0..1
 */
export function wheelBits(car: Pick<DebrisCar, 'spec' | 'partSpawn' | 'suspOff' | 'tearSize'>,
  corner: number,
  size = 0.5): void {
  const open = car.spec?.kind === 'track';
  const spawn = (kind: string) => (car.partSpawn || (car.partSpawn = [])).push({ corner, kind,
    tear: size });
  // (a towed body: no wheels at its nose, and its axles neither driven nor steered - a torn wheel
  // takes its trailing arm and its shock absorber, the wishbone's and strut's pictures)
  const towed = !!bitsOf(car.spec?.id || '').towed;
  if (towed && corner < 2) return;
  // (recorded, never rolled: the frame rail's bend, render/carcorners.ts railBendRad)
  (car.tearSize || (car.tearSize = [0, 0, 0, 0]))[corner] = size;
  // a DRIVEN wheel's drive shaft may come with it (owner 11-07: "can drive shafts also be an
  // object that can come out")
  const driven = !towed && isDrivenCorner(car.spec?.drive, corner);
  const inboard = !!bitsOf(car.spec?.id || '').inboardSprings;
  suspensionOff(car, corner, { open, driven, size, inboard }, spawn);
}

// (owner 11-16: "if the car crumples so much the engine is exposed and the bumpers are
// pushed past it the engine should eject"): an end crushed this deep (its corners' mean end
// crush, 0..1) has reached its engine - the bumper pushed back past the engine's front - and
// throws it, no dice. Measured on the drawing (render/cardamage.ts endCrushPx, 0.26 of the length
// at 1): a front engine's front sits ~0.12 of the length in from the nose, so ~0.5; a rear
// engine's back ~0.1 in from the tail (0.22 a length at 1), ~0.45; a mid engine, behind the cabin,
// ~0.8 at the rear
// - and only once the engine is EXPOSED (its bonnet / lid off): the 0.5 / 0.45 of the drawing threw
// it at 25 m/s through a closed bonnet. Deep: the bumper well past the engine's front
const ENGINE_REACHED: Record<string, number> = { front: 0.75, rear: 0.7, mid: 0.95 };
// an end crushed this far has crumpled its bonnet / lid away from the bay: the engine is exposed
const CRUSHED_OPEN = 0.9;

/**
 * An end crushed past its engine throws the engine (once, until a repair).
 * @param car the car
 * @param crushEnds each corner's end crush, 0..1 (damage.ts crushL)
 */
export function crushedEngine(car: DebrisCar, crushEnds: number[]): void {
  const bits = bitsOf(car.spec?.id || ''), lost = car.partLost || '';
  if (hasNo(bits, 'engine') || lost.includes('engine')) return;
  const front = bits.engine === 'front';
  const crush = front ? (crushEnds[0] + crushEnds[1]) / 2 : (crushEnds[2] + crushEnds[3]) / 2;
  const exposed = lost.includes(front ? 'bonnet' : bits.rear) || crush >= CRUSHED_OPEN;
  if (crush < ENGINE_REACHED[bits.engine] || !exposed) return;
  const corner = front ? 0 : 2;
  car.partLost = (car.partLost ? car.partLost + ',' : '') + 'engine:' + corner;
  (car.partSpawn || (car.partSpawn = [])).push({ corner, kind: 'engine' });
}

/**
 * Whether a corner's wheel is driven.
 * @param drive the car's drive split (0 rear .. 1 front; none = rear)
 * @param corner the damage corner (0, 1 front)
 * @returns driven
 */
function isDrivenCorner(drive = 0, corner: number): boolean {
  return corner < 2 ? drive > 0 : drive < 1;
}

/**
 * what a torn-off wheel takes, by the hit's size (no dice), each piece recorded as gone
 * from the car (car.suspOff, SUSP_* bits) and thrown.
 * @param car the car
 * @param corner the wheel's corner
 * @param wheel an open car's, a driven wheel, the tearing hit's size 0..1
 * @param spawn throws a part of that kind
 */
function suspensionOff(car: Pick<DebrisCar, 'suspOff'>, corner: number,
  wheel: { open: boolean; driven: boolean; size: number; inboard: boolean },
  spawn: (kind: string) => void) {
  const gone = (bit: number, kind: string) => {
    spawn(kind);
    const off = car.suspOff || (car.suspOff = [0, 0, 0, 0]);
    off[corner] |= bit;
  };
  if (wheel.driven) gone(SUSP_SHAFT, 'shaft');
  if (corner < 2) gone(SUSP_ROD, 'rod');
  if (wheel.open) {
    gone(SUSP_WISHBONE, 'wishbone');
    if (wheel.size >= OPEN_SECOND) spawn('wishbone');
    return;
  }
  // (inboard springs: the strut goes only with the wishbone, the top tier)
  if (wheel.size >= (wheel.inboard ? WISHBONE_FROM : STRUT_FROM)) gone(SUSP_STRUT, 'strut');
  if (wheel.size >= WISHBONE_FROM) gone(SUSP_WISHBONE, 'wishbone');
}

/**
 * A corner's window may break: glass on the road round it.
 * @param car the car
 * @param corner the damage corner
 * @param add the damage the hit added to it
 * @param rnd the random source
 */
function windowOut(car: DebrisCar, corner: number, add: number, rnd: () => number) {
  const bit = 1 << corner;
  if (add < GLASS_HIT || (car.glassOut || 0) & bit || NO_GLASS.has(car.spec?.kind || '')) return;
  if (rnd() >= Math.min(1, GLASS_P_MIN + (add - GLASS_HIT) / GLASS_SPAN)) return;
  car.glassOut = (car.glassOut || 0) | bit;
  shatterGlass(car, corner, rnd);
  // (the glass of the window breaking, by the size of the hit that broke it)
  noteLayer({ at: car as unknown as { x: number; y: number }, material: 'glass',
    size: 3 + 11 * Math.min(1, (add - GLASS_HIT) / GLASS_SPAN) });
}

/**
 * Where a damage corner of the car is now, m.
 * @param car the car
 * @param corner the damage corner (0 front -y, 1 front +y, 2 rear -y, 3 rear +y)
 * @returns world x, y and the side (+1 / -1)
 */
function cornerAt(car: DebrisCar, corner: number,
  kind = ''): { x: number; y: number; side: number } {
  const spec = car.spec || {}, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const along = towedPartAlong(car, corner, kind)
    ?? (corner < 2 ? spec.lf ?? 1.2 : -(spec.lr ?? 1.2));
  const side = corner % 2 ? 1 : -1, across = side * halfTrackAt(spec, corner >= 2);
  return { x: (car.x || 0) + cosH * along - sinH * across,
    y: (car.y || 0) + sinH * along + cosH * across, side };
}

/**
 * Where along a TOWED body (the trailer) a part comes off, m from its middle: its rear doors and
 * under-run bar at its tail, a curtain section at its own span's middle; else none (a car's
 * corner, or the trailer's axle group for a mudguard). Its corners' lf / lr are its kingpin and
 * its axle group, metres from its ends.
 * @param car the car
 * @param corner the damage corner
 * @param kind the part
 * @returns m along (+ ahead), or null
 */
function towedPartAlong(car: DebrisCar, corner: number, kind: string): number | null {
  const carId = car.spec?.id || '', len = car.spec?.len || 0;
  if (!bitsOf(carId).towed || !len) return null;
  if (kind === 'bumper' || kind === 'boot') return corner < 2 ? len / 2 : -len / 2;
  const door = kind === 'panel' ? doorAt(carId, corner) : null;
  return door ? ((door[0] + door[1]) / 2 - 0.5) * len : null;
}

/**
 * A window breaks: glass on a few wear cells round that corner, thrown the way the car went.
 * @param car the car
 * @param corner the damage corner
 * @param rnd the random source
 */
function shatterGlass(car: DebrisCar, corner: number, rnd: () => number) {
  const spot = cornerAt(car, corner);
  const speed = Math.hypot(car.vx, car.vy);
  const aimX = speed > 1 ? car.vx / speed : Math.cos(car.heading);
  const aimY = speed > 1 ? car.vy / speed : Math.sin(car.heading);
  // (a car with more glass - the bus's two decks - throws more of it, further: its cells by its
  // glass, its reach by the root of it, the same glass to the square metre)
  const glass = doorsOf(car.spec?.id || '')?.glass
    || bitsOf(car.spec?.id || '').glass || 1, reach = GLASS_REACH_M * Math.sqrt(glass);
  const count = Math.round((GLASS_CELLS_MIN + Math.floor(rnd() * (GLASS_CELLS_MORE + 1))) * glass);
  for (let i = 0; i < count; i++) {
    const ahead = rnd() * reach, spread = (rnd() - 0.5) * reach;
    // (on a bridge or in a tunnel, its own ground: world/deckwear.ts)
    glassCell(spot.x + deckShiftOf(car) + aimX * ahead - aimY * spread,
      spot.y + aimY * ahead + aimX * spread);
  }
}

/**
 * Glass lands at a point: bare ground in that wear cell takes it (covered ground keeps its cover).
 * @param x world x, m
 * @param y world y, m
 */
function glassCell(x: number, y: number) {
  const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
  if (!cell || cell.fixed || cell.cover) return;
  cell.cover = 'glass';
  cell.standing = false;
  cell.current = 'glass';
  wearDirty.push(cell);
}

/**
 * A tyre's pass over glass (wear.ts passCell): it sweeps the cell clean and may puncture.
 * @param cell the glass cell
 */
export function passGlassCell(cell: WearCell): void {
  cell.cover = null;
  cell.current = cell.base;
  wearDirty.push(cell);
  const car = PASS.car;
  const chance = GLASS_PUNCTURE * punctureScale(car);
  if (car && PASS.tyre >= 0 && !((car.burstTyre ?? -1) >= 0) && Math.random() < chance) {
    car.burstTyre = PASS.tyre;
    car.burstSlow = Math.random() >= GLASS_POP;
  }
}

/**
 * What a thrown part looks like: its car and which part - render/carparts.ts cuts it from that
 * car's own sprite (owner 11-07: "make sure any emitted bumper or wheel is correct"; "the
 * emitted part ... doesn't match what's on the car"). Drawing only: the part's mass and size in
 * the sim are its kind's.
 * @param car the car
 * @param corner the damage corner (0, 1 front)
 * @param kind the part (bumper / wing / panel)
 * @returns the look fields, or none
 */
function partLook(car: DebrisCar, corner: number, kind: string) {
  return car.spec ? { carSpec: car.spec, cutKind: kind, cutCorner: corner } : {};
}

// the chance a car meeting a thrown part DRIVES OVER it (dragging it a little) rather than into
// it, rolled afresh each time a car meets it (cones/coneCar.ts; owner 11-08: "a chance of being
// driven into / driven over ... not a guarantee either way"), for the hatch's ground clearance (a
// lower car hits more, a higher one clears more: cones/coneCar.ts rollsOver), by kind: a scrap
// of mesh always, a mirror mostly, a panel / door, wing, bumper or wishbone more often than not,
// a bonnet, boot lid, spoiler, exhaust, strut or shaft half the time, a fence post less; an
// engine block (and a wheel, thrown as a tyre) never
const DRIVE_OVER_CHANCE: Record<string, number> = { mesh: 1, mirror: 0.7, panel: 0.6, wing: 0.6,
  bumper: 0.6, wishbone: 0.6, bonnet: 0.5, boot: 0.5, spoiler: 0.5, exhaust: 0.5, strut: 0.5,
  shaft: 0.5, rod: 0.5, fencepost: 0.4, engine: 0 };

/**
 * The parts the cars in play knocked off this step are thrown out of their corners as loose
 * objects (game/sim.ts, after the wheels torn off).
 * @param cars the cars in play
 * @param loose the loose objects (cones.ts)
 */
export function throwParts(cars: DebrisCar[], loose: LooseObjects): void {
  if (partsList !== loose.list) {
    parts = loose.list.filter((obj) => obj.part);
    partsList = loose.list;
  }
  // a torn catch fence's shreds (world/armcodent.ts)
  for (const bit of takeFenceShreds()) {
    const table = DEBRIS[bit.kind as keyof typeof DEBRIS];
    loose.add({ ...bit, mode: bit.kind, part: true, mass: table.mass, r: table.r, fade: 1,
      overChance: DRIVE_OVER_CHANCE[bit.kind] ?? 0 });
    parts.push(loose.list[loose.list.length - 1]);
    noteThrown(loose);
  }
  for (const car of cars) {
    while (car.partSpawn && car.partSpawn.length) {
      const { corner, kind, extra, tear } = car.partSpawn.shift()!;
      if (isMissingPart(car, kind)) continue;
      // (an extra piece goes its own way: the Math.random draw only for those)
      const jitter = extra ? 0.4 + Math.random() * 1.6 : 1;
      const spot = cornerAt(car, corner, kind), table = DEBRIS[kind as keyof typeof DEBRIS];
      const kick = throwKick(kind, tear);
      const outX = -Math.sin(car.heading) * spot.side * THROW_OUT * kick.out;
      const outY = Math.cos(car.heading) * spot.side * THROW_OUT * kick.out;
      loose.add({ kind, mode: kind, part: true, mass: table.mass, r: table.r, x: spot.x,
        y: spot.y, overChance: DRIVE_OVER_CHANCE[kind] ?? 0,
        vx: car.vx * KEEP_SPEED + outX * jitter, vy: car.vy * KEEP_SPEED + outY * jitter,
        ang: car.heading, spin: (Math.random() - 0.5) * 8 * kick.spin, col: car.spec?.paint,
        trim: car.spec?.trim, fade: 1,
        ...partLook(car, corner, kind), ...(tear === undefined ? {} : { tear }) });
      parts.push(loose.list[loose.list.length - 1]);
      noteThrown(loose);
    }
  }
  for (let i = 0; i < parts.length - LORRY_PART_CAP; i++) parts[i].fading = true;
}

/**
 * The fading parts fade a step; the faded ones leave the loose objects (game/sim.ts).
 * @param loose the loose objects (cones.ts)
 * @param dt the step, s
 */
export function stepParts(loose: LooseObjects, dt: number): void {
  if (!parts.length) return;
  let gone = false;
  for (const obj of parts) {
    if (!obj.fading) continue;
    obj.fade = Math.max(0, (obj.fade ?? 1) - dt / FADE_S);
    if (obj.fade === 0) gone = true;
  }
  if (!gone) return;
  parts = parts.filter((obj) => obj.fade !== 0);
  loose.cull((obj) => !obj.part || obj.fade !== 0);
  partsList = loose.list;
}

/**
 * A thrown thing that counts among the parts on the ground (its cap, its fade).
 * @param loose the loose objects
 * @param object the thing just added to them
 */
export function adoptPart(loose: LooseObjects, object: PartObject): void {
  if (partsList !== loose.list) {
    parts = loose.list.filter((obj) => obj.part);
    partsList = loose.list;
  }
  parts.push(object);
  noteThrown(loose);
}

/**
 * The part just added to the loose objects sounds as it comes off (crashqueue.ts).
 * @param loose the loose objects (cones.ts)
 */
function noteThrown(loose: LooseObjects): void {
  notePart(loose.list[loose.list.length - 1] as unknown as { x: number; y: number; kind: string },
    'off');
}
