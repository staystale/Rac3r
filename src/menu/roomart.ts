// menu/roomart.ts - THE TROPHY ROOMS' LOOKS (?trophyhome; owner 12-26): one data row a home (the
// ids of story/homes.ts, and the Carstle that is planned in docs/specs/home-scenes.md): its wall,
// its ledge, its light, what stands and hangs in it, and how the cabinet's shelves look there.
// The room is a still picture made once (a wall tile for the pane's back, and a header strip with
// the light and the dressing), so it costs nothing per frame. Pixel art in the menu's own style;
// the names and words are parody, no real brands.

/** How the shelves of the cabinet look in a room. */
export interface ShelfLook {
  back: string;   // the shelf's back (translucent, so the wall shows)
  plank: string; plankLight: string; plankDark: string;   // the plank and its two edges
  frame: string;   // the shelf's border
  tilt: number;   // degrees the plank is out of true
  glow: string;   // a light along the top of the shelf, or ''
}

/** A thing in the header: its sprite, where across (0..1) and how it is fixed. */
export interface Dressing {
  sprite: string; at: number; fix: 'floor' | 'wall' | 'ceil'; high?: number;
}

/** One room. */
export interface RoomLook {
  id: string; name: string; words: string;
  wall: { base: string; mark: string; pattern: 'stripe' | 'dots' | 'diamond' | 'panel' | 'slat'
    | 'marble' | 'stone' };
  ledge: { top: string; face: string; edge: string };
  light: { kind: 'bulb' | 'shade' | 'spots' | 'sconce' | 'torch' | 'chandelier'; glow: string;
    at: number[] };
  dressing: Dressing[];
  // where the police tickets you were given are kept: across, the row and how they are held
  tickets: { at: number; high: number; hold: 'tape' | 'cork' | 'frame' | 'gilt' | 'nail' };
  shelf: ShelfLook;
}

// the letters of the small pictures; '.' is nothing
const INK: Record<string, string> = {
  k: '#1a1218', d: '#3a3038', g: '#7a7f88', G: '#b0b6c0', w: '#f6eee6', p: '#d8ccb8', h: '#f2e6a0',
  y: '#c9a82a', Y: '#ffe680', o: '#ff8a2a', r: '#a8302c', R: '#d8483c', b: '#2f6fb8',
  B: '#4a8fd8', n: '#6b4a32', N: '#8a6244', s: '#58a8d8', e: '#3e8a46', E: '#6cc066',
  q: '#e8e4da', Q: '#c4bfb2', c: '#222018', m: '#8a8da0', M: '#d6d8e0', f: '#4a4a54', F: '#6b6a74',
};

// the small pictures, row by row
const SPRITES: Record<string, string[]> = {
  bulb: ['.c.', '.c.', '.c.', 'yYy', 'YwY', 'yYy'],
  shade: ['..c..', '.ppp.', 'ppppp', 'ddddd', '.Y.Y.'],
  bucket: ['gGGGGGGg', '.gddddg.', '.gdBBdg.', '.gddddg.', '..gggg..'],
  gas: ['..g..', '.ggg.', '.bbb.', 'bBBBb', 'bBwBb', 'bBBBb', 'bbbbb', 'bbbbb', '.ddd.'],
  peel: ['ppppp.', 'pppp..', 'ppp...', 'pp....', 'p.....'],
  radiator: ['qqqqqqqqqqqqq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq', 'qQqQqQqQqQqQq',
    'QQQQQQQQQQQQQ', '.g.........g.'],
  poster: ['kkkkkkkk', 'ksssssBk', 'ksssEEek', 'kEEEeeek', 'keeeeeek', 'kkkkkkkk'],
  clock: ['.kkkk.', 'kwwwwk', 'kwwkwk', 'kwwkkk', 'kwwwwk', '.kkkk.'],
  candle: ['.Y.', '.o.', 'www', 'www', 'www', 'yyy'],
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
};

