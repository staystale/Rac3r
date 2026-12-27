// rivallooks.ts - WHAT A RIVAL'S CAR WEARS (?rivallooks; docs/specs/rival-looks.md): paint, a
// pattern, rims and sponsor stickers that show who is quick. ROOKIES are plain, faded or have an
// odd panel, with one small local sticker at most; AMATEURS have two colours or a stripe and one
// or two sponsors; PROS have a full race design and a big sponsor on every spot. The colours and
// the sponsors come from the driver's NAME, so a driver looks the same each time; the type says how
// much of it the car wears and the event which sponsors. Looks only: nothing here is read by the
// driving, the deal or the pay. No DOM: node tests it (tools/rivallookscheck.mjs).
import { PALETTE } from './cars.ts';
import { rimColour } from './carpaint.ts';
import { lcg } from './core/random.ts';
import { CLOSE_SHADES, colourDistance } from './game/gridlook.ts';
import { SPOKES } from './render/wheelface.ts';
import { SPONSOR_BRANDS } from './sponsors.ts';
import { stickerLooks } from './stickers.ts';
import { catOf, menuCatOf } from './world/levels/category.ts';
import type { CarStickers, StickerSpot } from './stickers.ts';
import type { SponsorBrand, SponsorTier } from './sponsors.ts';
import type { DriverKind } from './story/events.ts';

/** How good a driver is, as its car shows it. */
export type RivalType = 'rookie' | 'amateur' | 'pro';
/** Where a car races, for its sponsors: the road (none), a banger meeting, a club, a big event. */
export type RivalScene = 'street' | 'banger' | 'club' | 'big';

// the type of each kind an event deals (story/eventmix.ts: AMATEURS are its slowest, the rookies)
const TYPE_OF_KIND: Record<DriverKind, RivalType> = { AMATEURS: 'rookie', LOCALS: 'amateur',
  AGGRESSIVE: 'amateur', DIRTY: 'amateur', HOTHEADS: 'amateur', VETERANS: 'pro', PROS: 'pro' };
/** The skill (0..1) under which a driver is a rookie, and over which a pro (menu/aidrivers.ts). */
export const ROOKIE_SKILL = 0.45, PRO_SKILL = 0.75;

/**
 * The types of an event's field.
 * @param kinds the kind of each driver, by place
 * @param fronts the front runners' places: always pros
 * @returns the type by place
 */
export const typesOfField = (kinds: readonly DriverKind[], fronts: readonly number[]):
RivalType[] => kinds.map((kind, place) => (fronts.includes(place) ? 'pro' : TYPE_OF_KIND[kind]));

/**
 * A driver's type from its skill, where no event deals one.
 * @param skill 0..1
 * @returns the type
 */
export const typeOfSkill = (skill: number): RivalType => (skill < ROOKIE_SKILL ? 'rookie'
  : skill > PRO_SKILL ? 'pro' : 'amateur');

// the short ovals where cheap cars race; the ovals of the top series
const BANGER_LEVELS = ['grass-track', 'stock-car', 'oldwobbly'];
const BIG_LEVELS = ['naffcar', 'dieatona', 'dieatona-road'];

/**
 * The scene of a level.
 * @param level the level
 * @returns the scene
 */
export function sceneOf(level: { id: string; gen?: unknown; endless?: boolean }): RivalScene {
  if (catOf(level) === 'roads') return 'street';
  if (BANGER_LEVELS.includes(level.id)) return 'banger';
  const isBig = BIG_LEVELS.includes(level.id) || ['f1', 'world'].includes(menuCatOf(level));
  return isBig ? 'big' : 'club';
}

// the paint shop's colours by name
const [WHITE, SILVER, GREY, BLACK, RED, MAROON, ORANGE, AMBER, LIME, GREEN, FOREST, CYAN, BLUE,
  NAVY, PURPLE, PINK] = PALETTE;
