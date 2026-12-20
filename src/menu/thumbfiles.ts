// menu/thumbfiles.ts - THE SHIPPED TRACK THUMBNAILS: assets/thumbs/<level id>.png, listed in
// assets/thumbs/index.json, made by tools/thumbs.mjs with the game's own thumbnail painter
// (game/menuflow.ts paintThumbsNow) - read in the background at load and decoded off the main
// thread, so the menu never paints them itself (owner 11-10: "Yes" to shipping them; MEASURED,
// tools/scratch/_menuload.mjs: painting them all on the first TEST MODE tap after an update froze
// the laptop's menu 37 s, 49 s with the 11-10 venues). A level without one (added since the tool
// last ran: tools/thumbcheck.mjs fails on it) is painted when a list needs it.
import { trackCanvas } from '../core/memorybudget.ts';
import { cachedArtBitmap, cachedArtBlob, cachedArtIndex } from './artcache.ts';


// the folder, beside the page (dist/assets the same: tools/build.mjs)
const DIR = 'assets/thumbs/';
// the thumbnails as lossless WebP (the PNGs' pixels, MEASURED 1871 -> 1221 KB for 52:
// tools/scratch/_thumbwebp.mjs; the PNGs stay as the tools' source)
const EXT = '.webp';
// the hand-made pictures (tools/thumbart, PNGs in assets/thumbs/art): art/index.json says which
// picture each level shows ({ of: level id -> picture id }: the layouts of a venue share one); a
// level with none shows its overhead thumbnail
const ART_DIR = 'art/';

// level id -> what fills a menu screen's empty place for its thumbnail when it arrives (a screen
// opened while they are still read: menu/tracks.ts addThumb); true while they are read
const waiting = new Map<string, ((thumb: HTMLCanvasElement) => void)[]>();
let isReading = false;

/**
 * Asks to be handed a level's shipped thumbnail as soon as it is read (nothing if they are not
 * being read now: then it is there already, or it is painted when a list asks).
 * @param levelId the level
 * @param fill takes the thumbnail
 */
export function whenThumbArrives(levelId: string, fill: (thumb: HTMLCanvasElement) => void) {
  if (!isReading) return;
  const list = waiting.get(levelId) || [];
  list.push(fill);
  waiting.set(levelId, list);
}

/**
 * Reads the shipped thumbnails into a record (one that failed to load is left out: painted when
 * needed). The first ones (the menu's first screen's) are read before the rest.
 * @param into level id -> thumbnail (filled; one already there is kept)
 * @param first the level ids to read first
 * @returns the level ids read
 */
export async function loadShippedThumbs(into: Record<string, HTMLCanvasElement>,
  first: string[] = []): Promise<Set<string>> {
  const base = new URL(DIR, document.baseURI), done = new Set<string>();
  isReading = true;
  try {
    return await readThumbs(into, base, done, first);
  } finally {
    isReading = false;
    waiting.clear();
  }
}

/**
 * Reads the listed thumbnails, handing each to whatever waits for it (whenThumbArrives).
 * @param into level id -> thumbnail (filled; one already there is kept)
 * @param base the thumbnails' folder
 * @param done the level ids read (filled)
 * @param first the level ids read before the rest (all at once, then the rest at once)
 * @returns done
 */
async function readThumbs(into: Record<string, HTMLCanvasElement>, base: URL,
  done: Set<string>, first: string[]): Promise<Set<string>> {
  const listed = await fetch(new URL('index.json', base));
  if (!listed.ok) return done;
  const shipped = (await listed.json() as { ids: string[] }).ids;
  const art = await readArtIndex(base);
  // (a level with a hand-made picture but no shipped overhead thumbnail - the endless highway,
  // whose map is painted live - is read too)
  const ids = [...new Set([...shipped, ...Object.keys(art)])];
  const early = new Set(first.filter((levelId) => ids.includes(levelId)));
  await Promise.all([...early].map((levelId) => readThumb(into, base, done, levelId, art)));
  await Promise.all(ids.filter((levelId) => !early.has(levelId))
    .map((levelId) => readThumb(into, base, done, levelId, art)));
  return done;
}

/**
 * Reads the hand-made pictures' index (none if it cannot be read: every level shows its overhead
 * thumbnail).
 * @param base the thumbnails' folder
 * @returns level id -> its picture's id
 */
async function readArtIndex(base: URL): Promise<Record<string, string>> {
  // (read once at load: menu/artcache.ts)
  const cached = cachedArtIndex();
  if (cached) return cached;
  try {
    const reply = await fetch(new URL(ART_DIR + 'index.json', base));
    return reply.ok ? (await reply.json() as { of: Record<string, string> }).of : {};
  } catch {
    return {};
  }
}

/**
 * Lays an endless road scenery's (or a road layout's) hand-made picture (art/index.json: 'hw-' +
 * the scenery's key, or + the scenery's key, '-' and the road's) over a card canvas
 * painted in code; the painting stays if there is no picture.
 * @param sceneryKey the scenery (highway/presets.ts HW_SCENERY key), or 'scenery-road' (HW_ROADS)
 * @param card the card's canvas (the picture is stretched over all of it)
 */
export async function paintSceneryPicture(sceneryKey: string, card: HTMLCanvasElement) {
  try {
    const base = new URL(DIR, document.baseURI);
    const pictureId = (await readArtIndex(base))['hw-' + sceneryKey];
    if (!pictureId) return;
    const ctx = card.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    // (the picture was read at load and kept decoded: menu/artcache.ts)
    const kept = cachedArtBitmap(pictureId);
    if (kept) {
      ctx.drawImage(kept, 0, 0, card.width, card.height);
      return;
    }
    const file = await fetch(new URL(ART_DIR + pictureId + '.png', base));
    if (!file.ok) return;
    const bitmap = await createImageBitmap(await file.blob(), { colorSpaceConversion: 'none' });
    ctx.drawImage(bitmap, 0, 0, card.width, card.height);
    bitmap.close();
  } catch {
    // (the painted card stays)
  }
}

/**
 * Reads one shipped thumbnail, handing it to whatever waits for it (one that fails is left out).
 * @param into level id -> thumbnail (filled; one already there is kept)
 * @param base the thumbnails' folder
 * @param done the level ids read (filled)
 * @param levelId the level
 * @param art level id -> its picture's id
 */
async function readThumb(into: Record<string, HTMLCanvasElement>, base: URL, done: Set<string>,
  levelId: string, art: Record<string, string>) {
  try {
    const kept = art[levelId] ? cachedArtBlob(art[levelId]) : undefined;
    const file = kept ? null : await fetch(new URL(art[levelId] ? ART_DIR + art[levelId] + '.png'
      : levelId + EXT, base));
    if (file && !file.ok) return;
    const bitmap = trackCanvas(await createImageBitmap(kept ?? await file!.blob(),
    { colorSpaceConversion: 'none' }));
    const canvas = trackCanvas(document.createElement('canvas'));
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    bitmap.close();
    into[levelId] ??= canvas;
    done.add(levelId);
    for (const fill of waiting.get(levelId) || []) fill(into[levelId]);
    waiting.delete(levelId);
  } catch {
    // (that one is painted when a list needs it)
  }
}