/** The rooms, the start home first; the Carstle is the planned top one (not a home yet). */
export const ROOMS: RoomLook[] = [
  { id: 'caravan', name: 'THE CARAVAN',
    words: 'A SHELF AND A BUCKET. THE DAMP IS ONLY ON THE LEFT.',
    wall: { base: '#8c8466', mark: '#7a7256', pattern: 'stripe' },
    ledge: { top: '#6a5a48', face: '#4a3c30', edge: '#2a2018' },
    light: { kind: 'bulb', glow: '#ffd060', at: [0.55] },
    dressing: [{ sprite: 'bucket', at: 0.18, fix: 'floor' },
      { sprite: 'gas', at: 0.82, fix: 'floor' },
      { sprite: 'peel', at: 0.9, fix: 'wall', high: 4 }, { sprite: 'bulb', at: 0.55, fix: 'ceil' }],
    tickets: { at: 0.7, high: 5, hold: 'tape' },
    shelf: { back: 'rgba(24,18,12,.66)', plank: '#6a5a48', plankLight: '#8a7a64',
      plankDark: '#3a2e22', frame: '#000', tilt: -1.4, glow: '' } },
  { id: 'flat', name: 'THE FLAT', words: 'FLAT-PACK SHELF. ONE SPARE SCREW, NOBODY KNOWS WHERE.',
    wall: { base: '#cfc6aa', mark: '#c2b99c', pattern: 'dots' },
    ledge: { top: '#ece8de', face: '#c9c4b6', edge: '#8a8678' },
    light: { kind: 'shade', glow: '#fff0b0', at: [0.5] },
    dressing: [{ sprite: 'radiator', at: 0.2, fix: 'floor' }, { sprite: 'poster', at: 0.78,
      fix: 'wall', high: 6 }, { sprite: 'shade', at: 0.5, fix: 'ceil' }],
    tickets: { at: 0.4, high: 4, hold: 'cork' },
    shelf: { back: 'rgba(40,36,30,.58)', plank: '#e6e2d8', plankLight: '#ffffff',
      plankDark: '#a8a498', frame: '#5a564c', tilt: 0, glow: '' } },
  { id: 'terrace', name: 'THE FRONT ROOM',
    words: 'THE MANTELPIECE. NAN\'S CLOCK STAYS WHERE IT IS.',
    wall: { base: '#b49a8c', mark: '#a58a7c', pattern: 'diamond' },
    ledge: { top: '#8a6244', face: '#6b4a32', edge: '#2a1c12' },
    light: { kind: 'shade', glow: '#ffd890', at: [0.5] },
    dressing: [{ sprite: 'clock', at: 0.5, fix: 'floor' }, { sprite: 'candle', at: 0.32,
      fix: 'floor' }, { sprite: 'candle', at: 0.68, fix: 'floor' }, { sprite: 'frame', at: 0.12,
      fix: 'wall', high: 5 }, { sprite: 'frame', at: 0.86, fix: 'wall', high: 5 }],
    tickets: { at: 0.68, high: 3, hold: 'cork' },
    shelf: { back: 'rgba(36,22,18,.62)', plank: '#8a6244', plankLight: '#a87c58',
      plankDark: '#4a3020', frame: '#2a1c12', tilt: 0, glow: '' } },
  { id: 'semi', name: 'THE GLASS CABINET', words: 'NOBODY OPENS IT. EVERYONE STARES AT IT.',
    wall: { base: '#d3c8aa', mark: '#b8a98a', pattern: 'panel' },
    ledge: { top: '#6a4a36', face: '#4a3226', edge: '#241610' },
    light: { kind: 'sconce', glow: '#ffe8a8', at: [0.14, 0.86] },
    dressing: [{ sprite: 'vase', at: 0.32, fix: 'floor' }, { sprite: 'frame', at: 0.5, fix: 'wall',
      high: 5 }, { sprite: 'sconce', at: 0.14, fix: 'wall', high: 8 }, { sprite: 'sconce',
      at: 0.86, fix: 'wall', high: 8 }],
    tickets: { at: 0.68, high: 6, hold: 'frame' },
    shelf: { back: 'rgba(120,170,200,.30)', plank: '#aee0f0', plankLight: '#e8fbff',
      plankDark: '#5a90a8', frame: '#c8ccd4', tilt: 0, glow: 'rgba(255,255,255,.14)' } },
  { id: 'detached', name: 'THE DISPLAY WALL', words: 'LIT, OBVIOUSLY. THE ARCHITECT INSISTED.',
    wall: { base: '#2c2c3a', mark: '#363648', pattern: 'slat' },
    ledge: { top: '#4a4a60', face: '#15151e', edge: '#000000' },
    light: { kind: 'spots', glow: '#fff2c0', at: [0.12, 0.32, 0.5, 0.68, 0.88] },
    dressing: [{ sprite: 'frame', at: 0.5, fix: 'wall', high: 8 }],
    tickets: { at: 0.75, high: 6, hold: 'frame' },
    shelf: { back: 'rgba(8,8,14,.78)', plank: '#15151e', plankLight: '#6a6a88',
      plankDark: '#000', frame: '#4a4a60', tilt: 0, glow: 'rgba(255,242,192,.20)' } },
  { id: 'mansion', name: 'THE TROPHY HALL', words: 'A MAN POLISHES IT DAILY. HIS NAME IS DEREK.',
    wall: { base: '#d6d8e0', mark: '#b0b4c4', pattern: 'marble' },
    ledge: { top: '#ffc928', face: '#8a8da0', edge: '#4a4c5c' },
    light: { kind: 'spots', glow: '#fffbe0', at: [0.22, 0.5, 0.78] },
    dressing: [{ sprite: 'pillar', at: 0.04, fix: 'floor' }, { sprite: 'pillar', at: 0.96,
      fix: 'floor' }, { sprite: 'chandelier', at: 0.5, fix: 'ceil' }],
    tickets: { at: 0.75, high: 8, hold: 'gilt' },
    shelf: { back: 'rgba(20,18,30,.70)', plank: '#8a8da0', plankLight: '#ffc928',
      plankDark: '#4a4c5c', frame: '#ffc928', tilt: 0, glow: 'rgba(255,251,224,.20)' } },
  { id: 'carstle', name: 'THE GREAT HALL', words: 'THE TORCHES ARE REAL. SO IS THE DRAUGHT.',
    wall: { base: '#6b6a74', mark: '#4a4a54', pattern: 'stone' },
    ledge: { top: '#6b6a74', face: '#4e4d58', edge: '#1a1a20' },
    light: { kind: 'torch', glow: '#ff9a3a', at: [0.1, 0.9] },
    dressing: [{ sprite: 'tapestry', at: 0.3, fix: 'wall', high: 1 }, { sprite: 'tapestry',
      at: 0.7, fix: 'wall', high: 1 }, { sprite: 'shield', at: 0.5, fix: 'wall', high: 6 },
    { sprite: 'torch', at: 0.1, fix: 'wall', high: 8 }, { sprite: 'torch', at: 0.9, fix: 'wall',
      high: 8 }],
    tickets: { at: 0.82, high: 6, hold: 'nail' },
    shelf: { back: 'rgba(18,16,22,.72)', plank: '#6b6a74', plankLight: '#8a8994',
      plankDark: '#2a2a32', frame: '#1a1a20', tilt: 0, glow: 'rgba(255,154,58,.14)' } },
];

