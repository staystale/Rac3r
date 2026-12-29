// dealwalk.mjs - A CAREER WALK with the deals: a middling and a strong player, one who takes
// every offer and one who sticks to a few sponsors, event after event from rep 0 to 1,350: the
// prize money, what the sponsors paid, their share of the income, the deals held and what the
// +60 % cap took. The rep climbs by an ASSUMED rule (4 a win, 2 a podium, 1 otherwise), 3 events
// a Story day, a quarter of the events at night, a fifth street races; the km of an event by the
// rep (tools/dealeventlen.mjs). Every figure is the game's own code (payout, offers, pay); only
// the player is assumed. REPLADDER=1 node tools/dealwalk.mjs
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import * as P from '../src/story/dealpay.ts';
import { payoutOf } from '../src/story/payout.ts';
import { storyDay, seededRandom } from '../src/story/storyday.ts';
import { STICKER_SPOTS } from '../src/stickers.ts';

const BANDS = [[0, 150], [150, 400], [400, 700], [700, 1000], [1000, 1350]];
const KM_BY_REP = [[0, 2.2], [100, 4.8], [250, 5.9], [400, 7.2], [600, 9.8], [800, 13.9]];
const kmAt = (rep) => [...KM_BY_REP].reverse().find(([from]) => rep >= from)[1];
const PLAYERS = { middling: [0.08, 0.3, 0.55], strong: [0.4, 0.8, 0.95] };   // win, podium, paid

function walk(playerName, policy, withDeals, seed, flatRule = null) {
  const random = seededRandom(seed), [win, podium] = PLAYERS[playerName];
  const save = { money: 0, rep: 0, payments: [], stickers: [], owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: {} }], deals: O.newDeals() };
  const stickers = {}, taken = new Set(), out = BANDS.map(() => ({ events: 0, prize: 0, sponsor: 0, deals: 0, cut: 0, firstDeal: null }));
  let day = 20400, events = 0, reached = -1;
  const early = [];
  while (save.rep < 1350 && events < 4000) {
    const today = storyDay(day * 86400000 + 43200000);
    if (withDeals) {
      const known = save.deals.offers.length + save.deals.counter;
      O.dailyRoll(save.deals, save.rep, today);
      for (const offer of save.deals.offers.slice(-(save.deals.counter - known))) if (save.rep < 250) early.push({ at: events, rep: save.rep, brand: offer.brand, code: offer.code });
      for (const offer of [...save.deals.offers]) {
        const brandRepeat = taken.has(offer.brand);
        if (policy === 'few' && !brandRepeat && taken.size >= 3) continue;
        const free = STICKER_SPOTS.map((spot) => spot.id).filter((id) => !stickers[id]);
        const spot = D.DEAL_TYPES[offer.code].stickerSpot ? (free[0] ?? 'bonnet') : '';
        if (S.signDeal(save, save.deals, offer.id, stickers, spot, today.day, save.rep, 'c1')) taken.add(offer.brand);
      }
    }
    for (let each = 0; each < 3; each += 1) {
      const roll = random();
      const place = roll < win ? 1 : roll < podium ? 2 + Math.floor(random() * 2) : 4 + Math.floor(random() * 4);
      const band = BANDS.findIndex(([from, to]) => save.rep >= from && save.rep < to);
      const row = out[band < 0 ? BANDS.length - 1 : band];
      const prize = payoutOf(save.rep, 8).ladder[place - 1] ?? 0;
      save.money += prize;
      row.prize += prize; row.events += 1;
      if (withDeals) {
        const kind = random() < 0.2 ? 'street' : 'event', makeDeal = save.deals.live.find((deal) => deal.code === 'M1');
        const run = { kind, isFinished: true, isBusted: false, place, field: 8, km: kmAt(save.rep), damage: random() < 0.6 ? 0.05 : 0.3, engineHurt: random() < 0.9 ? 0.1 : 0.9, tyreBrand: '', make: makeDeal && random() < 0.7 ? makeDeal.brand : '', isNight: random() < 0.25, rep: save.rep, repairs: 200, hurt: [0.1, 0.2, 0.1, 0], worn: [], ...(flatRule ? { flat: { rule: flatRule, prize } } : {}) };
        const { cut } = P.sponsorLines(save, run);
        const paid = P.applyRun(save, run, today);
        const sum = paid.lines.reduce((total, line) => total + line.amount, 0);
        row.sponsor += sum; row.cut += cut; row.deals += save.deals.live.length;
        if (sum > 0 && row.firstDeal === null) row.firstDeal = events;
      }
      save.rep += place === 1 ? 4 : place <= 3 ? 2 : 1;
      if (reached < 0 && save.rep >= 100) reached = events + 1;
      events += 1;
    }
    day += 1;
  }
  return { out, events, rep: save.rep, days: day - 20400, money: save.money, reached, early };
}

console.log('Rep climb ASSUMED: +4 a win, +2 a podium, +1 else; 3 events a Story day. Prize = the game\'s payout ladder for an 8-car field.');
console.log('Flat lines (STICKER PAY, FUEL CARD) three ways: A as now (a share of a WIN whatever the place), B full for a top three and 60 % below, C by the prize really won (floor 25 % of A).');
for (const playerName of Object.keys(PLAYERS)) {
  for (const [label, policy] of [['takes anything', 'any'], ['sticks to a few', 'few']]) {
    const runs = [['A', null], ['B', 'top'], ['C', 'prize']].map(([name, rule]) => walk(playerName, policy, true, 99, rule));
    console.log(`\n${playerName.toUpperCase()}, ${label}: sponsor money, and its share of income (prize + sponsor), by rep band`);
    console.log('rep band       events A/B/C      sponsor money A / B / C (pounds)         sponsor share of income A / B / C');
    BANDS.forEach((band, index) => {
      const rows = runs.map((run) => run.out[index]);
      if (!rows.some((row) => row.events)) return;
      const money = rows.map((row) => '£' + Math.round(row.sponsor).toLocaleString('en-GB'));
      const share = rows.map((row) => (row.events ? (100 * row.sponsor / (row.prize + row.sponsor)).toFixed(1) : '-') + ' %');
      console.log(`${band.join('-').padEnd(13)} ${rows.map((row) => row.events).join('/').padEnd(16)} ${money.join(' / ').padEnd(40)} ${share.join(' / ')}`);
    });
  }
}
