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
  const own = isRank(type) ? bodiesOfRank(type, scene) : type === 'rookie' ? DULL : LOUD;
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
export function liveryOf(rival: Rival, body: string, yours = '', taken: string[] = []):
RivalLivery {
  const { name, type, scene, carId } = rival;
  if (isRank(type)) return rankLiveryOf({ name, rank: type, scene, carId }, body, yours, taken);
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
  rivals.forEach((rival, slot) => out.push(liveryOf(rival, bodies[slot], yours,
    out.filter((other) => other.paint === bodies[slot]).map((other) => other.trim))));
  return out;
}

// ---- ?ranklooks: THE SIX RANKS (story/ranks.ts) in place of the three types ----
// The rank alone says how many sponsors a car wears and how big they are, at every track, event,
// street race and track day; the scene only says which brand of that size. Every pick is still
// one the player has: the paint shop's colours, the rims screen, the sticker editor's spots.

// the bodies of a street car by rank: the paint shop's unusual colours (a street car is a
// one-off), against a race car's team colours
const UNUSUAL = [LIME, PINK, PURPLE, CYAN, ORANGE, AMBER, BLUE, GREEN];
// an expert's bodies: dark or strong ones, and white, that gold shows against
const EXPERT_BODIES = [BLACK, NAVY, MAROON, FOREST, RED, WHITE];
// gold is the experts' alone: no other rank wears it (yellow and amber are fine)
const GOLD = RIM_FINISH.gold;
// an expert's contrast colour, in the order tried
const CONTRASTS = [BLACK, NAVY, RED, WHITE, SILVER];
// the rims of each rank ('' = the car's own): better as the rank climbs, gold at the top
const RIMS_OF_RANK: Record<Rank, readonly string[]> = { ROOKIE: [''], AMATEUR: ['', BLACK, WHITE],
  'SEMI-PRO': [SILVER, WHITE, BLACK], PRO: [RIM_FINISH.chrome, WHITE],
  VETERAN: [RIM_FINISH.chrome], EXPERT: [GOLD] };

/**
 * The body colours a rank's cars pick from first.
 * @param rank the rank
 * @param scene where it races (a street car's are the unusual ones)
 * @returns the colours
 */
function bodiesOfRank(rank: Rank, scene: RivalScene): string[] {
  if (rank === 'ROOKIE') return DULL;
  if (rank === 'EXPERT') return EXPERT_BODIES;
  return scene === 'street' ? UNUSUAL : LOUD;
}

/** What a rank wears: how many of its places are filled (one of the counts) and the sponsors'
 * sizes, one per place, in the order they are filled. */
interface RankDeal { counts: number[]; spots: StickerSpot[][]; tiers: SponsorTier[][] }
const LOCAL_NATIONAL: SponsorTier[] = ['local', 'national'], TOP_ONLY: SponsorTier[] = ['top'];
const EACH: StickerSpot[][] = [['bonnet'], ['boot'], ['doorL'], ['doorR'], ['windscreen']];
const DEAL_OF_RANK: Record<Rank, RankDeal> = {
  ROOKIE: { counts: [0, 1], spots: SMALL, tiers: [LOCAL] },
  AMATEUR: { counts: [1, 2], spots: [['bonnet'], DOORS], tiers: [LOCAL, LOCAL] },
  'SEMI-PRO': { counts: [2, 3], spots: [['bonnet'], DOORS, ['boot']],
    tiers: [NATIONAL, LOCAL_NATIONAL, LOCAL] },
  // (a pro never wears the boot: a veteran always does)
  PRO: { counts: [3, 3, 4], spots: [['bonnet'], ['doorL'], ['doorR'], ['windscreen']],
    tiers: [BIG, NATIONAL, NATIONAL, NATIONAL] },
  VETERAN: { counts: [4, 5], spots: EACH, tiers: [BIG, BIG, NATIONAL, NATIONAL, NATIONAL] },
  EXPERT: { counts: [5], spots: EACH, tiers: [TOP_ONLY, TOP, NATIONAL, NATIONAL, NATIONAL] },
};
// the trades a scene's brands lean to (a nudge: where none of them is of the rank's size, any is)
const SCENE_TRADES: Record<RivalScene, string[]> = { street: ['dealer', 'fuel', 'drink', 'oil'],
  banger: ['dealer', 'oil'], club: ['tyre', 'oil', 'dealer'], big: ['fuel', 'drink', 'tyre'] };

