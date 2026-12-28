// rivallooks.ts - WHAT A RIVAL'S CAR WEARS (?rivallooks; docs/specs/rival-looks.md): a livery the
// player could make in the paint shop, the rims screen and the sticker editor for the same car,
// chosen to show who is quick. ROOKIES are one dull colour with plain dark trim, one small local
// sticker at most; AMATEURS have two colours and one or two sponsors; PROS three contrasting
// colours, bright rims and a sticker on every spot. The colours and the sponsors come from the
// driver's NAME, so a driver looks the same each time; the event says which sponsors. Looks only:
// nothing here is read by the driving, the deal or the pay. No DOM: node tests it
// (tools/rivallookscheck.mjs).
import { PALETTE } from './cars.ts';
import { RIM_FINISH } from './carpaint.ts';
import { lcg } from './core/random.ts';
import { CLOSE_SHADES, colourDistance, dealFavourites } from './game/gridlook.ts';
import { SPOKES } from './render/wheelface.ts';
import { spotsOnCar } from './liverypicks.ts';
import { visibleSpotsOf } from './stickervisible.ts';
import { wearableBrands } from './stickers.ts';
import { RIVAL_RANKS } from './story/ranks.ts';
import { catOf, menuCatOf } from './world/levels/category.ts';
import type { CarStickers, StickerSpot } from './stickers.ts';
import type { SponsorBrand, SponsorTier } from './sponsors.ts';
import type { DriverKind } from './story/events.ts';
import type { Rank } from './story/ranks.ts';

