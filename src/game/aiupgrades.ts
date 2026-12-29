// game/aiupgrades.ts - THE AI'S UPGRADES (?aiupgrades; owner 12-02: "AI should have random upgrades
// applied for a race, within spec for that race", then "let's not do the 0-2 steps above stock for
// now ... make sure they only vary in known race events [events with a defined spec]; otherwise
// they are stock"). An AI car's levels vary ONLY in a race whose event has a defined spec (a
// series' limits, docs/specs/upgrades.md "Series"): each stat the spec limits is drawn between its
// bottom and top, seeded by the race; a stat it does not limit stays at the car's stock. The
// levels drive the car as yours do - its mods (carlevels.ts levelMods: power, gearbox, grip,
// dampers, weight, toughness), QUALITY's faults, and the looks. Everywhere else -
// TEST, any race with no spec - no random variation: the AI at their stock (a road version in a
// rally / RX class at its rally build, its class's own spec: the road versions' step e, not this).
// NO EVENT HAS A SPEC YET (the series come with Story). A Story race may have its rivals' cars
// upgraded by steps over stock (AiUp; owner 12-25: upgraded AI sets how hard an event is, in
// proportion to your rep and your own car's build).
import { lcg } from '../core/random.ts';
import { faultMods, levelMods, stockLevels, STAT_NAMES, LEVEL_MAX, LEVEL_MIN } from
  '../carlevels.ts';
import { steerLockOf } from '../levelspec.ts';
import { specAt } from '../seriesspec.ts';
import { roadIdOf } from '../raceversions.ts';
import { heldToBands, strongestBuild } from '../story/legalbuild.ts';
import type { Build } from '../story/legalbuild.ts';
import { bandKeyOf } from '../story/eventladder.ts';
import type { LimitStat } from '../story/events.ts';
import { carClassOf, racingClassOf } from '../carclass.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { kwAtFigure, paceFigure, partsWorth } from '../story/carpace.ts';
import type { Ground } from '../story/carpace.ts';
import { looksOf } from '../upgradelooks.ts';
import { shared } from './state.ts';
import type { GameCar } from './state.ts';
import type { RivalLivery } from '../rivallooks.ts';

/**
 * A field's upgrades: each car's steps over stock, how many (from the front) have one more, and
 * whether a car's ENGINE is held where one more level would make it a car of another class.
 */
export interface AiUp { steps: number; ahead: number; inClass?: boolean }

/**
 * A field's FRONT RUNNERS (?frontrunners; story/frontrunners.ts): the places they hold, the quicker
 * models they are dealt from (one pick each), and the ENGINE and BODY levels they race at (the
 * event's limit) and the rest's usual top (none: the cars' own).
 */
export interface AiFront { slots: number[]; quick: string[]; pick: number[]; engine?: number;
  body?: number; restEngine?: number; restBody?: number;
  steps?: number;   // ?rivalmix2: SUSPENSION and DRIVETRAIN levels over the limit
  suspension?: number;   // ?statlimits: the event's limits on these two (instead of steps)
  drivetrain?: number;
  // ?ownlimits: each car's own limits (by roster id), over the event's one above
  own?: Record<string, Record<'engine' | 'body' | 'suspension' | 'drivetrain', number>>;
  aims?: number[];   // ?fieldblend: the kW per tonne each place's car is built up to
  ground?: Ground;   // ?allblend: aims are figures on this ground (story/carpace.ts), not kW
  pool?: string[];   // ?allblend: the cars the field is dealt from
  bands?: string[];   // ?inclass, ?fieldblend: the event's classes, no rival's build leaves them
  bandHigh?: number;   // ?rivalmix2: a road-car field's band top (kW per tonne): fit up to it
  names?: string[];   // ?challenges: the field's driver names, by place, as the card told them
  liveries?: RivalLivery[];   // ?challenges: their looks, and their race numbers, as the card shows
  nums?: number[];
}

// the stats an even build raises together
const LIMIT_STATS: readonly LimitStat[] = ['engine', 'body', 'suspension', 'drivetrain'];

