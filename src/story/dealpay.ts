// story/dealpay.ts - WHAT A FINISHED RUN DOES TO THE LIVE DEALS (?deals): the ONE place every Story
// run reports to (story/runcosts.ts: championship rounds, challenges, street races, highway runs,
// track days all end in acceptRun). Pure lines first (sponsorLines: what each deal pays, the +60 %
// cap, the signing fee after the first raced event), then applyRun, which pays them through
// bank.ts moveMoney, counts the km and the events, breaks a deal that broke its condition (warned
// at 2 in a row, ended at 3) and says why an ended deal ended. A loan's and a mortgage's share is
// taken from the PRIZE only (bank.ts sharesOfPrize, unchanged): a sponsor's money is its own bank
// line and is not part of a prize. No DOM.
import { moveMoney } from './bank.ts';
import { DEAL_TYPES, SPOT_SHARE, TYRE_SPONSOR, rowOf } from './dealdata.ts';
import { endDeal } from './dealsign.ts';
import { eventRoll, newDeals } from './dealoffers.ts';
import type { DealsState, LiveDeal } from './dealoffers.ts';
import type { StoryDay } from './storyday.ts';
import { BONUS_CAP, winBaseAt } from './dealvalue.ts';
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
}

// an engine hurt past this share is a failure (PROPOSED), a clean finish is under this damage (the
// review doc's "under 10 %"), a podium is a place up to this, the podium's extra for a works deal
const ENGINE_FAILS = 0.8, CLEAN_DAMAGE = 0.1, PODIUM_PLACES = 3, WORKS_PODIUM_EXTRA = 1.5;
// the strikes at which a breakable deal is warned and at which it ends
const WARN_AT = 2, END_AT = 3;
// a showing of the tyre brand: the shop's tyre brand as the sponsor's id
export const sponsorOfTyre = (tyreBrand: string): string => TYRE_SPONSOR[tyreBrand] ?? tyreBrand;

/** One line the results show and the bank gets. */
export interface SponsorLine { brand: string; what: string; amount: number; isFee: boolean }

/** @returns the percent a worn spot pays: from 2 % up toward the grade's figure by the spot */
export const spotPercent = (deal: Pick<LiveDeal, 'value' | 'spot'>): number => 2
  + Math.max(0, deal.value - 2) * (SPOT_SHARE[deal.spot] ?? 1);

/** @returns the pounds a deal pays for this run (0 when its condition is not met) */
function payOf(deal: LiveDeal, run: FinishedRun, win: number): number {
  if (!run.isFinished) return 0;
  const percent = deal.value / 100;
  const podium = run.place >= 1 && run.place <= PODIUM_PLACES;
  switch (deal.code) {
    case 'M1': return run.make === deal.brand ? win * percent * (podium ? WORKS_PODIUM_EXTRA : 1)
      : 0;
    case 'T3': return run.tyreBrand === deal.brand && podium ? win * percent : 0;
    case 'P3': return run.engineHurt < ENGINE_FAILS ? win * percent : 0;
    case 'P4': return run.damage < CLEAN_DAMAGE ? win * percent : 0;
    case 'P5': return run.isNight ? win * percent : 0;
    case 'D1': return run.kind === 'street' || run.kind === 'highway' ? win * percent : 0;
    case 'S2': return podium ? win * percent : 0;
    case 'S3': return win * spotPercent(deal) / 100;
    case 'F1': return win * percent;
    case 'P2': return repairCredit(deal, run);
    default: return 0;
  }
}

 // the part a repair discount names, as its place in a ledger's hurt list
const HURT_AT: Record<string, number> = { engine: 0, body: 1, suspension: 2 };

