// menu/roomart.ts - THE TROPHY ROOMS' LOOKS (?trophyhome; owner 12-26): one data row a home (the
// ids of story/homes.ts, and the Carstle that is planned in docs/specs/home-scenes.md): its wall,
// its floor, its furniture, how roomy it is, its light and its dressing. The room is one still
// picture made once (menu/roomlayout.ts), so it costs nothing per frame. Pixel art in the menu's
// own style; the names and words are parody, no real brands. Small homes are low and crowded, big
// ones high and wide: headRows, floorRows, perRow and cell carry that.

/** What a trophy stands on in a row. */
export type Surface = 'plank' | 'crate' | 'worktop' | 'bookcase' | 'mantel' | 'sideboard' | 'sill'
  | 'glass' | 'floating' | 'plinth' | 'alcove';

/** A thing on the wall, ceiling or floor: its sprite, where across (0..1) and how it is fixed. */
export interface Dressing {
  sprite: string; at: number; fix: 'floor' | 'wall' | 'ceil'; high?: number;
}

/** One room. */
export interface RoomLook {
  id: string; name: string; words: string;
  wall: { base: string; mark: string; pattern: 'stripe' | 'dots' | 'diamond' | 'panel' | 'slat'
    | 'marble' | 'stone' };
  floor: { kind: 'lino' | 'carpet' | 'boards' | 'pattern' | 'wood' | 'marble' | 'flags';
    a: string; b: string };
  headRows: number;   // art pixels of ceiling and wall above the first row of trophies
  floorRows: number;   // art pixels of floor at the foot
  perRow: [number, number];   // trophies to a row: a phone upright, a phone on its side
  cell: number;   // art pixels one trophy's place is wide
  surfaces: Surface[];   // the furniture row by row, round and round
  plaque: { back: string; ink: string; edge: string };
  light: { kind: 'bulb' | 'shade' | 'spots' | 'sconce' | 'torch' | 'chandelier'; glow: string;
    at: number[] };
  dressing: Dressing[];
  // where the police tickets you were given are kept: across, the row and how they are held
  tickets: { at: number; high: number; hold: 'tape' | 'cork' | 'frame' | 'gilt' | 'nail' };
}

// the letters of the small pictures; '.' is nothing
export const INK: Record<string, string> = {
  k: '#1a1218', d: '#3a3038', g: '#7a7f88', G: '#b0b6c0', w: '#f6eee6', p: '#d8ccb8',
  h: '#f2e6a0', y: '#c9a82a', Y: '#ffe680', o: '#ff8a2a', r: '#a8302c', R: '#d8483c',
  b: '#2f6fb8', B: '#4a8fd8', n: '#6b4a32', N: '#8a6244', s: '#58a8d8', e: '#3e8a46',
  E: '#6cc066', c: '#222018', q: '#e8e4da', Q: '#c4bfb2', m: '#8a8da0', M: '#d6d8e0',
  f: '#4a4a54', F: '#6b6a74', t: '#a8703a', u: '#d8c8a0',
};

// the small pictures, row by row
export const SPRITES: Record<string, string[]> = {
  bulb: ['.c.', '.c.', '.c.', 'yYy', 'YwY', 'yYy'],
  shade: ['..c..', '.ppp.', 'ppppp', 'ddddd', '.Y.Y.'],
  bucket: ['gGGGGGGg', '.gddddg.', '.gdBBdg.', '.gddddg.', '..gggg..'],
  gas: ['..g..', '.ggg.', '.bbb.', 'bBBBb', 'bBwBb', 'bBBBb', 'bbbbb', 'bbbbb', '.ddd.'],
  peel: ['ppppp.', 'pppp..', 'ppp...', 'pp....', 'p.....'],
  radiator: ['qqqqqqqqqqqqq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq',
    'QQQQQQQQQQQQQ', '.g.........g.'],
  poster: ['kkkkkkkk', 'ksssssBk', 'ksssEEek', 'kEEEeeek', 'keeeeeek', 'kkkkkkkk'],
  clock: ['.kkkk.', 'kwwwwk', 'kwwkwk', 'kwwkkk', 'kwwwwk', '.kkkk.'],
  frame: ['yyyyyyyy', 'ynnnnnny', 'ynsssEny', 'ynsEEEny', 'ynEEeeny', 'ynnnnnny', 'yyyyyyyy'],
  vase: ['.R.R.', '.eRe.', '..e..', '.bbb.', 'bBBBb', 'bBBBb', '.bbb.'],
  sconce: ['.yyy.', 'yYYYy', 'yYwYy', '.yYy.', '..y..'],
  spot: ['kkk', 'kYk', '.Y.'],
  pillar: ['mMMMm', '.MMM.', '.MmM.', '.MmM.', '.MmM.', '.MmM.', '.MmM.', '.MmM.', '.MmM.',
    '.MmM.', '.MmM.', '.MmM.', '.MMM.', 'mMMMm'],
  chandelier: ['..y..', '..y..', 'Y.y.Y', 'o.y.o', 'yyyyy', '.yYy.', '..y..'],
  tapestry: ['yyyyyyyyy', 'yrrrrrrry', 'yrrYYYrry', 'yrYyyyYry', 'yrYyRyYry', 'yrYyyyYry',
    'yrrYYYrry', 'yrrrYrrry', 'yrrrrrrry', 'yrrrYrrry', 'yrrrrrrry', 'yrrrrrrry', 'yrrrrrrry',
    'yrrrrrrry', 'yrrrrrrry', 'y.rrrrr.y', '..y.r.y..', '...y.y...'],
  torch: ['.o.', 'oYo', '.o.', 'ndn', '.n.', '.n.', '.n.', 'ddd'],
  shield: ['yyyyyyy', 'yrrrbby', 'yrrrbby', 'yrYYYby', 'yrrYbby', '.yrYby.', '..yyy..'],
  mug: ['.ggg.', 'gwwwg', 'gwwwgg', 'gwwwg.', '.ggg..'],
  ashtray: ['.......', 'gGGGGGg', 'gddddGg', '.gggggg'],
  trap: ['nnnnn', 'nGGGn', 'nnnnn'],
  fire: ['.Y.o.', 'oYoYo', 'oRYRo', 'RRRRR'],
  portrait: ['yyyyyyyyyyyy', 'yBBBBBBBBBBy', 'yBBBBBBwwBBy', 'yBBBBBBBBBBy', 'yBBBBBBBBBBy',
    'yBBEBBBBBBBy', 'yBEEEBBBEBBy', 'yEEeEEEEEEEy', 'yeeeeeeeeeey', 'yeeNNeeeeeey',
    'yeeNNeeeeeey', 'yeeeeeeeeeey', 'yyyyyyyyyyyy'],
  calendar: ['rrrrrr', 'wwwwww', 'wkwkwk', 'wwwwww', 'wkwkwk', 'wwwwww', 'wkwkwk'],
  mugtea: ['.ggg.', 'gnnng', 'gnnngg', 'gnnng.', '.ggg..'],
};

