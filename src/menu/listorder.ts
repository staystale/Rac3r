// menu/listorder.ts - THE ORDER OF THE TEST MODE LISTS. Tracks: each category in sections, the
// gentle and local first, the big, foreign and extreme last; short before long inside a section.
// Cars: by class in the garage's class order (carclass.ts), slowest to quickest inside a class.
// Display only: LEVELS, ROSTER and the class lists keep their own order (the AI field and the
// Story offers are dealt from those).
import { CLASSES, ROSTER } from '../cars.ts';
import { CAR_CLASSES, carClassOf, seriesOf } from '../carclass.ts';
import { peakPowerKw, rallyRowOf } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import type { Level } from '../world/types.ts';

/** One section of a category's list: its heading and its levels, first to last. */
interface TrackSection { name: string; ids: string[] }

const TRACK_SECTIONS: Record<string, TrackSection[]> = {
  circuits: [
    { name: 'SHORT CIRCUITS', ids: ['malarkey-oval', 'malarkey', 'pembreezy', 'knobhill-circuit',
      'blighty', 'sillystone-national', 'castle-cum'] },
    { name: 'LONGER CIRCUITS', ids: ['anglesleazy-club', 'anglesleazy-national',
      'anglesleazy-coastal', 'anglesleazy', 'cadwallop-club', 'cadwallop', 'croughed-club',
      'croughed', 'thruston', 'goodwoody', 'brands-snatch-indy', 'brands-snatch',
      'dongington-national', 'dongington', 'oultonpork-fosters', 'oultonpork-island',
      'oultonpork', 'snotterton-100', 'snotterton-200', 'snotterton'] },
  ],
  f1: [
    { name: '', ids: ['sillystone', 'zandvoort', 'redbullring', 'interlagos', 'montreal',
      'hockenheim', 'imola', 'mugello', 'yasmarina', 'albertpark', 'monza', 'suzuka', 'spa',
      'moanaco'] },
  ],
  world: [{ name: '', ids: ['lagunaseca', 'bathurst', 'lemans', 'nordschlep'] }],
  rally: [
    { name: 'LOCAL RALLIES', ids: ['sweaty-lamb', 'killder'] },
    { name: 'PAIRS-DAKKAR', ids: ['dakar-1', 'dakar-2', 'dakar-3', 'dakar-4', 'dakar-5',
      'dakar-6'] },
    { name: 'WRC', ids: ['turini-1', 'turini-2', 'ouninpohja', 'sardinia', 'safari', 'acropolis',
      'fafe', 'panzer', 'condor', 'whaanga', 'corsica', 'mexico', 'japan', 'croatia',
      'estonia'] },
  ],
  hillclimb: [
    { name: 'BRITISH HILL CLIMBS', ids: ['shelsley-squalls', 'gurston-frown', 'prescot-free',
      'lotion-park', 'hairwood-hill'] },
    { name: 'BIG MOUNTAINS', ids: ['hairuna-pass', 'les-danglers', 'spikes-peak'] },
  ],
  rx: [
    { name: 'CLUB RALLYCROSS', ids: ['slidden-hill', 'knobhill', 'croughedrx', 'blightyrx',
      'pembreezyrx'] },
    { name: 'WORLD RALLYCROSS', ids: ['holyjeez', 'nitrousnook'] },
    { name: 'HEAD TO HEAD AND STADIUMS', ids: ['crossovercross', 'wobbly', 'stadeprance',
      'birdsmess', 'xgayms'] },
  ],
  sst: [{ name: '', ids: ['sst-brands-indy', 'sst-wobbly', 'sst-birdsmess', 'sst-nitrousnook',
    'sst-lalively'] }],
  drift: [{ name: '', ids: ['slidden-drift', 'knobhill-drift', 'mayhem-drift', 'ebisoo',
    'fudji-drift'] }],
  ovals: [
    { name: 'SHORT OVALS', ids: ['grass-track', 'stock-car', 'oldwobbly', 'grassoval-meet',
      'grassoval-speedway'] },
    { name: 'NAFFCAR SPEEDWAYS', ids: ['naffcar', 'dieatona', 'dieatona-road'] },
  ],
  test: [{ name: '', ids: ['testcentre', 'test-track', 'sandbox', 'bowling-alley', 'rough-patch',
    'crash-bench', 'lab'] }],
};

/** A category's levels under one heading ('' for none). */
export interface LevelSection { name: string; levels: Level[] }

/**
 * A category's levels in the menu's sections and order. One not named in the table (a stage from
 * the generator, a new track) comes last, without a heading.
 * @param catId the category (menu/tracks.ts CATS)
 * @param levels its levels, in any order
 * @returns its sections with a level in them
 */
export function sectionsOf(catId: string, levels: Level[]): LevelSection[] {
  const table = TRACK_SECTIONS[catId];
  if (!table) return [{ name: '', levels }];
  const named = new Set(table.flatMap((section) => section.ids));
  const sections = table.map((section) => ({ name: section.name,
    levels: section.ids.flatMap((levelId) =>
      levels.filter((level) => level.id === levelId)) }));
  sections.push({ name: '', levels: levels.filter((level) => !named.has(level.id)) });
  return sections.filter((section) => section.levels.length > 0);
}

/**
 * A level list in the menu's order, without its sections.
 * @param catId the category
 * @param levels its levels
 * @returns the same levels, ordered
 */
export const inTrackOrder = (catId: string, levels: Level[]): Level[] =>
  sectionsOf(catId, levels).flatMap((section) => section.levels);

/** One entry of the car picker: a car, as itself (build null) or as a race version. */
export interface CarEntry { car: { id: string }; build: string | null }

const RANKS = new Map<string, number>();
// class places apart: more than any car's kW per tonne
const CLASS_STEP = 100000;
// the garage lists a class of old city cars after the modern small hatches; here it comes first
const CITY_PLACES_UP = 1.5;

/**
 * A picker entry's place: its family and class in the garage's order, then its power to weight
 * (kW per tonne, its road row's or its race row's), the weakest first.
 */
function rankOf(entry: CarEntry): number {
  const key = entry.build ?? roadIdOf(entry.car.id) + '|road';
  const known = RANKS.get(key);
  if (known !== undefined) return known;
  const carClass = entry.build ? seriesOf(entry.build) : carClassOf(entry.car.id);
  const row = entry.build ? rallyRowOf(entry.build)
    : ROSTER.find((each) => each.id === roadIdOf(entry.car.id));
  const power = row ? peakPowerKw(row.curve) / (row.mass / 1000) : 0;
  const place = (carClass ? CAR_CLASSES.indexOf(carClass) : 0)
    - (carClass?.band.endsWith('City') ? CITY_PLACES_UP : 0);
  const family = CLASSES.findIndex((each) => each.id === carClass?.family);
  const rank = (family * CAR_CLASSES.length + place) * CLASS_STEP + power;
  RANKS.set(key, rank);
  return rank;
}

/**
 * Puts the car picker's entries in order: class by class, slowest to quickest in each.
 * @param entries the entries
 * @returns a new list
 */
export const inCarOrder = <Entry extends CarEntry>(entries: Entry[]): Entry[] =>
  [...entries].sort((one, two) => rankOf(one) - rankOf(two));