// the second and third colours that go with each body colour of game/grid.ts AI_LIVERIES
export const SCHEMES: Record<string, [string, string][]> = {
  '#c8302c': [[WHITE, BLACK], [WHITE, NAVY], [BLACK, AMBER], [AMBER, BLACK]],
  '#2b56b5': [[WHITE, RED], [WHITE, AMBER], [AMBER, BLACK], [ORANGE, WHITE]],
  '#e2c13a': [[BLACK, RED], [NAVY, WHITE], [BLACK, WHITE], [GREEN, WHITE]],
  '#2f7d4f': [[WHITE, AMBER], [AMBER, BLACK], [WHITE, BLACK]],
  '#7a3fa0': [[WHITE, LIME], [AMBER, BLACK], [WHITE, BLACK]],
  '#e86fa8': [[BLACK, WHITE], [WHITE, NAVY], [NAVY, WHITE]],
  '#3fb6c9': [[BLACK, WHITE], [WHITE, ORANGE], [ORANGE, BLACK], [NAVY, WHITE]],
  '#f0f0ea': [[RED, NAVY], [BLUE, RED], [GREEN, AMBER], [BLACK, ORANGE], [NAVY, CYAN]],
  '#e0603a': [[BLACK, WHITE], [WHITE, BLUE], [CYAN, BLACK]],
  '#9bc53d': [[BLACK, WHITE], [PURPLE, BLACK], [WHITE, BLACK]],
  '#a9aeb6': [[RED, BLACK], [NAVY, RED], [BLACK, ORANGE], [GREEN, AMBER]],
  '#16181d': [[AMBER, WHITE], [RED, WHITE], [LIME, WHITE], [CYAN, WHITE], [PINK, CYAN]],
  '#7a1d22': [[WHITE, AMBER], [AMBER, BLACK], [SILVER, BLACK]],
  '#f2a900': [[BLACK, WHITE], [NAVY, WHITE], [WHITE, BLACK]],
  '#1f4d2e': [[AMBER, WHITE], [WHITE, RED], [LIME, WHITE]],
  '#1d3f9a': [[WHITE, RED], [ORANGE, WHITE], [CYAN, WHITE], [AMBER, RED]],
  '#8a4fc0': [[WHITE, BLACK], [BLACK, LIME], [AMBER, BLACK]],
};
// a rookie's odd panel: primer, another scrapped car's paint
const PATCH_COLOURS = [GREY, SILVER, BLACK, MAROON, FOREST, WHITE];

// the patterns of each type (render/colourparts.ts PATTERNS); '' = plain
const PATTERNS_OF: Record<RivalType, readonly string[]> = {
  rookie: ['', '', 'oddbonnet', 'oddboot', 'oddwing'],
  amateur: ['stripe', 'twin', 'lids', 'sides', 'tail', 'nose'],
  pro: ['works', 'split', 'arrow', 'dip', 'flash', 'half'],
};
// the rims of each type ('' = the car's own)
const RIMS_OF: Record<RivalType, readonly string[]> = { rookie: [''],
  amateur: ['', BLACK, WHITE, 'chrome'], pro: ['gold', BLACK, WHITE, 'chrome'] };

// what a brand sells, where a car wears one of a kind only (a tyre brand's trade is its tier)
const TRADES: Record<string, string> = { shelled: 'fuel', totalled: 'fuel', essno: 'fuel',
  gulp: 'fuel', castrait: 'oil', creemoil: 'oil', slippypistons: 'oil', moanster: 'drink',
  rockscar: 'drink', redbullock: 'drink', marteeny: 'drink', ron: 'dealer', dodgydave: 'dealer',
  arthurdally: 'dealer', cash4clunkers: 'dealer' };
// the brands whose sticker is a plain plate: the only ones that read at a door's few pixels, and a
// windscreen's strip is one too
const PLATE_BRANDS = ['ron', 'dodgydave', 'spum', 'halfwords', 'gocompared', 'autograss'];
// the car sellers' boards are local by tier, but advertise nationally: no banger wears them
const SELLERS = ['flogger', 'clunk', 'evens', 'pointless', 'scar', 'pistons'];

/** The spots a car fills and the tiers its sponsors come from, one per spot. */
interface Sponsorship { spots: StickerSpot[][]; tiers: SponsorTier[][] }
const LOCAL: SponsorTier[] = ['local'], NATIONAL: SponsorTier[] = ['national'];
const BIG: SponsorTier[] = ['big', 'tyre'], TOP: SponsorTier[] = ['top', 'big'];
const DOORS: StickerSpot[] = ['doorL', 'doorR'];
// a rookie's one small sticker: on one door or the boot
const SMALL: StickerSpot[][] = [['doorL'], ['doorR'], ['boot']];
const FULL: StickerSpot[][] = [['bonnet'], DOORS, ['boot'], ['windscreen']];
// by scene and type: [how many of the spots are filled (one of the counts), the sponsors]; a spot
// with no room for a clear sticker on that car stays empty (render/stickers.ts)
const DEALS: Record<Exclude<RivalScene, 'street'>, Record<RivalType, [number[], Sponsorship]>> = {
  banger: {
    rookie: [[0, 0, 1], { spots: SMALL, tiers: [LOCAL] }],
    amateur: [[1, 2], { spots: [['bonnet'], DOORS], tiers: [LOCAL, LOCAL] }],
    pro: [[3], { spots: FULL, tiers: [NATIONAL, LOCAL, LOCAL] }],
  },
  club: {
    rookie: [[0, 1], { spots: SMALL, tiers: [LOCAL] }],
    amateur: [[1, 2], { spots: [['bonnet'], DOORS], tiers: [LOCAL, NATIONAL] }],
    pro: [[4], { spots: FULL, tiers: [BIG, NATIONAL, BIG, NATIONAL] }],
  },
  big: {
    rookie: [[1], { spots: SMALL, tiers: [LOCAL] }],
    amateur: [[2], { spots: [['bonnet'], DOORS], tiers: [NATIONAL, LOCAL] }],
    pro: [[4], { spots: FULL, tiers: [TOP, NATIONAL, BIG, NATIONAL] }],
  },
};

