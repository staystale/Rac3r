// menu/roomart.ts - THE TROPHY ROOMS' LOOKS (?trophyhome; owner 12-26): one data row a home (the
// ids of story/homes.ts, and the Carstle that is planned in docs/specs/home-scenes.md): its wall,
// its floor, its furniture, how roomy it is, its light and its dressing. The room is one still
// picture made once (menu/roomlayout.ts), so it costs nothing per frame. Pixel art in the menu's
// own style; the names and words are parody, no real brands. Small homes are low and crowded, big
// ones high and wide: headRows, floorRows, perRow and cell carry that.

/** What a trophy stands on in a row (one kind to a room, the same on every row). */
export type Surface = 'plank' | 'bookcase' | 'wood' | 'glass' | 'floating' | 'plinth' | 'alcove';

/** A thing on the wall, ceiling or floor: its sprite, where across (0..1) and how it is fixed. */
export interface Dressing {
  sprite: string; at: number; fix: 'floor' | 'wall' | 'ceil';
  high?: number;   // a wall piece's top row
  down?: number;   // a floor piece stands this many rows in front of the wall's foot
  scale?: number;   // drawn this many times larger (whole numbers)
}

/** One room. */
export interface RoomLook {
  id: string;
  title: string;   // the home's name, big at the top
  words: string;   // the joke line under it
  wall: { base: string; mark: string; pattern: 'stripe' | 'dots' | 'diamond' | 'panel' | 'slat'
    | 'marble' | 'stone' };
  floor: { kind: 'lino' | 'carpet' | 'boards' | 'pattern' | 'wood' | 'marble' | 'flags';
    a: string; b: string };
  headRows: number;   // art pixels of wall between the title board and the first row of trophies
  lowRows: number;   // art pixels of wall under the last row (a fireplace may stand there)
  floorRows: number;   // art pixels of floor at the foot
  perRow: [number, number];   // trophies to a row: a phone upright, a phone on its side
  cell: number;   // art pixels one trophy's place is wide
  surface: Surface;   // what every row's trophies stand on
  plaque: { back: string; ink: string; edge: string };
  light: { kind: 'bulb' | 'shade' | 'spots' | 'sconce' | 'torch'; glow: string; at: number[] };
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
  candle: ['.Y.', '.o.', 'www', 'www', 'www', 'yyy'],
  can: ['.gg.', 'GGGG', 'gGGg', 'gGGg', '.gg.'],
  armour: ['..GGGG..', '.GGggGG.', '.GgkkgG.', '.GGggGG.', '..GGGG..', '.GGGGGG.', 'GGGggGGG',
    'GgGGGGgG', 'GgGggGgG', 'GgGGGGgG', '.GGGGGG.', '..GggG..', '..GGGG..', '.GGggGG.',
    '.GG..GG.', '.Gg..gG.', '.GG..GG.', '.GG..GG.', '.GG..GG.', '.Gg..gG.', '.GG..GG.',
    'GGG..GGG'],
  armchair: ['rrrrrrrrrrrrrrrrrrrr', 'rRRRRRRRRRRRRRRRRRRr', 'rRRRRRRRRRRRRRRRRRRr',
    'rRRRRRRRRRRRRRRRRRRr', 'rrRRRRRRRRRRRRRRRRrr', 'rrrrrrrrrrrrrrrrrrrr', 'rRRRRRRRRRRRRRRRRRRr',
    'rRRRRRRRRRRRRRRRRRRr', 'rrrrrrrrrrrrrrrrrrrr', '.nn..............nn.', '.nn..............nn.'],
  bench: ['kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', 'kddddddddddddddddddddddddddddddddk',
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', '.G................................G.',
    '.G................................G.', '.G................................G.'],
  board: Array.from({ length: 44 }, (unused, row) => (row === 0 ? 'nnnnnnnn' : 'nuuuuuun')),
  ticket: ['BwBwBwBwB', 'wBwBwBwBw', 'khhhkkhhk', 'khhkhhkhk', 'khhkhhhhk', 'khkkkkhhk',
    'khhkhhhhk', 'khhkhhhhk', 'khkkkkkhk', 'khhhhhhhk', 'kkkkkkkkk'],
  mugtea: ['.ggg.', 'gnnng', 'gnnngg', 'gnnng.', '.ggg..'],
};

