// story/stickerdeals.ts - THE STORY'S STICKERS (?stickers; NOTES "STORY STICKERS PLAN"): in Story a
// car may wear only a sticker you have from a sponsor deal. A deal that is signed unlocks its
// brand's sticker (grantSticker, called by the deals job); the brand stays unlocked after the deal
// ends. No deal is built yet, so nothing is unlocked and the Story STICKERS screen says so.
// No DOM: node tests it (tools/storysavecheck.mjs).
import { STICKER_SPOTS, wearableBrands } from '../stickers.ts';
import type { CarStickers } from '../stickers.ts';
import type { SponsorBrand } from '../sponsors.ts';
import type { StorySave } from './save.ts';

/**
 * The brands whose sticker the save may wear.
 * @param save the save
 * @returns the unlocked, approved brands, in the sponsors' list order
 */
export function unlockedBrands(save: StorySave | null): SponsorBrand[] {
  const had = new Set(save?.stickers ?? []);
  return wearableBrands().filter((brand) => had.has(brand.id));
}

/**
 * A deal gives its sticker: the brand is unlocked for good (a second grant changes nothing).
 * @param save the save, changed in place
 * @param brandId the sponsor's brand id (sponsors.ts)
 * @returns true when the brand is new to the save
 */
export function grantSticker(save: StorySave, brandId: string): boolean {
  if (!wearableBrands().some((brand) => brand.id === brandId)) return false;
  const had = save.stickers ?? (save.stickers = []);
  if (had.includes(brandId)) return false;
  had.push(brandId);
  return true;
}

/**
 * A livery as a Story car may wear it: the stickers a deal has not given you are left off (the
 * profile's livery is shared with the Test garage, whose stickers are free).
 * @param livery the livery from the profile, or null
 * @param save the save
 * @param preview brands shown though not yet unlocked (a sponsor's offer before it is signed)
 * @returns the livery to dress the car with
 */
export function storyLivery<T extends { stickers?: CarStickers }>(livery: T | null | undefined,
  save: StorySave | null, preview: string[] = []): T | null {
  if (!livery || !livery.stickers) return livery ?? null;
  const unlocked = new Set([...unlockedBrands(save).map((brand) => brand.id), ...preview]);
  const kept: CarStickers = {};
  for (const spot of STICKER_SPOTS) {
    const brandId = livery.stickers[spot.id];
    if (brandId && unlocked.has(brandId)) kept[spot.id] = brandId;
  }
  return { ...livery, stickers: kept };
}
