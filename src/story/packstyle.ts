// story/packstyle.ts - THE STYLE OF A PACK (?packstyle): an event has a CHARACTER (ROUGH, SHARP or
// TIDY) and its style climbs with the rep its field is dealt at (RAMPS); one or two styles, each
// with a strength 1 to 3, put on EVERY rival as offsets on the AI dials that exist (ai/tune.ts
// KindDials, dealt per driver by eventmix.ts). It replaces the single DIRTY / AGGRESSIVE /
// HOTHEADS drivers of a mix (they become the base kind, see kindsOfField).
// DIRTY blocks more, leans on you and takes smaller gaps (aggression, defence); NERVOUS makes more
// mistakes and backs out of moves; CLEAN makes fewer and leaves room; QUICK takes more risk, which
// is what the AI already turns into later braking and a little more speed (ai/traits.ts kBrake,
// pace). No dial makes a driver brake less for a car ahead or an emergency. Every number is the
// owner's to scale: STEP is one strength step, +3 is the character of the race.
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import type { KindDials } from '../ai/tune.ts';
import type { DriverKind } from './events.ts';

/** The four styles. */
export type StyleName = 'NERVOUS' | 'DIRTY' | 'CLEAN' | 'QUICK';

/** One style at a strength, 1 to 3. */
export type PackStyle = [StyleName, number];

/** The driver kinds a style replaces in a mix (the single rough drivers). */
export const MANNER_KINDS: DriverKind[] = ['DIRTY', 'AGGRESSIVE', 'HOTHEADS'];

/**
 * Whether a mix's extra kind is one of the single rough drivers.
 * @param kind the kind
 * @returns true when ?packstyle replaces it with the base kind
 */
export const isManner = (kind: DriverKind): boolean => FIX.packstyle
  && MANNER_KINDS.includes(kind);

type Dial = 'skill' | 'risk' | 'aggression' | 'defence' | 'mistakes';
const DIALS: Dial[] = ['skill', 'risk', 'aggression', 'defence', 'mistakes'];

// one step of strength, in the dials' own units (0..1); mistakes 0.05 is x1.1 errors
export const STEP: Record<StyleName, KindDials> = {
  DIRTY: { aggression: 0.08, defence: 0.05, risk: 0.02 },
  NERVOUS: { mistakes: 0.05, aggression: -0.03, defence: -0.02 },
  CLEAN: { mistakes: -0.05, aggression: -0.04 },
  QUICK: { risk: 0.08, mistakes: 0.01 },
};
const STRONGEST = 3;
// the rep (the AMATEUR rank) from which a pack is no longer NERVOUS
const NERVOUS_UNTIL = 400;
// QUICK's step on the PACE dial: none until the owner picks one (tools set __QPACE to measure it)
const quickPaceStep = (): number => (debugValue('QPACE') as number | undefined) ?? 0;
const NAMES = Object.keys(STEP) as StyleName[];

// styles that go together on one event (a pack is never CLEAN and rough at once)
const CLASHES: [StyleName, StyleName][] = [['CLEAN', 'DIRTY'], ['CLEAN', 'NERVOUS']];

/**
 * Whether a list of styles is a legal one: at most two, each once, strength 1 to 3, no clash.
 * @param styles the styles
 * @returns true when legal
 */
export function isLegalStyles(styles: readonly PackStyle[]): boolean {
  const names = styles.map(([name]) => name);
  return styles.length <= 2 && new Set(names).size === names.length
    && styles.every(([name, level]) => NAMES.includes(name) && level >= 1 && level <= STRONGEST
      && Number.isInteger(level))
    && !CLASHES.some(([one, two]) => names.includes(one) && names.includes(two));
}

/**
 * Whether the styles are fit for a field dealt at a rep: legal (isLegalStyles) and never NERVOUS
 * once the field is mostly semi-pros or better.
 * @param styles the styles
 * @param rep the rep
 * @returns true when fit
 */
export const isFitStyles = (styles: readonly PackStyle[], rep: number): boolean =>
  isLegalStyles(styles) && !(rep >= NERVOUS_UNTIL && styles.some(([name]) => name === 'NERVOUS'));

