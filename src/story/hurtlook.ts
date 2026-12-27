// story/hurtlook.ts - HOW A CAR THAT OWES REPAIRS LOOKS (?damagelook): the smallest record of the
// damage a race did, kept on the owned car beside what it owes, so your home and your garage show
// that damage and the same damage every time. It is what the race's own drawing reads
// (render/types.ts RenderCar) and nothing else: no engine, no leaks, no loose parts. A car locked
// before there was a record gets a look made from its hurt parts and its sum, fixed by its id.
// No DOM: node tests it (tools/storysavecheck.mjs).
import { hash2d } from '../core/random.ts';
import { stockPartCost } from './repairbill.ts';
import type { OwnedCar } from './save.ts';

/** A car's standing damage, by damage corner (0 front -y, 1 front +y, 2 rear -y, 3 rear +y). */
export interface HurtLook {
  dmg: number[]; crushL: number[]; crushS: number[]; roofDmg: number;
  wheelOff: boolean[];
  lampDead: boolean[];
  suspOff: number[];     // the suspension gone with a wheel (world/debris.ts SUSP_* bits)
  tearSize: number[];    // the size of the hit that tore a wheel off, 0..1
  tyreP: number[];       // the tyres' air, 1 full .. 0 flat
  onRim: boolean[];
  partLost: string;      // the parts gone, "kind:corner" each joined by ","
}

/** The damage fields of a car in a race (damage.ts, physics/lampsim.ts). */
export type LookRead = Partial<Omit<HurtLook, 'lampDead'>> & { lampSim?: { dead: boolean[] } };

const CORNERS = [0, 1, 2, 3];
// each share is one base 36 digit
const STEPS = 35;
// a part's letter in the record; a hanging piece that has dropped off ("drop:bumper:0") is its
// part's letter after DROPPED; the most parts a record holds
const LETTERS: Record<string, string> = { bumper: 'b', wing: 'w', panel: 'p', bonnet: 'n',
  boot: 't', spoiler: 's', mirror: 'm', engine: 'e', exhaust: 'h', spare: 'r' };
const DROPPED = 'x', MOST_PARTS = 20;
// the record: 13 shares (damage, end crush, side crush, roof), the wheels gone, the lamps dead, the
// suspension gone, the tears, the air (a digit; r on the rim), then the parts
const RECORD = /^[0-9a-z]{13}[0-9a-f]{6}[0-9a-z]{4}[0-9r]{4}(?:x?[bwpntsmehr][0-4]){0,20}$/;
// THE LEAST THAT SHOWS: a crush under these (end-on, side-on) is about a pixel on the sprite; a car
// that owes repairs shows at least one dent of these sizes (end-on, side-on, its corner's damage)
const SEEN_END = 0.1, SEEN_SIDE = 0.18, SEEN_ROOF = 0.1;
const LIGHT_END = 0.15, LIGHT_SIDE = 0.28, LIGHT_DAMAGE = 0.12;
// the summed hurt (0-4) that counts as damage (story/repairbill.ts)
const HURT_SHOWS = 0.01;

/** @returns a share as one digit */
const digitOf = (share: number): string =>
  Math.round(Math.min(1, Math.max(0, share || 0)) * STEPS).toString(36);
/** @returns the share a digit stands for */
const shareOf = (digit: string): number => parseInt(digit, 36) / STEPS;
/** @returns four yes / no values as one hex digit */
const flagsOf = (flags: boolean[]): string =>
  CORNERS.reduce((sum, corner) => sum + (flags[corner] ? 1 << corner : 0), 0).toString(16);
/** @returns the four yes / no values of a hex digit */
const fromFlags = (digit: string): boolean[] =>
  CORNERS.map((corner) => (parseInt(digit, 16) & (1 << corner)) !== 0);

/**
 * The look of a car in a race now.
 * @param car the car's damage fields
 * @returns its standing damage (copied)
 */
