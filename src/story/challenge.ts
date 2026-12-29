// story/challenge.ts - THE CHALLENGES (?challenges; owner 12-27/28; docs/specs/challenges.md): in
// every type of event the locals call you out, one challenge a rank, from the rank's rep up. A
// challenge is a one-round event of the type (its venues, its licence, its limits), 1 to 3
// rivals of the rank in cars as quick as yours, free to enter, for about double the usual pay.
// THE FIGURES ARE PROPOSALS and sit in CHALLENGE_TABLE. Pure: no DOM; node tests it.
import { RANKS } from './ranks.ts';
import type { Rank } from './ranks.ts';
import { FIX } from '../core/fixes.ts';
import { lookOfRank } from './ranks.ts';
import { gameDay } from './store.ts';
import { payoutOf } from './payout.ts';
import { addPayment, payFromPrize } from './bank.ts';
import { moveRep } from './repfloor.ts';
import { countRepGain } from './repbykind.ts';
import { bandKeyOf } from './eventladder.ts';
import { fitsEvent } from './events.ts';
import { racingClassOf } from '../carclass.ts';
import { DRIVER_NAMES, STREET_NAMES } from '../drivernames.ts';
import type { StoryEvent } from './events.ts';
import type { ChallengeRecord } from './challengesave.ts';
import type { OwnedCar, StorySave } from './save.ts';

/** The one table of the money and rep (the owner has not confirmed any of it). */
export const CHALLENGE_TABLE = {
  // x the first prize of a field of its size at the rank's OWN open rep (never the player's: an
  // easy challenge is no money later); VETERAN and EXPERT pay it once, the rest twice
  payTimes: { ROOKIE: 2, AMATEUR: 2, 'SEMI-PRO': 2, PRO: 2, VETERAN: 1, EXPERT: 1 } as
    Record<string, number>,
  rematchShare: 0.5,   // of the pay and the rep, for a win after the first
  winRep: 30, lossRep: -3, entry: 0,
  round: 5,   // pounds
};

/** The rep each rank's challenge opens at: the rep of the rank below. */
export const RANK_OPEN: Record<Rank, number> = { ROOKIE: 5, AMATEUR: 150, 'SEMI-PRO': 400,
  PRO: 700, VETERAN: 900, EXPERT: 1100 };
// how many rivals each rank's challenge has: mostly one, a small group on some
const RIVALS_OF: Record<Rank, number> = { ROOKIE: 1, AMATEUR: 1, 'SEMI-PRO': 2, PRO: 1,
  VETERAN: 2, EXPERT: 3 };
const RANK_ORDER = RANKS.filter((rank) => rank.name !== 'NOBODY').map((rank) => rank.name as Rank);

// what the locals say, by type (the game's own dry voice; the first challenge of all says
// PROVE YOURSELF. instead)
export const LINES: Record<string, string> = {
  street: 'THE CHIP SHOP LADS WANT A WORD. AND A RACE.',
  grass: 'THE FARMER SAYS YOUR MUD IS NOT AS GOOD AS HIS.',
  stock: 'THE OVAL REGULARS DO NOT LIKE NEW FACES.',
  hill: 'THE HILL HAS A LOCAL. HE HAS NEVER LOST. HE SAYS.',
  rally: 'THE MARSHALS HAVE A TEA ON YOU LOSING.',
  rx: 'THE CLUB BEST WANTS TO SEE WHAT YOU ARE MADE OF. MUD.',
  folk: 'THE REGULARS LOVE THEIR ROAD CARS. THEY WILL LOVE BEATING YOURS.',
  circuit: 'THE PADDOCK IS TALKING ABOUT YOU. NONE OF IT KIND.',
};
export const FIRST_LINE = 'PROVE YOURSELF.', GO_WORDS = 'SHOW THEM';
// the step between names in the drivers' lists: a prime neither list's length is a multiple of, so
// a type's challenges never share a name
const NAME_STEP = 37;

/** A challenge: a type, a rank, and what it needs. */
export interface ChallengeDef {
  id: string;   // the save's key
  slug: string;   // the type
  typeName: string;
  rank: Rank;
  openRep: number;   // the rep its field and pay are dealt at (never moved)
  unlockRep: number;   // the rep it opens at: ?chaltalk spreads these through the type's span
  rivals: number;
  names: string[];
}

/**
 * A text's number, for dealing names and places the same way every time.
 * @param text any text
 * @returns a 32-bit number
 */
export function hashOf(text: string): number {
  let hash = 0x811c9dc5;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return hash;
}

