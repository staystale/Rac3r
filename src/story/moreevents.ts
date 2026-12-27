// story/moreevents.ts - THE MORE EVENTS (?moreevents; owner 12-26, docs/specs/more-events.md): 24
// new fixed events in the shape of story/events.ts - stock cars on tarmac ovals, two grass track
// events, rallies, rallycross, hill climbs, circuit racing - and the bigger grids of seven
// events already in the table. Data and two pure lookups. Names, cars, tracks, grids and opening
// rep are the owner's. Rounds: one per listed track; with one or two tracks listed, three rounds
// by repeating them (A, B, A). The driver mixes climb with rep (mostly rookies early, mostly pros
// late, more aggressive on the way up, most so in rallycross and circuits); the two small grids
// are all pros.
import { FIX } from '../core/fixes.ts';
import { RUNG_START } from './eventladder.ts';
import { repAtPoint } from './repscale.ts';
import type { DriverKind, DriverMix, StoryEvent } from './events.ts';

const mix = (base: DriverKind, ...extra: [DriverKind, number][]): DriverMix => ({ base, extra });

/** Rounds of an event from its listed tracks: 3 or more as listed, else repeated up to 3. */
export const rounds = (...tracks: string[]): string[] => (tracks.length >= 3 ? tracks
  : [tracks[0], tracks[1] ?? tracks[0], tracks[0]]);

// the rows' reps are points of the career (story/repscale.ts); one up to this opens at the start
const START_POINT = 5;

/** A row: the fields an event always has, the kind and licence of its type. */
export const row = (kind: StoryEvent['kind'], licence: StoryEvent['licence'],
  fields: Omit<StoryEvent, 'kind' | 'licence'>): StoryEvent => ({ kind, licence, ...fields,
  rep: FIX.repladder && fields.rep <= START_POINT ? RUNG_START : repAtPoint(fields.rep) });

const SMALL_HATCHES = ['road/Hatch up to 1.2 L'];
const HATCH_15_16 = ['road/Hatch 1.5-1.6 L'];
const HATCH_15_20 = ['road/Hatch 1.5-1.6 L', 'road/Hatch 1.7-1.9 L', 'road/Hatch 2.0 L'];
const HATCH_20 = ['road/Hatch 2.0 L'];
const HOT_HATCH = ['road/Hatch over 2.0 L'];
const SALOONS = ['road/Saloon 2.0 L', 'road/Saloon over 2.0 L'];
const SPORTS_20 = ['road/Sports 2.0 L'];
const BIG_SPORTS = ['road/Sports over 2.0 L'];

/** Stock cars on tarmac ovals: the driving licence, as grass track. */
const STOCK: StoryEvent[] = [
  row('stock', 'driving', { id: 'bumper-to-bumper', name: 'BUMPER TO BUMPER',
    mood: 'PAINT IS A SUGGESTION', venues: rounds('stock-car'), bands: SMALL_HATCHES,
    rivals: 11, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 1]), rep: 5 }),
  row('stock', 'driving', { id: 'wheres-your-wing-mirror', name: 'WHERE\'S YOUR WING MIRROR',
    mood: 'LEFT IT ON THE LAST BEND', venues: rounds('stock-car', 'oldwobbly'),
    bands: HATCH_15_20, rivals: 9, mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 2]),
    rep: 50 }),
  row('stock', 'driving', { id: 'wobbly-wallop', name: 'WOBBLY WALLOP',
    mood: 'ALL LEFT TURNS, ALL ELBOWS', venues: rounds('oldwobbly', 'malarkey-oval'),
    bands: SALOONS, rivals: 9, mix: mix('LOCALS', ['AGGRESSIVE', 3], ['DIRTY', 2]), rep: 100 }),
];

/** Grass track: two only, as there is one track. */
const GRASS: StoryEvent[] = [
  row('grass', 'driving', { id: 'sheepdog-trials', name: 'SHEEPDOG TRIALS',
    mood: 'HERD THE FIELD, THEN WIN IT', venues: rounds('grass-track'), bands: HATCH_15_16,
    rivals: 9, mix: mix('AMATEURS', ['LOCALS', 2], ['DIRTY', 1]), rep: 20 }),
  row('grass', 'driving', { id: 'mow-money', name: 'MOW MONEY',
    mood: 'THE FARMER WANTS A WORD', venues: rounds('grass-track'), bands: SPORTS_20,
    rivals: 7, mix: mix('LOCALS', ['AGGRESSIVE', 2], ['PROS', 1]), rep: 100 }),
];

