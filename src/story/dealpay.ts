// story/dealpay.ts - WHAT A FINISHED RUN DOES TO THE LIVE DEALS (?deals): the ONE place every Story
// run reports to (story/runcosts.ts: championship rounds, challenges, street races, highway runs,
// track days all end in acceptRun). Pure lines first (sponsorLines: what each deal pays, the +60 %
// cap, the signing bonus after the first raced event), then applyRun, which pays them through
// bank.ts moveMoney, counts the km and the events, breaks a deal that broke its condition (warned
// at 2 in a row, ended at 3) and says why an ended deal ended. A loan's and a mortgage's share is
// taken from the PRIZE only (bank.ts sharesOfPrize, unchanged): a sponsor's money is its own bank
// line and is not part of a prize. No DOM.
import { moveMoney } from './bank.ts';
import { DEAL_TYPES, TYRE_SPONSOR, rowOf } from './dealdata.ts';
import { creditCompleted, creditRun } from './dealloyalty.ts';
import { endDeal } from './dealsign.ts';
import { eventBrandOffer, eventRoll, newDeals } from './dealoffers.ts';
import type { DealsState, LiveDeal } from './dealoffers.ts';
import type { StoryDay } from './storyday.ts';
import { BONUS_CAP, spotShare, winBaseAt } from './dealvalue.ts';
import { brandShort } from './dealwords.ts';
import type { StorySave } from './save.ts';

/** What one finished run tells the deals. */
export interface FinishedRun {
  kind: 'event' | 'street' | 'highway' | 'trackday';
  isFinished: boolean;   // it was driven to the end (not left, not crashed out, not busted)
  isBusted: boolean;
  place: number;   // 1-based; 0 when the run has no places (a highway run, a track day)
  field: number;   // the cars in the race, yours included (0: not known)
  km: number;   // the run's length
  damage: number;   // the most any part was hurt, 0 to 1
  engineHurt: number;   // the engine's, 0 to 1
  tyreBrand: string;   // the sponsor id of the tyre fitted ('' none)
  make: string;   // the maker id of the car driven
  isNight: boolean;
  rep: number;   // the rep the run was paid at
  repairs: number;   // the run's repair bill, pounds
  hurt: number[];   // how hurt each part got, 0 to 1: engine, body, suspension, quality
  worn: string[];   // the sponsors whose sticker the car wears (a brand once, whatever the spots)
  ground?: 'tarmac' | 'mixed' | 'loose';   // an event's ground (story/carpace.ts); none for a run
  // a way to pay the flat lines other than the game's (tools/dealwalk.mjs measures them; the game
  // sets none): 'top' = full for a top three and 60 % below, 'prize' = by the prize really won
  // (prize pounds) with a floor
  flat?: { rule: 'top' | 'prize'; prize: number };
  eventBrand?: string;   // the sponsor of the event, when it has one (story/eventsponsors.ts)
}

// an engine hurt past this share is a failure (PROPOSED), a clean finish is under this damage (the
// review doc's "under 10 %"), a podium is a place up to this, the podium's extra for a works deal
const ENGINE_FAILS = 0.8, CLEAN_DAMAGE = 0.1, PODIUM_PLACES = 3, WORKS_PODIUM_EXTRA = 1.5;
// the strikes at which a breakable deal is warned and at which it ends
const WARN_AT = 2, END_AT = 3;
// a showing of the tyre brand: the shop's tyre brand as the sponsor's id
export const sponsorOfTyre = (tyreBrand: string): string => TYRE_SPONSOR[tyreBrand] ?? tyreBrand;

/** One line the results show and the bank gets. */
export interface SponsorLine { brand: string; what: string; amount: number; isBonus: boolean }

