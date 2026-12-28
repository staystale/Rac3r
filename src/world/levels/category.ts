// TRACK CATEGORIES: a level's kind, by id, else generated / set rally stages -> rally, endless ->
// roads, anything new and unlisted -> circuits (so a new level is never hidden). The menu groups
// the track list by it (menu/tracks.ts) and the lamp plan lights each kind its own way
// (world/lampplan.ts).
import type { Level } from '../types.ts';
import { LAP_METRES } from './laplengths.ts';

const CAT_OF: Record<string, string> = { 'test-track': 'circuits', thruston: 'circuits',
  'castle-cum': 'circuits', 'brands-snatch': 'circuits', 'brands-snatch-indy': 'circuits',
  snotterton: 'circuits', 'snotterton-200': 'circuits', 'snotterton-100': 'circuits',
  'knobhill-circuit': 'circuits', dongington: 'circuits', 'dongington-national': 'circuits',
  sillystone: 'circuits', 'sillystone-national': 'circuits', oultonpork: 'circuits',
  'oultonpork-island': 'circuits', 'oultonpork-fosters': 'circuits', cadwallop: 'circuits',
  'cadwallop-club': 'circuits', malarkey: 'circuits', 'malarkey-oval': 'circuits',
  anglesleazy: 'circuits', 'anglesleazy-coastal': 'circuits', 'anglesleazy-national': 'circuits',
  'anglesleazy-club': 'circuits', goodwoody: 'circuits', croughed: 'circuits',
  'croughed-club': 'circuits', pembreezy: 'circuits', spa: 'circuits', monza: 'circuits',
  nordschlep: 'circuits',
  lemans: 'circuits', suzuka: 'circuits', yasmarina: 'circuits', hockenheim: 'circuits',
  mugello: 'circuits', albertpark: 'circuits', redbullring: 'circuits',
  interlagos: 'circuits', imola: 'circuits', zandvoort: 'circuits', lagunaseca: 'circuits',
  montreal: 'circuits',
  bathurst: 'circuits', moanaco: 'circuits',
  'sweaty-lamb': 'rally', killder: 'rally',
  // (the hill climb: point to point as a stage - its own category with its menu, a later round)
  'spikes-peak': 'rally', 'turini-1': 'rally', 'turini-2': 'rally',
  ouninpohja: 'rally', sardinia: 'rally',
  safari: 'rally', acropolis: 'rally', fafe: 'rally', panzer: 'rally',
  condor: 'rally', whaanga: 'rally', corsica: 'rally', mexico: 'rally',
  japan: 'rally', croatia: 'rally', estonia: 'rally',
  'dakar-1': 'rally',
  'dakar-2': 'rally',
  'dakar-3': 'rally',
  'dakar-4': 'rally',
  'dakar-5': 'rally',
  'dakar-6': 'rally',
  'shelsley-squalls': 'rally', 'prescot-free': 'rally', 'gurston-frown': 'rally',
  'hairwood-hill': 'rally', 'lotion-park': 'rally', 'les-danglers': 'rally',
  'hairuna-pass': 'rally', knobhill: 'rx',
  'slidden-hill': 'rx',
  wobbly: 'rx',
  'sst-lalively': 'rx', 'sst-nitrousnook': 'rx', 'sst-wobbly': 'rx', 'sst-birdsmess': 'rx',
  'sst-brands-indy': 'circuits',
  stadeprance: 'rx', birdsmess: 'rx', crossovercross: 'rx', xgayms: 'rx', holyjeez: 'rx',
  nitrousnook: 'rx',
  croughedrx: 'rx', pembreezyrx: 'rx', blightyrx: 'rx', blighty: 'circuits',
  'grass-track': 'ovals', dieatona: 'ovals', 'dieatona-road': 'ovals', 'stock-car': 'ovals',
  naffcar: 'ovals', oldwobbly: 'ovals', 'grassoval-speedway': 'ovals',
  'grassoval-meet': 'ovals',
  ebisoo: 'drift', 'mayhem-drift': 'drift', 'slidden-drift': 'drift',
  'knobhill-drift': 'drift', 'fudji-drift': 'drift',
  lab: 'test', sandbox: 'test', 'bowling-alley': 'test', 'rough-patch': 'test',
  'crash-bench': 'test', testcentre: 'test',
  // ?storyhub: your home (lit and kept as a test ground; never listed: menu/tracks.ts)
  storyhub: 'test', 'storyhub-flat': 'test' };

/**
 * A level's category.
 * @param level the level (id; gen for a generated stage, endless for the highway)
 * @returns circuits, rally, rx, ovals, roads or test
 */
export const catOf = (level: { id: string; gen?: unknown; endless?: boolean }): string =>
  CAT_OF[level.id] || (level.gen ? 'rally' : level.endless ? 'roads' : 'circuits');