/** Rallies: the ARDS licence, as the rallies there are. */
const RALLIES: StoryEvent[] = [
  row('rally', 'ards', { id: 'lamb-chop-cup', name: 'LAMB CHOP CUP',
    mood: 'MINT SAUCE AT THE FINISH', venues: rounds('stage-llanfairsheepdip', 'sweaty-lamb'),
    bands: SMALL_HATCHES, rivals: 7, mix: mix('AMATEURS', ['LOCALS', 1]), rep: 5 }),
  row('rally', 'ards', { id: 'cowpatt-clubman', name: 'COWPATT CLUBMAN',
    mood: 'MIND THE GATE, MIND THE GATE, MIND THE', venues: rounds('stage-pen-y-cowpatt',
      'killder'), bands: ['road/Saloon 2.0 L'], rivals: 9,
    mix: mix('AMATEURS', ['LOCALS', 3], ['AGGRESSIVE', 1]), rep: 50 }),
  row('rally', 'ards', { id: 'cheese-and-brakes', name: 'CHEESE AND BRAKES',
    mood: 'THE BRAKES WENT FIRST', venues: rounds('stage-col-de-fromage',
      'stage-mont-brakefade'), bands: HATCH_20, rivals: 9,
    mix: mix('LOCALS', ['PROS', 2], ['AGGRESSIVE', 2]), rep: 200 }),
  row('rally', 'ards', { id: 'flat-pack-rally', name: 'FLAT PACK RALLY',
    mood: 'SOME ASSEMBLY REQUIRED, ALLEN KEY NOT INCLUDED', venues: rounds('stage-ikeaflatpack',
      'stage-brrrmeatballen'), bands: ['road/Saloon over 2.0 L Sport'], rivals: 9,
    mix: mix('PROS', ['AGGRESSIVE', 2], ['LOCALS', 2]), rep: 300 }),
  row('rally', 'ards', { id: 'sand-in-your-sandwiches', name: 'SAND IN YOUR SANDWICHES',
    mood: 'PICNIC CANCELLED, GRIT INCLUDED', venues: rounds('stage-sahara-sandpants',
      'stage-wadi-dusty-bin'), bands: ['road/Saloon over 2.0 L Sport'], rivals: 7,
    mix: mix('PROS', ['AGGRESSIVE', 2], ['HOTHEADS', 1]), rep: 350 }),
];

/** Rallycross: the ARDS licence, as club cross cup. */
const RALLYCROSS: StoryEvent[] = [
  row('rx', 'ards', { id: 'dirt-cheap', name: 'DIRT CHEAP',
    mood: 'SPLASH OUT ON A SPLASH', venues: rounds('croughedrx', 'blightyrx', 'slidden-hill'),
    bands: HATCH_15_16, rivals: 7,
    mix: mix('AMATEURS', ['LOCALS', 2], ['AGGRESSIVE', 2], ['DIRTY', 1]), rep: 50 }),
  row('rx', 'ards', { id: 'half-and-half', name: 'HALF AND HALF',
    mood: 'HALF TARMAC, HALF DIRT, ALL ELBOWS', venues: rounds('crossovercross', 'nitrousnook',
      'knobhill'), bands: HATCH_20, rivals: 7,
    mix: mix('LOCALS', ['AGGRESSIVE', 2], ['DIRTY', 2], ['PROS', 1]), rep: 200 }),
  row('rx', 'ards', { id: 'stadium-slide', name: 'STADIUM SLIDE',
    mood: 'THE CROWD CAME FOR THE CRASHES', venues: rounds('stadeprance', 'wobbly',
      'birdsmess'), bands: HOT_HATCH, rivals: 7,
    mix: mix('PROS', ['AGGRESSIVE', 2], ['DIRTY', 2], ['HOTHEADS', 1]), rep: 300 }),
];

/** Hill climbs: the driving licence, as the hill climbs there are; HAIRUNA runs at night. */
const HILLS: StoryEvent[] = [
  row('hill', 'driving', { id: 'frown-town', name: 'FROWN TOWN',
    mood: 'UPHILL, AND NOT HAPPY ABOUT IT', venues: rounds('gurston-frown', 'hairwood-hill'),
    bands: HATCH_20, rivals: 9, mix: mix('LOCALS', ['AMATEURS', 3], ['PROS', 2]), rep: 100 }),
  row('hill', 'driving', { id: 'lotion-motion', name: 'LOTION MOTION',
    mood: 'SUN CREAM ON THE STEERING WHEEL', venues: rounds('lotion-park', 'les-danglers'),
    bands: SPORTS_20, rivals: 7, mix: mix('LOCALS', ['PROS', 2], ['AMATEURS', 1]), rep: 150 }),
  row('hill', 'driving', { id: 'hairuna-after-dark', name: 'HAIRUNA AFTER DARK',
    mood: 'THE TOFU DELIVERY IS NOT SLOWING DOWN', venues: rounds('hairuna-pass'),
    bands: BIG_SPORTS, rivals: 7, mix: mix('PROS', ['LOCALS', 2], ['HOTHEADS', 1]), rep: 200,
    hour: 22 }),
  row('hill', 'driving', { id: 'spikes-peak-push', name: 'SPIKES PEAK PUSH',
    mood: 'ALL THE WAY TO THE CLOUDS', venues: rounds('spikes-peak'),
    bands: ['road/Supercar'], rivals: 7, mix: mix('PROS', ['VETERANS', 1]), rep: 500 }),
];