/** The rooms in the ladder's order, the start home first; the Carstle is the planned top one. */
export const ROOMS: RoomLook[] = [
  { id: 'caravan', title: 'CARAVAN', words: 'A PLANK ON TWO BRICKS. THE DAMP IS ONLY ON THE LEFT.',
    wall: { base: '#8c8466', mark: '#7a7256', pattern: 'stripe' },
    floor: { kind: 'lino', a: '#6a5a44', b: '#5a4a36' }, headRows: 46, lowRows: 0, floorRows: 22,
    perRow: [3, 4], cell: 46, surface: 'plank',
    plaque: { back: '#d8ccb8', ink: '#3a3038', edge: '#6a5a48' },
    light: { kind: 'bulb', glow: '#ffd060', at: [0.4] },
    dressing: [{ sprite: 'bulb', at: 0.4, fix: 'ceil' },
      { sprite: 'calendar', at: 0.16, fix: 'wall', high: 30 },
      { sprite: 'peel', at: 0.3, fix: 'wall', high: 30 },
      { sprite: 'bucket', at: 0.1, fix: 'floor' }, { sprite: 'gas', at: 0.92, fix: 'floor' },
      { sprite: 'trap', at: 0.5, fix: 'floor' }, { sprite: 'mugtea', at: 0.24, fix: 'floor' },
      { sprite: 'ashtray', at: 0.7, fix: 'floor' }, { sprite: 'can', at: 0.36, fix: 'floor' }],
    tickets: { at: 0.68, high: 3, hold: 'tape' } },
  { id: 'flat', title: 'FLAT', words: 'FLAT-PACK SHELVES. THE BACK PANEL IS AROUND SOMEWHERE.',
    wall: { base: '#cfc6aa', mark: '#c2b99c', pattern: 'dots' },
    floor: { kind: 'carpet', a: '#7a7e88', b: '#6e727c' }, headRows: 48, lowRows: 0, floorRows: 24,
    perRow: [3, 5], cell: 46, surface: 'bookcase',
    plaque: { back: '#f6eee6', ink: '#3a3038', edge: '#8a8678' },
    light: { kind: 'shade', glow: '#fff0b0', at: [0.5] },
    dressing: [{ sprite: 'shade', at: 0.5, fix: 'ceil' },
      { sprite: 'poster', at: 0.2, fix: 'wall', high: 8 },
      { sprite: 'radiator', at: 0.12, fix: 'floor' }, { sprite: 'board', at: 0.95, fix: 'floor' }],
    tickets: { at: 0.5, high: 8, hold: 'cork' } },
  { id: 'terrace', title: 'TERRACED',
    words: 'VARNISHED SHELVES AND A FIRE. NAN\'S CLOCK STAYS PUT.',
    wall: { base: '#b49a8c', mark: '#a58a7c', pattern: 'diamond' },
    floor: { kind: 'boards', a: '#8a6244', b: '#6b4a32' }, headRows: 50, lowRows: 46,
    floorRows: 26, perRow: [4, 6], cell: 46, surface: 'wood',
    plaque: { back: '#e8dcc0', ink: '#3a2418', edge: '#4a3020' },
    light: { kind: 'shade', glow: '#ffd890', at: [0.25] },
    dressing: [{ sprite: 'shade', at: 0.25, fix: 'ceil' },
      { sprite: 'frame', at: 0.08, fix: 'wall', high: 10 },
      { sprite: 'frame', at: 0.92, fix: 'wall', high: 10 }],
    tickets: { at: 0.5, high: 3, hold: 'cork' } },
  { id: 'semi', title: 'SEMI', words: 'NOBODY OPENS THE CABINET. EVERYONE STARES AT IT.',
    wall: { base: '#d3c8aa', mark: '#b8a98a', pattern: 'panel' },
    floor: { kind: 'pattern', a: '#8a3a40', b: '#6a2a30' }, headRows: 52, lowRows: 0,
    floorRows: 30, perRow: [4, 7], cell: 46, surface: 'glass',
    plaque: { back: '#c8a050', ink: '#2a1c12', edge: '#6a4a20' },
    light: { kind: 'sconce', glow: '#ffe8a8', at: [0.1, 0.9] },
    dressing: [{ sprite: 'sconce', at: 0.1, fix: 'wall', high: 12 },
      { sprite: 'sconce', at: 0.9, fix: 'wall', high: 12 },
      { sprite: 'frame', at: 0.5, fix: 'wall', high: 8 },
      { sprite: 'armchair', at: 0.14, fix: 'floor', down: 16 }],
    tickets: { at: 0.69, high: 3, hold: 'frame' } },
  { id: 'detached', title: 'DETACHED', words: 'LIT, OBVIOUSLY. THE ARCHITECT INSISTED.',
    wall: { base: '#2c2c3a', mark: '#363648', pattern: 'slat' },
    floor: { kind: 'wood', a: '#b89a70', b: '#a88a60' }, headRows: 56, lowRows: 0,
    floorRows: 34, perRow: [4, 8], cell: 46, surface: 'floating',
    plaque: { back: '#15151e', ink: '#ffe9a0', edge: '#6a6a88' },
    light: { kind: 'sconce', glow: '#fff2c0', at: [] },
    dressing: [{ sprite: 'frame', at: 0.55, fix: 'wall', high: 10 },
      { sprite: 'bench', at: 0.5, fix: 'floor', down: 14 }],
    tickets: { at: 0.36, high: 3, hold: 'frame' } },
  { id: 'mansion', title: 'MANSION', words: 'A MAN POLISHES IT DAILY. HIS NAME IS DEREK.',
    wall: { base: '#e2dfe8', mark: '#b8b4c8', pattern: 'marble' },
    floor: { kind: 'marble', a: '#f0eef4', b: '#8a88a0' }, headRows: 96, lowRows: 0,
    floorRows: 46, perRow: [4, 8], cell: 46, surface: 'plinth',
    plaque: { back: '#ffc928', ink: '#2a1c12', edge: '#8a6a10' },
    light: { kind: 'spots', glow: '#fffbe0', at: [0.22, 0.78] },
    dressing: [{ sprite: 'pillar', at: 0.03, fix: 'floor' }, { sprite: 'pillar', at: 0.97,
      fix: 'floor' }, { sprite: 'portrait', at: 0.34, fix: 'wall', high: 22 },
    { sprite: 'portrait', at: 0.66, fix: 'wall', high: 22 }],
    tickets: { at: 0.5, high: 53, hold: 'gilt' } },
  { id: 'carstle', title: 'THE CARSTLE', words: 'THE TORCHES ARE REAL. SO IS THE DRAUGHT.',
    wall: { base: '#9a96a4', mark: '#6a6676', pattern: 'stone' },
    floor: { kind: 'flags', a: '#8a8694', b: '#5a5666' }, headRows: 104, lowRows: 0,
    floorRows: 50, perRow: [4, 8], cell: 46, surface: 'alcove',
    plaque: { back: '#ffc928', ink: '#2a1c12', edge: '#6a4a10' },
    light: { kind: 'torch', glow: '#ffb050', at: [0.07, 0.93] },
    dressing: [{ sprite: 'tapestry', at: 0.14, fix: 'wall', high: 6 },
      { sprite: 'tapestry', at: 0.86, fix: 'wall', high: 6 },
      { sprite: 'shield', at: 0.5, fix: 'wall', high: 10 },
      { sprite: 'armour', at: 0.09, fix: 'floor', down: 46, scale: 2 },
      { sprite: 'armour', at: 0.91, fix: 'floor', down: 46, scale: 2 }],
    tickets: { at: 0.5, high: 59, hold: 'nail' } },
];

/**
 * The room a home id gets (the first when unknown).
 * @param homeId the home's id
 * @returns the room
 */
export function lookOfHome(homeId: string): RoomLook {
  return ROOMS.find((room) => room.id === homeId) ?? ROOMS[0];
}

/**
 * Paints a small picture on a canvas.
 * @param ctx the canvas context
 * @param name the picture's name in SPRITES
 * @param left its left column
 * @param top its top row
 * @param scale how many times larger it is drawn
 */
export function blit(ctx: CanvasRenderingContext2D, name: string, left: number, top: number,
  scale = 1): void {
  SPRITES[name].forEach((row, line) => [...row].forEach((letter, col) => {
    if (letter === '.') return;
    ctx.fillStyle = INK[letter];
    ctx.fillRect(left + col * scale, top + line * scale, scale, scale);
  }));
}