export function lookOf(car: LookRead): HurtLook {
  const shares = (from?: number[], none = 0) => CORNERS.map((corner) => from?.[corner] ?? none);
  const flags = (from?: boolean[]) => CORNERS.map((corner) => !!from?.[corner]);
  return { dmg: shares(car.dmg), crushL: shares(car.crushL), crushS: shares(car.crushS),
    roofDmg: car.roofDmg ?? 0, wheelOff: flags(car.wheelOff), lampDead: flags(car.lampSim?.dead),
    suspOff: shares(car.suspOff), tearSize: shares(car.tearSize), tyreP: shares(car.tyreP, 1),
    onRim: flags(car.onRim), partLost: car.partLost ?? '' };
}

/**
 * The worse of two looks, corner by corner, with the parts either has lost: a RESET mends the car
 * but its bill still counts, so a run's look is the worst of each corner over the run.
 * @param first one look, or null
 * @param second another
 * @returns the two together
 */
export function worseLook(first: HurtLook | null, second: HurtLook): HurtLook {
  if (!first) return second;
  const most = (one: number[], two: number[]) =>
    CORNERS.map((corner) => Math.max(one[corner], two[corner]));
  const either = (one: boolean[], two: boolean[]) =>
    CORNERS.map((corner) => one[corner] || two[corner]);
  const parts = [...first.partLost.split(','), ...second.partLost.split(',')].filter(Boolean);
  return { dmg: most(first.dmg, second.dmg), crushL: most(first.crushL, second.crushL),
    crushS: most(first.crushS, second.crushS), roofDmg: Math.max(first.roofDmg, second.roofDmg),
    wheelOff: either(first.wheelOff, second.wheelOff),
    lampDead: either(first.lampDead, second.lampDead),
    suspOff: CORNERS.map((corner) => first.suspOff[corner] | second.suspOff[corner]),
    tearSize: most(first.tearSize, second.tearSize),
    tyreP: CORNERS.map((corner) => Math.min(first.tyreP[corner], second.tyreP[corner])),
    onRim: either(first.onRim, second.onRim), partLost: [...new Set(parts)].join(',') };
}

/**
 * The lost parts as letters.
 * @param partLost "kind:corner" each, joined by ","
 * @returns a letter and a corner each (a kind it does not know is left out)
 */
const partLetters = (partLost: string): string => partLost.split(',').map((entry) => {
  const words = entry.split(':'), isDropped = words[0] === 'drop';
  const [kind, corner] = isDropped ? words.slice(1) : words;
  return LETTERS[kind] ? (isDropped ? DROPPED : '') + LETTERS[kind] + corner : '';
}).filter(Boolean).slice(0, MOST_PARTS).join('');

/**
 * The lost parts from their letters.
 * @param letters the record's end
 * @returns "kind:corner" each, joined by ","
 */
const partsFrom = (letters: string): string => (letters.match(/x?[a-z]\d/g) ?? []).map((mark) => {
  const isDropped = mark.startsWith(DROPPED), [letter, corner] = isDropped ? mark.slice(1) : mark;
  const kind = Object.keys(LETTERS).find((each) => LETTERS[each] === letter);
  return (isDropped ? 'drop:' : '') + kind + ':' + corner;
}).join(',');

/**
 * A look as the save keeps it.
 * @param look the look
 * @returns the record, 27 characters and 2 a part
 */
export function packLook(look: HurtLook): string {
  const shares = [...look.dmg, ...look.crushL, ...look.crushS, look.roofDmg].map(digitOf).join('');
  const air = CORNERS.map((corner) =>
    (look.onRim[corner] ? 'r' : Math.round(look.tyreP[corner] * 9))).join('');
  return shares + flagsOf(look.wheelOff) + flagsOf(look.lampDead)
    + look.suspOff.map((bits) => (bits & 15).toString(16)).join('')
    + look.tearSize.map(digitOf).join('') + air + partLetters(look.partLost);
}

/**
 * A look from the save's record.
 * @param record the record
 * @returns the look, or null when it is not one
 */
export function unpackLook(record: string | undefined): HurtLook | null {
  if (!record || !RECORD.test(record)) return null;
  const shares = [...record.slice(0, 13)].map(shareOf), air = [...record.slice(23, 27)];
  return { dmg: shares.slice(0, 4), crushL: shares.slice(4, 8), crushS: shares.slice(8, 12),
    roofDmg: shares[12], wheelOff: fromFlags(record[13]), lampDead: fromFlags(record[14]),
    suspOff: [...record.slice(15, 19)].map((digit) => parseInt(digit, 16)),
    tearSize: [...record.slice(19, 23)].map(shareOf),
    tyreP: air.map((digit) => (digit === 'r' ? 0 : Number(digit) / 9)),
    onRim: air.map((digit) => digit === 'r'), partLost: partsFrom(record.slice(27)) };
}