/**
 * The most one dial may move either way: what the strongest single style gives at +3.
 * @param dial the dial
 * @returns the lowest and the highest offset
 */
function reachOf(dial: Dial): [number, number] {
  const values = NAMES.map((name) => (STEP[name][dial] ?? 0) * STRONGEST);
  return [Math.min(0, ...values), Math.max(0, ...values)];
}

/**
 * The offsets of some styles on every driver: the steps added up, each dial held within what one
 * +3 style gives.
 * @param styles the event's styles
 * @returns the offsets
 */
export function styleDials(styles: readonly PackStyle[]): KindDials {
  const out: KindDials = {};
  for (const dial of DIALS) {
    const sum = styles.reduce((total, [name, level]) => total + (STEP[name][dial] ?? 0) * level,
      0);
    const [low, high] = reachOf(dial);
    if (sum) out[dial] = Math.max(low, Math.min(high, sum));
  }
  const quick = styles.find(([name]) => name === 'QUICK');
  if (quick && quickPaceStep()) out.pace = quickPaceStep() * quick[1];
  return out;
}

/**
 * The styles in words for the card ("DIRTY +2 · QUICK +1").
 * @param styles the styles
 * @returns the words (empty: none)
 */
export const styleWords = (styles: readonly PackStyle[]): string => styles
  .map(([name, level]) => name + ' +' + level).join(' · ');

/**
 * A field's per-driver dials with the pack's style added to every driver (front runners too).
 * @param kinds the dials by place (any length; none: a driver of the neutral kind)
 * @param count the field's size
 * @param styles the event's styles
 * @returns the dials by place, the same ones when there is no style
 */
export function withStyle(kinds: (KindDials | null)[], count: number,
  styles: readonly PackStyle[]): (KindDials | null)[] {
  if (!styles.length) return kinds;
  const shift = styleDials(styles);
  return Array.from({ length: Math.max(count, kinds.length) }, (unused, place) => {
    const own = kinds[place] ?? {}, out: KindDials = { ...own };
    for (const dial of DIALS) if (shift[dial]) out[dial] = (own[dial] ?? 0) + shift[dial]!;
    if (shift.pace) out.pace = (own.pace ?? 0) + shift.pace;
    return out;
  });
}

/** What an event or a challenger is like: its style climbs with the rep by this. */
export type Character = 'ROUGH' | 'SHARP' | 'TIDY';

// the events' character by event id (one line an event; none listed: no style)
export const EVENT_CHARACTER: Record<string, Character> = {
  'mud-monday': 'ROUGH',
  'banger-bash': 'ROUGH',
  'folk-friday': 'ROUGH',
  'bumper-to-bumper': 'ROUGH',
  'crumple-zone-cup': 'ROUGH',
  'spoiler-alert': 'ROUGH',
  'two-tonne-tussle': 'ROUGH',
  'folk-sunday-cup': 'ROUGH',
  'dirt-cheap': 'ROUGH',
  'saloon-series': 'ROUGH',
  'wobbly-wallop': 'ROUGH',
  'sixteen-valve-scrum': 'ROUGH',
  'stadium-slide': 'ROUGH',
  'half-and-half': 'ROUGH',
  'big-hatch-challenge': 'ROUGH',
  'rally-replica-rumble': 'ROUGH',
  'nerd-run': 'ROUGH',
  'squalls-sprint': 'SHARP',
  'lamb-chop-cup': 'SHARP',
  'deputy-head-dash': 'SHARP',
  'dog-guard-derby': 'SHARP',
  'white-van-manure': 'SHARP',
  'cabbage-patch-cup': 'SHARP',
  'van-cup': 'SHARP',
  'cheap-hatch-cup': 'SHARP',
  'badge-sports-cup': 'SHARP',
  'cheese-and-brakes': 'SHARP',
  'sand-in-your-sandwiches': 'SHARP',
  'featherweight-frenzy': 'SHARP',
  'five-to-survive': 'TIDY',
  'second-mortgage-series': 'TIDY',
  'third-mortgage-world-tour': 'TIDY',
};

