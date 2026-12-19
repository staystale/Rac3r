// world/trackline.ts - THE TYRE-TRACK STORE (?tracks): every car's tyre tracks kept as lines on
// the map, one global store for every level and screen size. A PASS is one wheel of one car; its
// path is a polyline, a point about every metre (x, y, the marks time it passed, and the mark laid
// up to it: its look and alpha packed as kind x 2 + alpha, alpha 0 = a gap, the pen lifted).
// The polyline is cut into CHUNKS by the marks tile (61 m) it runs through, each chunk carrying
// one point beyond either end and the points within MARGIN_M of a tile's edge
// (so a stroke is whole in every tile it reaches), and the chunks are indexed by tile: a tile
// coming into view draws only its own chunks (marktrack.ts), and a region is replayed into the
// wear map by tile (trackwear.ts). Nothing here scales with passes x world.
// MEMORY: a point is 4 floats (16 bytes); a chunk adds ~120 bytes of object. The store is capped
// (STORE_CAP_BYTES): a chunk whose marks have all faded and that the wear has no more use for
// goes, over the cap the oldest chunks go and new points are refused.

// m between two stored points
export const POINT_STEP_M = 1;
// m round a tile's edge a point also belongs to the next tile (the widest stroke reach)
const MARGIN_M = 1;
// a point's mark is kind x KIND_SPAN + alpha (alpha 0..1)
export const KIND_SPAN = 2;
// floats a point takes: x, y, time, packed mark
const STRIDE = 4;
// bytes a chunk's object and index entry take (measured on the heap: ~120)
const CHUNK_OVERHEAD = 120;
// bytes the store may hold (a full Dakar field is ~15 MB, tools/scratch/eq-store.mjs)
export const STORE_CAP_BYTES = 48 * 1024 * 1024;

/** One piece of a pass inside one tile. */
export interface TrackChunk {
  key: number;   // the tile it is indexed under
  car: number;   // the car's mark id
  wheel: number;   // 0..3, the carWheels order
  live: boolean;   // laid by a live car (its wear was applied as it drove)
  open: boolean;   // its pass is still writing it (the sweep leaves it: a standing wheel's pen-up
  // chunk has goneAt 0 until its first mark and was freed under the pass, the held-throttle freeze)
  replayed: boolean;   // its wear is applied (live: always)
  n: number;   // points
  data: Float32Array;   // x, y, time, alpha per point
  firstT: number;   // marks time of the first point
  goneAt: number;   // marks time its last mark is gone (each point's time + its kind's life)
}

/** What a pass looks like: its colour and width, metres, and how much longer than the base life
 * it lasts (loose ground's ruts outlast tarmac's rubber). */
export interface TrackKind { rgb: string; widthM: number; stretch: number }

/** The chunks of one tile, and when the last of their marks is gone. */
export interface TileTracks { chunks: TrackChunk[]; goneAt: number }

/** One wheel's pass being written. */
export interface TrackPass {
  car: number; wheel: number; live: boolean;
  open: TrackChunk[];   // the chunks still being written (a tile or two)
  hasLast: boolean; lastX: number; lastY: number; lastT: number; lastA: number;
}

/** The store. */
export interface TrackStore {
  byTile: Map<number, TileTracks>;
  kinds: TrackKind[]; kindIds: Map<string, number>;
  bytes: number; chunks: number; points: number; refused: number;
  tileM: number; originM: number;
  lifeS: number;   // s a mark of stretch 1 lasts (its last fade step done)
  keyOf: (tileX: number, tileY: number) => number;
  sweepAt: Iterator<number> | null;
}

const scratchKeys: number[] = [0, 0, 0, 0];

/**
 * A new, empty store.
 * @param tileM m a tile's side
 * @param originM m the world's origin lies from the tiles' corner (marks.ts MARK_EXTENT)
 * @param keyOf the tile key of tile indices (the marks tiles' own)
 * @param lifeS s a mark of stretch 1 lasts
 * @returns the store
 */
export function createTrackStore(tileM: number, originM: number,
  keyOf: (tileX: number, tileY: number) => number, lifeS: number): TrackStore {
  return { byTile: new Map(), kinds: [], kindIds: new Map(), bytes: 0, chunks: 0, points: 0,
    refused: 0, tileM, originM, lifeS, keyOf, sweepAt: null };
}

/**
 * Empties the store (a restart, a new level).
 * @param store the store
 */