/** @returns the pounds a repair discount takes off the bill's lines of its part */
function repairCredit(deal: LiveDeal, run: FinishedRun): number {
  const total = run.hurt.reduce((sum, each) => sum + each, 0);
  const at = HURT_AT[deal.param];
  if (!(total > 0) || at === undefined) return 0;
  return run.repairs * (run.hurt[at] / total) * deal.value / 100;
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
 * @returns the lines, the sum the cap cut off, and the signing fees among the lines
 */
export function sponsorLines(save: StorySave, run: FinishedRun): { lines: SponsorLine[];
  cut: number; fees: number } {
  const state = save.deals;
  if (!state || !run.isFinished) return { lines: [], cut: 0, fees: 0 };
  const win = winBaseAt(run.rep), lines: SponsorLine[] = [];
  for (const deal of state.live) {
    const type = DEAL_TYPES[deal.code];
    const pounds = type.reward === 'perkm' ? paymentsOf(deal, run) * win * deal.value / 100
      * (Number(deal.param) || 10) : payOf(deal, run, win);
    if (pounds > 0) lines.push({ brand: deal.brand, what: type.name, amount: Math.round(pounds),
      isFee: false });
  }
  const total = lines.reduce((sum, line) => sum + line.amount, 0), room = BONUS_CAP * win;
  let cut = 0;
  if (total > room) {
    cut = Math.round(total - room);
    const share = room / total;
    for (const line of lines) line.amount = Math.round(line.amount * share);
  }
  const fees = state.live.reduce((sum, deal) => sum + deal.feeDue, 0);
  for (const deal of state.live) if (deal.feeDue > 0) lines.push({ brand: deal.brand,
    what: 'SIGNING FEE', amount: deal.feeDue, isFee: true });
  return { lines, cut, fees };
}

/** Tells the player a deal ended (SPONSORS shows it once) and ends it. */
export function endWithNews(state: DealsState, deal: LiveDeal, day: number, why: string): void {
  endDeal(state, deal, day, true);
  state.news = [...state.news, { brand: deal.brand, why }].slice(-8);
}

/** Counts a breakable deal's strikes for this run: ends it at 3, says so at 2. */
function judge(state: DealsState, deal: LiveDeal, run: FinishedRun, day: number): void {
  let isBroken = false;
  if (deal.code === 'M1') isBroken = run.make !== deal.brand;
  else if (deal.code === 'P4' && run.rep >= DEAL_TYPES.P4.breakableFromRep) {
    isBroken = run.damage >= CLEAN_DAMAGE;
  } else if (deal.code === 'S2' && run.field > 0) isBroken = run.place > run.field / 2;
  else return;
  deal.strikes = isBroken ? deal.strikes + 1 : 0;
  const limit = deal.code === 'S2' ? 5 : END_AT;
  if (deal.strikes >= limit) endWithNews(state, deal, day, DEAL_TYPES[deal.code].ends.replace(
    /\s*\(warned.*\)/, '').toUpperCase() || 'CONDITION BROKEN');
  else if (isBroken && deal.strikes === (deal.code === 'S2' ? 3 : WARN_AT)) {
    state.news = [...state.news, { brand: deal.brand, why: 'WARNING: ONE MORE AND IT ENDS' }]
      .slice(-8);
  }
}

/**
 * Applies a finished run to the live deals: pays the lines through the bank, counts the km and the
 * events, judges the breakable deals, ends what ran out or broke.
 * @param save the Story save, changed in place
 * @param run the run
 * @param today the Story day (its seed rolls the offer after the run)
 * @returns the lines paid and the signing fees among them (pounds)
 */
export function applyRun(save: StorySave, run: FinishedRun, today: StoryDay): { lines:
  SponsorLine[]; fees: number } {
  const state = save.deals ?? (save.deals = newDeals()), day = today.day;
  if (run.isFinished) eventRoll(state, run.rep, today);
  if (state.live.length === 0 || !run.isFinished) {
    if (run.isBusted) {
      for (const deal of [...state.live].filter((each) => each.code === 'D1')) {
        endWithNews(state, deal, day, 'A POLICE BUST');
      }
    }
    return { lines: [], fees: 0 };
  }
  const { lines, fees } = sponsorLines(save, run);
  for (const line of lines) {
    moveMoney(save, brandShort(line.brand) + (line.isFee ? ' signing fee' : ' sponsor'),
      line.amount);
  }
  for (const deal of [...state.live]) {
    const paid = lines.filter((line) => line.brand === deal.brand).reduce((sum, line) => sum
      + line.amount, 0);
    deal.earned += paid;
    deal.feeDue = 0;
    const entry = state.done.find((each) => each.brand === deal.brand);
    if (entry) entry.count += 1;
    else state.done.push({ brand: deal.brand, count: 1 });
    if (DEAL_TYPES[deal.code].reward === 'perkm') {
      const payments = paymentsOf(deal, run);
      deal.km += countsKm(deal, run) ? run.km : 0;
      deal.left -= payments;
    } else deal.left -= 1;
    if (deal.left <= 0) endDeal(state, deal, day, false);
    else judge(state, deal, run, day);
  }
  state.results = [...state.results, 'ok' as const].slice(-10);
  return { lines, fees };
}
