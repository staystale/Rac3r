// sponsorboards.ts - WHICH SPONSOR a trackside board shows (?sponsorboards). A board whose label
// names a sponsor we have approved art for keeps that sponsor; a board whose label is an advert
// (a tyre brand, a fuel station, a sponsor without approved art yet) shows one approved sponsor,
// chosen from the level and the board's place, so it is the same on every visit. Any other board
// (FINISH, STOP, a place or an event) is not an advert and keeps its label.
import { FIX } from './core/fixes.ts';
import { SPONSOR_BRANDS } from './sponsors.ts';
import type { SponsorBrand } from './sponsors.ts';
import { TYRE_BRANDS } from './cars.ts';
import { BRANDS as STATION_BRANDS } from './world/stationbrands.ts';
import { catOf } from './world/levels/category.ts';

// every name a board's label may carry as an advert: the sponsors, the tyre brands, the stations
const ADVERT_NAMES: string[] = [
  ...SPONSOR_BRANDS.map((brand) => brand.name),
  ...TYRE_BRANDS.map((brand) => brand.name),
  ...STATION_BRANDS.map((brand) => brand.name),
];
const PATTERNS = new Map<string, RegExp>();
const CHOSEN = new WeakMap<object, SponsorBrand | null>();

/**
 * Whether a label contains a name as whole words.
 * @param label the board's label, upper case
 * @param name the name to look for
 * @returns true when it does
 */
function hasName(label: string, name: string): boolean {
  let pattern = PATTERNS.get(name);
  if (!pattern) {
    pattern = new RegExp('(^|[^A-Z0-9])' + name.replace(/[^A-Z0-9 ]/g, '.') + '($|[^A-Z0-9])');
    PATTERNS.set(name, pattern);
  }
  return pattern.test(label);
}

/**
 * A whole-number hash of a text (FNV-1a), for choosing among the approved sponsors.
 * @param text the text
 * @returns an unsigned 32-bit number
 */