export function clearTrackStore(store: TrackStore): void {
  store.byTile.clear();
  store.bytes = 0;
  store.chunks = 0;
  store.points = 0;
  store.refused = 0;
  store.sweepAt = null;
}

/**
 * The id of a look (colour and width), made when new.
 * @param store the store
 * @param rgb the mark's colour, "r,g,b"
 * @param widthM the line's width, m
 * @param stretch how many times the base life it lasts
 * @returns the kind's index
 */
export function kindOf(store: TrackStore, rgb: string, widthM: number, stretch: number): number {
  const name = rgb + '|' + widthM.toFixed(3) + '|' + stretch;
  let kindId = store.kindIds.get(name);
  if (kindId === undefined) {
    kindId = store.kinds.length;
    store.kinds.push({ rgb, widthM, stretch });
    store.kindIds.set(name, kindId);
  }
  return kindId;
}

/**
 * A new pass.
 * @param car the car's mark id
 * @param wheel its wheel, 0..3
 * @param live laid live (not replayed into the wear)
 * @returns the pass
 */
export function beginPass(car: number, wheel: number, live: boolean): TrackPass {
  return { car, wheel, live, open: [], hasLast: false, lastX: 0, lastY: 0, lastT: 0,
    lastA: 0 };
}

/**
 * The tiles a point belongs to: its own and the neighbours within MARGIN_M (into scratchKeys).
 * @param store the store
 * @param x world x, m
 * @param y world y, m
 * @returns how many keys
 */
function tilesOfPoint(store: TrackStore, x: number, y: number): number {
  const { tileM, originM } = store;
  const unitX = (x + originM) / tileM, unitY = (y + originM) / tileM;
  const tileX = Math.floor(unitX), tileY = Math.floor(unitY);
  const nearX = (unitX - tileX) * tileM < MARGIN_M ? -1 : (tileX + 1 - unitX) * tileM < MARGIN_M
    ? 1 : 0;
  const nearY = (unitY - tileY) * tileM < MARGIN_M ? -1 : (tileY + 1 - unitY) * tileM < MARGIN_M
    ? 1 : 0;
  let count = 0;
  scratchKeys[count++] = store.keyOf(tileX, tileY);
  if (nearX) scratchKeys[count++] = store.keyOf(tileX + nearX, tileY);
  if (nearY) scratchKeys[count++] = store.keyOf(tileX, tileY + nearY);
  if (nearX && nearY) scratchKeys[count++] = store.keyOf(tileX + nearX, tileY + nearY);
  return count;
}

/**
 * Appends a point to a chunk (its data grows by doubling).
 * @param store the store
 * @param chunk the chunk
 * @param x world x, m
 * @param y world y, m
 * @param time marks time, s
 * @param alpha the alpha of the mark up to this point
 */
function pushPoint(store: TrackStore, chunk: TrackChunk, x: number, y: number, time: number,
  alpha: number): void {
  if ((chunk.n + 1) * STRIDE > chunk.data.length) {
    const grown = new Float32Array(chunk.data.length * 2);
    grown.set(chunk.data);
    store.bytes += chunk.data.byteLength;
    chunk.data = grown;
  }
  const offset = chunk.n * STRIDE;
  chunk.data[offset] = x;
  chunk.data[offset + 1] = y;
  chunk.data[offset + 2] = time;
  chunk.data[offset + 3] = alpha;
  if (!chunk.n) chunk.firstT = time;
  const kind = Math.floor(alpha / KIND_SPAN);
  if (alpha > kind * KIND_SPAN) {
    chunk.goneAt = Math.max(chunk.goneAt, time + store.lifeS * store.kinds[kind].stretch);
  }
  chunk.n++;
  store.points++;
}

/**
 * Ends a chunk: its data cut to its points.
 * @param store the store
 * @param chunk the chunk
 */
function closeChunk(store: TrackStore, chunk: TrackChunk): void {
  chunk.open = false;
  const used = chunk.n * STRIDE;
  if (used >= chunk.data.length) return;
  store.bytes -= (chunk.data.length - used) * 4;
  chunk.data = chunk.data.slice(0, used);
}

/**
 * A new chunk for a pass in a tile, indexed.
 * @param store the store
 * @param pass the pass
 * @param key the tile key
 * @returns the chunk
 */
