// sponsors.ts - THE SPONSOR BRANDS and their artwork. Each brand is one design drawn twice by
// tools/sponsorart/build.mjs into assets/sponsors/<id>-sticker.png (the sticker on a car) and
// <id>-board.png (the trackside board and roadside advert). A new brand is a row here, a design
// in tools/sponsorart/brands/, and a run of the tool. The names are the NOTES register's
// parodies (ONE PARODY PER REAL NAME).

/** The sponsor tiers by rep (NOTES: OWNER 12-21 SPONSORS). */
export type SponsorTier = 'local' | 'national' | 'big' | 'top' | 'maker';

/** One sponsor brand. */
export interface SponsorBrand {
  id: string;
  name: string;
  tier: SponsorTier;
}

export const SPONSOR_BRANDS: SponsorBrand[] = [
  { id: 'castrait', name: 'CASTRAIT', tier: 'big' },
  { id: 'moanster', name: 'MOANSTER', tier: 'big' },
  { id: 'spum', name: 'SPUM', tier: 'national' },
  { id: 'ron', name: "HONEST RON'S CAR SALES", tier: 'local' },
  // the car makers (a works bonus when you race their make: NOTES, owner 12-21)
  { id: 'fjord', name: 'FJORD', tier: 'maker' },
  { id: 'nissun', name: 'NISSUN', tier: 'maker' },
  { id: 'lamburghini', name: 'LAMBURGHINI', tier: 'maker' },
  { id: 'jcbee', name: 'JCBEE', tier: 'maker' },
  { id: 'dodgydave', name: "DODGY DAVE'S DISCOUNT MOTORS", tier: 'local' },
  { id: 'cash4clunkers', name: 'CASH 4 CLUNKERS', tier: 'local' },
  { id: 'arthurdally', name: 'ARTHUR DALLY MOTORS', tier: 'local' },
  { id: 'slippypistons', name: 'SLIPPY PISTONS', tier: 'local' },
  { id: 'muddybank', name: 'MUDDY BANK', tier: 'local' },
  { id: 'creemoil', name: 'CREEM OIL', tier: 'national' },
  { id: 'halfwords', name: 'HALFWORDS', tier: 'national' },
  { id: 'kwikfib', name: 'KWIK FIB', tier: 'national' },
  { id: 'autograss', name: 'AUTOGRASS', tier: 'national' },
  { id: 'gocompared', name: 'GO COMPARED', tier: 'national' },
  { id: 'rockscar', name: 'ROCKSCAR', tier: 'big' },
  { id: 'shelled', name: 'SHELLED', tier: 'big' },
  { id: 'totalled', name: 'TOTALLED', tier: 'big' },
  { id: 'essno', name: 'ESSNO', tier: 'big' },
  { id: 'botch', name: 'BOTCH', tier: 'big' },
  { id: 'brembro', name: 'BREMBRO', tier: 'big' },
  { id: 'wreckaro', name: 'WRECKARO', tier: 'big' },
  { id: 'osrum', name: 'OSRUM', tier: 'big' },
  { id: 'redbullock', name: 'RED BULLOCK', tier: 'top' },
  { id: 'gulp', name: 'GULP', tier: 'top' },
  { id: 'marteeny', name: 'MARTEENY', tier: 'top' },
];

// A sticker's size, art px: SPRITE_PPM 17.3 px a metre makes it 1.04 x 0.58 m, the size of a
// bonnet sticker (the hatchback's bonnet is 18 px long and 23 px wide)
export const STICKER_PX = { width: 18, height: 10 };
// A board's size, art px: the board prop's 18 x 2.4 m at the same 17.3 px a metre as the cars
// and the ground, so its pixels are the world's pixels
export const BOARD_PX = { width: 312, height: 42 };

const ART_DIR = 'assets/sponsors/';

/** The two sizes of one design. */
export type SponsorArtKind = 'sticker' | 'board';

const IMAGES = new Map<string, HTMLImageElement>();

/**
 * Loads every brand's pictures (call once before the first frame that draws one).
 * @returns resolves when all are decoded; a missing picture is left out
 */
export async function loadSponsorArt(): Promise<void> {
  const loads: Promise<void>[] = [];
  for (const brand of SPONSOR_BRANDS) {
    for (const kind of ['sticker', 'board'] as const) {
      const image = new Image();
      image.src = ART_DIR + brand.id + '-' + kind + '.png';
      loads.push(image.decode().then(() => { IMAGES.set(brand.id + kind, image); },
        () => undefined));
    }
  }
  await Promise.all(loads);
}

/**
 * A brand's picture.
 * @param brandId the brand
 * @param kind the size
 * @returns the loaded picture, or null before it is loaded
 */
export function sponsorImage(brandId: string, kind: SponsorArtKind): HTMLImageElement | null {
  return IMAGES.get(brandId + kind) || null;
}
