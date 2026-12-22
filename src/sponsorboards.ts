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

// the words of a road warning board: it lies by the road and warns of what is on it
const WARNING_WORDS = new Set(['STOP', 'CREST', 'JUMP', 'DIP']);

/**
 * Whether a board is a ROAD WARNING (?stagesigns): a long board whose label is only a warning
 * (STOP, CREST, JUMP, DIP). The yellow crest signs (world/crestsigns.ts) and the road itself
 * warn instead; every other board (a place, an event, FINISH, an advert) stays.
 * @param board the board prop (kind, label, width, blue)
 * @returns true when it is not to be drawn, lit or made solid
 */
export function isRoadWarning(
  board: { kind: string; label?: string; signW?: number; blue?: boolean }): boolean {
  if (!FIX.stagesigns || board.kind !== 'board' || board.blue) return false;
  if ((board.signW ?? ADVERT_MIN_M) < ADVERT_MIN_M || FIX.stickersample) return false;
  return WARNING_WORDS.has((board.label || '').trim().toUpperCase());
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