/** How good a driver is, as its car shows it. */
export type RivalType = 'rookie' | 'amateur' | 'pro';
/** What a rival's car looks like: a type (?rivallooks), or with ?ranklooks one of six ranks. */
export type RivalLook = RivalType | Rank;
/** @returns the look is a rank's (?ranklooks): the ranks are in capitals, the types are not */
export const isRank = (look: RivalLook): look is Rank => RIVAL_RANKS.some(({ rank }) =>
  rank === look);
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
const BANGER_LEVELS = ['grass-track', 'stock-car', 'oldwobbly', 'grassoval-meet',
  'grassoval-speedway'];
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
// a pro's second and third colours by body colour: all three well apart (an amateur's: the second)
const SCHEMES: Record<string, [string, string][]> = {
  [WHITE]: [[RED, NAVY], [BLUE, RED], [GREEN, AMBER], [BLACK, ORANGE], [NAVY, RED]],
  [SILVER]: [[RED, BLACK], [NAVY, RED], [BLACK, ORANGE]],
  [GREY]: [[AMBER, BLACK], [WHITE, RED], [LIME, BLACK]],
  [BLACK]: [[AMBER, WHITE], [RED, WHITE], [LIME, WHITE], [CYAN, WHITE], [PINK, CYAN]],
  [RED]: [[WHITE, BLACK], [WHITE, NAVY], [BLACK, AMBER], [AMBER, BLACK]],
  [MAROON]: [[WHITE, AMBER], [AMBER, WHITE], [SILVER, AMBER]],
  [ORANGE]: [[BLACK, WHITE], [WHITE, BLUE], [NAVY, WHITE]],
  [AMBER]: [[BLACK, RED], [NAVY, WHITE], [BLACK, WHITE], [BLUE, WHITE]],
  [LIME]: [[BLACK, WHITE], [PURPLE, BLACK], [WHITE, BLACK]],
  [GREEN]: [[WHITE, AMBER], [AMBER, BLACK], [WHITE, BLACK]],
  [FOREST]: [[AMBER, WHITE], [WHITE, RED], [LIME, WHITE]],
  [CYAN]: [[BLACK, WHITE], [WHITE, ORANGE], [ORANGE, BLACK], [NAVY, WHITE]],
  [BLUE]: [[WHITE, RED], [AMBER, BLACK], [ORANGE, WHITE], [WHITE, AMBER]],
  [NAVY]: [[WHITE, RED], [ORANGE, WHITE], [CYAN, WHITE], [AMBER, RED]],
  [PURPLE]: [[WHITE, BLACK], [BLACK, LIME], [AMBER, BLACK]],
  [PINK]: [[BLACK, WHITE], [WHITE, NAVY], [NAVY, WHITE]],
};
// the body colours each type picks from first: a rookie's dull ones, the others' loud ones
const DULL = [SILVER, GREY, MAROON, FOREST, NAVY, BLACK, WHITE];
const LOUD = [RED, ORANGE, AMBER, LIME, GREEN, CYAN, BLUE, PURPLE, PINK, WHITE, BLACK, NAVY];
// a rookie's trim: bare plastic
const PLAIN_TRIM = [GREY, BLACK, SILVER];
// the rims of each type, of the rims screen's picks ('' = the car's own)
const RIMS_OF: Record<RivalType, readonly string[]> = { rookie: [''], amateur: ['', BLACK, WHITE],
  pro: [RIM_FINISH.gold, RIM_FINISH.chrome, WHITE] };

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
// by scene and type: [how many of the spots are filled (one of the counts), the sponsors]
const DEALS: Record<Exclude<RivalScene, 'street'>, Record<RivalType, [number[], Sponsorship]>> = {
  banger: {
    rookie: [[0, 0, 1], { spots: SMALL, tiers: [LOCAL] }],
    amateur: [[1, 2], { spots: [['bonnet'], DOORS], tiers: [LOCAL, LOCAL] }],
    pro: [[4], { spots: FULL, tiers: [NATIONAL, LOCAL, LOCAL, NATIONAL] }],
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
 * A driver's body colours, its favourite first: the ones of its type, then the rest.
 * @param name the driver
 * @param type its type
 * @returns every palette colour in the driver's order
 */
export function favouritesOf(name: string, type: RivalLook, scene: RivalScene = 'club'):
string[] {
  const rnd = chanceOf(name, 'colour'), order = PALETTE.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [order[i], order[swap]] = [order[swap], order[i]];
  }
  // (a rank's body is any of the paint shop's: a street car's lean to the unusual ones)
  const own = isRank(type) ? (scene === 'street' ? UNUSUAL : []) : type === 'rookie' ? DULL : LOUD;
  return [...order.filter((body) => own.includes(body)),
    ...order.filter((body) => !own.includes(body))];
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
    const brand = pickFrom(wearableBrands().filter((each) => tiers[i].includes(each.tier)
      && !SELLERS.includes(each.id) && !trades.has(tradeOf(each))
      && (!isPlate || PLATE_BRANDS.includes(each.id))), rnd);
    if (!brand) continue;
    trades.add(tradeOf(brand));
    for (const spot of places[i]) out[spot] = brand.id;
  }
  return out;
}

/** A rival's livery: the paint shop's, the rims screen's and the sticker editor's picks. */
export interface RivalLivery { paint: string; trim: string; third: string; rims: string;
  spokes: string; stickers: CarStickers }

/** Who drives a rival's car and where. */
export interface Rival { name: string; type: RivalLook; scene: RivalScene; carId: string }

/**
 * A rival's livery (cars.ts applyLivery puts it on, as it does the player's).
 * @param rival the driver, its type, where it races and its road car's id
 * @param body its body colour (of the palette)
 * @param yours the player's body colour ('': none to keep clear of)
 * @param taken the second colours of the cars on the grid that have this body colour already
 * @returns the livery
 */
