// menu/symbols.ts - THE SMALL PIXEL SYMBOLS OF THE CLEAR CARDS (?clearcards): weather, surface, and
// the card marks (rounds, laps, rivals, a car, a tick, a cross, a padlock), each a few rows of
// letters drawn one art pixel at a time as menu/trophy.ts draws its cup, with a dark outline put
// round every shape so it reads on any backing. One module, so every card says the same thing the
// same way.
import { MENU_COL } from './palette.ts';
import type { WeatherKind } from '../world/weather.ts';

/** Every symbol there is. */
export type SymbolName = 'sun' | 'cloud' | 'drizzle' | 'rain' | 'heavy' | 'snow' | 'fog' | 'night'
  | 'tarmac' | 'gravel' | 'dirt' | 'grass' | 'snowroad' | 'sand'
  | 'rounds' | 'laps' | 'rivals' | 'car' | 'tick' | 'cross' | 'padlock' | 'ahead' | 'level'
  | 'behind';

// a letter a pixel: the ink of each (the dark outline is added round the shape)
const INKS: Record<string, string> = {
  y: '#ffd23a', o: '#ff8a1a', w: '#e8eef4', g: '#a8b4c4', d: '#5a6678', D: '#38404e',
  b: '#4fb4ff', s: '#ffffff', m: '#f4e8b0', M: '#c8a850', r: MENU_COL.bad, u: '#4f9be0',
  l: MENU_COL.good, t: '#4a4a56', T: '#8a8a96', e: '#b0a090', E: '#7a6e62', n: '#9c6a3a',
  N: '#6a4020', a: '#4fb04a', A: '#2e7a36', q: '#e8c878', p: '#c07c10', z: '#b8d8f0',
  c: '#2c3a4c', k: '#1a1218',
};
const OUTLINE = '#1a1218';

const CLOUD = ['....www......', '..wwwwwww....', '.wwwwwwwwww..', 'wwwwwwwwwwwww',
  '.ggggggggggg.'];
const STORM = CLOUD.map((row) => row.replace(/w/g, 'd').replace(/g/g, 'D'));
const SIDE_CAR = ['....rrrrrr....', '...rllrllrr...', '..rrllrllrrr..', 'rrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrr', 'rcccrrrrrcccrr', '.cTTc....cTTc.', '..cc......cc..'];

