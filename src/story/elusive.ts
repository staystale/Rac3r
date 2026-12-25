// story/elusive.ts - ELUSIVE STREET RACES (?elusive; owner 12-25): a race named after a moment of
// the day (STREET_MOODS `elusive`, story/streetrace.ts) is on every game day, but only inside its
// own short hours. While it is on it always has one of the street race places, whatever else is on
// offer; paid for in time, it is yours until sunrise. The shorter its hours the higher its pay
// (streetrace.ts bonusOf), and it is harder: rougher rivals in cars built up as yours is, the more
// so the higher your rep, one to three of them a step further (game/aiupgrades.ts), little but
// quick traffic. Its class is the car's at home, so there is no hunt for a car while it is on.
// The figures are proposals. No DOM: node tests it (tools/storysavecheck.mjs).
import { CAR_CLASSES, classLabel, racingClassOf } from '../carclass.ts';
import { stockLevels } from '../carlevels.ts';
import { GAME_PER_REAL } from '../world/clock.ts';
import { FIX } from '../core/fixes.ts';
import { carOfModel } from './save.ts';
import { STREET_MOODS, hoursLeft, offerOf, rougher, stateOf, streetOffers } from './streetrace.ts';
import type { OwnedCar, StorySave } from './save.ts';
import type { AiUp } from '../game/aiupgrades.ts';
import type { ClockNow } from './highwayrun.ts';
import type { StreetMood, StreetVersion } from './streetrace.ts';

// the offer keys: far above the usual offers' (their window's number), one a game day and mood
const KEY_BASE = 100_000_000, KEYS_A_DAY = 10;
// the most traffic and litter on its road (0..1), and what is added to its rivals' aggression
const TRAFFIC_MOST = 0.3, LITTER_MOST = 0.2, ROUGHER = 0.2;
// the rivals a step further built than the rest: one at rep 0 up to this many at rep AHEAD_REP
const AHEAD_MOST = 3, AHEAD_REP = 500;
// the rep at which the field is built up as far as your own car (a share of it before)
const FULL_REP = 1000;

/**
 * How far a car is built up: the mean of its ENGINE, SUSPENSION and DRIVETRAIN over stock.
 * @param car the owned car, or none
 * @returns levels, 0 or more
 */
function buildSteps(car: OwnedCar | undefined): number {
  const stock = car ? stockLevels(car.carId) : null;
  if (!car || !stock) return 0;
  const over = (stat: 'engine' | 'suspension' | 'drivetrain') => Math.max(0,
    car.levels[stat] - stock[stat]);
  return (over('engine') + over('suspension') + over('drivetrain')) / 3;
}

/**
 * The upgrades of the rivals' cars: your own car's build, in proportion to your rep.
 * @param rep the player's rep
 * @param car the car at home
 * @param rivals the cars against you
 * @returns the steps over stock of every rival, and how many have one more
 */
export function rivalBuilds(rep: number, car: OwnedCar | undefined, rivals: number): AiUp {
  const share = (full: number) => Math.min(1, Math.max(0, rep) / full);
  return { steps: Math.round(buildSteps(car) * share(FULL_REP)),
    ahead: Math.min(rivals, 1 + Math.floor((AHEAD_MOST - 1) * share(AHEAD_REP))) };
}

/**
 * One elusive race as it stands on a game day.
 * @param nowMs the time, ms since 1970
 * @param save the save
 * @param now the game clock now
 * @param mood the race
 * @returns the offer, or null (not its time, or raced already)
 */
function elusiveOf(nowMs: number, save: StorySave, now: ClockNow, mood: StreetMood):
StreetVersion | null {
  // (days turn at noon here, so one night is one offer)
  const night = Math.floor((now.day ?? 0) + (now.hour + 12) / 24);
  const key = KEY_BASE + night * KEYS_A_DAY + STREET_MOODS.indexOf(mood) % KEYS_A_DAY;
  const state = stateOf(save), left = mood.hours ? hoursLeft(now.hour, mood.hours) : 0;
  const isPaid = state.paid.includes(key) && now.isNight;
  if (state.done.includes(key) || !(left > 0 || isPaid)) return null;
  const home = (save.pick ? carOfModel(save, save.pick) : undefined) ?? save.owned[0];
  const made = offerOf({ key, expires: isPaid ? 0 : nowMs + left * 3600000 / GAME_PER_REAL, mood },
    save, now);
  const spec = home ? racingClassOf(home.carId, home.levels) : undefined;
  return { ...rougher(made, ROUGHER, save.diff), elusive: true,
    upgraded: rivalBuilds(made.rampRep, home, made.rivals),
    traffic: Math.min(TRAFFIC_MOST, made.traffic), litter: Math.min(LITTER_MOST, made.litter),
    spec: spec ? classLabel(spec) : '', specIndex: spec ? CAR_CLASSES.indexOf(spec) : -1 };
}

/**
 * The street races on offer now: the usual ones, an elusive race whose time it is first, in the
 * place of the one with the longest to run that you have not paid for.
 * @param nowMs the time, ms since 1970
 * @param save the save
 * @param now the game clock now
 * @returns the offers
 */
export function racesNow(nowMs: number, save: StorySave, now: ClockNow): StreetVersion[] {
  let usual = streetOffers(nowMs, save, now);
  if (!FIX.elusive) return usual;
  const paid = stateOf(save).paid;
  const special = STREET_MOODS.filter((mood) => mood.elusive)
    .map((mood) => elusiveOf(nowMs, save, now, mood)).filter((each) => each !== null);
  for (let count = special.length; count > 0; count--) {
    const given = usual.filter((each) => !paid.includes(each.key)).pop();
    usual = usual.filter((each) => each !== given);
  }
  return [...special, ...usual];
}