/**
 * A seed from a driver's name.
 * @param name the name
 * @returns a whole number, 0 or more
 */
function seedOfName(name: string): number {
  let seed = 2166136261;
  for (const letter of name) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0;
  return seed;
}

/**
 * A chance of one of a driver's own choices: the same each time, apart from its other choices.
 * @param name the driver
 * @param choice what is chosen
 * @returns the generator of that choice
 */
const chanceOf = (name: string, choice: string): (() => number) => {
  const rnd = lcg(seedOfName(choice + '/' + name));
  rnd();
  return rnd;
};
const pickFrom = <T>(list: readonly T[], rnd: () => number): T =>
  list[Math.floor(rnd() * list.length)];

/**
 * A driver's liveries, its favourite first.
 * @param name the driver
 * @param count how many liveries there are
 * @returns every livery index in the driver's order
 */
export function favouritesOf(name: string, count: number): number[] {
  const rnd = chanceOf(name, 'colour'), order = Array.from({ length: count }, (unused, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [order[i], order[swap]] = [order[swap], order[i]];
  }
  return order;
}

/** @returns what a brand sells: a car wears one of a kind (a brand with no row is its own) */
const tradeOf = (brand: SponsorBrand): string => TRADES[brand.id]
  ?? (brand.tier === 'tyre' ? 'tyre' : brand.id);

/**
 * A driver's sponsors at a scene: one brand a spot, one of each trade.
 * @param name the driver
 * @param type its type
 * @param scene where it races
 * @returns the stickers (none on the road)
 */
export function sponsorsOf(name: string, type: RivalType, scene: RivalScene): CarStickers {
  const out: CarStickers = {};
  if (scene === 'street') return out;
  const [counts, { spots, tiers }] = DEALS[scene][type];
  const rnd = chanceOf(name, 'sponsor/' + type), many = pickFrom(counts, rnd);
  const places = type === 'rookie' ? [pickFrom(spots, rnd)] : spots;
  const trades = new Set<string>();
  for (let i = 0; i < many; i++) {
    const isPlate = places[i][0].startsWith('door') || places[i][0] === 'windscreen';
    const brand = pickFrom(SPONSOR_BRANDS.filter((each) => each.approved
      && tiers[i].includes(each.tier) && !SELLERS.includes(each.id) && !trades.has(tradeOf(each))
      && (!isPlate || PLATE_BRANDS.includes(each.id))), rnd);
    if (!brand) continue;
    trades.add(tradeOf(brand));
    for (const spot of places[i]) out[spot] = brand.id;
  }
  return out;
}

/** What a rival's car wears: the fields of its spec. */
export interface RivalDress { paint: string; trim: string; third: string; spokes: string;
  rim?: string; stickers: string }

/**
 * What a rival's car wears.
 * @param name the driver
 * @param type its type
 * @param scene where it races
 * @param body its body colour (a SCHEMES row)
 * @param yours the player's body colour ('': none to keep clear of)
 * @returns the paint, rims and marks (Spec.stickers: the pattern and the stickers)
 */
export function dressOf(name: string, type: RivalType, scene: RivalScene, body: string,
  yours = ''): RivalDress {
  // (the second colour covers as much of the car as the first: not in the player's colour either)
  const isClear = ([second]: [string, string]): boolean => !yours
    || colourDistance(second, yours) >= CLOSE_SHADES;
  const favourite = pickFrom(SCHEMES[body], chanceOf(name, 'scheme'));
  const [second, third] = isClear(favourite) ? favourite
    : SCHEMES[body].find(isClear) ?? favourite;
  const isRookie = type === 'rookie';
  const pattern = pickFrom(PATTERNS_OF[scene === 'street' && type === 'pro' ? 'amateur' : type],
    chanceOf(name, 'pattern/' + type));
  const patch = pickFrom(PATCH_COLOURS.filter((colour) => colour !== body),
    chanceOf(name, 'patch'));
  const marks = (pattern ? ',pat:' + pattern + (isRookie ? ':' + patch : '') + ',' : '')
    + (isRookie && (scene === 'banger' || chanceOf(name, 'worn')() < 0.5) ? ',faded,' : '');
  const rim = rimColour(pickFrom(RIMS_OF[type], chanceOf(name, 'rims/' + type)));
  return { paint: body, trim: isRookie ? body : second, third: isRookie ? body : third,
    spokes: isRookie ? '' : pickFrom(SPOKES, chanceOf(name, 'spokes')), ...(rim ? { rim } : {}),
    stickers: marks + ',stkclear,' + stickerLooks(sponsorsOf(name, type, scene)) };
}