export function liveryOf(rival: Rival, body: string, yours = '', taken: string[] = [],
  noAccent = false, crowded: string[] = []): RivalLivery {
  const { name, type, scene, carId } = rival;
  if (isRank(type)) {
    return rankLiveryOf({ name, rank: type, scene, carId }, body, yours, taken, noAccent, crowded);
  }
  const isRookie = type === 'rookie';
  // (the second colour covers whole panels on some cars: not in the player's colour either; a
  // rookie's is only grey or black plastic)
  const isClear = ([second]: [string, string]): boolean => !taken.includes(second)
    && (isRookie || !yours || colourDistance(second, yours) >= CLOSE_SHADES);
  const schemes = isRookie ? PLAIN_TRIM.filter((plain) => plain !== body)
    .map((plain): [string, string] => [plain, body]) : SCHEMES[body];
  const favourite = pickFrom(schemes, chanceOf(name, 'scheme'));
  const [second, third] = isClear(favourite) ? favourite : schemes.find(isClear) ?? favourite;
  const worn = sponsorsOf(name, type as RivalType, scene), stickers: CarStickers = {};
  for (const { id } of spotsOnCar(carId)) if (worn[id]) stickers[id] = worn[id];
  return { paint: body, trim: second, third: type === 'amateur' ? second : third,
    rims: pickFrom(RIMS_OF[type as RivalType], chanceOf(name, 'rims/' + type)),
    spokes: isRookie ? '' : pickFrom(SPOKES, chanceOf(name, 'spokes')), stickers };
}

/**
 * The liveries of a grid, no two alike.
 * @param rivals the drivers and cars, by slot
 * @param yours the player's body colour
 * @returns the livery by slot
 */
export function liveriesOf(rivals: Rival[], yours: string): RivalLivery[] {
  const bodies = dealFavourites(rivals.map((rival) => rival.carId),
    rivals.map((rival) => favouritesOf(rival.name, rival.type, rival.scene)), yours);
  const out: RivalLivery[] = [];
  // (?ranklooks: gold and chrome on one car in five of a field at most)
  const most = Math.ceil(rivals.length / 5);
  rivals.forEach((rival, slot) => out.push(liveryOf(rival, bodies[slot], yours,
    out.filter((other) => other.paint === bodies[slot]).map((other) => other.trim),
    out.filter(isShiny).length >= most, crowdedBonnets(out))));
  return out;
}

// ---- ?ranklooks: THE SIX RANKS (story/ranks.ts) in place of the three types ----
// STICKERS TELL THE RANK: the number of filled spots rises by one at every rank (0 to 5) and the
// brands get bigger. PAINT does not: every rank draws from the paint shop's whole range, a lean
// to more colours, gold and chrome the higher the rank. Every pick is one the player has.

// a street car's bodies: the paint shop's unusual colours
const UNUSUAL = [LIME, PINK, PURPLE, CYAN, ORANGE, AMBER, BLUE, GREEN];
const GOLD = RIM_FINISH.gold, CHROME = RIM_FINISH.chrome;
const isShiny = (livery: RivalLivery): boolean => [livery.trim, livery.third].some((colour) =>
  colour === GOLD || colour === CHROME);
// by rank (rookie first): the chance of one, two and three colours; of gold or chrome as the
// second colour; of gold or chrome rims
const COLOURS_OF_RANK: Record<Rank, number[]> = { ROOKIE: [0.7, 0.25, 0.05],
  AMATEUR: [0.25, 0.55, 0.2], 'SEMI-PRO': [0.15, 0.5, 0.35], PRO: [0.1, 0.4, 0.5],
  VETERAN: [0.05, 0.35, 0.6], EXPERT: [0.05, 0.3, 0.65] };
const SHINY_OF_RANK: Record<Rank, number> = { ROOKIE: 0, AMATEUR: 0.05, 'SEMI-PRO': 0.1,
  PRO: 0.2, VETERAN: 0.3, EXPERT: 0.45 };
const FANCY_RIMS_OF_RANK: Record<Rank, number> = { ROOKIE: 0, AMATEUR: 0.05, 'SEMI-PRO': 0.1,
  PRO: 0.2, VETERAN: 0.3, EXPERT: 0.45 };
const PLAIN_RIMS = ['', BLACK, WHITE, SILVER];