/** The rooms, the start home first; the Carstle is the planned top one (not a home yet). */
export const ROOMS: RoomLook[] = [
  { id: 'caravan', name: 'THE CARAVAN',
    words: 'A PLANK AND A CRATE. THE DAMP IS ONLY ON THE LEFT.',
    wall: { base: '#8c8466', mark: '#7a7256', pattern: 'stripe' },
    floor: { kind: 'lino', a: '#7a6a50', b: '#6a5a42' }, headRows: 30, floorRows: 22,
    perRow: [3, 4], cell: 46, surfaces: ['plank', 'crate', 'worktop'],
    plaque: { back: '#d8ccb8', ink: '#3a3038', edge: '#6a5a48' },
    light: { kind: 'bulb', glow: '#ffd060', at: [0.55] },
    dressing: [{ sprite: 'bulb', at: 0.55, fix: 'ceil' },
      { sprite: 'calendar', at: 0.42, fix: 'wall', high: 10 },
      { sprite: 'peel', at: 0.9, fix: 'wall',
      high: 5 }, { sprite: 'bucket', at: 0.1, fix: 'floor' }, { sprite: 'gas', at: 0.92,
      fix: 'floor' }, { sprite: 'trap', at: 0.5, fix: 'floor' }],
    tickets: { at: 0.78, high: 12, hold: 'tape' } },
  { id: 'flat', name: 'THE FLAT', words: 'FLAT-PACK BOOKCASE. THE BACK PANEL WENT MISSING.',
    wall: { base: '#cfc6aa', mark: '#c2b99c', pattern: 'dots' },
    floor: { kind: 'carpet', a: '#7a7e88', b: '#6e727c' }, headRows: 34, floorRows: 24,
    perRow: [3, 5], cell: 46, surfaces: ['bookcase'],
    plaque: { back: '#f6eee6', ink: '#3a3038', edge: '#8a8678' },
    light: { kind: 'shade', glow: '#fff0b0', at: [0.5] },
    dressing: [{ sprite: 'shade', at: 0.5, fix: 'ceil' }, { sprite: 'poster', at: 0.2, fix: 'wall',
      high: 10 }, { sprite: 'radiator', at: 0.9, fix: 'floor' }],
    tickets: { at: 0.78, high: 8, hold: 'cork' } },
  { id: 'terrace', name: 'THE FRONT ROOM',
    words: 'THE MANTELPIECE. NAN\'S CLOCK STAYS WHERE IT IS.',
    wall: { base: '#b49a8c', mark: '#a58a7c', pattern: 'diamond' },
    floor: { kind: 'boards', a: '#8a6244', b: '#6b4a32' }, headRows: 40, floorRows: 26,
    perRow: [4, 6], cell: 46, surfaces: ['mantel', 'sideboard', 'sill'],
    plaque: { back: '#e8dcc0', ink: '#3a2418', edge: '#4a3020' },
    light: { kind: 'shade', glow: '#ffd890', at: [0.25] },
    dressing: [{ sprite: 'shade', at: 0.25, fix: 'ceil' }, { sprite: 'frame', at: 0.1, fix: 'wall',
      high: 12 }, { sprite: 'frame', at: 0.9, fix: 'wall', high: 12 }, { sprite: 'clock',
      at: 0.45, fix: 'wall', high: 22 }],
    tickets: { at: 0.68, high: 16, hold: 'cork' } },
  { id: 'semi', name: 'THE GLASS CABINET', words: 'NOBODY OPENS IT. EVERYONE STARES AT IT.',
    wall: { base: '#d3c8aa', mark: '#b8a98a', pattern: 'panel' },
    floor: { kind: 'pattern', a: '#8a3a40', b: '#6a2a30' }, headRows: 44, floorRows: 30,
    perRow: [4, 7], cell: 46, surfaces: ['glass'],
    plaque: { back: '#c8a050', ink: '#2a1c12', edge: '#6a4a20' },
    light: { kind: 'sconce', glow: '#ffe8a8', at: [0.1, 0.9] },
    dressing: [{ sprite: 'sconce', at: 0.1, fix: 'wall', high: 16 }, { sprite: 'sconce', at: 0.9,
      fix: 'wall', high: 16 }, { sprite: 'frame', at: 0.5, fix: 'wall', high: 10 },
    { sprite: 'vase', at: 0.07, fix: 'floor' }],
    tickets: { at: 0.28, high: 10, hold: 'frame' } },
  { id: 'detached', name: 'THE DISPLAY WALL', words: 'LIT, OBVIOUSLY. THE ARCHITECT INSISTED.',
    wall: { base: '#2c2c3a', mark: '#363648', pattern: 'slat' },
    floor: { kind: 'wood', a: '#b89a70', b: '#a88a60' }, headRows: 48, floorRows: 34,
    perRow: [4, 8], cell: 46, surfaces: ['floating'],
    plaque: { back: '#15151e', ink: '#ffe9a0', edge: '#6a6a88' },
    light: { kind: 'spots', glow: '#fff2c0', at: [0.15, 0.4, 0.65, 0.9] },
    dressing: [{ sprite: 'frame', at: 0.5, fix: 'wall', high: 14 }],
    tickets: { at: 0.2, high: 18, hold: 'frame' } },
  { id: 'mansion', name: 'THE TROPHY HALL', words: 'A MAN POLISHES IT DAILY. HIS NAME IS DEREK.',
    wall: { base: '#d6d8e0', mark: '#b0b4c4', pattern: 'marble' },
    floor: { kind: 'marble', a: '#e8e8f0', b: '#8a8da0' }, headRows: 64, floorRows: 44,
    perRow: [4, 8], cell: 46, surfaces: ['plinth'],
    plaque: { back: '#ffc928', ink: '#2a1c12', edge: '#8a6a10' },
    light: { kind: 'spots', glow: '#fffbe0', at: [0.2, 0.8] },
    dressing: [{ sprite: 'pillar', at: 0.03, fix: 'floor' }, { sprite: 'pillar', at: 0.97,
      fix: 'floor' }, { sprite: 'chandelier', at: 0.5, fix: 'ceil' }, { sprite: 'portrait',
      at: 0.5, fix: 'wall', high: 22 }, { sprite: 'portrait', at: 0.8, fix: 'wall', high: 30 }],
    tickets: { at: 0.2, high: 34, hold: 'gilt' } },
  { id: 'carstle', name: 'THE GREAT HALL', words: 'THE TORCHES ARE REAL. SO IS THE DRAUGHT.',
    wall: { base: '#6b6a74', mark: '#4a4a54', pattern: 'stone' },
    floor: { kind: 'flags', a: '#5a5964', b: '#3a3944' }, headRows: 68, floorRows: 46,
    perRow: [4, 8], cell: 46, surfaces: ['alcove'],
    plaque: { back: '#8a8994', ink: '#1a1a20', edge: '#2a2a32' },
    light: { kind: 'torch', glow: '#ff9a3a', at: [0.1, 0.9] },
    dressing: [{ sprite: 'tapestry', at: 0.25, fix: 'wall', high: 6 }, { sprite: 'tapestry',
      at: 0.75, fix: 'wall', high: 6 }, { sprite: 'shield', at: 0.5, fix: 'wall', high: 16 },
      { sprite: 'portrait', at: 0.12, fix: 'wall', high: 30 },
      { sprite: 'portrait', at: 0.88, fix: 'wall', high: 30 }],
    tickets: { at: 0.39, high: 14, hold: 'nail' } },
];

/**
 * The room a home id gets (the first when unknown).
 * @param id the home's id
 * @returns the room
 */
export function roomFor(id: string): RoomLook {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[0];
}

/**
 * Paints a small picture on a canvas.
 * @param ctx the canvas context
 * @param name the picture's name in SPRITES
 * @param left its left column
 * @param top its top row
 */
export function blit(ctx: CanvasRenderingContext2D, name: string, left: number, top: number): void {
  SPRITES[name].forEach((row, line) => [...row].forEach((letter, col) => {
    if (letter === '.') return;
    ctx.fillStyle = INK[letter];
    ctx.fillRect(left + col, top + line, 1, 1);
  }));
}