function openChunk(store: TrackStore, pass: TrackPass, key: number): TrackChunk {
  const chunk: TrackChunk = { key, car: pass.car, wheel: pass.wheel, live: pass.live,
    replayed: pass.live, open: true, n: 0, data: new Float32Array(8 * STRIDE), firstT: 0,
    goneAt: 0 };
  let tile = store.byTile.get(key);
  if (!tile) store.byTile.set(key, tile = { chunks: [], goneAt: -Infinity });
  tile.chunks.push(chunk);
  store.bytes += chunk.data.byteLength + CHUNK_OVERHEAD;
  store.chunks++;
  pass.open.push(chunk);
  return chunk;
}

/**
 * Adds the next point of a pass: into the chunk of each tile it belongs to (a chunk opens with the
 * point before), and the chunks of tiles it has left get it as their last point and close.
 * @param store the store
 * @param pass the pass
 * @param x world x, m
 * @param y world y, m
 * @param time marks time it passed, s
 * @param alpha the alpha of the mark laid up to this point (0: none, the pen lifted)
 * @param kind the look of that mark (kindOf)
 */
export function addPoint(store: TrackStore, pass: TrackPass, x: number, y: number, time: number,
  alpha: number, kind: number): void {
  const packed = kind * KIND_SPAN + alpha;
  if (store.bytes > STORE_CAP_BYTES) {
    store.refused++;
    return;
  }
  const count = tilesOfPoint(store, x, y);
  for (let pos = 0; pos < count; pos++) {
    const key = scratchKeys[pos];
    let chunk: TrackChunk | undefined;
    for (const open of pass.open) if (open.key === key) chunk = open;
    if (!chunk) {
      chunk = openChunk(store, pass, key);
      if (pass.hasLast) pushPoint(store, chunk, pass.lastX, pass.lastY, pass.lastT, pass.lastA);
    }
    pushPoint(store, chunk, x, y, time, packed);
    const tile = store.byTile.get(key)!;
    tile.goneAt = Math.max(tile.goneAt, chunk.goneAt);
  }
  for (let slot = pass.open.length - 1; slot >= 0; slot--) {
    const open = pass.open[slot];
    let stays = false;
    for (let pos = 0; pos < count; pos++) if (scratchKeys[pos] === open.key) stays = true;
    if (stays) continue;
    pushPoint(store, open, x, y, time, packed);
    closeChunk(store, open);
    pass.open.splice(slot, 1);
  }
  pass.hasLast = true;
  pass.lastX = x;
  pass.lastY = y;
  pass.lastT = time;
  pass.lastA = packed;
}

/**
 * Ends a pass (the wheel stopped marking, or the car is gone): its open chunks close.
 * @param store the store
 * @param pass the pass
 */
export function endPass(store: TrackStore, pass: TrackPass): void {
  for (const open of pass.open) closeChunk(store, open);
  pass.open.length = 0;
  pass.hasLast = false;
}

/**
 * Is a tile holding tracks whose marks have not all faded?
 * @param store the store
 * @param key the tile key
 * @param clock marks time now, s
 * @returns true when there is something to draw
 */
export function hasLiveMarks(store: TrackStore, key: number, clock: number): boolean {
  const tile = store.byTile.get(key);
  return !!tile && clock < tile.goneAt;
}

/**
 * Drops one chunk's bytes from the count.
 * @param store the store
 * @param chunk the chunk
 */
function forget(store: TrackStore, chunk: TrackChunk): void {
  store.bytes -= chunk.data.byteLength + CHUNK_OVERHEAD;
  store.points -= chunk.n;
  store.chunks--;
}

// tiles a sweep looks at each time
const SWEEP_TILES = 8;
/**
 * Frees what is no use any more, a few tiles a call: a chunk whose every mark has faded and whose
 * wear is done (laid live, or replayed); over the cap, faded chunks go whether replayed or not.
 * @param store the store
 * @param clock marks time now, s
 */
export function sweepTrackStore(store: TrackStore, clock: number): void {
  const over = store.bytes > STORE_CAP_BYTES * 0.9;
  for (let tiles = 0; tiles < SWEEP_TILES; tiles++) {
    if (!store.sweepAt) store.sweepAt = store.byTile.keys();
    const next = store.sweepAt.next();
    if (next.done) {
      store.sweepAt = null;
      return;
    }
    const tile = store.byTile.get(next.value)!;
    const kept = tile.chunks.filter((chunk) => {
      const gone = !chunk.open && clock >= chunk.goneAt && (chunk.replayed || over);
      if (gone) forget(store, chunk);
      return !gone;
    });
    if (kept.length) tile.chunks = kept;
    else store.byTile.delete(next.value);
  }
}
