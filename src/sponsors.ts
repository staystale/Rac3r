// sponsors.ts - THE SPONSOR BRANDS and their artwork. Each brand is one design drawn twice by
// tools/sponsorart/build.mjs into assets/sponsors/<id>-sticker.png (the sticker on a car) and
// <id>-board.png (the trackside board and roadside advert). A new brand is a row here, a design
// in tools/sponsorart/brands/, and a run of the tool. The names are the NOTES register's
// parodies (ONE PARODY PER REAL NAME).

/** The sponsor tiers by rep (NOTES: OWNER 12-21 SPONSORS). */
export type SponsorTier = 'local' | 'national' | 'big' | 'top' | 'maker' | 'tyre';

/** One sponsor brand. */
export interface SponsorBrand {
  id: string;
  name: string;
  tier: SponsorTier;
  // the owner has approved this brand's art (its batch sheet); only approved art goes on the
  // trackside boards (?sponsorboards)
  approved: boolean;
}

export const SPONSOR_BRANDS: SponsorBrand[] = [
  { id: 'castrait', name: 'CASTRAIT', tier: 'big', approved: true },
  { id: 'moanster', name: 'MOANSTER', tier: 'big', approved: true },
  { id: 'spum', name: 'SPUM', tier: 'national', approved: true },
  { id: 'ron', name: "HONEST RON'S CAR SALES", tier: 'local', approved: true },
  // the car makers (a works bonus when you race their make: NOTES, owner 12-21)
  { id: 'fjord', name: 'FJORD', tier: 'maker', approved: true },
  { id: 'nissun', name: 'NISSUN', tier: 'maker', approved: true },
  { id: 'lamburghini', name: 'LAMBURGHINI', tier: 'maker', approved: true },
  { id: 'jcbee', name: 'JCBEE', tier: 'maker', approved: true },
  { id: 'dodgydave', name: "DODGY DAVE'S DISCOUNT MOTORS", tier: 'local', approved: true },
  { id: 'cash4clunkers', name: 'CASH 4 CLUNKERS', tier: 'local', approved: true },
  { id: 'arthurdally', name: 'ARTHUR DALLY MOTORS', tier: 'local', approved: true },
  { id: 'slippypistons', name: 'SLIPPY PISTONS', tier: 'local', approved: true },
  { id: 'muddybank', name: 'MUDDY BANK', tier: 'local', approved: true },
  { id: 'creemoil', name: 'CREEM OIL', tier: 'national', approved: true },
  { id: 'halfwords', name: 'HALFWORDS', tier: 'national', approved: true },
  { id: 'kwikfib', name: 'KWIK FIB', tier: 'national', approved: true },
  { id: 'autograss', name: 'AUTOGRASS', tier: 'national', approved: true },
  { id: 'gocompared', name: 'GO COMPARED', tier: 'national', approved: true },
  { id: 'rockscar', name: 'ROCKSCAR', tier: 'big', approved: true },
  { id: 'shelled', name: 'SHELLED', tier: 'big', approved: true },
  { id: 'totalled', name: 'TOTALLED', tier: 'big', approved: true },
  { id: 'essno', name: 'ESSNO', tier: 'big', approved: true },
  { id: 'botch', name: 'BOTCH', tier: 'big', approved: true },
  { id: 'brembro', name: 'BREMBRO', tier: 'big', approved: true },
  { id: 'wreckaro', name: 'WRECKARO', tier: 'big', approved: true },
  { id: 'osrum', name: 'OSRUM', tier: 'big', approved: true },
  { id: 'redbullock', name: 'RED BULLOCK', tier: 'top', approved: true },
  { id: 'gulp', name: 'GULP', tier: 'top', approved: true },
  { id: 'marteeny', name: 'MARTEENY', tier: 'top', approved: true },
  // the tyre brands (src/cars.ts TYRE_BRANDS and the tyre range): batch 3, not yet approved
  { id: 'kum', name: 'KUM', tier: 'tyre', approved: false },
  { id: 'dunflop', name: 'DUNFLOP', tier: 'tyre', approved: false },
  { id: 'pirrelly', name: 'PIRRELLY', tier: 'tyre', approved: false },
  { id: 'goodyeah', name: 'GOOD YEAH', tier: 'tyre', approved: false },
  { id: 'mickytomson', name: 'MICKY TOMSON', tier: 'tyre', approved: false },
  { id: 'goodwrench', name: 'BF GOODWRENCH', tier: 'tyre', approved: false },
  { id: 'firestoned', name: 'FIRESTONED', tier: 'tyre', approved: false },
  { id: 'mishlin', name: 'MISHLIN', tier: 'tyre', approved: false },
  { id: 'yokohammer', name: 'YOKOHAMMER', tier: 'tyre', approved: false },
  { id: 'hankuk', name: 'HANKUK', tier: 'tyre', approved: false },
  { id: 'coopa', name: 'COOPA', tier: 'tyre', approved: false },
  { id: 'wanlee', name: 'WANLEE', tier: 'tyre', approved: false },
  { id: 'avan', name: 'AVAN', tier: 'tyre', approved: false },
  // the car makers, sheet A (not yet approved)
  { id: 'vaxhaul', name: 'VAXHAUL', tier: 'maker', approved: false },
  { id: 'pugoat', name: 'PUGOAT', tier: 'maker', approved: false },
  { id: 'subaroo', name: 'SUBAROO', tier: 'maker', approved: false },
  { id: 'toyoter', name: 'TOYOTER', tier: 'maker', approved: false },
  { id: 'honder', name: 'HONDER', tier: 'maker', approved: false },
  { id: 'renolt', name: 'RENOLT', tier: 'maker', approved: false },
  { id: 'skode', name: 'SKODE', tier: 'maker', approved: false },
  { id: 'folksvagon', name: 'FOLKSVAGON', tier: 'maker', approved: false },
  { id: 'bmv', name: 'BMV', tier: 'maker', approved: false },
  { id: 'ordi', name: 'ORDI', tier: 'maker', approved: false },
  { id: 'volvoh', name: 'VOLVOH', tier: 'maker', approved: false },
  { id: 'chevvy', name: 'CHEVVY', tier: 'maker', approved: false },
  { id: 'minnie', name: 'MINNIE', tier: 'maker', approved: false },
  { id: 'fyat', name: 'FYAT', tier: 'maker', approved: false },
  { id: 'dyehatsu', name: 'DYEHATSU', tier: 'maker', approved: false },
  { id: 'suzooki', name: 'SUZOOKI', tier: 'maker', approved: false },
  { id: 'hiyundai', name: 'HIYUNDAI', tier: 'maker', approved: false },
  // the car makers, sheet B (not yet approved)
  { id: 'lunchia', name: 'LUNCHIA', tier: 'maker', approved: false },
  { id: 'citrone', name: 'CITRONE', tier: 'maker', approved: false },
  { id: 'mershady', name: 'MERSHADY', tier: 'maker', approved: false },
  { id: 'kiya', name: 'KIYA', tier: 'maker', approved: false },
  { id: 'porch', name: 'PORCH', tier: 'maker', approved: false },
  { id: 'caterpillar', name: 'CATERPILLAR', tier: 'maker', approved: false },
  { id: 'aerial', name: 'AERIAL', tier: 'maker', approved: false },
  { id: 'maclaren', name: 'MACLAREN', tier: 'maker', approved: false },
  { id: 'freeari', name: 'FREEARI', tier: 'maker', approved: false },
  { id: 'astonmartyr', name: 'ASTON MARTYR', tier: 'maker', approved: false },
  { id: 'lendrover', name: 'LEND ROVER', tier: 'maker', approved: false },
  { id: 'darcia', name: 'DARCIA', tier: 'maker', approved: false },
  { id: 'mitsubushy', name: 'MITSUBUSHY', tier: 'maker', approved: false },
  { id: 'madza', name: 'MADZA', tier: 'maker', approved: false },
  { id: 'seat', name: 'SEAT', tier: 'maker', approved: false },
  { id: 'emgee', name: 'EM-GEE', tier: 'maker', approved: false },
  { id: 'doge', name: 'DOGE', tier: 'maker', approved: false },
];