// the condition each paying deal asks of a finished run
const MET: Record<string, (run: FinishedRun, deal: LiveDeal, isPodium: boolean) => boolean> = {
  M1: (run, deal) => run.make === deal.brand,
  T3: (run, deal, isPodium) => run.tyreBrand === deal.brand && isPodium,
  P3: (run) => run.engineHurt < ENGINE_FAILS,
  P4: (run) => run.damage < CLEAN_DAMAGE,
  P5: (run) => run.isNight,
  D1: (run) => run.kind === 'street' || run.kind === 'highway',
  S2: (run, deal, isPodium) => isPodium,
  S3: () => true,
  F1: () => true,
  T4: (run, deal) => run.tyreBrand === deal.brand && groundMatches(run.ground, deal.param),
  M4: (run, deal) => run.make === deal.brand && groundMatches(run.ground, 'loose'),
};

/** @returns whether an event's ground is the kind a deal names ('loose' counts a mixed one) */
function groundMatches(ground: FinishedRun['ground'], wanted: string): boolean {
  if (!ground) return false;
  return wanted === 'tarmac' ? ground === 'tarmac' : ground !== 'tarmac';
}

/**
 * What a sticker pays in an event its own sponsor sponsors, under its deal: three times for a win,
 * twice for 2nd or 3rd (the +60 % cap on all the lines together still stands).
 * @returns the multiple (1 for any other line or event)
 */
export function ownEventTimes(deal: LiveDeal, run: FinishedRun): number {
  if (deal.code !== 'S3' || run.eventBrand !== deal.brand) return 1;
  return run.place === 1 ? OWN_WIN_TIMES : run.place >= 2 && run.place <= PODIUM_PLACES
    ? OWN_PODIUM_TIMES : 1;
}

// the share of the usual flat pay a flat line keeps below the podium ('top'), and the floor of
// the by-prize way ('prize')
const BELOW_PODIUM_SHARE = 0.6, PRIZE_FLOOR = 0.25;
// a sticker in its own sponsor's event: times the pay for a win, and for 2nd or 3rd (owner 12-28)
export const OWN_WIN_TIMES = 3, OWN_PODIUM_TIMES = 2;

/** @returns how much of the usual pay a flat line (a sticker, a fuel card) pays this run */
function flatMultiple(run: FinishedRun, isPodium: boolean, win: number): number {
  if (!run.flat) return 1;
  if (run.flat.rule === 'top') return isPodium ? 1 : BELOW_PODIUM_SHARE;
  return Math.min(1, Math.max(PRIZE_FLOOR, run.flat.prize / win));
}

/** @returns the pounds a deal pays for this run (0 when its condition is not met) */
function payOf(deal: LiveDeal, run: FinishedRun, win: number): number {
  if (!run.isFinished) return 0;
  if (deal.code === 'P2') return repairCredit(deal, run);
  const isPodium = run.place >= 1 && run.place <= PODIUM_PLACES;
  if (!MET[deal.code]?.(run, deal, isPodium)) return 0;
  const percent = deal.code === 'S3' ? spotShare(deal) : deal.value / 100;
  const kind = DEAL_TYPES[deal.code].reward === 'flat' ? flatMultiple(run, isPodium, win) : 1;
  const works = deal.code === 'M1' && isPodium ? WORKS_PODIUM_EXTRA : 1;
  return win * percent * kind * ownEventTimes(deal, run) * works;
}

// the part a repair discount names, as its place in a ledger's hurt list
const HURT_AT: Record<string, number> = { engine: 0, body: 1, suspension: 2 };

/** @returns the pounds a repair discount takes off the bill's lines of its part */
function repairCredit(deal: LiveDeal, run: FinishedRun): number {
  const total = run.hurt.reduce((sum, each) => sum + each, 0);
  const place = HURT_AT[deal.param];
  if (!(total > 0) || place === undefined) return 0;
  return run.repairs * (run.hurt[place] / total) * deal.value / 100;
}

/** @returns whether the km of this run count for a distance deal (a higher deal asks more) */
function countsKm(deal: LiveDeal, run: FinishedRun): boolean {
  if (deal.variant !== 'high') return true;
  const kind = rowOf(deal.brand)?.kind;
  if (kind === 'tyre') return run.tyreBrand === deal.brand;
  if (kind === 'oil') return run.engineHurt < ENGINE_FAILS;
  return run.damage < CLEAN_DAMAGE;
}