/**
 * The record as a field of a car read from anything: nothing unless it is a whole record.
 * @param value the parsed value
 * @returns the field
 */
export const dentsField = (value: unknown): { dents?: string } =>
  (typeof value === 'string' && RECORD.test(value) ? { dents: value } : {});

/**
 * The look of a car locked before there was a record: one end hit, one side of it harder, as big as
 * its hurt body says (or, with no hurt parts kept, its sum against a wrecked car's), its wheels
 * and parts gone by the hurt suspension and trim. Fixed by the car's id.
 * @param car the owned car
 * @returns the look
 */
function madeUpLook(car: OwnedCar): HurtLook {
  const seed = [...car.id + car.carId].reduce((sum, letter) => (sum * 31
    + letter.charCodeAt(0)) >>> 0, 7);
  const roll = hash2d(seed), hurt = car.hurt?.length ? car.hurt : null;
  const size = hurt ? Math.max(hurt[1] ?? 0, (hurt[0] ?? 0) / 2)
    : Math.min(1, (car.owed ?? 0) / (4 * stockPartCost(car.carId)));
  const front = roll(1, 1) < 0.7 ? 0 : 2, worst = front + (roll(2, 1) < 0.5 ? 0 : 1);
  const beside = worst ^ 1, behind = (worst + 2) % 4, look = lookOf({});
  const share = 0.25 + 0.65 * size;
  look.dmg[worst] = share;
  look.crushL[worst] = share * 0.8;
  look.crushS[worst] = share * 0.5;
  look.dmg[beside] = look.crushL[beside] = share * 0.5;
  look.dmg[behind] = look.crushS[behind] = share * 0.35 * size;
  // (the corners in the order they were hurt)
  const order = [worst, beside, behind, behind ^ 1];
  const wheels = Math.round((hurt?.[2] ?? 0) * 4), parts = Math.round((hurt?.[3] ?? 0) * 8);
  for (const corner of order.slice(0, wheels)) {
    look.wheelOff[corner] = true;
    look.dmg[corner] = Math.max(look.dmg[corner], 0.85);
    look.tearSize[corner] = 0.5;
  }
  look.partLost = ['bumper:' + front, 'wing:' + worst, 'panel:' + worst, 'wing:' + beside,
    'bumper:' + (2 - front), 'panel:' + behind].slice(0, parts).join(',');
  return look;
}

/** @returns whether a look can be seen on the car */
const canBeSeen = (look: HurtLook): boolean => look.crushL.some((share) => share >= SEEN_END)
  || look.crushS.some((share) => share >= SEEN_SIDE) || look.roofDmg >= SEEN_ROOF
  || look.wheelOff.some(Boolean) || look.onRim.some(Boolean) || look.partLost !== '';

/**
 * The look with one light dent where it is hurt most, when it is too small to see (a scrape, or
 * only the engine): a car that owes repairs never looks new.
 * @param look the look, changed in place
 * @returns the look
 */
function withLightDent(look: HurtLook): HurtLook {
  if (canBeSeen(look)) return look;
  const corner = look.dmg.indexOf(Math.max(...look.dmg));
  if (look.crushS[corner] > look.crushL[corner]) look.crushS[corner] = LIGHT_SIDE;
  else look.crushL[corner] = LIGHT_END;
  look.dmg[corner] = Math.max(look.dmg[corner], LIGHT_DAMAGE);
  return look;
}

/**
 * How one of your cars looks: the damage it owes the repairs of.
 * @param car the owned car
 * @returns its look, or null (it owes nothing, or only fines: it is whole)
 */
export function lookOfOwned(car: OwnedCar | undefined): HurtLook | null {
  if (!car || !(car.owed && car.owed > 0)) return null;
  const isHurt = !car.hurt?.length || car.hurt.reduce((sum, each) => sum + each, 0) > HURT_SHOWS;
  if (!isHurt) return null;
  return withLightDent(unpackLook(car.dents) ?? madeUpLook(car));
}
