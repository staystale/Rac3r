// menu/artcache.ts - THE HAND-MADE PICTURES READ ONCE, DURING THE OPENING LOADING
// SCREEN. Every picture in art/index.json (about 100 KB in all) is fetched once at load and kept
// as a blob; the endless roads' scenery pictures are also decoded and kept, so a card draws them
// on its first frame instead of painting in code and waiting for a fetch on a slow connection
// (the card's picture used to be fetched again every time it was painted). The boot bar waits for
// this (game/bootbar.ts), no longer than its own cap.

import { onPicturesLost } from '../core/comeback.ts';

// the scenery pictures' ids start with this in art/index.json
const SCENERY_PREFIX = 'hw-';

interface ArtState {
  index: Record<string, string>;
  blobs: Map<string, Blob>;
  bitmaps: Map<string, ImageBitmap>;
  loading: Promise<void> | null;
}

const art: ArtState = { index: {}, blobs: new Map(), bitmaps: new Map(), loading: null };

// (the decoded pictures go with the canvases when the page is away: decoded again from the blobs)
onPicturesLost(() => {
  for (const pictureId of art.bitmaps.keys()) {
    createImageBitmap(art.blobs.get(pictureId)!, { colorSpaceConversion: 'none' })
      .then((bitmap) => art.bitmaps.set(pictureId, bitmap), () => art.bitmaps.delete(pictureId));
  }
});

/**
 * Fetches one picture's blob into the cache (one that fails is left out: fetched when asked for).
 * @param base the thumbnails' folder
 * @param pictureId the picture's id
 */
async function fetchPicture(base: URL, pictureId: string): Promise<void> {
  try {
    const reply = await fetch(new URL('art/' + pictureId + '.png', base));
    if (!reply.ok) return;
    const blob = await reply.blob();
    art.blobs.set(pictureId, blob);
    if (pictureId.startsWith(SCENERY_PREFIX)) {
      art.bitmaps.set(pictureId, await createImageBitmap(blob, { colorSpaceConversion: 'none' }));
    }
  } catch {
    // (that picture is fetched when a card asks for it, as before)
  }
}

/**
 * Reads the index and every picture once.
 * @param base the thumbnails' folder
 */
async function loadAll(base: URL): Promise<void> {
  try {
    const reply = await fetch(new URL('art/index.json', base));
    if (!reply.ok) return;
    art.index = (await reply.json() as { of: Record<string, string> }).of;
  } catch {
    return;
  }
  await Promise.all([...new Set(Object.values(art.index))]
    .map((pictureId) => fetchPicture(base, pictureId)));
}

/**
 * Starts reading every hand-made picture (once; later calls give the same promise).
 * @param base the thumbnails' folder
 * @returns resolves when all are read (never rejects)
 */
export function startArtLoad(base: URL): Promise<void> {
  art.loading ??= loadAll(base);
  return art.loading;
}

/**
 * The promise the boot bar waits for.
 * @returns resolves when the pictures are read, or at once when off or never started
 */
export const artReady = (): Promise<void> => art.loading ?? Promise.resolve();

/**
 * The picture index, once read.
 * @returns level id -> picture id, or null when not cached
 */
export const cachedArtIndex = (): Record<string, string> | null =>
  art.blobs.size ? art.index : null;

/**
 * A picture's cached blob.
 * @param pictureId the picture's id
 * @returns the blob, or undefined
 */
export const cachedArtBlob = (pictureId: string): Blob | undefined => art.blobs.get(pictureId);

/**
 * A scenery picture decoded, for a card to draw at once.
 * @param pictureId the picture's id
 * @returns the bitmap, or undefined
 */
export const cachedArtBitmap = (pictureId: string): ImageBitmap | undefined =>
  art.bitmaps.get(pictureId);