/** @returns the payments a distance deal earns as its km grow from `before` by `run.km` */
function paymentsOf(deal: LiveDeal, run: FinishedRun): number {
  const step = Number(deal.param) || 10;
  const after = deal.km + (countsKm(deal, run) ? run.km : 0);
  return Math.min(deal.left, Math.floor(after / step) - Math.floor(deal.km / step));
}

/**
 * What the live deals pay for a run, and what the +60 % cap takes off.
 * @param save the save (its deals and rep)
 * @param run the finished run
 * @returns the lines, the sum the cap cut off, and the signing bonuss among the lines
 */
export function sponsorLines(save: StorySave, run: FinishedRun): { lines: SponsorLine[];
  cut: number; bonuses: number } {
  const state = save.deals;
  if (!state || !run.isFinished) return { lines: [], cut: 0, bonuses: 0 };
  const win = winBaseAt(run.rep), lines: SponsorLine[] = [];
  for (const deal of state.live) {
    const type = DEAL_TYPES[deal.code];
    const pounds = type.reward === 'perkm' ? paymentsOf(deal, run) * win * deal.value / 100
      * (Number(deal.param) || 10) : payOf(deal, run, win);
    if (pounds > 0) lines.push({ brand: deal.brand, what: type.name, amount: Math.round(pounds),
      isBonus: false });
  }
  const total = lines.reduce((sum, line) => sum + line.amount, 0), room = BONUS_CAP * win;
  let cut = 0;
  if (total > room) {
    cut = Math.round(total - room);
    const share = room / total;
    for (const line of lines) line.amount = Math.round(line.amount * share);
  }
  retiredLines(state, run, win, lines);
  const bonuses = state.live.reduce((sum, deal) => sum + deal.bonusDue, 0);
  for (const deal of state.live) if (deal.bonusDue > 0) lines.push({ brand: deal.brand,
    what: 'SIGNING BONUS', amount: deal.bonusDue, isBonus: true });
  return { lines, cut, bonuses };
}

// an old sticker (its deal over, not broken) pays this share of what the deal's sticker paid
const RETIRED_SHARE = 0.1;

/** Adds the small default an old sticker earns (S4): one a brand, none after a broken deal. */
function retiredLines(state: DealsState, run: FinishedRun, win: number,
  lines: SponsorLine[]): void {
  for (const brand of new Set(run.worn)) {
    if (state.live.some((deal) => deal.brand === brand)) continue;
    const last = state.ended.filter((each) => each.brand === brand).pop();
    if (!last || last.isBroken) continue;
    const percent = RETIRED_SHARE * (2 + 3 * (last.grade - 1) / 9);
    lines.push({ brand, what: 'STICKER', amount: Math.round(win * percent / 100), isBonus: false });
  }
}

/** Tells the player a deal ended (SPONSORS shows it once) and ends it. */
export function endWithNews(state: DealsState, deal: LiveDeal, day: number, why: string,
  isBroken = true): void {
  endDeal(state, deal, day, isBroken);
  tellNews(state, deal.brand, why);
}

/** Says something about a sponsor: only the newest message of a brand stands. */
function tellNews(state: DealsState, brand: string, why: string): void {
  state.news = [...state.news.filter((item) => item.brand !== brand), { brand, why }].slice(-8);
}

// the words of a broken deal: what to do before it ends, and why it ended
const WARN_WORDS: Record<string, string> = { M1: 'DRIVE THEIRS NEXT OR IT ENDS',
  T1: 'FIT THEIR TYRES NEXT OR IT ENDS',
  P4: 'FINISH CLEAN NEXT OR IT ENDS', S2: 'FINISH HIGHER NEXT OR IT ENDS' };
const END_WORDS: Record<string, string> = { M1: 'ENDED, 3 EVENTS IN OTHER MAKES',
  T1: 'ENDED, 3 EVENTS ON OTHER TYRES',
  P4: 'ENDED, 3 DIRTY FINISHES IN A ROW', S2: 'ENDED, 5 FINISHES IN THE BOTTOM HALF' };

