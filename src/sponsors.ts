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
  { id: 'kum', name: 'KUM', tier: 'tyre', approved: true },
  { id: 'dunflop', name: 'DUNFLOP', tier: 'tyre', approved: true },
  { id: 'pirrelly', name: 'PIRRELLY', tier: 'tyre', approved: true },
  { id: 'goodyeah', name: 'GOOD YEAH', tier: 'tyre', approved: true },
  { id: 'mickytomson', name: 'MICKY TOMSON', tier: 'tyre', approved: true },
  { id: 'goodwrench', name: 'BF GOODWRENCH', tier: 'tyre', approved: true },
  { id: 'firestoned', name: 'FIRESTONED', tier: 'tyre', approved: true },
  { id: 'mishlin', name: 'MISHLIN', tier: 'tyre', approved: true },
  { id: 'yokohammer', name: 'YOKOHAMMER', tier: 'tyre', approved: true },
  { id: 'hankuk', name: 'HANKUK', tier: 'tyre', approved: true },
  { id: 'coopa', name: 'COOPA', tier: 'tyre', approved: true },
  { id: 'wanlee', name: 'WANLEE', tier: 'tyre', approved: true },
  { id: 'avan', name: 'AVAN', tier: 'tyre', approved: true },
  // the car makers, sheet A (not yet approved)
  { id: 'vaxhaul', name: 'VAXHAUL', tier: 'maker', approved: true },
  { id: 'pugoat', name: 'PUGOAT', tier: 'maker', approved: true },
  { id: 'subaroo', name: 'SUBAROO', tier: 'maker', approved: true },
  { id: 'toyoter', name: 'TOYOTER', tier: 'maker', approved: true },
  { id: 'honder', name: 'HONDER', tier: 'maker', approved: true },
  { id: 'renolt', name: 'RENOLT', tier: 'maker', approved: true },
  { id: 'skode', name: 'SKODE', tier: 'maker', approved: true },
  { id: 'folksvagon', name: 'FOLKSVAGON', tier: 'maker', approved: true },
  { id: 'bmv', name: 'BMV', tier: 'maker', approved: true },
  { id: 'ordi', name: 'ORDI', tier: 'maker', approved: true },
  { id: 'volvoh', name: 'VOLVOH', tier: 'maker', approved: true },
  { id: 'chevvy', name: 'CHEVVY', tier: 'maker', approved: true },
  { id: 'minnie', name: 'MINNIE', tier: 'maker', approved: true },
  { id: 'fyat', name: 'FYAT', tier: 'maker', approved: true },
  { id: 'dyehatsu', name: 'DYEHATSU', tier: 'maker', approved: true },
  { id: 'suzooki', name: 'SUZOOKI', tier: 'maker', approved: true },
  { id: 'hiyundai', name: 'HIYUNDAI', tier: 'maker', approved: true },
  // the car makers, sheet B (not yet approved)
  { id: 'lunchia', name: 'LUNCHIA', tier: 'maker', approved: true },
  { id: 'citrone', name: 'CITRONE', tier: 'maker', approved: true },
  { id: 'mershady', name: 'MERSHADY', tier: 'maker', approved: true },
  { id: 'kiya', name: 'KIYA', tier: 'maker', approved: true },
  { id: 'porch', name: 'PORCH', tier: 'maker', approved: true },
  { id: 'caterpillar', name: 'SCATERHAM', tier: 'maker', approved: true },
  { id: 'aerial', name: 'AERIAL', tier: 'maker', approved: true },
  { id: 'maclaren', name: 'MACAREN', tier: 'maker', approved: true },
  { id: 'freeari', name: 'FREEARI', tier: 'maker', approved: true },
  { id: 'astonmartyr', name: 'ASTON MARTYR', tier: 'maker', approved: true },
  { id: 'lendrover', name: 'LEND ROVER', tier: 'maker', approved: true },
  { id: 'darcia', name: 'DARCIA', tier: 'maker', approved: true },
  { id: 'mitsubushy', name: 'MITSUBUSHY', tier: 'maker', approved: true },
  { id: 'madza', name: 'MADZA', tier: 'maker', approved: true },
  { id: 'seat', name: 'SEET', tier: 'maker', approved: true },
  { id: 'emgee', name: 'EM-GEE', tier: 'maker', approved: true },
  { id: 'doge', name: 'DOGE', tier: 'maker', approved: true },
  // the car makers, sheet C (not yet approved: only approved art is ever shown)
  { id: 'teslur', name: 'TESLUR', tier: 'maker', approved: true },
  { id: 'jagwar', name: 'JAGWAR', tier: 'maker', approved: true },
  { id: 'lotuss', name: 'LOTUSS', tier: 'maker', approved: true },
  { id: 'bentlee', name: 'BENTLEE', tier: 'maker', approved: true },
  { id: 'sarb', name: 'SARB', tier: 'maker', approved: true },
  { id: 'trabunt', name: 'TRABUNT', tier: 'maker', approved: true },
  { id: 'smurt', name: 'SMURT', tier: 'maker', approved: true },
  { id: 'scanyah', name: 'SCANYAH', tier: 'maker', approved: true },
  { id: 'kamass', name: 'KAMASS', tier: 'maker', approved: true },
  { id: 'fent', name: 'FENT', tier: 'maker', approved: true },
  { id: 'massie', name: 'MASSIE', tier: 'maker', approved: true },
  { id: 'ace', name: 'ACE', tier: 'maker', approved: true },
  { id: 'alpharomero', name: 'ALPHA ROMEO', tier: 'maker', approved: true },
  { id: 'olsbugs', name: 'OLSBUGS', tier: 'maker', approved: true },
  { id: 'larder', name: 'LARDER', tier: 'maker', approved: true },
  { id: 'alexandar', name: 'ALEXANDAR', tier: 'maker', approved: true },
  { id: 'stadyum', name: 'STADYUM', tier: 'maker', approved: true },
  { id: 'gravedigga', name: 'GRAVEDIGGA', tier: 'maker', approved: true },
  { id: 'bigfut', name: 'BIGFUT', tier: 'maker', approved: true },
  { id: 'eltorro', name: 'EL TORRO', tier: 'maker', approved: true },
  { id: 'jondear', name: 'JON DEAR', tier: 'maker', approved: true },
  { id: 'bak', name: 'BAK', tier: 'maker', approved: true },
  { id: 'rebelion', name: 'REBELION', tier: 'maker', approved: true },
  { id: 'skool', name: 'SKOOL', tier: 'maker', approved: true },
  { id: 'torrorossa', name: 'TORO ROSSA', tier: 'maker', approved: true },
  { id: 'willums', name: 'WILLUMS', tier: 'maker', approved: true },
  { id: 'forceindya', name: 'FORCE INDYA', tier: 'maker', approved: true },
  { id: 'dalara', name: 'DALARA', tier: 'maker', approved: true },
  { id: 'naffcar', name: 'NAFFCAR', tier: 'maker', approved: true },
  // the places to buy a car without approved art yet (?buycars): the owner approves their boards
  // (tools/sponsorart/brands/flogger.mjs and the others) before they show anywhere
  { id: 'flogger', name: 'FLOGGER', tier: 'local', approved: false },
  { id: 'clunk', name: 'ARNOLD CLUNK', tier: 'local', approved: false },
  { id: 'evens', name: 'EVENS HALFSHORE', tier: 'local', approved: false },
  { id: 'pointless', name: 'MOTOR POINTLESS', tier: 'local', approved: false },
  { id: 'scar', name: 'SCAR GIANT', tier: 'local', approved: false },
  { id: 'pistons', name: 'PISSTONHEADS', tier: 'local', approved: false },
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
 * @param options stickers: the car stickers too
 * @returns resolves when all are decoded; a missing picture is left out
 */
export async function loadSponsorArt(
  options: { stickers: boolean }): Promise<void> {
  const loads: Promise<void>[] = [];
  const kinds: SponsorArtKind[] = options.stickers ? ['sticker', 'board'] : ['board'];
  for (const brand of SPONSOR_BRANDS) {
    if (!brand.approved) continue;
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