const GRIDS: Record<SymbolName, string[]> = {
  sun: ['......o......', '..o...o...o..', '...o.yyy.o...', '....yyyyy....', '...yyyyyyy...',
    'o..yyyyyyy..o', '...yyyyyyy...', '....yyyyy....', '...o.yyy.o...', '..o...o...o..',
    '......o......'],
  cloud: CLOUD,
  drizzle: [...CLOUD, '.............', '...b.....b...', '...b.....b...'],
  rain: [...CLOUD, '.............', '..b...b...b..', '.b...b...b...', '..b...b...b..',
    '.b...b...b...'],
  heavy: [...STORM, '.............', '.b..b..b..b..', 'b..b..b..b...', '.b..b..b..b..',
    'b..b..b..b...'],
  snow: [...CLOUD, '.............', '..s...s...s..', '....s...s....', '..s...s...s..'],
  fog: ['..wwwwwwwww..', '.............', '.ggggggggggg.', '.............', '...wwwwwwww..',
    '.............', '.ggggggggggg.'],
  night: ['....mmmm.....', '..mmmmM......', '.mmmmM.....s.', '.mmmM........', 'mmmmM........',
    'mmmmM....s...', 'mmmmM........', '.mmmmM.....s.', '..mmmmM......', '....MMMM.....'],
  tarmac: ['ttttttttttttt', 'ttttttttttttt', 'ttttttttttttt', 'TTTttTTTttTTT', 'ttttttttttttt',
    'ttttttttttttt', 'ttttttttttttt'],
  gravel: ['eeEeeeEeeEeee', 'eEeeeeeeEeeEe', 'eeeEeeEeeeeee', 'EeeeeeeeEeeEe', 'eeEeEeeeeeEee',
    'eeeeeEeeEeeee', 'eEeeeeeeeeEee'],
  dirt: ['nnnnnnnnnnnnn', 'nNNNnnnnNNNnn', 'nnnnnnnnnnnnn', 'nnnnNnnnnnnNn', 'nNNNnnnnNNNnn',
    'nnnnnnnnnnnnn', 'nnnnnnnnnnnnn'],
  grass: ['aaaaaaaaaaaaa', 'aAaaaaAaaaaAa', 'aAAaaaAAaaaAA', 'aaaaaaaaaaaaa', 'aaAaaaaAaaaaA',
    'aAAaaaaAAaaaa', 'aaaaaaaaaaaaa'],
  snowroad: ['sssssssssssss', 'sszsssssszsss', 'sssssssssssss', 'szssszsssssss', 'sssssssszssss',
    'sssszsssssszs', 'sssssssssssss'],
  sand: ['qqqqqqqqqqqqq', 'qqpqqqqqqqpqq', 'qqqqqqpqqqqqq', 'qpqqqqqqqqqpq', 'qqqqqpqqqqqqq',
    'qqqqqqqqpqqqq', 'qqqqqqqqqqqqq'],
  rounds: ['pwwDDwwDD', 'pwwDDwwDD', 'pDDwwDDww', 'pDDwwDDww', 'pwwDDwwDD', 'pwwDDwwDD',
    'p........', 'p........', 'p........'],
  laps: ['..lllllll..', '.ll.....ll.', 'll.......ll', 'l.....lllll', 'll.....lll.', '.ll.....l..',
    '..lllll....'],
  rivals: [...SIDE_CAR.map((row) => '...' + row), ...SIDE_CAR.map((row) => row.replace(/r/g, 'u')
    + '...')],
  car: SIDE_CAR,
  tick: ['......ll', '.....lll', 'll..lll.', 'llllll..', '.llll...', '..ll....'],
  cross: ['rr...rr', 'rrr.rrr', '.rrrrr.', '..rrr..', '.rrrrr.', 'rrr.rrr', 'rr...rr'],
  ahead: ['...l...', '..lll..', '.lllll.', 'lllllll', '..lll..', '..lll..', '..lll..'],
  behind: ['..rrr..', '..rrr..', '..rrr..', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  level: ['wwwwwww', 'wwwwwww', '.......', 'wwwwwww', 'wwwwwww'],
  padlock: ['..ggggg..', '.gg...gg.', '.g.....g.', '.g.....g.', 'ooooooooo', 'oyyyyyyyo',
    'oyyykyyyo', 'oyyykyyyo', 'oyyyyyyyo', 'ooooooooo'],
};

const FORECAST_SYMBOL: Partial<Record<WeatherKind, SymbolName>> = {
  drizzle: 'drizzle', rain: 'rain', heavy: 'heavy', flurry: 'snow', snow: 'snow',
};

/** Every symbol's name, in the order of the symbol sheet. */
export const SYMBOL_NAMES = Object.keys(GRIDS) as SymbolName[];

/**
 * The symbol of a forecast's weather.
 * @param kind the forecast's kind, or null for a dry round
 * @returns the symbol's name
 */
export const weatherSymbolOf = (kind: WeatherKind | null): SymbolName =>
  (kind && FORECAST_SYMBOL[kind]) || 'sun';

/** A symbol's pixels: its size and a colour (or '' for none) for each. */
export interface SymbolPixels { width: number; height: number; colours: string[][] }

/**
 * A symbol's pixels with the dark outline put round its shape (one pixel wider on every side).
 * @param name the symbol
 * @returns the size and the colour of each pixel
 */
export function symbolPixels(name: SymbolName): SymbolPixels {
  const grid = GRIDS[name], width = Math.max(...grid.map((row) => row.length)) + 2;
  const height = grid.length + 2;
  const at = (row: number, column: number): string => {
    const mark = grid[row]?.[column];
    return mark && INKS[mark] ? mark : '';
  };
  const colours = Array.from({ length: height }, (unused, y) => Array.from({ length: width },
    (unused2, x) => {
      const mark = at(y - 1, x - 1);
      if (mark) return INKS[mark];
      const isNear = [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dy, dx]) =>
        at(y - 1 + dy, x - 1 + dx));
      return isNear ? OUTLINE : '';
    }));
  return { width, height, colours };
}

/**
 * Draws a symbol on a canvas, one art pixel a block, with a dark outline round the shape.
 * @param name the symbol
 * @param scale screen pixels an art pixel
 * @returns the canvas
 */
export function makeSymbol(name: SymbolName, scale: number): HTMLCanvasElement {
  const { width, height, colours } = symbolPixels(name), canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = `width:${width * scale}px;height:${height * scale}px;`
    + 'image-rendering:pixelated;flex:none;display:block';
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  colours.forEach((line, y) => line.forEach((colour, x) => {
    if (!colour) return;
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, 1, 1);
  }));
  return canvas;
}

/**
 * Puts a symbol at the end of a parent.
 * @param parent the element
 * @param name the symbol
 * @param scale screen pixels an art pixel
 * @returns the canvas
 */
export function addSymbol(parent: HTMLElement, name: SymbolName, scale: number):
HTMLCanvasElement {
  const canvas = makeSymbol(name, scale);
  parent.appendChild(canvas);
  return canvas;
}
