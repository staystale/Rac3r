// world/dresspick.ts - WHICH SPONSOR each dressed board shows (world/trackdressing.ts): a weighted
// pick from the approved brands, by the venue's tier (big sponsors at big venues, the local
// dealers at club tracks and on rally stages) with the event's own sponsors - the brands its
// existing boards already name - coming up more often. Seeded from the level and the board's
// place, so it is the same on every visit; the same brand never twice in a row.
import { SPONSOR_BRANDS } from '../sponsors.ts';
import type { SponsorBrand, SponsorTier } from '../sponsors.ts';
import { hashText, sponsorOfBoard } from '../sponsorboards.ts';
import type { Level } from './types.ts';

/** How a venue is dressed: big (a national circuit), club (a small track), stage (a rally road). */
export type Tier = 'big' | 'club' | 'stage';

// each brand tier's share of a venue's boards (a share is split between the tier's brands)
const TIER_SHARE: Record<Tier, Partial<Record<SponsorTier, number>>> = {
  big: { top: 0.22, big: 0.3, national: 0.15, tyre: 0.18, maker: 0.15 },
  club: { local: 0.45, national: 0.25, tyre: 0.2, big: 0.1 },
  stage: { local: 0.5, national: 0.25, tyre: 0.25 },
};
// how many times likelier one of the event's own sponsors is than the same brand otherwise
const OWN_WEIGHT_K = 4;
// the share of a hash a pick is made from, and how many times a repeat is looked past
const HASH_RANGE = 4294967296, REROLLS = 6;

/** The picker of one level. */
export interface BrandPicker {
  /** The sponsor of the event: the brand that is most often named by its boards. */
  main: SponsorBrand;
  /**
   * The brand for one place, never the one picked just before.
   * @param place a number that is the same for the same place on every visit
   * @returns the brand
   */
  pick: (place: number) => SponsorBrand;
}

/**
 * The brands the level's own boards name or show (kept from before any dressing).
 * @param level the level
 * @returns the brands, with repeats
 */
function ownBrands(level: Level): SponsorBrand[] {
  const out: SponsorBrand[] = [];
  for (const prop of level.props || []) {
    if (prop.kind !== 'board') continue;
    const brand = sponsorOfBoard(prop, level.id);
    if (brand) out.push(brand);
  }
  return out;
}

/** A brand and its weight in a venue's pool. */
interface Weighted { brand: SponsorBrand; weight: number }

/**
 * The brands a venue's boards may show, with their weights.
 * @param own the brands the level's own boards show
 * @param tier how the venue is dressed
 * @returns the brands and their weights
 */
function weightedBrands(own: SponsorBrand[], tier: Tier): Weighted[] {
  const shares = TIER_SHARE[tier];
  const approved = SPONSOR_BRANDS.filter((brand) => brand.approved);
  const out: Weighted[] = [];
  for (const brand of approved) {
    const share = shares[brand.tier] ?? 0;
    if (!share) continue;
    const sameTier = approved.filter((other) => other.tier === brand.tier).length;
    out.push({ brand, weight: share / sameTier * (own.includes(brand) ? OWN_WEIGHT_K : 1) });
  }
  return out;
}

/**
 * Makes the picker for a level.
 * @param level the level (its existing boards name its own sponsors)
 * @param tier how the venue is dressed
 * @returns the picker
 */
export function makeBrandPicker(level: Level, tier: Tier): BrandPicker {
  const own = ownBrands(level);
  const pool = weightedBrands(own, tier);
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
  const choose = (seed: string): SponsorBrand => {
    let left = hashText(seed) / HASH_RANGE * total;
    for (const entry of pool) {
      left -= entry.weight;
      if (left < 0) return entry.brand;
    }
    return pool[pool.length - 1].brand;
  };
  const main = own[0] ?? choose(level.id);
  let last: SponsorBrand | null = null;
  return {
    main,
    pick: (place: number): SponsorBrand => {
      let brand = choose(level.id + ':' + place);
      for (let again = 1; brand === last && again <= REROLLS; again++) {
        brand = choose(level.id + ':' + place + ':' + again);
      }
      last = brand;
      return brand;
    },
  };
}