/**
 * A driver's sponsors by rank: the rank sets how many and how big, the scene which brand.
 * @param name the driver
 * @param rank its rank
 * @param scene where it races
 * @returns the stickers
 */
export function rankSponsorsOf(name: string, rank: Rank, scene: RivalScene): CarStickers {
  const out: CarStickers = {}, { counts, spots, tiers } = DEAL_OF_RANK[rank];
  const rnd = chanceOf(name, 'sponsor/' + rank), many = pickFrom(counts, rnd);
  const places = rank === 'ROOKIE' ? [pickFrom(spots, rnd)] : spots;
  const trades = new Set<string>();
  // (the plate spots first: few brands read there, and each trade is worn once)
  const isPlate = (i: number): boolean => places[i][0].startsWith('door')
    || places[i][0] === 'windscreen';
  const order = Array.from({ length: many }, (unused, i) => i);
  order.sort((one, two) => Number(isPlate(two)) - Number(isPlate(one)) || one - two);
  for (const i of order) {
    const fits = wearableBrands().filter((each) => tiers[i].includes(each.tier)
      && !SELLERS.includes(each.id) && !trades.has(tradeOf(each))
      && (!isPlate(i) || PLATE_BRANDS.includes(each.id)));
    const leaning = fits.filter((each) => SCENE_TRADES[scene].includes(tradeOf(each)));
    const brand = pickFrom(leaning.length ? leaning : fits, rnd);
    if (!brand) continue;
    trades.add(tradeOf(brand));
    for (const spot of places[i]) out[spot] = brand.id;
  }
  return out;
}

/** Who drives a ranked car and where. */
interface RankedRival { name: string; rank: Rank; scene: RivalScene; carId: string }

/**
 * A ranked rival's livery: one dull colour and bare trim, two colours, three contrasting colours,
 * and at the top gold or chrome, the rims and the sponsors of its rank.
 * @param rival the driver, its rank, where it races and its road car's id
 * @param body its body colour
 * @param yours the player's body colour ('': none to keep clear of)
 * @param taken the second colours of the cars on the grid that have this body colour already
 * @returns the livery
 */
function rankLiveryOf(rival: RankedRival, body: string, yours: string, taken: string[]):
RivalLivery {
  const { name, rank, scene, carId } = rival, isRookie = rank === 'ROOKIE';
  const isClear = ([second]: [string, string]): boolean => !taken.includes(second)
    && (isRookie || !yours || colourDistance(second, yours) >= CLOSE_SHADES);
  const schemes = isRookie ? PLAIN_TRIM.filter((plain) => plain !== body)
    .map((plain): [string, string] => [plain, body]) : SCHEMES[body];
  const apart = (one: string, two: string): boolean => colourDistance(one, two) >= CLOSE_SHADES;
  const favourite = pickFrom(schemes, chanceOf(name, 'scheme'));
  const pair = isClear(favourite) ? favourite : schemes.find(isClear) ?? favourite;
  let [trim, third] = pair;
  if (rank === 'EXPERT') {
    // (an expert's big second colour is gold, so it reads at a glance, on a body gold shows
    // against; the third, a contrast to both)
    trim = GOLD;
    const contrasts = CONTRASTS.filter((each) => apart(each, body) && apart(each, trim));
    third = contrasts.length ? pickFrom(contrasts.slice(0, 3), chanceOf(name, 'contrast'))
      : pair[1];
  }
  const worn = rankSponsorsOf(name, rank, scene), stickers: CarStickers = {};
  for (const { id } of spotsOnCar(carId)) if (worn[id]) stickers[id] = worn[id];
  return { paint: body, trim, third: rank === 'AMATEUR' || rank === 'SEMI-PRO' ? trim : third,
    rims: pickFrom(RIMS_OF_RANK[rank], chanceOf(name, 'rims/' + rank)),
    spokes: isRookie ? '' : pickFrom(SPOKES, chanceOf(name, 'spokes')), stickers };
}
