// menu/whdata.ts - WHAT THE TYRE WAREHOUSE HOLDS AND WHERE (?tyrewarehouse): every tyre sold stands
// in ONE bay, by the class it is made for, its brands side by side on pallets; the layout in art
// px (one art px is a few screen px). No DOM: node counts it (tools/warehousecheck.mjs).
import { TYRES, TYRE_BRANDS } from '../cars.ts';
import { USE_CONDITIONS, usesOf } from '../tyreuse.ts';
import type { Tyre } from '../cars.ts';

/** art px: one stack's cell */
export const CELL = 17;
// art px: the entrance (door, counter, the used cage) above the first bay
const ENTRANCE = 70;
// art px: a bay's heading is this tall for each line of its name (10 px capitals and their edge),
// one row of pallets is this tall (stack, tape, gap), and the gap under a bay
export const HEADING_LINE = 14, HEADING_TOP = 4;
const ROW = 28, BAY_GAP = 10;
// art px: the walls' width on the left (wide screens keep the phone's notch clear) and the right
const WALL_RIGHT = 4, WALL_LEFT_TALL = 4, WALL_LEFT_WIDE = 15, WIDE_FROM = 200;
// art px: the used cage's size and place from the right wall, and its four stacks' places
const CAGE = 40, CAGE_FROM_RIGHT = 42, CAGE_TOP = 26, CAGE_STEP = 18;
// art px: the room under the last bay (the bottom wall)
const END_ROOM = 24;

/** One bay of the floor. */
export interface BayDef {
  id: string; words: string; lines: string[]; buttons: string[];
  colour: string;   // the class button's colour
  paint: string;   // the floor paint of the name: the class's hue, bright enough for the concrete
}

/** @returns how tall a bay's heading is, art px */
export const headingOf = (def: BayDef): number => HEADING_TOP + HEADING_LINE * def.lines.length;

const colourOf = (use: string): string => USE_CONDITIONS.find((each) => each.id === use)!.colour;

// the bays, in the order down the floor; dirt has no tyres of its own (every dirt tyre is also made
// for gravel or mud), so GRAVEL + DIRT is one bay with both buttons
export const BAYS: BayDef[] = [
  { id: 'dry', words: 'DRY', lines: ['DRY'], buttons: ['dry'], colour: colourOf('dry'),
    paint: '#d4d4dc' },
  { id: 'wet', words: 'WET', lines: ['WET'], buttons: ['wet'], colour: colourOf('wet'),
    paint: '#62b0ff' },
  { id: 'gravel', words: 'GRAVEL+DIRT', lines: ['GRAVEL', '+DIRT'], buttons: ['gravel', 'dirt'],
    colour: colourOf('gravel'), paint: '#e6bd78' },
  { id: 'mud', words: 'MUD', lines: ['MUD'], buttons: ['mud'], colour: colourOf('mud'),
    paint: '#d49a5c' },
  { id: 'sand', words: 'SAND', lines: ['SAND'], buttons: ['sand'], colour: colourOf('sand'),
    paint: '#f2dc96' },
  { id: 'snow', words: 'SNOW', lines: ['SNOW'], buttons: ['snow'], colour: colourOf('snow'),
    paint: '#f2f8ff' },
  { id: 'mix', words: 'MIXED', lines: ['MIXED'], buttons: ['mix'], colour: colourOf('mix'),
    paint: '#a6dc72' },
];

// a tyre made for several classes stands in the first of these it is made for
const HOME_ORDER = ['snow', 'wet', 'mix', 'gravel', 'mud', 'sand', 'dirt', 'dry'];

/**
 * The bay a tyre stands in.
 * @param tyre the tyre
 * @returns the bay's id
 */
export function bayOf(tyre: Tyre): string {
  const uses = usesOf(tyre.id), home = HOME_ORDER.find((use) => uses.includes(use)) ?? 'dry';
  return home === 'dirt' ? 'gravel' : home;
}

/** One stack placed on the floor: its tyre, its centre and its bay. */
export interface Standing { tyre: string; x: number; y: number; bay: string }

/** A strip of brand tape under a run of pallets. */
export interface Tape { x: number; top: number; width: number; brand: string; colour: string }

/** One bay as laid out: where it stands. */
export interface BayPlace { def: BayDef; y: number; height: number; x: number; width: number;
  left: number }

/** The whole floor. */
export interface Layout {
  width: number; height: number; wide: boolean; wallLeft: number; wallRight: number;
  entrance: number; items: Standing[]; tapes: Tape[]; bays: BayPlace[];
  cage: { x: number; y: number; size: number; spots: { x: number; y: number }[] };
}

/** Places the stacks of one bay: its brands side by side, wrapping at the bay's width. */
function placeBay(def: BayDef, field: { left: number; cols: number; top: number },
  out: { items: Standing[]; tapes: Tape[] }): number {
  let top = field.top + headingOf(def), col = 0;
  for (const brand of TYRE_BRANDS) {
    const rest = TYRES.filter((tyre) => bayOf(tyre) === def.id && tyre.brand === brand.id)
      .sort((one, two) => one.price - two.price);
    let isFirst = true;
    while (rest.length) {
      const wraps = isFirst && rest.length <= field.cols && col + rest.length > field.cols;
      if (col >= field.cols || wraps) {
        col = 0;
        top += ROW;
      }
      const take = rest.splice(0, Math.min(rest.length, field.cols - col));
      const left = field.left + col * CELL;
      out.tapes.push({ x: left, top: top + 18, width: take.length * CELL, brand: brand.id,
        colour: brand.col });
      take.forEach((tyre, place) => out.items.push({ tyre: tyre.id,
        x: left + place * CELL + CELL / 2, y: top + CELL / 2 + 1, bay: def.id }));
      col += take.length;
      isFirst = false;
    }
  }
  return top + ROW + BAY_GAP;
}

/**
 * Lays the floor out.
 * @param width the floor's width, art px
 * @returns the layout (wide floors set two bays side by side)
 */
export function layoutFloor(width: number): Layout {
  const wide = width > WIDE_FROM, wallLeft = wide ? WALL_LEFT_WIDE : WALL_LEFT_TALL;
  const out = { items: [] as Standing[], tapes: [] as Tape[] }, bays: BayPlace[] = [];
  const per = wide ? 2 : 1, span = Math.floor((width - WALL_RIGHT - wallLeft - 2) / per);
  const cols = Math.max(1, Math.floor((span - 2) / CELL));
  let top = ENTRANCE + 2;
  for (let first = 0; first < BAYS.length; first += per) {
    let end = top;
    const row = BAYS.slice(first, first + per);
    row.forEach((def, side) => {
      const x = wallLeft + 1 + side * span;
      const left = x + 1 + Math.floor((span - 2 - cols * CELL) / 2);
      end = Math.max(end, placeBay(def, { left, cols, top }, out));
      bays.push({ def, y: top, height: 0, x, width: span - 1, left });
    });
    for (const place of bays.slice(-row.length)) place.height = end - place.y;
    top = end;
  }
  const cageX = width - WALL_RIGHT - CAGE_FROM_RIGHT;
  const spots = [0, 1, 2, 3].map((place) => ({ x: cageX + 3 + (place % 2) * CAGE_STEP + 8,
    y: CAGE_TOP + 3 + Math.floor(place / 2) * CAGE_STEP + 8 }));
  return { width, height: top + END_ROOM, wide, wallLeft, wallRight: WALL_RIGHT,
    entrance: ENTRANCE, ...out, bays, cage: { x: cageX, y: CAGE_TOP, size: CAGE, spots } };
}