/** Counts a breakable deal's strikes for this run: ends it at 3, says so at 2. */
function judge(state: DealsState, deal: LiveDeal, run: FinishedRun, day: number): void {
  let isBroken = false;
  if (deal.code === 'M1') isBroken = run.make !== deal.brand;
  else if (deal.code === 'T1') isBroken = run.tyreBrand !== deal.brand;
  else if (deal.code === 'P4' && run.rep >= DEAL_TYPES.P4.breakableFromRep) {
    isBroken = run.damage >= CLEAN_DAMAGE;
  } else if (deal.code === 'S2' && run.field > 0) isBroken = run.place > run.field / 2;
  else return;
  deal.strikes = isBroken ? deal.strikes + 1 : 0;
  const limit = deal.code === 'S2' ? 5 : END_AT;
  if (deal.strikes >= limit) endWithNews(state, deal, day, END_WORDS[deal.code] ?? 'ENDED');
  else if (isBroken && deal.strikes === (deal.code === 'S2' ? 3 : WARN_AT)) {
    tellNews(state, deal.brand, WARN_WORDS[deal.code] ?? 'ONE MORE AND IT ENDS');
  }
}

/** The offers a finished run may bring: the usual roll, then the event sponsor's after a top three. */
function rollOffersAfter(state: DealsState, run: FinishedRun, today: StoryDay): void {
  eventRoll(state, run.rep, today);
  const brand = run.eventBrand ?? '';
  const isTopThree = run.place >= 1 && run.place <= PODIUM_PLACES;
  if (brand && isTopThree && !state.live.some((deal) => deal.brand === brand)) {
    eventBrandOffer(state, run.rep, today, brand);
  }
}

/** Counts one live deal for a finished run: what it earned, its events or km, its end. */
function countDeal(state: DealsState, deal: LiveDeal, run: FinishedRun, day: number,
  lines: SponsorLine[]): void {
  deal.earned += lines.filter((line) => line.brand === deal.brand).reduce((sum, line) => sum
    + line.amount, 0);
  deal.bonusDue = 0;
  const entry = state.done.find((each) => each.brand === deal.brand);
  if (entry) entry.count += 1;
  else state.done.push({ brand: deal.brand, count: 1 });
  if (DEAL_TYPES[deal.code].reward === 'perkm') {
    const payments = paymentsOf(deal, run);
    deal.km += countsKm(deal, run) ? run.km : 0;
    deal.left -= payments;
  } else deal.left -= 1;
  if (deal.left <= 0) {
    endDeal(state, deal, day, false);
    creditCompleted(state, deal.brand);
  } else judge(state, deal, run, day);
}

/**
 * Applies a finished run to the live deals: pays the lines through the bank, counts the km and the
 * events, judges the breakable deals, ends what ran out or broke.
 * @param save the Story save, changed in place
 * @param run the run
 * @param today the Story day (its seed rolls the offer after the run)
 * @returns the lines paid and the signing bonuss among them (pounds)
 */
export function applyRun(save: StorySave, run: FinishedRun, today: StoryDay): { lines:
  SponsorLine[]; bonuses: number } {
  const state = save.deals ?? (save.deals = newDeals()), day = today.day;
  if (run.isFinished) rollOffersAfter(state, run, today);
  if (state.live.length === 0 || !run.isFinished) {
    if (run.isBusted) {
      for (const deal of [...state.live].filter((each) => each.code === 'D1')) {
        endWithNews(state, deal, day, 'ENDED, A POLICE BUST');
      }
    }
    return { lines: [], bonuses: 0 };
  }
  const { lines, bonuses } = sponsorLines(save, run);
  creditRun(state, run.place, run.eventBrand ?? '');
  for (const line of lines) {
    moveMoney(save, brandShort(line.brand) + (line.isBonus ? ' signing bonus' : ' sponsor'),
      line.amount);
  }
  for (const deal of [...state.live]) countDeal(state, deal, run, day, lines);
  state.results = [...state.results, 'ok' as const].slice(-10);
  return { lines, bonuses };
}