// art pixels: the wall tile's side and the header's height, the ledge's thickness
const TILE = 24, HEAD_ROWS = 34, LEDGE_ROWS = 4;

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
function blit(ctx: CanvasRenderingContext2D, name: string, left: number, top: number): void {
  const rows = SPRITES[name];
  rows.forEach((row, line) => [...row].forEach((letter, col) => {
    if (letter === '.') return;
    ctx.fillStyle = INK[letter];
    ctx.fillRect(left + col, top + line, 1, 1);
  }));
}

/**
 * Rings of soft colour round a point (steps, as the game's own lamp pools).
 * @param ctx the context
 * @param spot the centre, art pixels
 * @param radius the outer ring's radius
 * @param colour the light
 */
function glowAt(ctx: CanvasRenderingContext2D, spot: { col: number; row: number },
  radius: number, colour: string): void {
  ctx.fillStyle = colour;
  for (let ring = 4; ring >= 1; ring--) {
    ctx.globalAlpha = 0.09;
    const reach = radius * ring / 4;
    for (let line = -reach; line <= reach; line++) {
      const half = Math.floor(Math.sqrt(reach * reach - line * line));
      ctx.fillRect(Math.round(spot.col - half), Math.round(spot.row + line), half * 2 + 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * One wall tile's mark: stripes, dots, diamonds, panels, slats, marble veins or stone blocks.
 * @param ctx the tile's context
 * @param wall the room's wall
 */
function markTile(ctx: CanvasRenderingContext2D, wall: RoomLook['wall']): void {
  ctx.fillStyle = wall.mark;
  const pattern = wall.pattern;
  for (let line = 0; line < TILE; line++) for (let col = 0; col < TILE; col++) {
    const isStripe = pattern === 'stripe' && col % 8 < 2;
    const isDot = pattern === 'dots' && (col + line * 2) % 9 === 0;
    const isDiamond = pattern === 'diamond' && Math.abs((col % 12) - 6) + Math.abs((line % 12) - 6)
      === 3;
    const isPanel = pattern === 'panel' && (line === 0 || line >= TILE - 3);
    const isSlat = pattern === 'slat' && col % 6 === 0;
    const isVein = pattern === 'marble' && (col * 3 + line * 5 + Math.floor(line / 5) * 7) % 23
      < 2;
    const isStone = pattern === 'stone' && (line % 12 === 0 || (col + (line < 12 ? 0 : 12)) % 24
      === 0);
    if (isStripe || isDot || isDiamond || isPanel || isSlat || isVein || isStone) {
      ctx.fillRect(col, line, 1, 1);
    }
  }
}

/**
 * The wall tile as a canvas.
 * @param room the room
 * @returns the tile
 */
export function wallTile(room: RoomLook): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE;
  const ctx = tile.getContext('2d')!;
  ctx.fillStyle = room.wall.base;
  ctx.fillRect(0, 0, TILE, TILE);
  markTile(ctx, room.wall);
  return tile;
}

/**
 * The light of the room in the header: bulbs and lamps glow, spots throw cones, torches burn.
 * @param ctx the header's context
 * @param room the room
 * @param width the header's width, art pixels
 */
function paintLight(ctx: CanvasRenderingContext2D, room: RoomLook, width: number): void {
  const light = room.light;
  for (const share of light.at) {
    const col = Math.round(width * share);
    if (light.kind === 'spots') {
      ctx.fillStyle = light.glow;
      for (let row = 0; row < HEAD_ROWS - LEDGE_ROWS; row++) {
        ctx.globalAlpha = 0.16 - row * 0.003;
        const half = 1 + Math.floor(row / 3);
        ctx.fillRect(col - half, row, half * 2 + 1, 1);
      }
      ctx.globalAlpha = 1;
      blit(ctx, 'spot', col - 1, 0);
    } else {
      const row = light.kind === 'torch' ? 9 : light.kind === 'sconce' ? 11 : 6;
      glowAt(ctx, { col, row }, light.kind === 'torch' ? 14 : 18, light.glow);
    }
  }
}

/**
 * Where a dressing piece's top row is.
 * @param item the piece
 * @returns the row
 */
function topOf(item: Dressing): number {
  const height = SPRITES[item.sprite].length;
  if (item.fix === 'ceil') return 0;
  return item.fix === 'floor' ? HEAD_ROWS - LEDGE_ROWS - height : item.high ?? 6;
}

/**
 * The header: wall, light, dressing and the ledge the trophies' shelf sits on.
 * @param room the room
 * @param widthPx the width on screen
 * @param scale screen pixels to an art pixel
 * @param tickets how many police tickets you hold (none, one, or a stack with a count)
 * @returns the canvas
 */
export function roomHeader(room: RoomLook, widthPx: number, scale: number,
  tickets = 0): HTMLCanvasElement {
  const width = Math.max(40, Math.ceil(widthPx / scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = HEAD_ROWS;
  canvas.style.cssText = `width:${width * scale}px;height:${HEAD_ROWS * scale}px;`
    + 'image-rendering:pixelated;display:block;margin:-14px -14px 8px;max-width:none';
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ctx.createPattern(wallTile(room), 'repeat')!;
  ctx.fillRect(0, 0, width, HEAD_ROWS);
  const ledge = room.ledge, base = HEAD_ROWS - LEDGE_ROWS;
  paintLight(ctx, room, width);
  if (room.id === 'caravan') paintDamp(ctx, width);
  for (const item of room.dressing) {
    const across = Math.round(width * item.at - SPRITES[item.sprite][0].length / 2);
    blit(ctx, item.sprite, across, topOf(item));
  }
  paintTickets(ctx, room, Math.round(width * room.tickets.at), tickets);
  ctx.fillStyle = ledge.top;
  ctx.fillRect(0, base, width, 1);
  ctx.fillStyle = ledge.face;
  ctx.fillRect(0, base + 1, width, LEDGE_ROWS - 2);
  ctx.fillStyle = ledge.edge;
  ctx.fillRect(0, HEAD_ROWS - 1, width, 1);
  return canvas;
}

/**
 * The caravan's damp: a dark stain spreading from the top left, and a drip down to the bucket.
 * @param ctx the header's context
 * @param width the header's width, art pixels
 */
function paintDamp(ctx: CanvasRenderingContext2D, width: number): void {
  ctx.fillStyle = '#4a4630';
  const blobs = [[8, 0, 22, 7], [10, 7, 14, 4], [14, 11, 6, 3], [width * 0.62, 0, 18, 5]];
  for (const [col, row, wide, high] of blobs) {
    ctx.globalAlpha = 0.5;
    ctx.fillRect(Math.round(col), row, wide, high);
    ctx.globalAlpha = 0.25;
    ctx.fillRect(Math.round(col) - 2, row + 1, wide + 4, Math.max(1, high - 2));
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#4a8fd8';
  const drip = Math.round(width * 0.18) + 3;
  for (let row = 9; row < 21; row += 3) ctx.fillRect(drip, row, 1, 1);
}

/**
 * The wall tile as a CSS background for the room's pane.
 * @param room the room
 * @returns the url() value
 */
export function wallUrl(room: RoomLook): string {
  return 'url(' + wallTile(room).toDataURL() + ')';
}

/** Art pixels the wall tile is on a screen at a scale: the CSS size of one tile. */
export const tileSizePx = (scale: number): number => TILE * scale;

// the ticket's paper and its lines, the tiny digits of a count (3 wide, 5 high)
const TICKET_ROWS = ['kkkkk', 'khhhk', 'khkhk', 'khhhk', 'khrrk', 'khhhk', 'kkkkk'];
const TINY: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'], '3': ['##.', '..#', '.#.', '..#', '##.'],
  '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'], '9': ['###', '#.#', '###', '..#', '###'],
  '+': ['...', '.#.', '###', '.#.', '...'] };
// most tickets a stack is drawn with (the rest are the count)
const STACK_MAX = 3;

/**
 * One ticket: a small slip of paper, a little crooked when it is taped or pinned.
 * @param ctx the header's context
 * @param spot the top left, art pixels
 * @param tilt 1 when the slip leans
 */
function drawTicket(ctx: CanvasRenderingContext2D, spot: { col: number; row: number },
  tilt: number): void {
  TICKET_ROWS.forEach((line, row) => [...line].forEach((letter, col) => {
    ctx.fillStyle = INK[letter];
    ctx.fillRect(spot.col + col, spot.row + row + (tilt && col > 1 ? 1 : 0), 1, 1);
  }));
}

/**
 * The holder of the tickets: tape, a corkboard, a plain or gilt frame, a nail and parchment.
 * @param ctx the header's context
 * @param room the room
 * @param spot the middle of the holder, art pixels
 */
function drawHolder(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { col: number; row: number }): void {
  const hold = room.tickets.hold, left = spot.col - 9, top = spot.row - 3;
  if (hold === 'cork') {
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(left - 1, top - 1, 20, 13);
    ctx.fillStyle = '#b08050';
    ctx.fillRect(left, top, 18, 11);
  } else if (hold === 'frame' || hold === 'gilt') {
    ctx.fillStyle = hold === 'gilt' ? '#ffc928' : '#c8ccd4';
    ctx.fillRect(left - 1, top - 1, 20, 13);
    ctx.fillStyle = hold === 'gilt' ? '#f6eee6' : '#2a2a36';
    ctx.fillRect(left + 1, top + 1, 16, 9);
  } else if (hold === 'nail') {
    ctx.fillStyle = '#1a1218';
    ctx.fillRect(spot.col, top - 2, 1, 2);
    ctx.fillRect(left, top, 18, 1);
    ctx.fillStyle = '#c4a878';
    ctx.fillRect(left, top + 1, 18, 10);
  }
}

/**
 * The tickets on the wall: none (the empty holder), one, or a stack of three with "+n" for the
 * ones beneath.
 * @param ctx the header's context
 * @param room the room
 * @param across the middle column, art pixels
 * @param count how many tickets you hold
 */
function paintTickets(ctx: CanvasRenderingContext2D, room: RoomLook, across: number,
  count: number): void {
  const spot = { col: across, row: room.tickets.high + 6 };
  drawHolder(ctx, room, spot);
  const shown = Math.min(count, STACK_MAX), isTaped = room.tickets.hold === 'tape';
  for (let slip = 0; slip < shown; slip++) {
    const col = spot.col - 7 + slip * 4 - (shown === 1 ? -4 : 0), row = spot.row - 4 + (slip % 2);
    drawTicket(ctx, { col, row }, isTaped && slip % 2 ? 1 : 0);
    if (isTaped) {
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(col + 1, row - 1, 3, 1);
    }
  }
  if (count <= STACK_MAX) return;
  [...'+' + (count - STACK_MAX)].forEach((letter, index) => TINY[letter]?.forEach((line, row) =>
    [...line].forEach((cell, col) => {
      if (cell !== '#') return;
      ctx.fillStyle = '#ff5a4a';
      ctx.fillRect(spot.col + 8 + index * 4 + col, spot.row - 2 + row, 1, 1);
    })));
}