/** An event's spec: the levels it allows, bottom and top, for the stats it limits. */
export type EventSpec = Partial<Record<StatName, [number, number]>>;

/**
 * The spec of this race's event, or null when it has none (no event has one yet: the series'
 * limits are to come).
 * @returns the spec, or null
 */
export const raceSpec = (): EventSpec | null => null;

/**
 * One AI car's levels for a race with a spec: each limited stat drawn between the spec's bottom
 * and top, seeded; the others its stock.
 * @param carId the roster id (an AI's "id#n" too)
 * @param spec the event's spec
 * @param seed the race's seed
 * @param index the car's place in the field
 * @returns the levels, or null for a fixed-spec car
 */
export function aiLevelsFor(carId: string, spec: EventSpec, seed: number, index: number):
  CarLevels | null {
  const levels = stockLevels(carId);
  if (!levels) return null;
  const rnd = lcg(((seed * 31 + (index + 1) * 977) >>> 0) || 1);
  for (const stat of STAT_NAMES) {
    const limits = spec[stat];
    if (!limits) continue;
    const low = Math.max(LEVEL_MIN, limits[0]), high = Math.min(LEVEL_MAX, limits[1]);
    levels[stat] = low + Math.floor(rnd() * (high - low + 1));
  }
  return levels;
}

/**
 * Puts an AI car's levels on it: its mods, QUALITY's faults and its looks. Before
 * its fuel is filled (BODY's weight is the fuel's base: game/fuel.ts).
 * @param car the AI car
 * @param carId its roster id
 * @param levels its levels (from aiLevelsFor)
 */
export function applyAiLevels(car: GameCar, carId: string, levels: CarLevels): void {
  Object.assign(car.mods, levelMods(carId, levels));
  Object.assign(car.mods, faultMods(levels));
  // (the steering lock SUSPENSION gives)
  Object.assign(car.spec, steerLockOf(carId, levels));
  car.spec.looks = looksOf(carId, levels);
}

/**
 * A car's levels some steps above its stock: ENGINE, SUSPENSION and DRIVETRAIN (ENGINE only as
 * far as it gains power).
 * @param carId the roster id
 * @param steps the levels added
 * @returns the levels, or null for a fixed-spec car
 */
export function stepUp(carId: string, steps: number): CarLevels | null {
  const levels = stockLevels(carId);
  if (!levels) return null;
  const raised = (level: number) => Math.min(LEVEL_MAX, level + steps);
  const powerOf = (engine: number) => levelMods(carId, { ...levels, engine }).power;
  const engine = raised(levels.engine);
  return { ...levels, engine: powerOf(engine) > powerOf(levels.engine) ? engine : levels.engine,
    suspension: raised(levels.suspension), drivetrain: raised(levels.drivetrain) };
}

/**
 * A car's levels with its ENGINE lowered until it is still a car of its own road class.
 * @param carId the roster id
 * @param levels its levels
 * @returns the levels
 */
export function heldInClass(carId: string, levels: CarLevels): CarLevels {
  const least = stockLevels(carId)?.engine ?? LEVEL_MIN, held = { ...levels };
  while (held.engine > least && racingClassOf(carId, held) !== carClassOf(carId)) held.engine--;
  return held;
}

/**
 * A car's levels with extra SUSPENSION and DRIVETRAIN levels (?rivalmix2).
 * @param levels the levels
 * @param steps the levels added (none: as they are)
 * @returns the levels
 */
function withSteps(levels: CarLevels, steps = 0): CarLevels {
  if (!steps) return levels;
  const raised = (level: number) => Math.min(LEVEL_MAX, level + steps);
  return { ...levels, suspension: raised(levels.suspension),
    drivetrain: raised(levels.drivetrain) };
}

/**
 * A road car's levels raised, ENGINE then BODY, as far as its power to weight stays within a
 * series band's top (a folk race's front runner).
 * @param carId the roster id
 * @param stock its stock levels
 * @param bandHigh the band's top, kW per tonne
 * @param tops the levels it stops at
 * @returns the levels
 */
