// stickers.ts - THE STICKER EDITOR'S DATA (?stickers; NOTES "OWNER 12-22 ONE MAKER SYSTEM AND
// STICKERS"): the spots on a car, which brands may be worn, and how a car's stickers ride in its
// looks (',stk:spot:brand,', so the sprite cache keeps one sprite per set of stickers). One
// sticker a spot. No DOM: node tests it (tools/storysavecheck.mjs).
import { SPONSOR_BRANDS } from './sponsors.ts';
import type { SponsorBrand } from './sponsors.ts';

/** A place on a car that wears one sticker. */
export type StickerSpot = 'bonnet' | 'boot' | 'windscreen' | 'doorL' | 'doorR';

/** The spots, in the order the editor lists them, with their words (an open car: see spotsOf). */
export const STICKER_SPOTS: { id: StickerSpot; name: string }[] = [
  { id: 'bonnet', name: 'BONNET' },
  { id: 'boot', name: 'BOOT / WING' },
  { id: 'windscreen', name: 'WINDSCREEN STRIP' },
  { id: 'doorL', name: 'LEFT DOOR' },
  { id: 'doorR', name: 'RIGHT DOOR' },
];

/** What a car wears: a brand id by spot. */
export type CarStickers = Partial<Record<StickerSpot, string>>;

const LOOK_PREFIX = 'stk:';
// the switch ?stickers (main.ts sets it): off, a car wears none
let isOn = false;
/** @param enabled whether stickers are worn at all (?stickers) */
export const setStickersOn = (enabled: boolean): void => { isOn = enabled; };

/** @returns the brands a sticker may be of: every one whose art is approved */
export const wearableBrands = (): SponsorBrand[] =>
  SPONSOR_BRANDS.filter((brand) => brand.approved);

/**
 * A brand by id.
 * @param brandId the id
 * @returns the brand, or undefined
 */
export const brandOf = (brandId: string): SponsorBrand | undefined =>
  SPONSOR_BRANDS.find((brand) => brand.id === brandId);

/**
 * What of a stored set can be worn: known spots, approved brands, one a spot. A set from before
 * the doors were two spots (doors) wears the sticker on both; one from when there was a roof spot
 * loses it (the race number sits there).
 * @param stickers the stored set (anything)
 * @returns the clean set
 */
export function cleanStickers(stickers: unknown): CarStickers {
  const out: CarStickers = {};
  if (!stickers || typeof stickers !== 'object') return out;
  const stored = { ...(stickers as Record<string, unknown>) };
  if (stored.doors) stored.doorL = stored.doorL ?? stored.doors;
  if (stored.doors) stored.doorR = stored.doorR ?? stored.doors;
  for (const spot of STICKER_SPOTS) {
    const brandId = stored[spot.id];
    if (typeof brandId === 'string' && wearableBrands().some((brand) => brand.id === brandId)) {
      out[spot.id] = brandId;
    }
  }
  return out;
}

/**
 * The looks a set of stickers adds to a car (',stk:bonnet:castrait,stk:roof:gulp,'), '' for none.
 * @param stickers the set
 * @returns the looks to append
 */
export function stickerLooks(stickers: CarStickers | undefined): string {
  const clean = isOn ? cleanStickers(stickers) : {};
  const parts = STICKER_SPOTS.filter((spot) => clean[spot.id])
    .map((spot) => LOOK_PREFIX + spot.id + ':' + clean[spot.id]);
  return parts.length ? ',' + parts.join(',') + ',' : '';
}

/**
 * A car's looks with its stickers added.
 * @param looks the looks so far
 * @param stickers the ',stk:...,' text of the spec (Spec.stickers)
 * @returns the looks to draw it with
 */
export const withStickerLooks = (looks: string | undefined, stickers: string | undefined):
  string | undefined => (stickers && !(looks || '').includes(stickers)
  ? (looks || '') + stickers : looks);

/**
 * The stickers a car's looks carry.
 * @param looks the looks
 * @returns the set (empty: none)
 */
export function stickersInLooks(looks: string | undefined): CarStickers {
  const out: CarStickers = {};
  for (const part of (looks || '').split(',')) {
    if (!part.startsWith(LOOK_PREFIX)) continue;
    const [spot, brandId] = part.slice(LOOK_PREFIX.length).split(':');
    if (!brandId || !STICKER_SPOTS.some((each) => each.id === spot)) continue;
    out[spot as StickerSpot] = brandId;
  }
  return out;
}