// THE RAMP of each character: rows of [the rep it starts at, the styles from there], by the rank
// steps 0 / 150 / 400 / 700 / 900 / 1100 / 1350 (past 1500 the last row
// holds); the owner's to scale
export const RAMPS: Record<Character, [number, PackStyle[]][]> = {
  ROUGH: [[0, [['DIRTY', 1]]], [400, [['DIRTY', 2]]], [900, [['DIRTY', 2], ['QUICK', 1]]],
    [1100, [['DIRTY', 3], ['QUICK', 1]]], [1350, [['DIRTY', 3], ['QUICK', 2]]]],
  SHARP: [[0, [['NERVOUS', 2]]], [150, [['NERVOUS', 1]]], [400, []], [700, [['QUICK', 1]]],
    [900, [['QUICK', 2]]], [1350, [['QUICK', 3]]]],
  TIDY: [[0, [['NERVOUS', 1]]], [150, []], [400, [['CLEAN', 1]]], [900, [['CLEAN', 2]]],
    [1100, [['CLEAN', 2], ['QUICK', 1]]], [1350, [['CLEAN', 3], ['QUICK', 2]]]],
};

// a challenger always has a style, from its own rank (the rep that rank begins at, ranks.ts RANKS):
// the same ramps, but a gap is filled so nobody is plain
const CHALLENGE_RAMPS: Record<Character, [number, PackStyle[]][]> = {
  ROUGH: RAMPS.ROUGH,
  SHARP: [[0, [['NERVOUS', 1]]], [400, [['QUICK', 1]]], [900, [['QUICK', 2]]],
    [1350, [['QUICK', 3], ['CLEAN', 1]]]],
  TIDY: [[0, [['NERVOUS', 1]]], [400, [['CLEAN', 1]]], [900, [['CLEAN', 2]]],
    [1100, [['CLEAN', 2], ['QUICK', 1]]], [1350, [['CLEAN', 3], ['QUICK', 2]]]],
};

// the type of challenge, by its slug (story/challenge.ts), to its character
const CHALLENGE_CHARACTER: Record<string, Character> = { street: 'ROUGH', grass: 'ROUGH',
  stock: 'ROUGH', rx: 'ROUGH', folk: 'ROUGH', hill: 'SHARP', rally: 'SHARP', circuit: 'TIDY' };
// the rep each rank begins at (story/ranks.ts RANKS)
const REP_OF_RANK: Record<string, number> = { ROOKIE: 150, AMATEUR: 400, 'SEMI-PRO': 700, PRO: 900,
  VETERAN: 1100, EXPERT: 1350 };

/**
 * A ramp's styles at a rep.
 * @param ramp the rows
 * @param rep the rep
 * @returns the styles of the last row at or below the rep
 */
function rowAt(ramp: [number, PackStyle[]][], rep: number): PackStyle[] {
  return (ramp.filter(([from]) => rep >= from).pop() ?? ramp[0])[1];
}

/**
 * The styles of an event for the rep its field is dealt at; none with the switch off.
 * @param key the event's id
 * @param rep the rep the field was dealt at (the one the rivals' ranks use)
 * @returns the styles
 */
export function eventStyles(key: string, rep: number): readonly PackStyle[] {
  const character = EVENT_CHARACTER[key];
  return FIX.packstyle && character ? rowAt(RAMPS[character], rep) : [];
}

/**
 * The styles of a challenge, from its challenger's own rank; none with the switch off.
 * @param slug the challenge's type (street, grass, hill ...)
 * @param rank the challenger's rank
 * @returns the styles
 */
export function challengeStyles(slug: string, rank: string): readonly PackStyle[] {
  const character = CHALLENGE_CHARACTER[slug];
  return FIX.packstyle && character
    ? rowAt(CHALLENGE_RAMPS[character], REP_OF_RANK[rank] ?? 0) : [];
}

/**
 * The rep an event's field is dealt at, as the card and the race both read it: the record's once
 * the fee is paid, else the player's now (never below where the event opens).
 * @param record the season's record: paid or not, and the rep it was dealt at
 * @param record.paid the fee is taken
 * @param record.dealt the rep it was dealt at
 * @param rep the player's rep now
 * @param opensAt the rep the event opens at
 * @returns the rep
 */
export const styleRepOf = (record: { paid: boolean; dealt: number }, rep: number,
  opensAt: number): number => (record.paid ? record.dealt : Math.max(rep, opensAt));