function fitToBand(carId: string, stock: CarLevels, bandHigh: number,
  tops: Pick<CarLevels, 'engine' | 'body'> = { engine: LEVEL_MAX, body: LEVEL_MAX }): CarLevels {
  const levels = { ...stock };
  for (const stat of ['engine', 'body'] as const) {
    while (levels[stat] < tops[stat]
      && (specAt(carId, { ...levels, [stat]: levels[stat] + 1 })?.kwPerTonne ?? Infinity)
      <= bandHigh) levels[stat]++;
  }
  return levels;
}

// (a road car is a series' car only upgraded: seriesspec.ts fitsBand)
const leastRoad = (stock: CarLevels): CarLevels => ({ ...stock,
  engine: Math.min(LEVEL_MAX, stock.engine + 1) });

/**
 * The power to weight at which a car meets a place's aim.
 * @param front the field
 * @param carId the roster id
 * @param aim the aim
 * @returns kW per tonne
 */
const kwOf = (front: AiFront, carId: string, aim: number): number => (front.ground
  ? kwAtFigure(carId, aim, front.ground) : aim);

/**
 * A road-car field's levels for one car: a front runner's up to the series band's top, the rest
 * stock; ?allblend: every car up to its own figure in the band.
 * @param front the field
 * @param carId the roster id
 * @param stock its stock levels
 * @param index the car's place in the field
 * @returns the levels, or null (its stock)
 */
function roadLevelsFor(front: AiFront, carId: string, stock: CarLevels, index: number):
  CarLevels | null {
  const isFront = front.slots.includes(index), steps = isFront ? front.steps : 0;
  if (front.aims) {
    if (front.suspension !== undefined) {
      return evenBuild(front, carId, leastRoad(stock), front.aims[index]);
    }
    const most = Math.min(front.bandHigh!, kwOf(front, carId, front.aims[index]));
    return withSteps(fitToBand(carId, leastRoad(stock), most), steps);
  }
  return isFront ? withSteps(fitToBand(carId, stock, front.bandHigh!), steps) : null;
}

/**
 * A blended field's build of a car (?fieldblend): the strongest up to a power to weight that is
 * within the event's limit and still one of its classes.
 * @param front the field
 * @param carId the roster id
 * @param stock its stock levels
 * @param most kW per tonne at most
 * @returns the build (none: its stock)
 */
const blendBuild = (front: AiFront, carId: string, stock: CarLevels, most: number) =>
  strongestBuild(carId, stock, { bands: front.bands ?? [], engine: front.engine ?? 0,
    body: front.body ?? 0, most })
    ?? { levels: stock, kwPerTonne: specAt(carId, stock)?.kwPerTonne ?? 0 };

// how many levels past the even part ENGINE and BODY may go to make up the last of a figure
const PAST_EVEN = 1;

/**
 * The highest DRIVETRAIN level a rival may have: the event's limit, held under the one at which the
 * car would get its race version's driven wheels (another class of car on the same grid).
 * @param carId the roster id
 * @param stock its stock levels
 * @param limit the event's limit
 * @returns the level
 */
function drivetrainTop(carId: string, stock: CarLevels, limit: number): number {
  const driveAt = (drivetrain: number) => specAt(carId, { ...stock, drivetrain })?.drive;
  let top = Math.max(stock.drivetrain, limit);
  while (top > stock.drivetrain && driveAt(top) !== driveAt(stock.drivetrain)) top--;
  return top;
}

/**
 * The levels a car of a field may be built up to: its own limits (?ownlimits), else the field's.
 * @param front the field
 * @param carId the roster id
 * @returns the highest level of each part (a road-car field's ENGINE and BODY: the top)
 */
function limitsOfCar(front: AiFront, carId: string): Record<LimitStat, number> {
  const mine = front.own?.[carId], free = front.bandHigh === undefined ? 0 : LEVEL_MAX;
  return { engine: mine?.engine ?? front.engine ?? free, body: mine?.body ?? front.body ?? free,
    suspension: mine?.suspension ?? front.suspension ?? 0,
    drivetrain: mine?.drivetrain ?? front.drivetrain ?? 0 };
}

