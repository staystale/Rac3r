// story/packstyle.ts - THE STYLE OF A PACK (?packstyle; owner 12-28): an event has at most one or
// two STYLES, each with a strength 1 to 3, put on EVERY rival as offsets on the AI dials that
// exist (ai/tune.ts KindDials, dealt per driver by eventmix.ts). It replaces the single "DIRTY /
// AGGRESSIVE / HOTHEADS" drivers of a mix (they become the base kind, see kindsOfField).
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

// the events' styles by event id (one line an event; none listed: no style)
export const EVENT_STYLES: Record<string, PackStyle[]> = {
  'mud-monday': [['DIRTY', 1]],
  'banger-bash': [['DIRTY', 2]],
  'deputy-head-dash': [['NERVOUS', 1]],
  'dog-guard-derby': [['NERVOUS', 1]],
  'white-van-manure': [['NERVOUS', 1]],
  'cabbage-patch-cup': [['NERVOUS', 1]],
  'squalls-sprint': [['NERVOUS', 1]],
  'lamb-chop-cup': [['NERVOUS', 1]],
  'folk-friday': [['DIRTY', 1]],
  'bumper-to-bumper': [['DIRTY', 1]],
  'spoiler-alert': [['DIRTY', 2]],
  'crumple-zone-cup': [['DIRTY', 1]],
  'two-tonne-tussle': [['DIRTY', 1]],
  'cheap-hatch-cup': [['NERVOUS', 2]],
  'van-cup': [['NERVOUS', 1]],
  'folk-sunday-cup': [['DIRTY', 2]],
  'dirt-cheap': [['DIRTY', 2]],
  'saloon-series': [['DIRTY', 2]],
  'wobbly-wallop': [['DIRTY', 3]],
  'big-hatch-challenge': [['DIRTY', 2], ['QUICK', 1]],
  'badge-sports-cup': [['QUICK', 2]],
  'half-and-half': [['DIRTY', 2], ['QUICK', 1]],
  'sixteen-valve-scrum': [['DIRTY', 3]],
  'five-to-survive': [['CLEAN', 2]],
  'rally-replica-rumble': [['DIRTY', 2], ['QUICK', 2]],
  'nerd-run': [['DIRTY', 1], ['QUICK', 3]],
  'stadium-slide': [['DIRTY', 3]],
  'sand-in-your-sandwiches': [['QUICK', 3]],
  'featherweight-frenzy': [['QUICK', 3]],
  'second-mortgage-series': [['CLEAN', 1], ['QUICK', 2]],
  'third-mortgage-world-tour': [['CLEAN', 2], ['QUICK', 2]],
  'cheese-and-brakes': [['QUICK', 2]],
};

// the challenges' styles by challenge id (story/challenge.ts), the challenger's manner
export const CHALLENGE_STYLES: Record<string, PackStyle[]> = {
  'chal-street-rookie': [['DIRTY', 1]],
  'chal-street-amateur': [['DIRTY', 1]],
  'chal-street-semipro': [['DIRTY', 2]],
  'chal-street-pro': [['DIRTY', 2]],
  'chal-street-veteran': [['DIRTY', 2], ['QUICK', 1]],
  'chal-street-expert': [['DIRTY', 3], ['QUICK', 1]],
  'chal-grass-rookie': [['NERVOUS', 2]],
  'chal-grass-amateur': [['NERVOUS', 1]],
  'chal-grass-semipro': [['DIRTY', 1]],
  'chal-grass-pro': [['DIRTY', 2]],
  'chal-grass-veteran': [['DIRTY', 2]],
  'chal-grass-expert': [['DIRTY', 3]],
  'chal-stock-rookie': [['DIRTY', 1]],
  'chal-stock-amateur': [['DIRTY', 2]],
  'chal-stock-semipro': [['DIRTY', 2]],
  'chal-stock-pro': [['DIRTY', 3]],
  'chal-stock-veteran': [['DIRTY', 3]],
  'chal-stock-expert': [['DIRTY', 3]],
  'chal-hill-rookie': [['QUICK', 1]],
  'chal-hill-amateur': [['QUICK', 1]],
  'chal-hill-semipro': [['QUICK', 2]],
  'chal-hill-pro': [['QUICK', 2]],
  'chal-hill-veteran': [['QUICK', 3]],
  'chal-hill-expert': [['QUICK', 3]],
  'chal-rally-rookie': [['NERVOUS', 1]],
  'chal-rally-amateur': [['QUICK', 1]],
  'chal-rally-semipro': [['QUICK', 2]],
  'chal-rally-pro': [['QUICK', 2]],
  'chal-rally-veteran': [['CLEAN', 1], ['QUICK', 2]],
  'chal-rally-expert': [['CLEAN', 2], ['QUICK', 3]],
  'chal-rx-rookie': [['DIRTY', 1]],
  'chal-rx-amateur': [['DIRTY', 2]],
  'chal-rx-semipro': [['DIRTY', 2]],
  'chal-rx-pro': [['DIRTY', 3]],
  'chal-rx-veteran': [['DIRTY', 2], ['QUICK', 1]],
  'chal-rx-expert': [['DIRTY', 3], ['QUICK', 2]],
  'chal-folk-rookie': [['DIRTY', 1]],
  'chal-folk-amateur': [['DIRTY', 1]],
  'chal-folk-semipro': [['DIRTY', 2]],
  'chal-folk-pro': [['DIRTY', 2]],
  'chal-folk-veteran': [['DIRTY', 2], ['QUICK', 1]],
  'chal-folk-expert': [['DIRTY', 3], ['QUICK', 1]],
  'chal-circuit-rookie': [['NERVOUS', 1]],
  'chal-circuit-amateur': [['DIRTY', 1]],
  'chal-circuit-semipro': [['QUICK', 1]],
  'chal-circuit-pro': [['DIRTY', 2]],
  'chal-circuit-veteran': [['DIRTY', 2], ['QUICK', 2]],
  'chal-circuit-expert': [['CLEAN', 2], ['QUICK', 3]],
};

/**
 * The styles of an event or a challenge; none with the switch off.
 * @param id the event's or the challenge's id
 * @returns the styles
 */
export function stylesOf(id: string): readonly PackStyle[] {
  return FIX.packstyle ? EVENT_STYLES[id] ?? CHALLENGE_STYLES[id] ?? [] : [];
}
