// story/earlyevents.ts - THE EARLY EVENTS (?earlyevents; owner 12-26: "not enough street races /
// grass track / stock car events to pick from, maybe some more events for different engine sizes /
// upgrade levels"): twelve more grass track and stock car events in the shape of
// story/moreevents.ts, for the road classes that had nothing to enter before the ARDS licence.
// Six open at the start (rung 5), six at the step of 50 rep (eventladder.ts RUNG_EARLY); two of
// those are for UPGRADED small hatches (`boost`: the limit and the rivals' builds are that many
// levels higher, events.ts specOf). Existing tracks only; the driving licence. Names, brackets
// and grids are proposals for the owner. Data only; node tests it (tools/earlyeventscheck.mjs).
import { RUNG_EARLY, RUNG_START } from './eventladder.ts';
import { row } from './moreevents.ts';
import type { DriverKind, DriverMix, StoryEvent } from './events.ts';

// one round for each track named
const list = (...ids: string[]): string[] => ids;
const mix = (base: DriverKind, ...extra: [DriverKind, number][]): DriverMix => ({ base, extra });

// the class bands the brackets are made of
const ESTATES = ['road/Estate 1.5-1.6 L', 'road/Estate 1.7-1.9 L', 'road/Estate 2.0 L',
  'road/Estate over 2.0 L'];
const UTILITY = ['road/Van', 'road/SUV 1.5-1.6 L', 'road/SUV 2.0 L', 'road/SUV over 2.0 L'];
const SALOONS = ['road/Saloon 2.0 L', 'road/Saloon over 2.0 L'];
const HATCH_13_14 = ['road/Hatch 1.3-1.4 L'];
const HATCH_15_16 = ['road/Hatch 1.5-1.6 L'];
const HATCH_17_20 = ['road/Hatch 1.7-1.9 L', 'road/Hatch 2.0 L'];
const BIG = ['road/Saloon over 2.0 L', 'road/Estate over 2.0 L'];
const SMALL = ['road/Hatch up to 1.2 L', 'road/Hatch 1.3-1.4 L'];

// the levels of ENGINE and BODY the upgraded events allow over the usual limit
const UPGRADED_BOOST = 3;

/** The six events open from the start: three of grass track, three of stock cars. */
const AT_START: StoryEvent[] = [
  row('grass', 'driving', { id: 'dog-guard-derby', name: 'DOG GUARD DERBY',
    mood: 'THE LABRADOR IS NOT STRAPPED IN', venues: list('grass-track', 'grass-track'),
    bands: ESTATES, rivals: 7, mix: mix('AMATEURS', ['LOCALS', 1], ['DIRTY', 1]), rep: 5 }),
  row('grass', 'driving', { id: 'white-van-manure', name: 'WHITE VAN MANURE',
    mood: 'THE SAT NAV SAID THIS WAS A ROAD', venues: list('grass-track', 'grass-track'),
    bands: UTILITY, rivals: 9, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 1]), rep: 5 }),
  row('grass', 'driving', { id: 'deputy-head-dash', name: 'DEPUTY HEAD DASH',
    mood: 'DETENTION FOR ANYONE WHO OVERTAKES', venues: list('grass-track', 'grass-track',
      'grass-track'), bands: SALOONS, rivals: 9, mix: mix('AMATEURS', ['LOCALS', 2]), rep: 5 }),
  row('stock', 'driving', { id: 'spoiler-alert', name: 'SPOILER ALERT',
    mood: 'IT CAME WITH THE CAR, HONEST', venues: list('stock-car', 'oldwobbly'),
    bands: HATCH_17_20, rivals: 11, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 2]), rep: 5 }),
  row('stock', 'driving', { id: 'crumple-zone-cup', name: 'CRUMPLE ZONE CUP',
    mood: 'THAT IS WHAT IT IS FOR', venues: list('stock-car', 'stock-car'),
    bands: HATCH_13_14, rivals: 5, mix: mix('AMATEURS', ['LOCALS', 1], ['DIRTY', 1]), rep: 5 }),
  row('stock', 'driving', { id: 'two-tonne-tussle', name: 'TWO TONNE TUSSLE',
    mood: 'THE SUSPENSION FILED A COMPLAINT', venues: list('oldwobbly', 'stock-car',
      'oldwobbly'), bands: BIG, rivals: 7, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 1]),
    rep: 5 }),
];

/** The six events of the step at 50 rep: two grass, two stock, one of each for upgraded cars. */
const AT_STEP: StoryEvent[] = [
  row('grass', 'driving', { id: 'cabbage-patch-cup', name: 'CABBAGE PATCH CUP',
    mood: 'ROOT VEG UNDER EVERY WHEEL', venues: list('grass-track', 'grass-track'),
    bands: HATCH_15_16, rivals: 5, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 1]), rep: 50 }),
  row('grass', 'driving', { id: 'bale-out', name: 'BALE OUT',
    mood: 'HAY, WHO PARKED THERE', venues: list('grass-track', 'grass-track', 'grass-track'),
    bands: HATCH_17_20, rivals: 11, mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 1]),
    rep: 50 }),
  row('stock', 'driving', { id: 'bodyshop-bonanza', name: 'BODYSHOP BONANZA',
    mood: 'THE QUOTE WAS LONGER THAN THE RACE', venues: list('stock-car', 'oldwobbly'),
    bands: HATCH_15_16, rivals: 5, mix: mix('AMATEURS', ['LOCALS', 2], ['AGGRESSIVE', 1]),
    rep: 50 }),
  row('stock', 'driving', { id: 'middle-manager-mash', name: 'MIDDLE MANAGER MASH',
    mood: 'ALL THE POWER, NONE OF THE BUDGET', venues: list('oldwobbly', 'malarkey-oval',
      'stock-car'), bands: ['road/Saloon 2.0 L'], rivals: 7,
    mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 1]), rep: 50 }),
  row('grass', 'driving', { id: 'turbo-turf', name: 'TURBO TURF',
    mood: 'THE ENGINE WAS TUNED, THE FIELD WAS NOT', venues: list('grass-track', 'grass-track'),
    bands: SMALL, rivals: 11, mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 2]), rep: 50,
    boost: UPGRADED_BOOST }),
  row('stock', 'driving', { id: 'pint-size-punch-up', name: 'PINT SIZE PUNCH-UP',
    mood: 'THE EXHAUST COST MORE THAN THE CAR', venues: list('stock-car', 'oldwobbly',
      'malarkey-oval'), bands: SMALL, rivals: 11,
    mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 2]), rep: 50, boost: UPGRADED_BOOST }),
].map((each) => ({ ...each, rep: RUNG_EARLY }));

/** The twelve rows, those of the start first. */
export const EARLY_EVENTS: StoryEvent[] = [...AT_START.map((each) => ({ ...each,
  rep: RUNG_START })), ...AT_STEP];
