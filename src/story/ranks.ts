// story/ranks.ts - THE PLAYER'S RANK (?ranks; owner 12-27): a name for how much rep you have, shown
// beside the REP on the home strip. By rep alone, so it can also fall. The words are the ones the
// rivals' skill levels use, weakest first. Pure: no save, no DOM. The rivals' ranks are below.
import type { DriverKind } from './events.ts';

/** The ranks, lowest first: the rep each begins at. THE OWNER'S FIGURES. */
export const RANKS: { name: string; rep: number }[] = [
  { name: 'NOBODY', rep: 0 }, { name: 'ROOKIE', rep: 150 }, { name: 'AMATEUR', rep: 400 },
  { name: 'SEMI-PRO', rep: 700 }, { name: 'PRO', rep: 900 }, { name: 'VETERAN', rep: 1100 },
  { name: 'EXPERT', rep: 1350 },
];

/**
 * @param rep the player's rep (below nought: a nobody)
 * @returns the rank's name
 */
export const rankOf = (rep: number): string =>
  (RANKS.filter((rank) => rep >= rank.rep).pop() ?? RANKS[0]).name;

// THE SIX RANKS OF A RIVAL (?allblend; owner 12-27: "rivals should have more ranks
// that act as skill level"): the one list of the words and of where each begins. A rank is a
// driver's REAL place on the career climb (story/careerramp.ts climbDials) after the rep has moved
// it, on one scale for the whole game: 0 = the beginners' floor, 1 = the chosen difficulty in full,
// 2 = the next difficulty in full. So a rank drives alike in every event, and an early field shows
// few of the upper ones. The top three are only about 5 % apart in planned pace today (the climb
// from 1 to 2 is short); making them quicker means stretching that part of the climb, not these
// cuts. Street races keep their own words (careerramp.ts SKILL_WORDS) until the owner says.

/** A rival's rank, slowest first. */
export type Rank = 'ROOKIE' | 'AMATEUR' | 'SEMI-PRO' | 'PRO' | 'VETERAN' | 'EXPERT';

// each rank, where on the climb it begins, and the event kind whose look its car wears
// (rivallooks.ts typesOfField: a plain, faded car to a full race design)
export const RIVAL_RANKS: { rank: Rank; from: number; look: DriverKind }[] = [
  { rank: 'ROOKIE', from: 0, look: 'AMATEURS' },
  { rank: 'AMATEUR', from: 0.72, look: 'LOCALS' },
  { rank: 'SEMI-PRO', from: 0.85, look: 'LOCALS' },
  { rank: 'PRO', from: 1, look: 'PROS' },
  { rank: 'VETERAN', from: 1.45, look: 'PROS' },
  { rank: 'EXPERT', from: 1.85, look: 'PROS' },
];
// (a point worked out to be a cut itself, within a rounding error, has reached it)
const ROUNDING = 1e-9;

/**
 * The rank of a driver.
 * @param climb its place on the climb, 0 to 2
 * @returns the rank
 */
export const rankAt = (climb: number): Rank => (RIVAL_RANKS.filter(({ from }) =>
  climb >= from - ROUNDING).pop() ?? RIVAL_RANKS[0]).rank;

/**
 * The event kind whose look a rank's car wears (?rivallooks).
 * @param rank the rank
 * @returns the kind
 */
export const lookOfRank = (rank: Rank): DriverKind => RIVAL_RANKS.find((each) =>
  each.rank === rank)!.look;

/**
 * A field's ranks in words, slowest first ("8 ROOKIES · 2 AMATEURS · 1 SEMI-PRO · 3 PROS"),
 * each number on one line with its word.
 * @param field the drivers' ranks
 * @returns the words
 */
export const rankWords = (field: readonly Rank[]): string => RIVAL_RANKS.map(({ rank }) => ({ rank,
  many: field.filter((each) => each === rank).length })).filter(({ many }) => many)
  .map(({ rank, many }) => many + '\u00a0' + rank + (many === 1 ? '' : 'S')).join(' · ');
