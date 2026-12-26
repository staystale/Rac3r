// tyreuse.ts - WHAT EACH TYRE IS FOR (?tyrescreens): the conditions the tyre screens sort by, and
// the tyres made for each. A tyre may be for several conditions; every tyre in TYRES must be for
// at least one (tools/tyreusecheck.mjs). Data only, no DOM.

/** One condition the tyre screens sort by: its id, its button's words and its colour. */
export interface UseCondition { id: string; words: string; colour: string }

// ALL is the screen's own "no filter"; the others are the keys of TYRE_USE
import { FIX } from './core/fixes.ts';
import { INTER_IDS, INTER_WORDS } from './tyreinter.ts';
import { GAP_USE } from './tyregaps.ts';

export const USE_CONDITIONS: UseCondition[] = [
  { id: 'all', words: 'ALL', colour: '#ff5a1a' },
  { id: 'dry', words: 'DRY', colour: '#8a8a90' },
  { id: 'wet', words: 'WET', colour: '#4f9be0' },
  { id: 'gravel', words: 'GRAVEL', colour: '#c9a26a' },
  { id: 'dirt', words: 'DIRT', colour: '#a8743c' },
  { id: 'mud', words: 'MUD', colour: '#5e3f26' },
  { id: 'sand', words: 'SAND', colour: '#e8d08a' },
  { id: 'snow', words: 'SNOW', colour: '#e8f4ff' },
  { id: 'mix', words: 'MIXED', colour: '#7fae5a' },
];

// the tyre ids made for each condition (dirt: every tyre with 8 % more grip on it than the standard
// one, which is all the gravel and the mud tyres)
export const TYRE_USE: Record<string, string[]> = {
  dry: ['road-sport', 'semi-slick', 'drift', 'tarmac-rally', 'p-soft', 'p-medium', 'p-hard',
    'gt3-slick', 'btcc-slick', 'polyglass', 'radial-ta', 'et-street', 'hk-ventoos', 'yk-asport',
    'ms-sporty', 'rx-tyre', ...(FIX.tyregaps ? GAP_USE.dry : [])],
  wet: ['kum-wet', 'p-wet', 'wl-thrifty-wet', 'ms-rain', ...(FIX.intertyres ? INTER_IDS : []),
    ...(FIX.tyregaps ? GAP_USE.wet : [])],
  gravel: ['gravel', 'soft-gravel', 'gravel-hard', 'df-stagegravel', 'kd-scramble', 'rx-tyre',
    'all-terrain', 'df-trail', 'cp-backroad'],
  dirt: ['gravel', 'soft-gravel', 'gravel-hard', 'df-stagegravel', 'kd-scramble', 'rx-tyre',
    'all-terrain', 'df-trail', 'cp-backroad', 'mud-plugger', 'tm-mudclaw', 'll-slophog',
    'mx-bogboss', 'ag-lug'],
  mud: ['mud-plugger', 'tm-mudclaw', 'll-slophog', 'mx-bogboss', 'ag-lug', 'all-terrain',
    'df-trail', 'cp-backroad'],
  sand: ['fk-dune', 'wl-beach', 'df-trail'],
  snow: ['studded', 'hk-ichill', 'ms-iceclaw', 'nk-frost'],
  mix: ['pre-spun', 'all-season', 'wl-thrifty'],
};

// the words after "FOR" on the tyre's line, by condition
export const USE_WORDS: Record<string, string> = { dry: 'DRY ROAD', wet: 'WET ROAD',
  gravel: 'GRAVEL', dirt: 'DIRT', mud: 'MUD + GRASS', sand: 'SAND', snow: 'SNOW + ICE',
  mix: 'A BIT OF ALL' };

// the grip bars (TYRE_SURFS order: tarmac wet gravel dirt grass mud sand snow ice) a condition
// is made for: their names show blue
export const USE_SURFACES: Record<string, number[]> = { dry: [0], wet: [1], gravel: [2],
  dirt: [3], mud: [4, 5], sand: [6], snow: [7, 8], mix: [] };

// (?intertyres: an intermediate says DAMP ROAD and blues both the TARMAC and the WET bars)
const OWN_WORDS: Record<string, string> = Object.fromEntries(INTER_IDS.map((each) => [each,
  INTER_WORDS]));

/**
 * The words after FOR on a tyre's line.
 * @param tyreId the tyre
 * @returns its own words (an intermediate), else those of the conditions it is made for
 */
export const forWordsOf = (tyreId: string): string => OWN_WORDS[tyreId]
  ?? usesOf(tyreId).map((use) => USE_WORDS[use]).join(', ');

/**
 * The grip bars a tyre is made for (their names show blue).
 * @param tyreId the tyre
 * @returns the bars' places
 */
export const surfacesOf = (tyreId: string): number[] => (OWN_WORDS[tyreId] ? [0, 1]
  : usesOf(tyreId).flatMap((use) => USE_SURFACES[use] ?? []));

/**
 * The conditions a tyre is made for.
 * @param tyreId the tyre
 * @returns the condition ids, in the table's order (none: not in the table)
 */
export const usesOf = (tyreId: string): string[] =>
  Object.keys(TYRE_USE).filter((condition) => TYRE_USE[condition].includes(tyreId));

/**
 * Whether a tyre is shown under a condition.
 * @param tyreId the tyre
 * @param condition a condition id, or 'all'
 * @returns true when it is for it (every tyre is under 'all')
 */
export const isForCondition = (tyreId: string, condition: string): boolean =>
  condition === 'all' || (TYRE_USE[condition] ?? []).includes(tyreId);