const LOCAL_NATIONAL: SponsorTier[] = ['local', 'national'];
// the brand sizes of a bonnet and of a boot by rank (rookies wear none); the plate spots (the
// windscreen strip and the doors) take plate brands only, which are local or national
const BONNET_TIERS: Record<Rank, SponsorTier[]> = { ROOKIE: [], AMATEUR: LOCAL,
  'SEMI-PRO': LOCAL_NATIONAL, PRO: BIG, VETERAN: BIG, EXPERT: ['top'] };
const BOOT_TIERS: Record<Rank, SponsorTier[]> = { ROOKIE: [], AMATEUR: LOCAL,
  'SEMI-PRO': LOCAL_NATIONAL, PRO: NATIONAL, VETERAN: BIG, EXPERT: TOP };
const PLATE_TIERS: Record<Rank, SponsorTier[]> = { ROOKIE: [], AMATEUR: LOCAL,
  'SEMI-PRO': LOCAL_NATIONAL, PRO: NATIONAL, VETERAN: NATIONAL, EXPERT: NATIONAL };
// the next size down, for a spot whose own sizes have no brand left that the grid has not crowded
const SMALLER: Record<SponsorTier, SponsorTier[]> = { top: ['big'], big: ['national'],
  tyre: ['national'], national: ['local'], local: [], maker: [] };
// the trades a scene's brands lean to (a nudge: where none of them is of the rank's size, any is)
const SCENE_TRADES: Record<RivalScene, string[]> = { street: ['dealer', 'fuel', 'drink', 'oil'],
  banger: ['dealer', 'oil'], club: ['tyre', 'oil', 'dealer'], big: ['fuel', 'drink', 'tyre'] };
// the most cars of a grid that wear one bonnet brand
const MOST_ON_BONNET = 2;

/**
 * The bonnet brands a grid has on two cars already.
 * @param worn the liveries dressed so far
 * @returns the brand ids
 */
const crowdedBonnets = (worn: RivalLivery[]): string[] => {
  const seen = new Map<string, number>();
  for (const { stickers } of worn) {
    if (stickers.bonnet) seen.set(stickers.bonnet, (seen.get(stickers.bonnet) ?? 0) + 1);
  }
  return [...seen].filter(([, many]) => many >= MOST_ON_BONNET).map(([brand]) => brand);
};

/**
 * A driver's sponsors by rank: the rank sets how many (one more spot each rank, the ones that
 * show on the car first) and how big, the scene which brand.
 * @param name the driver
 * @param rank its rank
 * @param scene where it races
 * @param shown the car's spots that show, best first (stickervisible.ts)
 * @param crowded the bonnet brands the grid has on two cars already
 * @returns the stickers
 */
export function rankSponsorsOf(name: string, rank: Rank, scene: RivalScene,
  shown: StickerSpot[], crowded: string[] = []): CarStickers {
  const out: CarStickers = {}, rnd = chanceOf(name, 'sponsor/' + rank), trades = new Set<string>();
  const many = Math.min(RIVAL_RANKS.findIndex((each) => each.rank === rank), shown.length);
  const isPlate = (spot: StickerSpot): boolean => spot.startsWith('door') || spot === 'windscreen';
  const tiersOf = (spot: StickerSpot): SponsorTier[] => isPlate(spot) ? PLATE_TIERS[rank]
    : spot === 'bonnet' ? BONNET_TIERS[rank] : BOOT_TIERS[rank];
  // (the plate spots first: few brands read there, and each trade is worn once)
  const order = shown.slice(0, many).sort((one, two) => Number(isPlate(two))
    - Number(isPlate(one)));
  for (const spot of order) {
    const sizes = tiersOf(spot), lower = sizes.flatMap((size) => SMALLER[size]);
    const fits = (tiers: SponsorTier[]) => wearableBrands().filter((each) =>
      tiers.includes(each.tier) && !SELLERS.includes(each.id) && !trades.has(tradeOf(each))
      && (!isPlate(spot) || PLATE_BRANDS.includes(each.id))
      && !(spot === 'bonnet' && crowded.includes(each.id)));
    const pool = fits(sizes).length ? fits(sizes) : fits(lower);
    const leaning = pool.filter((each) => SCENE_TRADES[scene].includes(tradeOf(each)));
    const brand = pickFrom(leaning.length ? leaning : pool, rnd);
    if (!brand) continue;
    trades.add(tradeOf(brand));
    out[spot] = brand.id;
  }
  return out;
}