// the categories with a grid or a start order: a driver's race number is worn there (?racenum);
// the highway (roads) and the test grounds are free driving
const ORGANISED = new Set(['circuits', 'rally', 'rx', 'ovals', 'drift']);

/**
 * Whether a level is an organised event (a grid or a start order), where a driver's race number
 * is worn.
 * @param level the level
 * @returns true for circuits, rally stages, rallycross and ovals; false for free driving
 */
export const isOrganised = (level: { id: string; gen?: unknown; endless?: boolean }): boolean =>
  ORGANISED.has(catOf(level));

// listed in the menu under another category than its kind (owner 11-09: "The test track should
// go with other test tracks" - it is still lit and rained on as a circuit); the world
// championship circuits under WORLD CIRCUITS (owner 11-09: "categorise stuff") - still circuits
// by kind (lit, rained on and raced as one)
// SPIKES PEAK under HILL CLIMBS (owner 11-22: "Hill climb should be it's own track type"; still a
// point-to-point stage by kind - lit and raced as one)
const LISTED_UNDER: Record<string, string> = { 'test-track': 'test', spa: 'world', monza: 'world',
  nordschlep: 'world', lemans: 'world', suzuka: 'world', yasmarina: 'world', hockenheim: 'world',
  mugello: 'world', albertpark: 'world', redbullring: 'world', interlagos: 'world',
  imola: 'world',
  zandvoort: 'world',
  lagunaseca: 'world',
  montreal: 'world',
  bathurst: 'world', moanaco: 'world', 'spikes-peak': 'hillclimb',
  'shelsley-squalls': 'hillclimb', 'prescot-free': 'hillclimb', 'gurston-frown': 'hillclimb',
  'hairwood-hill': 'hillclimb', 'lotion-park': 'hillclimb', 'les-danglers': 'hillclimb',
  'hairuna-pass': 'hillclimb',
  'sst-lalively': 'sst', 'sst-nitrousnook': 'sst', 'sst-wobbly': 'sst',
  'sst-birdsmess': 'sst', 'sst-brands-indy': 'sst' };

// the circuits on the current Formula One calendar (2026 and 2027) listed under F1
// CIRCUITS; the GP layout only (Sillystone National stays a UK circuit); Spa, on the F1 and GT
// calendars both, listed once, under F1; Hockenheem and Mugellow (the GP layouts)
// are listed there too
const F1_LISTED = new Set(['sillystone', 'moanaco', 'spa', 'monza', 'suzuka', 'yasmarina',
  'hockenheim', 'mugello', 'albertpark', 'redbullring', 'interlagos',
  'imola', 'zandvoort', 'montreal']);

/**
 * The category a level is listed under in the menu (menu/tracks.ts).
 * @param level the level
 * @returns circuits, f1, world, rally, hillclimb, rx, ovals, roads or test
 */
export const menuCatOf = (level: { id: string; gen?: unknown; endless?: boolean }): string =>
  (F1_LISTED.has(level.id) ? 'f1' : '') || LISTED_UNDER[level.id] || catOf(level);

/**
 * A level's lap (a rally stage's length), m, for the menu (owner 11-09: "Can tracks show their
 * length when selecting them / Especially between version of themselves"): a level built on first
 * use from what it carries before (Level._lap: a venue's traced road), a generated stage from its
 * recipe; 0 for the endless roads and the test grounds (no lap).
 * @param level the level
 * @returns metres (0: none to show)
 */
export function lapOf(level: Level): number {
  if (level.endless || catOf(level) === 'test') return 0;
  if (level._lap) return level._lap();
  if (level.gen?.km) return level.gen.km * 1000;
  // a stage with a set finish shows the stage you drive, not its road's run-out
  if (level.stage?.finish) return level.stage.finish;
  if (level.subtrack) return level.subtrack.totalDist || 0;
  return builtLapOf(level);
}

/**
 * The lap of a level the game builds on first use and carries no length before (a set rally
 * stage, a hill climb; owner 12-17: "some track cards show no length"): its stage finish from one
 * build, a generated stage's rounded as its own km is. Only the table's measuring
 * (tools/laplengths.mjs) and a level not in the table come here.
 * @param level the level
 * @returns metres (0: none to show)
 */
function builtLapOf(level: Level): number {
  const built = level._build?.();
  if (built?.gen?.km) return built.gen.km * 1000;
  return built?.stage?.finish || 0;
}

/**
 * A level's lap for the menu's track cards: the pre-measured length (laplengths.ts, written by
 * tools/laplengths.mjs from lapOf; its --check keeps it true), so opening a list traces no venue;
 * a level not in it (no lap, or not measured yet) is measured.
 * @param level the level
 * @returns metres (0: none to show)
 */
export function menuLapOf(level: Level): number {
  const stored = LAP_METRES[level.id];
  return stored === undefined ? lapOf(level) : stored;
}