/** One step from stock to an event's limit: the levels all four stats are at, what the last two
 * are worth and the figure of the strongest build of the event's classes inside them. */
interface EvenStep { tops: CarLevels; worth: number; figure: number; isIn: boolean }
// each car's steps for an event's limits (a figure costs a few ms on a phone, so they are kept)
const EVEN_STEPS = new Map<string, EvenStep[]>();

/**
 * A car's strongest build with ENGINE and BODY no higher than a step's levels.
 * @param front the field
 * @param carId the roster id
 * @param stock its stock levels
 * @param tops the step's levels
 * @param most kW per tonne at most
 * @returns the build, or null when none is one of the event's classes
 */
const buildWithin = (front: AiFront, carId: string, stock: CarLevels, tops: CarLevels,
  most: number): Build | null => {
  // (a road-car field: ENGINE and BODY as far as its band's top)
  if (front.bandHigh !== undefined) {
    const levels = fitToBand(carId, stock, Math.min(most, front.bandHigh), tops);
    return { levels, kwPerTonne: specAt(carId, levels)?.kwPerTonne ?? 0 };
  }
  return strongestBuild(carId, stock, { bands: front.bands ?? [], engine: tops.engine,
    body: tops.body, most });
};

/**
 * Whether a car at its levels is still one of a field's classes: at high SUSPENSION and DRIVETRAIN
 * levels a road car is its rally version, and the player would be refused in it.
 * @param front the field
 * @param carId the roster id
 * @param levels the levels
 * @returns true when it is (always in a road-car field, which goes by its band)
 */
function isOfClass(front: AiFront, carId: string, levels: CarLevels): boolean {
  if (front.bandHigh !== undefined || !front.bands?.length) return true;
  const own = racingClassOf(carId, levels);
  return !!own && front.bands.includes(bandKeyOf(own));
}

/**
 * A car's steps from stock to an event's limit, all four stats the same part of their way.
 * @param front the field
 * @param carId the roster id
 * @param stock its stock levels
 * @returns the steps, stock first, as far as the car stays in the field's classes
 */
function evenSteps(front: AiFront, carId: string, stock: CarLevels): EvenStep[] {
  const { ground = 'tarmac', bandHigh } = front;
  const { engine, body, suspension, drivetrain } = limitsOfCar(front, carId);
  const key = [carId, bandHigh, engine, body, suspension, drivetrain, ground,
    ...front.bands ?? []].join();
  const kept = EVEN_STEPS.get(key);
  if (kept) return kept;
  const limit: CarLevels = { ...stock, engine, body, suspension,
    drivetrain: drivetrainTop(carId, stock, drivetrain) };
  const roomOf = (stat: LimitStat) => Math.max(0, limit[stat] - stock[stat]);
  const many = Math.max(1, ...LIMIT_STATS.map(roomOf));
  const steps = Array.from({ length: many + 1 }, (unused, step): EvenStep => {
    const tops = { ...stock };
    for (const stat of LIMIT_STATS) tops[stat] += Math.round(roomOf(stat) * step / many);
    const worth = partsWorth(carId, tops, ground);
    const build = buildWithin(front, carId, stock, tops, Infinity);
    const kwPerTonne = build?.kwPerTonne ?? specAt(carId, stock)?.kwPerTonne ?? 0;
    return { tops, worth, figure: paceFigure(carId, kwPerTonne, ground) * worth,
      isIn: isOfClass(front, carId, { ...build?.levels ?? stock, suspension: tops.suspension,
        drivetrain: tops.drivetrain }) };
  });
  const out = steps.findIndex(({ isIn }, step) => step > 0 && !isIn);
  const inside = out < 0 ? steps : steps.slice(0, out);
  EVEN_STEPS.set(key, inside);
  return inside;
}