export function hashText(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

/**
 * Whether a board's label names an advert: a sponsor, a tyre brand or a fuel station.
 * @param label the board's label, upper case
 * @returns true when it does
 */
function isAdvertLabel(label: string): boolean {
  return ADVERT_NAMES.some((name) => hasName(label, name));
}

// m: a board narrower than this is a small sign (a speed sign, an exit panel), not a banner
export const ADVERT_MIN_M = 10;

// the words of a road warning board: it warns of what is on the road, and no sponsor stands in
// its place (a built track jump gets no sign)
const WARNING_WORDS = new Set(['STOP', 'CREST', 'JUMP', 'DIP']);

// the boards ?stagesigns keeps: a test level's functional signs (kept by identity, so the level's
// data is the same with the switch off)
const KEPT_BOARDS = new WeakSet<object>();

/**
 * Marks a board as one ?stagesigns keeps.
 * @param board the board prop
 * @returns the same board
 */
export function keepBoard<T extends object>(board: T): T {
  KEPT_BOARDS.add(board);
  return board;
}

/**
 * Whether a level still shows its written names (a building's or a village's name, a painted
 * FINISH): all do without ?stagesigns; with it only the test grounds and the drift track, whose
 * words are their instructions.
 * @param level the level (id; gen, endless)
 * @returns true when its written labels are drawn
 */
export function showsPlainLabels(
  level: { id: string; gen?: unknown; endless?: boolean }): boolean {
  if (!FIX.stagesigns) return true;
  const kind = catOf(level);
  return kind === 'test' || kind === 'drift';
}

// a distance marker (50m, 100): written on the ground of a race track too
const DISTANCE_MARK = /^\d+\s?m?$/i;

/**
 * Whether a word written on the ground (level.boards) is drawn: any word where the level shows
 * its written labels, else only a distance marker.
 * @param level the level
 * @param label the word
 * @returns true when drawn
 */
export function showsGroundWords(
  level: { id: string; gen?: unknown; endless?: boolean }, label: string): boolean {
  return showsPlainLabels(level) || DISTANCE_MARK.test(label.trim());
}

const LABEL_BRANDS = new Map<string, string | null>();

/**
 * The approved sponsor a written name stands for (a garage fascia's KUM TYRES), kept per name.
 * @param label the name
 * @returns the sponsor's id, or null when none has approved art
 */
export function sponsorIdOfLabel(label: string): string | null {
  let brandId = LABEL_BRANDS.get(label);
  if (brandId === undefined) {
    const upper = label.toUpperCase();
    const found = SPONSOR_BRANDS.find((brand) => brand.approved && hasName(upper, brand.name));
    brandId = found?.id ?? null;
    LABEL_BRANDS.set(label, brandId);
  }
  return brandId;
}

/**
 * Whether a label is only a road warning.
 * @param label the board's label
 * @returns true for STOP, CREST, JUMP or DIP
 */
export function isWarningLabel(label: string | undefined): boolean {
  return WARNING_WORDS.has((label || '').trim().toUpperCase());
}

/**
 * Whether a board is an OLD-STYLE LABEL BOARD (?stagesigns): a long board that shows only its
 * words on a dark plate (SPECTATORS, a place or event name, FINISH, RAC3R, STOP, JUMP). It is
 * not drawn, lit or made solid, on every level. Not one: an advert showing a sponsor's picture
 * (a dressed board, or an advert label under ?sponsorboards), a small sign, an exit panel, and
 * a board marked by keepBoard (a test level's functional sign).
 * @param board the board prop (kind, label, width, blue, sponsor)
 * @returns true when it is not to be drawn, lit or made solid
 */
export function isOldBanner(board: { kind: string; label?: string; signW?: number;
  blue?: boolean; sponsor?: string }): boolean {
  if (!FIX.stagesigns || board.kind !== 'board' || board.blue || KEPT_BOARDS.has(board)) {
    return false;
  }
  if ((board.signW ?? ADVERT_MIN_M) < ADVERT_MIN_M) return false;
  if (board.sponsor) return false;
  return !(FIX.sponsorboards && isAdvertLabel((board.label || '').toUpperCase()));
}

// the sponsor of the Story event running, set by the Story launch (none in Test mode)
let eventSponsorId: string | null = null;
// the share of an advert board that carries the event's sponsor (percent; the others stay as laid)
const EVENT_BOARD_PERCENT = 35;

/**
 * Sets the sponsor the running event's boards carry.
 * @param brandId the sponsor's id, or null for none
 */
export function setEventSponsor(brandId: string | null): void {
  eventSponsorId = brandId;
}

/**
 * The sponsor of the running event, when this advert board is one of the share that carries it.
 * @param board the board prop (x, y in metres)
 * @param levelId the level it stands in
 * @returns the sponsor's id, or null
 */
export function eventBoardBrand(board: { x: number; y: number }, levelId: string): string | null {
  if (!eventSponsorId) return null;
  const seed = 'event:' + levelId + ':' + Math.round(board.x) + ':' + Math.round(board.y);
  return hashText(seed) % 100 < EVENT_BOARD_PERCENT ? eventSponsorId : null;
}

/**
 * The sponsor a board advertises, kept per board (nothing is built again each frame).
 * @param board the board prop (label, x, y in metres)
 * @param levelId the level it stands in
 * @returns the sponsor, or null when the board is not an advert
 */
export function sponsorOfBoard(
  board: { label?: string; x: number; y: number }, levelId: string): SponsorBrand | null {
  const kept = CHOSEN.get(board);
  if (kept !== undefined) return kept;
  const label = (board.label || '').toUpperCase();
  const own = SPONSOR_BRANDS.find((brand) => hasName(label, brand.name));
  const approved = SPONSOR_BRANDS.filter((brand) => brand.approved);
  let chosen: SponsorBrand | null = null;
  if (own && own.approved) chosen = own;
  else if (isAdvertLabel(label)) {
    const seed = levelId + ':' + Math.round(board.x) + ':' + Math.round(board.y);
    chosen = approved[hashText(seed) % approved.length];
  }
  CHOSEN.set(board, chosen);
  return chosen;
}