/** Who drives a ranked car and where. */
interface RankedRival { name: string; rank: Rank; scene: RivalScene; carId: string }

/**
 * A ranked driver's second and third colours: one, two or three colours by its rank's lean, and
 * now and then gold or chrome.
 * @param name the driver
 * @param rank its rank
 * @param body its body colour
 * @param scheme the scheme's two colours to take from
 * @param taken the second colours of the cars on the grid that have this body colour already
 * @param noAccent the grid has its share of gold and chrome already
 * @returns the second and third colours
 */
function colourOfRank(name: string, rank: Rank, body: string, scheme: [string, string],
  taken: string[], noAccent: boolean): [string, string] {
  const apart = (one: string, two: string): boolean => colourDistance(one, two) >= CLOSE_SHADES;
  const roll = chanceOf(name, 'colours/' + rank)(), [one, two] = COLOURS_OF_RANK[rank];
  const colours = roll < one ? 1 : roll < one + two ? 2 : 3;
  // (a body another car of the grid wears with this second colour takes the scheme's instead)
  const trim = colours === 1 && !taken.includes(body) ? body : scheme[0];
  const third = colours === 3 ? scheme[1] : trim;
  const wantsShine = chanceOf(name, 'shine/' + rank)() < SHINY_OF_RANK[rank];
  if (colours === 1 || !wantsShine || noAccent || taken.includes(GOLD)) return [trim, third];
  const metal = pickFrom([GOLD, CHROME], chanceOf(name, 'shiny'));
  const metals = [metal, metal === GOLD ? CHROME : GOLD].filter((each) => apart(each, body));
  if (!metals.length) return [trim, third];
  const other = [scheme[1], scheme[0], BLACK, WHITE].find((each) => apart(each, body)
    && apart(each, metals[0])) ?? metals[0];
  return [metals[0], colours === 3 ? other : metals[0]];
}

/**
 * A ranked rival's livery: its own colours (one, two or three, gold or chrome now and then), rims
 * and the sponsors of its rank.
 * @param rival the driver, its rank, where it races and its road car's id
 * @param body its body colour
 * @param yours the player's body colour ('': none to keep clear of)
 * @param taken the second colours of the cars on the grid that have this body colour already
 * @param noAccent the grid has its share of gold and chrome already
 * @param crowded the bonnet brands the grid has on two cars already
 * @returns the livery
 */
function rankLiveryOf(rival: RankedRival, body: string, yours: string, taken: string[],
  noAccent: boolean, crowded: string[]): RivalLivery {
  const { name, rank, scene, carId } = rival, schemes = SCHEMES[body];
  const isClear = ([second]: [string, string]): boolean => !taken.includes(second)
    && (!yours || colourDistance(second, yours) >= CLOSE_SHADES);
  const favourite = pickFrom(schemes, chanceOf(name, 'scheme'));
  const scheme = isClear(favourite) ? favourite : schemes.find(isClear) ?? favourite;
  const [trim, third] = colourOfRank(name, rank, body, scheme, taken, noAccent);
  const worn = rankSponsorsOf(name, rank, scene, visibleSpotsOf(carId), crowded);
  const stickers: CarStickers = {};
  for (const { id } of spotsOnCar(carId)) if (worn[id]) stickers[id] = worn[id];
  const rims = chanceOf(name, 'rim/' + rank)() < FANCY_RIMS_OF_RANK[rank]
    ? pickFrom([GOLD, CHROME], chanceOf(name, 'rims')) : pickFrom(PLAIN_RIMS, chanceOf(name,
      'rims'));
  return { paint: body, trim, third, rims,
    spokes: rank === 'ROOKIE' ? '' : pickFrom(SPOKES, chanceOf(name, 'spokes')), stickers };
}