/** Circuit racing: all need the ARDS licence. */
const CIRCUITS: StoryEvent[] = [
  row('circuit', 'ards', { id: 'big-boot-bash', name: 'BIG BOOT BASH',
    mood: 'ROOM FOR THE DOG AND THE TROPHY', venues: rounds('cadwallop', 'dongington',
      'croughed'), bands: ['road/Estate 2.0 L', 'road/Estate over 2.0 L'], rivals: 7,
    mix: mix('LOCALS', ['AMATEURS', 2], ['AGGRESSIVE', 2], ['DIRTY', 1]), rep: 100 }),
  row('circuit', 'ards', { id: 'sunday-best', name: 'SUNDAY BEST',
    mood: 'HAT ON, ELBOWS OUT', venues: rounds('imola', 'zandvoort', 'redbullring'),
    bands: ['road/Saloon over 2.0 L'], rivals: 9,
    mix: mix('LOCALS', ['AGGRESSIVE', 3], ['PROS', 2], ['DIRTY', 1]), rep: 250 }),
  row('circuit', 'ards', { id: 'five-to-survive', name: 'FIVE TO SURVIVE',
    mood: 'NO ROOKIES, NO MERCY, NO LUNCH', venues: rounds('oultonpork', 'thruston',
      'brands-snatch'), bands: SPORTS_20, rivals: 4, mix: mix('PROS'), rep: 250 }),
  row('circuit', 'ards', { id: 'nerd-run', name: 'NERD RUN',
    mood: 'LAP TIMES TO TWO DECIMAL PLACES', venues: rounds('nordschlep'), bands: HOT_HATCH,
    rivals: 9, mix: mix('PROS', ['AGGRESSIVE', 3], ['HOTHEADS', 2]), rep: 300 }),
  row('circuit', 'ards', { id: 'corkscrew-cup', name: 'CORKSCREW CUP',
    mood: 'DOWN IS THE ONLY WAY', venues: rounds('lagunaseca'), bands: BIG_SPORTS,
    rivals: 9, mix: mix('PROS', ['AGGRESSIVE', 3], ['HOTHEADS', 2]), rep: 350 }),
  row('circuit', 'ards', { id: 'pasta-and-paddocks', name: 'PASTA AND PADDOCKS',
    mood: 'CARBS, CURVES AND CONSIDERABLE HAND WAVING', venues: rounds('monza', 'mugello',
      'imola'), bands: BIG_SPORTS, rivals: 9,
    mix: mix('PROS', ['AGGRESSIVE', 3], ['HOTHEADS', 2]), rep: 400 }),
  row('circuit', 'ards', { id: 'four-figure-excess', name: 'FOUR FIGURE EXCESS',
    mood: 'THE ENTRY FEE HAS A COMMA IN IT', venues: rounds('bathurst', 'interlagos'),
    bands: ['road/Supercar'], rivals: 3, mix: mix('PROS'), rep: 600 }),
];

/** Every new row, in the order of the list. */
export const MORE_EVENTS: StoryEvent[] = [...STOCK, ...GRASS, ...RALLIES, ...RALLYCROSS, ...HILLS,
  ...CIRCUITS];

/**
 * The bigger grids of events already in the table: rivals (the number in the list counts you).
 * The two events that stay at 4 (Torque and Tears, Featherweight Frenzy) are not here.
 */
export const BIGGER_GRIDS: Record<string, number> = {
  'tinned-sardine-trophy': 7, 'hilltop-hustle': 7, 'chelsea-tractor-cup': 7,
  'beige-box-championship': 8, 'rally-replica-rumble': 8, 'second-mortgage-series': 8,
  'third-mortgage-world-tour': 8,
};

// a venue that sits behind a switch: the switch it needs
const VENUE_SWITCH: Record<string, () => boolean> = {
  'hairuna-pass': () => FIX.harunapass, lagunaseca: () => FIX.lagunaseca,
  'gurston-frown': () => FIX.moreclimbs, 'hairwood-hill': () => FIX.moreclimbs,
  'lotion-park': () => FIX.moreclimbs, 'les-danglers': () => FIX.moreclimbs,
  imola: () => FIX.imola, zandvoort: () => FIX.zandvoort, redbullring: () => FIX.redbullring,
  interlagos: () => FIX.interlagos, 'slidden-drift': () => FIX.moredrift,
  'mayhem-drift': () => FIX.moredrift, 'knobhill-drift': () => FIX.hilldrift,
  'fudji-drift': () => FIX.fudjidrift,
};

/**
 * Whether every track of an event is switched on (an event whose track is off must not appear).
 * @param event the event
 * @returns true when each venue is in the game
 */
export const venuesAreOn = (event: StoryEvent): boolean => event.venues.every(
  (venue) => !VENUE_SWITCH[venue] || VENUE_SWITCH[venue]());

/**
 * The table with ?moreevents: today's rows with the bigger grids, then the new rows whose tracks
 * are all on.
 * @param events the events without the new rows
 * @returns the events
 */
export function withMoreEvents(events: StoryEvent[]): StoryEvent[] {
  const bigger = events.map((each) => (BIGGER_GRIDS[each.id] ? { ...each,
    rivals: BIGGER_GRIDS[each.id] } : each));
  return [...bigger, ...MORE_EVENTS.filter(venuesAreOn)];
}