// A sticker's biggest size, art px: the hatchback's bonnet is 18 px long and 23 px across, and a
// sticker lies across it, so its width runs across and its height along. A box sticker is 18 x 10
// (1.04 x 0.58 m at SPRITE_PPM 17.3 px a metre); a die-cut sticker is the size of its shape.
export const STICKER_PX = { width: 22, height: 16 };
// A board's size, art px: the board prop's 18 x 2.4 m at the same 17.3 px a metre as the cars
// and the ground, so its pixels are the world's pixels
export const BOARD_PX = { width: 312, height: 42 };

const ART_DIR = 'assets/sponsors/';

/** The two sizes of one design. */
export type SponsorArtKind = 'sticker' | 'board';

const IMAGES = new Map<string, HTMLImageElement>();

/**
 * Loads the brands' pictures (call once before the first frame that draws one).
 * @param options stickers: the car stickers too; onlyApproved: leave out brands not yet approved
 * @returns resolves when all are decoded; a missing picture is left out
 */
export async function loadSponsorArt(
  options: { stickers: boolean; onlyApproved: boolean }): Promise<void> {
  const loads: Promise<void>[] = [];
  const kinds: SponsorArtKind[] = options.stickers ? ['sticker', 'board'] : ['board'];
  for (const brand of SPONSOR_BRANDS) {
    if (options.onlyApproved && !brand.approved) continue;
    for (const kind of kinds) {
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