// the least span of a type's challenges, rep (a type that opens late)
const SPAN_LEAST = 250;

/**
 * ?chaltalk: where each challenge of a type opens: today's steps (RANK_OPEN) mapped in proportion
 * onto the type's own span, from the rep its first event opens at to the last step (at least
 * SPAN_LEAST long), to the next 5.
 * @param rank the challenge's rank
 * @param firstRep the rep the type's first event opens at
 * @returns the rep
 */
export function unlockRepOf(rank: Rank, firstRep: number): number {
  const first = RANK_OPEN.ROOKIE, last = RANK_OPEN.EXPERT;
  const span = Math.max(SPAN_LEAST, last - firstRep);
  const mapped = firstRep + (RANK_OPEN[rank] - first) / (last - first) * span;
  return rank === 'ROOKIE' ? Math.max(first, firstRep) : Math.round(mapped / 5) * 5;
}
/**
 * The six challenges of a type, lowest rank first. None opens before the type's first event.
 * @param slug the type's short name ("grass")
 * @param typeName the type's name in the lists
 * @param firstRep the rep the type's first event opens at
 * @returns the challenges
 */
export function challengesOf(slug: string, typeName: string, firstRep: number): ChallengeDef[] {
  // (the race drivers' own names; on the street the street racers')
  const pool = slug === 'street' ? STREET_NAMES : DRIVER_NAMES;
  let nameAt = hashOf(slug) % pool.length;
  const nextName = () => {
    nameAt = (nameAt + NAME_STEP) % pool.length;
    return pool[nameAt].toUpperCase();
  };
  return RANK_ORDER.map((rank) => {
    const key = `chal-${slug}-${rank.toLowerCase().replace('-', '')}`, rivals = RIVALS_OF[rank];
    const names = Array.from({ length: rivals }, nextName);
    const openRep = Math.max(RANK_OPEN[rank], firstRep);
    return { id: key, slug, typeName, rank, openRep, rivals, names,
      unlockRep: FIX.chaltalk ? unlockRepOf(rank, firstRep) : openRep };
  });
}

/**
 * ?chaltalk: a type's list in the order things open: the events in their own order, each
 * challenge before the first event that opens after it (an event first at an equal rep), the
 * rest at the end.
 * @param events the type's events, in their order
 * @param opensOf the rep an event opens at
 * @param defs the type's challenges, lowest first
 * @returns the rows: an event or a challenge
 */
export function listOrder<E>(events: readonly E[], opensOf: (event: E) => number,
  defs: readonly ChallengeDef[]): ({ event: E } | { def: ChallengeDef })[] {
  const rows: ({ event: E } | { def: ChallengeDef })[] = [], waiting = [...defs];
  for (const event of events) {
    while (waiting.length && waiting[0].unlockRep < opensOf(event)) {
      rows.push({ def: waiting.shift()! });
    }
    rows.push({ event });
  }
  return [...rows, ...waiting.map((def) => ({ def }))];
}

/** Where a challenge stands for a save. */
export type ChallengeState = 'beaten' | 'open' | 'locked' | 'tomorrow';

/**
 * @param save the save
 * @param key the challenge's id
 * @returns its record, if tried
 */
export const recordOfChallenge = (save: StorySave, key: string): ChallengeRecord | undefined =>
  save.challenges?.[key];

/**
 * Where a challenge stands: not open yet, open, beaten (a rematch is open once a game day) or
 * beaten today.
 * @param save the save
 * @param def the challenge
 * @returns the state
 */
export function stateOfChallenge(save: StorySave, def: ChallengeDef): ChallengeState {
  const record = recordOfChallenge(save, def.id);
  if (record?.won) return record.day >= gameDay() && gameDay() > 0 ? 'tomorrow' : 'beaten';
  // (?chaltalk: one tried or beaten stays open for the save, whatever its rep now)
  if (FIX.chaltalk && record) return 'open';
  return save.rep >= def.unlockRep ? 'open' : 'locked';
}

/** What a challenge pays and gives, worked out and nothing changed. */
export interface ChallengeMoney { prize: number; rep: number; lossRep: number; isRematch: boolean }

/**
 * The pay and rep of a challenge: the usual first prize of a field of its size at the rep the
 * challenge opens at, times payTimes; a rematch pays and gives half.
 * @param save the save
 * @param def the challenge
 * @returns the figures
 */