/**
 * A graded field's build of a car with all four limited stats (?statlimits): all of them the same
 * part of the way from stock to the event's limit, as far as the figure allows, ENGINE and BODY a
 * little past that to meet it; within the event's classes.
 * @param front the field
 * @param carId the roster id
 * @param stock its stock levels
 * @param aim the figure to meet
 * @returns the levels
 */
function evenBuild(front: AiFront, carId: string, stock: CarLevels, aim: number): CarLevels {
  const steps = evenSteps(front, carId, stock);
  let nth = steps.length - 1;
  while (nth > 0 && steps[nth].figure > aim) nth--;
  const { tops, worth } = steps[nth], past = steps[Math.min(steps.length - 1, nth + PAST_EVEN)];
  const met = buildWithin(front, carId, stock, past.tops,
    kwAtFigure(carId, aim / worth, front.ground ?? 'tarmac'))
    ?? buildWithin(front, carId, stock, tops, Infinity);
  const built = (build: Build | null) => ({ ...build?.levels ?? stock,
    suspension: tops.suspension, drivetrain: tops.drivetrain });
  return isOfClass(front, carId, built(met)) ? built(met)
    : built(buildWithin(front, carId, stock, tops, Infinity));
}

/**
 * A front-runner field's levels for one car: a front runner at the event's limit, the rest drawn
 * between the car's stock and the usual rivals' top (?frontrunners).
 * @param front the field's front runners
 * @param carId the roster id
 * @param seed the race's seed
 * @param index the car's place in the field
 * @returns the levels, or null when the event sets none
 */
export function frontLevelsFor(front: AiFront, carId: string, seed: number, index: number):
  CarLevels | null {
  const stock = stockLevels(carId);
  if (!stock) return null;
  if (front.bandHigh !== undefined) return roadLevelsFor(front, carId, stock, index);
  if (front.engine === undefined || front.restEngine === undefined) return null;
  if (front.aims && front.bands) {
    if (front.suspension !== undefined) {
      return evenBuild(front, carId, stock, front.aims[index]);
    }
    const from = withSteps(stock, front.slots.includes(index) ? front.steps : 0);
    return blendBuild(front, carId, from, kwOf(front, carId, front.aims[index])).levels;
  }
  const dealt = front.slots.includes(index)
    ? withSteps({ ...stock, engine: Math.max(stock.engine, front.engine),
      body: Math.max(stock.body, front.body ?? 0) }, front.steps)
    : aiLevelsFor(carId, { engine: [stock.engine, Math.max(stock.engine, front.restEngine)],
      body: [stock.body, Math.max(stock.body, front.restBody ?? 0)] }, seed, index);
  return dealt && front.bands ? heldToBands(carId, stock, dealt, front.bands) : dealt;
}

/**
 * How quick a car may be in a graded field (?allblend): its figure at its least and at its
 * strongest build the field allows.
 * @param front the field
 * @param entry the car
 * @returns [least, most], or null for a fixed-spec car
 */
export function carRangeOf(front: AiFront, entry: string): [number, number] | null {
  const carId = roadIdOf(entry), stock = stockLevels(carId), ground = front.ground ?? 'tarmac';
  if (!stock) return null;
  const figureAt = (levels: CarLevels) => paceFigure(carId, specAt(carId, levels)?.kwPerTonne ?? 0,
    ground);
  // (a road-car field: its band's top, which any car of the band can be built up to)
  if (front.bandHigh !== undefined && front.suspension === undefined) {
    return [figureAt(leastRoad(stock)), paceFigure(carId, front.bandHigh, ground)];
  }
  if (front.suspension !== undefined) {
    const least = front.bandHigh === undefined ? stock : leastRoad(stock);
    const steps = evenSteps(front, carId, least);
    return [figureAt(least), steps[steps.length - 1].figure];
  }
  return [figureAt(stock),
    paceFigure(carId, blendBuild(front, carId, stock, Infinity).kwPerTonne, ground)];
}

