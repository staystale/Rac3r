// story/circuitrows.ts - THE MORE CIRCUIT CHAMPIONSHIPS (?morecircuits; owner 12-25: "nearly double
// the championships if not more", and "another load up the ladder", greyed until the rep; the
// plan and its checks: docs/specs/circuit-championships.md, tools/scratch/circuitplan.mjs). Data
// only, in the shape of story/events.ts: ten for the lower end (rep 20 to 300) and, up the ladder,
// rows that open at 300 to 800 with small grids and rougher, faster drivers: their driver mix is
// dealt without ?eventmix (`ladder`) and their laps come from the AI's own lap time on each
// circuit (`lapSeconds`, measured by tools/scratch/n25-circuitfield.mjs), so a round lasts about
// LADDER_ROUND_SECONDS.
import {
  RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_NATIONAL, RUNG_REGIONAL, RUNG_GT, RUNG_TOP,
} from './eventladder.ts';
import type { DriverKind, DriverMix, StoryEvent } from './events.ts';

const mix = (base: DriverKind, ...extra: [DriverKind, number][]): DriverMix => ({ base, extra });
const times = (venue: string, count: number): string[] => Array(count).fill(venue);
const circuit = (fields: Omit<StoryEvent, 'kind' | 'licence'>): StoryEvent => ({
  kind: 'circuit', licence: 'ards', ...fields });

/** The lower end: ten championships, rep 20 to 300. */
const LOWER_END: StoryEvent[] = [
  circuit({ id: 'tinned-sardine-trophy', name: 'TINNED SARDINE TROPHY',
    mood: 'TOP SPEED: A STRONG BREEZE', venues: ['anglesleazy-club', 'snotterton-100',
      'knobhill-circuit'], bands: ['road/Hatch up to 1.2 L City'], rivals: 4,
    mix: mix('AMATEURS', ['LOCALS', 1]), rep: RUNG_ARDS }),
  circuit({ id: 'little-litre-league', name: 'LITTLE LITRE LEAGUE',
    mood: 'ONE LITRE, ONE OPINION', venues: ['cadwallop-club', 'anglesleazy-coastal',
      'pembreezy', 'malarkey'], bands: ['road/Hatch up to 1.2 L'], rivals: 11,
    mix: mix('LOCALS', ['VETERANS', 2]), rep: RUNG_ARDS }),
  circuit({ id: 'school-run-series', name: 'SCHOOL RUN SERIES',
    mood: 'BOOT FULL OF DOG, FOOT FULL OF THROTTLE', venues: ['croughed', 'sillystone-national',
      'oultonpork-fosters'], bands: ['road/Estate 1.5-1.6 L', 'road/Estate 1.7-1.9 L',
      'road/Estate 2.0 L'], rivals: 7, mix: mix('LOCALS', ['VETERANS', 2], ['DIRTY', 1]),
    rep: RUNG_ARDS }),
  circuit({ id: 'company-car-cup', name: 'COMPANY CAR CUP',
    mood: 'EXPENSES CLAIMED AT EVERY APEX', venues: ['dongington-national', 'goodwoody',
      'snotterton-200', 'anglesleazy'], bands: ['road/Saloon 2.0 L'], rivals: 8,
    mix: mix('LOCALS', ['AGGRESSIVE', 2], ['VETERANS', 1]), rep: RUNG_ARDS }),
  circuit({ id: 'chelsea-tractor-cup', name: 'CHELSEA TRACTOR CUP',
    mood: 'SCHOOL GATE TO CHEQUERED FLAG', venues: ['pembreezy', 'blighty', 'anglesleazy-club'],
    bands: ['road/SUV 1.5-1.6 L', 'road/SUV 2.0 L', 'road/SUV over 2.0 L'], rivals: 6,
    mix: mix('AMATEURS', ['DIRTY', 2]), rep: RUNG_ARDS }),
  circuit({ id: 'beige-box-championship', name: 'BEIGE BOX CHAMPIONSHIP',
    mood: 'THE MOST ORDINARY CARS IN BRITAIN, FIVE TIMES ROUND', venues: times('pembreezy', 5),
    bands: ['road/Hatch 1.5-1.6 L'], rivals: 6,
    mix: mix('AMATEURS', ['AGGRESSIVE', 1], ['DIRTY', 1]), rep: RUNG_ARDS }),
  circuit({ id: 'pocket-rocket-cup', name: 'POCKET ROCKET CUP',
    mood: 'SMALL CAR, BIG RED MIST', venues: ['castle-cum', 'anglesleazy-national', 'cadwallop',
      'snotterton-100', 'croughed'], bands: ['road/Hatch 1.3-1.4 L Sport',
      'road/Hatch 1.5-1.6 L Sport'], rivals: 11, mix: mix('LOCALS', ['HOTHEADS', 3]),
    rep: RUNG_BIG }),
  circuit({ id: 'drop-top-derby', name: 'DROP-TOP DERBY',
    mood: 'ROOF DOWN, REVS UP, UMBRELLA IN THE BOOT', venues: ['oultonpork-island',
      'knobhill-circuit', 'thruston'], bands: ['road/Sports 1.5-1.6 L', 'road/Sports 2.0 L'],
    rivals: 7, mix: mix('LOCALS', ['PROS', 2], ['HOTHEADS', 1]), rep: RUNG_BIG }),
  circuit({ id: 'sixteen-valve-scrum', name: 'SIXTEEN-VALVE SCRUM',
    mood: 'NINETEEN CARS, ONE BRAKING ZONE', venues: ['sillystone', 'snotterton', 'oultonpork'],
    bands: ['road/Hatch 2.0 L', 'road/Hatch over 2.0 L'], rivals: 18,
    mix: mix('LOCALS', ['AGGRESSIVE', 4], ['HOTHEADS', 2]), rep: RUNG_LOCAL }),
  circuit({ id: 'rally-replica-rumble', name: 'RALLY REPLICA RUMBLE',
    mood: 'THE FOREST CAN\'T SEE YOU NOW', venues: ['snotterton', 'brands-snatch', 'oultonpork',
      'thruston'], bands: ['road/Saloon over 2.0 L Sport'], rivals: 6,
    mix: mix('AGGRESSIVE', ['DIRTY', 3], ['PROS', 1]), rep: RUNG_REGIONAL }),
];