export function moneyOfChallenge(save: StorySave, def: ChallengeDef): ChallengeMoney {
  const isRematch = !!recordOfChallenge(save, def.id)?.won;
  const share = isRematch ? CHALLENGE_TABLE.rematchShare : 1;
  const first = payoutOf(def.openRep, def.rivals + 1, true).ladder[0];
  const step = CHALLENGE_TABLE.round;
  return { prize: Math.round(first * CHALLENGE_TABLE.payTimes[def.rank] * share / step) * step,
    rep: Math.round(CHALLENGE_TABLE.winRep * share), lossRep: CHALLENGE_TABLE.lossRep, isRematch };
}

/**
 * Writes a result down: the best place, and a win with its day.
 * @param save the save, changed in place
 * @param key the challenge's id
 * @param place your place, 1-based; 0 = did not finish
 */
export function noteChallenge(save: StorySave, key: string, place: number): void {
  const old = recordOfChallenge(save, key);
  const best = place >= 1 && (!old?.best || place < old.best) ? place : old?.best ?? 0;
  const won = !!old?.won || place === 1;
  save.challenges = { ...save.challenges, [key]: { best, won,
    day: place === 1 ? gameDay() : old?.day ?? 0 } };
}

/** The ranks beaten in any type, lowest first (what street offers can later open on). */
export const ranksBeaten = (save: StorySave): Rank[] => RANK_ORDER.filter((rank) =>
  Object.entries(save.challenges ?? {}).some(([key, record]) => record.won
    && key.endsWith('-' + rank.toLowerCase().replace('-', ''))));

// the events built for a launch, by their id, kept for the results (they are never saved)
/** A challenge event under way and its challenge. */
export interface LiveChallenge { event: StoryEvent; def: ChallengeDef }
const LIVE = new Map<string, LiveChallenge>();
/** @param eventId an event id from a run @returns it is a challenge's */
export const isChallengeId = (eventId: string): boolean => eventId.startsWith('chal-');
/** @param eventId a challenge event's id @returns the save's key */
export const recordIdOf = (eventId: string): string => eventId.split('~')[0];
/** @param eventId the id of a challenge event under way @returns it and its challenge, if kept */
export const liveChallenge = (eventId: string): LiveChallenge | undefined =>
  LIVE.get(eventId);

/**
 * The challenge as an event of the table's own shape, in the type's venues, licence and limits: a
 * copy of the first event of the type that takes your car, one round, the rank's few rivals, the
 * bracket narrowed to your own class when it is one of the event's.
 * @param def the challenge
 * @param events the type's events
 * @param car your car
 * @returns the event (none: no event of the type takes the car)
 */
export function challengeEvent(def: ChallengeDef, events: StoryEvent[], car: OwnedCar):
StoryEvent | null {
  const ref = events.find((each) => !each.coming && each.venues.length
    && fitsEvent(each, car.carId, car.levels));
  if (!ref) return null;
  const own = racingClassOf(car.carId, car.levels), key = own ? bandKeyOf(own) : '';
  const bands = ref.bands.includes(key) ? [key] : ref.bands;
  const open = events.filter((each) => !each.coming && each.venues.length && each.rep <= Math.max(
    def.openRep, ref.rep));
  const venues = [...new Set(open.flatMap((each) => each.venues))];
  const venue = venues[hashOf(def.id) % Math.max(1, venues.length)] ?? ref.venues[0];
  const band = key.replace(/[^a-z0-9]+/gi, '').toLowerCase().slice(0, 24);
  const event: StoryEvent = { ...ref, id: def.id + '~' + band, name: 'CHALLENGE', mood: '',
    venues: [venue], bands, rivals: def.rivals, mix: { base: lookOfRank(def.rank), extra: [] },
    rep: def.openRep, ladder: false, coming: false };
  LIVE.set(event.id, { event, def });
  return event;
}

/**
 * Pays a finished challenge: the prize of a win (less a loan's share) as a BANK line and the win's
 * rep; any other place costs the loss's rep; the result is written down. A win pays once for its
 * finish: the results ask for it once, when ACCEPT is pressed.
 * @param save the save, changed in place
 * @param def the challenge
 * @param place your place, 1-based; 0 = did not finish
 */
export function payChallenge(save: StorySave, def: ChallengeDef, place: number): void {
  const money = moneyOfChallenge(save, def), isWin = place === 1;
  const kept = payFromPrize(save, isWin ? money.prize : 0);
  if (isWin && money.prize > 0) addPayment(save, `Challenge - ${def.typeName}`, money.prize);
  save.money += kept;
  countRepGain(save, 'challenge', isWin ? money.rep : 0);
  moveRep(save, isWin ? money.rep : money.lossRep);
  noteChallenge(save, def.id, place);
}
