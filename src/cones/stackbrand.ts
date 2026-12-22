// cones/stackbrand.ts - ?tyrebrand: the brand a tyre lying on its side carries when nothing gave
// it one (a level's tyre stacks and walls, a loose tyre). Seeded by the tyre's place, so it is the
// same on every visit, and weighted toward the tyre brands the level's own boards advertise.
import { TYRE_BRANDS } from '../cars.ts';
import { hash2d } from '../core/random.ts';

// how many times likelier a brand a board of the level names is than one it does not
const ADVERTISED_WEIGHT = 4;
const placeHash = hash2d(0x7b4d);

/** What a level shows of its adverts: the boards' and props' labels. */
interface BoardedLevel {
  boards?: { label?: string }[];
  props?: { kind?: string; label?: string }[];
}

// each level's brands with the running total of their weights, made once per level
const TABLES = new WeakMap<object, { colours: string[]; totals: number[] }>();

/**
 * The brands a level may use: every tyre brand, those its boards name weighted more.
 * @param level the level
 * @returns the colours and the running totals of their weights
 */
function tableOf(level: BoardedLevel): { colours: string[]; totals: number[] } {
  let table = TABLES.get(level);
  if (table) return table;
  const labels = [...(level.boards ?? []).map((board) => board.label ?? ''),
    ...(level.props ?? []).filter((prop) => prop.kind === 'board').map((prop) => prop.label ?? '')]
    .map((label) => label.toUpperCase());
  let total = 0;
  const totals = TYRE_BRANDS.map((brand) => {
    total += labels.some((label) => label.includes(brand.name)) ? ADVERTISED_WEIGHT : 1;
    return total;
  });
  table = { colours: TYRE_BRANDS.map((brand) => brand.col), totals };
  TABLES.set(level, table);
  return table;
}

/**
 * The brand colour of a tyre or stack standing at a place.
 * @param level the level it stands in
 * @param x its place, m
 * @param y its place, m
 * @returns the brand's colour
 */
export function brandColourAt(level: BoardedLevel, x: number, y: number): string {
  const table = tableOf(level);
  const sum = table.totals[table.totals.length - 1];
  const pick = placeHash(Math.round(x * 10), Math.round(y * 10)) * sum;
  const index = table.totals.findIndex((total) => pick < total);
  return table.colours[index < 0 ? 0 : index];
}