/**
 * The AI's lap time on each circuit the ladder rows use, seconds: the median lap of a field of the
 * event's own cars, dealt as the event deals it at its rep (tools/scratch/n25-circuitfield.mjs,
 * middle difficulty), keyed by event id and venue.
 */
export const LADDER_LAP_SECONDS: Record<string, Record<string, number>> = {
  'torque-and-tears-trophy': {
    'malarkey-oval': 39.5,
    'dongington': 111.8,
    'sillystone-national': 63.6,
    'brands-snatch': 105.8,
  },
  'big-badge-brawl': {
    'oultonpork': 103.6,
    'snotterton': 116.6,
    'goodwoody': 74.5,
    'thruston': 79.5,
  },
  'featherweight-frenzy': {
    'castle-cum': 62,
    'anglesleazy-coastal': 67.1,
    'thruston': 73.6,
    'goodwoody': 68.1,
  },
  'second-mortgage-series': {
    'snotterton': 101.6,
    'sillystone': 120.7,
    'oultonpork': 90.3,
    'dongington': 86.5,
    'brands-snatch': 82.7,
  },
  'third-mortgage-world-tour': {
    'spa': 123.1,
    'monza': 94.2,
    'suzuka': 109.9,
    'hockenheim': 90.8,
  },
};

/** Up the ladder: rep 300 to 800, greyed until then. */
const UP_THE_LADDER: StoryEvent[] = [
  circuit({ id: 'torque-and-tears-trophy', name: 'TORQUE AND TEARS TROPHY',
    mood: 'LEFT TURNS ARE FOR THE WEAK', venues: ['malarkey-oval', 'dongington',
      'sillystone-national', 'brands-snatch'], bands: ['road/Muscle'], rivals: 3,
    mix: mix('HOTHEADS', ['DIRTY', 1]), rep: RUNG_REGIONAL, ladder: true }),
  circuit({ id: 'big-badge-brawl', name: 'BIG BADGE BRAWL',
    mood: 'THE BADGE COST MORE THAN THE CAR', venues: ['oultonpork', 'snotterton', 'goodwoody',
      'thruston'], bands: ['road/Sports over 2.0 L'], rivals: 8,
    mix: mix('PROS', ['AGGRESSIVE', 2], ['HOTHEADS', 1]), rep: RUNG_REGIONAL, ladder: true }),
  circuit({ id: 'featherweight-frenzy', name: 'FEATHERWEIGHT FRENZY',
    mood: 'LESS CAR, MORE FEAR', venues: ['castle-cum', 'anglesleazy-coastal', 'thruston',
      'goodwoody'], bands: ['road/Lightweight'], rivals: 3,
    mix: mix('HOTHEADS', ['PROS', 1]), rep: RUNG_NATIONAL, ladder: true }),
  circuit({ id: 'second-mortgage-series', name: 'SECOND MORTGAGE SERIES',
    mood: 'BRING THE ONE YOU CAN\'T AFFORD', venues: ['snotterton', 'sillystone', 'oultonpork',
      'dongington', 'brands-snatch'], bands: ['road/Supercar'], rivals: 6,
    mix: mix('PROS', ['HOTHEADS', 2], ['AGGRESSIVE', 1]), rep: RUNG_GT, ladder: true }),
  circuit({ id: 'third-mortgage-world-tour', name: 'THIRD MORTGAGE WORLD TOUR',
    mood: 'FOUR GRAND PRIX CIRCUITS, ZERO REGRETS', venues: ['spa', 'monza', 'suzuka',
      'hockenheim'], bands: ['road/Supercar'], rivals: 6,
    mix: mix('PROS', ['HOTHEADS', 3]), rep: RUNG_TOP, ladder: true }),
];

/** Every row of ?morecircuits, in the order the plan lists them (a ladder row with its laps). */
export const MORE_CIRCUITS: StoryEvent[] = [...LOWER_END, ...UP_THE_LADDER].map((each) => (
  each.ladder ? { ...each, lapSeconds: LADDER_LAP_SECONDS[each.id] } : each));
