// story/dealwords.ts - THE WORDS OF A DEAL (?deals): what you do, what you get, how long and what
// ends it, in the review doc's wording key, in capitals as the menus have them. Pure: no DOM; the
// screens (menu/dealscreens.ts) only lay these out.
import { DEAL_TYPES, HIGHER_CONDITION, rowOf } from './dealdata.ts';
import type { DealKind } from './dealdata.ts';
import type { LiveDeal, Offer } from './dealoffers.ts';
import { eventValue, winBaseAt } from './dealvalue.ts';
import { brandOf } from '../stickers.ts';

/** What a deal's numbers are, as the words need them (an offer or a live deal). */
export type DealFigures = Pick<Offer, 'brand' | 'code' | 'param' | 'variant' | 'value' | 'second'
  | 'grade' | 'length'>;

/** The parts a deal's parameter names, in words. */
const PART_WORDS: Record<string, string> = { engine: 'ENGINE', body: 'BODY',
  suspension: 'SUSPENSION', drivetrain: 'DRIVETRAIN', all: 'ALL' };
/** The surfaces a deal's parameter names, in words. */
const SURFACE_WORDS: Record<string, string> = { loose: 'LOOSE GROUND', snow: 'SNOW OR RAIN',
  tarmac: 'TARMAC', oval: 'AN OVAL' };

/** What a screen shows of a deal: its short words in the order of the card. */
export interface DealWords {
  name: string;   // the deal's name ('TYRE DEAL')
  doing: string;   // what you must do ('JUST SIGN' for nothing)
  getting: string;   // what you get
  short: string;   // the figure alone, for a row ('15% OFF')
  lasts: string;
  ends: string;
  needsSpot: boolean;
}

// the long brand names, said short where there is no room
const SHORT_NAMES: Record<string, string> = { dodgydave: 'DODGY DAVE', ron: 'HONEST RON',
  arthurdally: 'ARTHUR DALLY' };

/**
 * A brand's name for a place with little room.
 * @param brandId the brand
 * @returns its short name, else its name
 */
export const brandShort = (brandId: string): string => SHORT_NAMES[brandId]
  ?? brandOf(brandId)?.name ?? brandId.toUpperCase();

/** @returns pounds in the menus' words */
const money = (pounds: number): string => '£' + Math.round(pounds).toLocaleString('en-GB');

/** @returns the condition words of a deal, capitals */
function doingOf(deal: DealFigures, kind: DealKind): string {
  const type = DEAL_TYPES[deal.code];
  const higher = deal.variant === 'high' ? HIGHER_CONDITION[kind] : undefined;
  const skipped = ['drive km', 'own a car of the make'];
  const list = [...type.conditions.filter((each) => !skipped.includes(each)),
    ...(higher ? [higher + ' (only those km count)'] : [])].map((each) => each
    .replace('[surface]', SURFACE_WORDS[deal.param] ?? 'LOOSE GROUND')
    .replace('race on loose surfaces', 'race on loose ground').toUpperCase());
  if (type.conditions.includes('own a car of the make')) list.unshift('OWN ONE OF THEIR CARS');
  return list.length ? list.join(' · ') : 'JUST SIGN';
}

/** @returns the discount words of a deal ('15% OFF THEIR TYRES') */
function discountWords(deal: DealFigures): string {
  const percent = deal.value + '%', part = PART_WORDS[deal.param] ?? '';
  const named: Record<string, string> = { T6: ' OFF PART-WORN SETS', T1: ' OFF THEIR TYRES',
    M2: ' OFF THEIR CARS', D5: ' OFF THEIR CARS', M3: ' OFF PARTS FOR THEIR CARS',
    P1: ' OFF ' + part + ' UPGRADES', P2: ' OFF ' + part + ' REPAIRS' };
  return percent + (named[deal.code] ?? ' OFF');
}

// what a bonus is a share of, for the short figure ('+8% STREET PAY'): by deal code; any other
// bonus is a share of the prize ('+2.5% PRIZE')
const BONUS_OF: Record<string, string> = { D1: 'STREET PAY' };
// what a discount is off, for the short figure ('5% OFF TYRES'), by deal code
const OFF_OF: Record<string, string> = { T1: 'TYRES', T6: 'PART-WORNS', M2: 'CARS', D5: 'CARS',
  M3: 'PARTS', P1: 'UPGRADES', P2: 'REPAIRS' };

/** @returns the reward words of a deal and the short figure for a row, capitals */
function gettingOf(deal: DealFigures, rep: number): { full: string; short: string } {
  const type = DEAL_TYPES[deal.code], value = eventValue(deal, rep);
  const percent = '+' + deal.value + '%';
  switch (type.reward) {
    case 'discount': return { full: discountWords(deal),
      short: deal.value + '% OFF ' + (OFF_OF[deal.code] ?? '') };
    case 'sellup': return { full: deal.value + '% MORE WHEN YOU SELL ' + (deal.code === 'T2'
      ? 'USED SETS' : 'THEM A CAR'), short: percent + (deal.code === 'T2' ? ' TYRE SALES'
      : ' CAR SALES') };
    case 'bonus': return { full: percent + ' OF THE WIN',
      short: percent + ' ' + (BONUS_OF[deal.code] ?? 'PRIZE') };
    case 'flat': return { full: money(value.pounds) + ' EVERY EVENT',
      short: money(value.pounds) + ' AN EVENT' };
    case 'perkm': {
      const step = Number(deal.param) || 10;
      const each = money(winBaseAt(rep) * deal.value / 100 * step);
      return { full: each + ' EVERY ' + step + ' KM', short: each + ' / ' + step + ' KM' };
    }
    case 'show': return { full: money(value.pounds / 2) + ' PER 100 SHOW POINTS',
      short: money(value.pounds / 2) + ' / 100 PTS' };
    case 'once': return { full: money(value.once) + ' ONCE', short: money(value.once) + ' ONCE' };
    case 'sets': return { full: Math.round(deal.value) + ' FREE NEW SETS',
      short: Math.round(deal.value) + ' FREE SETS' };
    default: return { full: deal.value + '% LESS LOAN INTEREST · LIMIT +' + deal.second + '%',
      short: deal.value + '% LESS INTEREST' };
  }
}

/** @returns how long a deal lasts, capitals */
export function lastsOf(deal: Pick<DealFigures, 'code' | 'param' | 'length'>): string {
  if (DEAL_TYPES[deal.code].reward === 'perkm') return deal.length * (Number(deal.param) || 10)
    + ' KM';
  return deal.length + (deal.length === 1 ? ' EVENT' : ' EVENTS');
}

/**
 * A deal in words.
 * @param deal the offer or the live deal's numbers
 * @param rep the player's rep (the pounds are of its win base)
 * @returns the words
 */
export function wordsOf(deal: DealFigures | LiveDeal, rep: number): DealWords {
  const type = DEAL_TYPES[deal.code];
  const kind = rowOf(deal.brand)?.kind ?? 'place';
  const reward = gettingOf(deal, rep);
  return { name: type.name, doing: doingOf(deal, kind), getting: reward.full,
    short: reward.short, lasts: lastsOf(deal),
    ends: type.ends ? type.ends.toUpperCase() : 'WHEN IT RUNS OUT', needsSpot: type.stickerSpot };
}
