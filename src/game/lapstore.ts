// game/lapstore.ts - THE LAP RECORDER'S KEEPING AND SENDING (?laprec=1, a DEV TOOL): finished
// clean laps are kept on the device (localStorage, each lap its own packed entry, game/laptape.ts)
// until the server has answered OK to their post, so a dropped connection or a closed page loses
// none. At most KEEP_PER_KEY of the best laps per track and car are kept, and all together at most
// BUDGET_CHARS characters: the oldest goes first, so the Story save and the ghosts always have
// room. Only the recorder's own keys are ever written or removed.

// the clean laps kept for one track and car: the best ones
export const KEEP_PER_KEY = 8;
// characters all the kept laps together may take (a browser holds about 5 million in all)
const BUDGET_CHARS = 1500000;
const INDEX_KEY = 'rac3r.laprec', LAP_PREFIX = 'rac3r.laprec.lap.';

/** What the index knows of a kept lap. */
interface KeptLap { id: string; key: string; time: number; at: number; size: number }

/** The index: the kept laps, and how many clean laps each track and car has ever recorded. */
interface StoreIndex { laps: KeptLap[]; count: Record<string, number> }

/** A lap as it is kept and posted: its facts, and its tape in packed form. */
export interface LapBody { id: string; key: string; time: number; [field: string]: unknown }

/**
 * The index from the device.
 * @returns the index (empty when there is none)
 */
function readIndex(): StoreIndex {
  try {
    const saved = JSON.parse(localStorage.getItem(INDEX_KEY) || 'null') as StoreIndex | null;
    if (saved && Array.isArray(saved.laps) && saved.count) return saved;
  } catch { /* no storage or damaged: empty */ }
  return { laps: [], count: {} };
}

/**
 * Writes the index.
 * @param index the index
 */
function writeIndex(index: StoreIndex): void {
  localStorage.setItem(INDEX_KEY, JSON.stringify(index));
}

/**
 * How many clean laps a track and car have recorded.
 * @param key the track and car (lapKey)
 * @returns the count
 */
export const lapCount = (key: string): number => readIndex().count[key] ?? 0;

/**
 * The key of a track and car.
 * @param level the level's id
 * @param car the car's id
 * @param build the race version's key, or ''
 * @returns the key
 */
export const lapKey = (level: string, car: string, build: string): string =>
  [level, car, build].join('|');

/**
 * Removes a kept lap from the device and the index.
 * @param index the index (changed)
 * @param lapId the lap's id
 */
function drop(index: StoreIndex, lapId: string): void {
  index.laps = index.laps.filter((lap) => lap.id !== lapId);
  try {
    localStorage.removeItem(LAP_PREFIX + lapId);
  } catch { /* fine */ }
}

/**
 * Keeps within the limits: the best KEEP_PER_KEY of a key, then the budget (oldest first).
 * @param index the index (changed)
 * @param key the track and car just added to
 */
function trim(index: StoreIndex, key: string): void {
  const mine = index.laps.filter((lap) => lap.key === key)
    .sort((first, second) => first.time - second.time);
  for (const slow of mine.slice(KEEP_PER_KEY)) drop(index, slow.id);
  let total = index.laps.reduce((sum, lap) => sum + lap.size, 0);
  while (total > BUDGET_CHARS && index.laps.length > 1) {
    const oldest = index.laps.reduce((old, lap) => (lap.at < old.at ? lap : old));
    total -= oldest.size;
    drop(index, oldest.id);
  }
}

/**
 * Keeps a finished clean lap on the device until it is sent. A full or missing storage keeps
 * nothing (the lap is then lost, quietly).
 * @param lap the lap
 * @returns it was kept
 */
export function keepLap(lap: LapBody): boolean {
  try {
    const text = JSON.stringify(lap), index = readIndex();
    localStorage.setItem(LAP_PREFIX + lap.id, text);
    index.laps.push({ id: lap.id, key: lap.key, time: lap.time, at: Date.now(),
      size: text.length });
    index.count[lap.key] = (index.count[lap.key] ?? 0) + 1;
    trim(index, lap.key);
    writeIndex(index);
    return true;
  } catch {
    return false;
  }
}

/**
 * The laps kept and not yet sent.
 * @returns their ids
 */
export const unsentIds = (): string[] => readIndex().laps.map((lap) => lap.id);

/**
 * One kept lap.
 * @param lapId the lap's id
 * @returns the lap, or null
 */
export function readLap(lapId: string): LapBody | null {
  try {
    return JSON.parse(localStorage.getItem(LAP_PREFIX + lapId) || 'null') as LapBody | null;
  } catch {
    return null;
  }
}

/**
 * Forgets a lap the server has taken.
 * @param lapId the lap's id
 */
export function forgetLap(lapId: string): void {
  const index = readIndex();
  drop(index, lapId);
  try {
    writeIndex(index);
  } catch { /* fine */ }
}

/**
 * Sends every kept lap, one post each, in turn; a lap is forgotten only when its post is answered
 * OK. A lap that cannot be read is forgotten.
 * @param post sends one lap, true when the server answered OK
 * @returns true when every lap went
 */
export async function sendKept(post: (lap: LapBody) => Promise<boolean>): Promise<boolean> {
  let allSent = true;
  for (const lapId of unsentIds()) {
    const lap = readLap(lapId);
    if (!lap) {
      forgetLap(lapId);
      continue;
    }
    if (await post(lap)) forgetLap(lapId);
    else allSent = false;
  }
  return allSent;
}