/**
 * Who drives what in a graded field (?allblend): from the slowest driver up, each gets a car that
 * can be built to its aim and is not quicker than it at stock, of those the one with the least to
 * give; the cars and drivers left over are paired in order of pace. The front runners keep theirs.
 * @param dealt the field's cars by place
 * @param front the field
 * @param aims each place's figure
 * @returns the cars by place
 */
function carsByFigure(dealt: string[], front: AiFront, aims: number[]): string[] {
  const cars = dealt.slice();
  const places = cars.map((unused, place) => place).filter((place) => !front.slots.includes(place))
    .sort((one, two) => aims[one] - aims[two]);
  const left = places.map((place) => ({ entry: dealt[place],
    range: carRangeOf(front, dealt[place]) ?? [aims[place], aims[place]] }));
  const without = places.filter((place) => {
    const fits = left.filter(({ range }) => range[0] <= aims[place] && range[1] >= aims[place])
      .sort((one, two) => one.range[1] - two.range[1])[0];
    if (!fits) return true;
    cars[place] = fits.entry;
    left.splice(left.indexOf(fits), 1);
    return false;
  });
  left.sort((one, two) => one.range[1] - two.range[1]);
  without.forEach((place, order) => { cars[place] = left[order].entry; });
  return cars;
}

/**
 * Who drives what in a blended field (?fieldblend): from the quickest driver down, one whose car
 * cannot reach its power to weight at the event's limit swaps with the next slower driver whose
 * car can (none can: with the slower driver whose car comes nearest). The same cars stay on the
 * grid; the front runners keep theirs.
 * @param dealt the field's cars by place
 * @param front the field's front runners and aims
 * @returns the cars by place
 */
export function carsByDriver(dealt: string[], front: AiFront): string[] {
  const { aims, slots } = front;
  if (aims && front.ground) return carsByFigure(dealt, front, aims);
  if (!aims || front.bandHigh !== undefined) return dealt;
  const cars = dealt.slice();
  const reachOf = (entry: string) => {
    const carId = roadIdOf(entry), stock = stockLevels(carId);
    return stock ? blendBuild(front, carId, stock, Infinity).kwPerTonne : 0;
  };
  const reach = cars.map(reachOf);
  const order = cars.map((unused, place) => place).filter((place) => !slots.includes(place))
    .sort((one, two) => aims[two] - aims[one]);
  order.forEach((place, rank) => {
    if (reach[place] >= aims[place]) return;
    const slower = order.slice(rank + 1);
    const other = slower.find((each) => reach[each] >= aims[place])
      ?? slower.reduce((best, each) => (reach[each] > reach[best] ? each : best), place);
    [cars[place], cars[other]] = [cars[other], cars[place]];
    [reach[place], reach[other]] = [reach[other], reach[place]];
  });
  return cars;
}

/**
 * An AI car's build for this race: its levels drawn and put on it when the race's event has a
 * spec (?aiupgrades); else none (its stock).
 * @param car the AI car
 * @param carId its roster id
 * @param seed the race's seed
 * @param index its place in the field
 * @returns the levels it races at, or null (at stock)
 */
export function aiBuildFor(car: GameCar, carId: string, seed: number, index: number):
  CarLevels | null {
  const front = shared.aiFront;
  const fronted = front ? frontLevelsFor(front, carId, seed, index) : null;
  if (fronted) {
    applyAiLevels(car, carId, fronted);
    // (?statlimits: it plans its corners for the grip SUSPENSION gives it, as a race build does)
    if (front!.suspension !== undefined && car.mods.gripLat !== 1) {
      car.spec.planGrip = car.mods.gripLat;
    }
    return fronted;
  }
  const spec = raceSpec();
  const field = shared.aiUp;
  const steps = field ? field.steps + (index < field.ahead ? 1 : 0) : 0;
  let levels = spec ? aiLevelsFor(carId, spec, seed, index) : steps ? stepUp(carId, steps) : null;
  if (levels && field?.inClass) levels = heldInClass(carId, levels);
  if (levels) applyAiLevels(car, carId, levels);
  return levels;
}
