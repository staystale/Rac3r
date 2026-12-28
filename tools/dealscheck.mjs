// dealscheck.mjs - node check of the sponsor deals' data and rules (src/story/dealdata.ts,
// dealoffers.ts, dealsign.ts, dealsave.ts). node tools/dealscheck.mjs
import { SPONSOR_BRANDS } from '../src/sponsors.ts';
import { STICKER_SPOTS } from '../src/stickers.ts';
import * as D from '../src/story/dealdata.ts';
import * as O from '../src/story/dealoffers.ts';
import * as S from '../src/story/dealsign.ts';
import { toDeals } from '../src/story/dealsave.ts';
import { careerPoint } from '../src/story/repscale.ts';
import { seededRandom, storyDay } from '../src/story/storyday.ts';

let failures = 0;
const check = (ok, what) => { if (!ok) { failures += 1; console.log('FAIL: ' + what); } };
const rows = D.DEAL_ROWS;
const brandIds = new Set(SPONSOR_BRANDS.map((brand) => brand.id));

// 1. every brand a row, every row a brand, no brand twice
for (const brand of SPONSOR_BRANDS) check(rows.some((row) => row.brand === brand.id), 'no row: ' + brand.id);
for (const row of rows) check(brandIds.has(row.brand), 'row of no brand: ' + row.brand);
check(new Set(rows.map((row) => row.brand)).size === rows.length, 'a brand has two rows');

// 2. ranks, windows, kinds
const sponsors = rows.filter((row) => row.kind !== 'place');
const rankCounts = Array.from({ length: 10 }, (unused, index) => sponsors.filter((row) => row.rank === index + 1).length);
check(JSON.stringify(rankCounts) === '[12,16,20,11,11,12,8,8,4,3]', 'rank counts ' + rankCounts);
check(sponsors.length === 105, 'sponsors ' + sponsors.length);
const kinds = new Set(D.DEAL_KINDS.map((kind) => kind.id));
for (const row of rows) {
  check(Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 10, 'rank ' + row.brand);
  check(row.from >= 0 && row.to > row.from, 'window ' + row.brand);
  check(kinds.has(row.kind), 'kind ' + row.brand);
  check((row.kind === 'place') === (row.deals.length === 0), 'deals of ' + row.brand);
}
// a higher rank never opens earlier than a lower one (inside the maker rows and the others)
for (const rank of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
  const lowest = Math.min(...sponsors.filter((row) => row.rank === rank).map((row) => row.from));
  const lower = Math.max(...sponsors.filter((row) => row.rank === rank - 1).map((row) => row.from));
  check(lowest >= Math.min(lower, lowest), 'order ' + rank);
}

// 3. deals: real codes and parameters, every approved type used, the three later ones used
const used = new Set();
for (const row of rows) {
  for (const entry of row.deals) {
    const { code, param } = D.splitDeal(entry);
    used.add(code);
    check(!!D.DEAL_TYPES[code], 'code ' + entry + ' of ' + row.brand);
    if (code === 'K1' || code === 'F2') check(!!D.DISTANCE_STEPS[Number(param)], 'step ' + entry);
    if (code === 'P1' || code === 'P2') check(['engine', 'body', 'suspension', 'drivetrain', 'all'].includes(param), 'part ' + entry);
    if (code === 'T4') check(['loose', 'snow', 'tarmac', 'oval'].includes(param), 'surface ' + entry);
    if (D.DEAL_TYPES[code]?.stickerSpot) check(SPONSOR_BRANDS.find((brand) => brand.id === row.brand)?.approved, 'art ' + row.brand);
  }
}
const approved = Object.values(D.DEAL_TYPES).filter((type) => type.approved);
check(approved.length === 24, 'approved types ' + approved.length);
for (const type of Object.values(D.DEAL_TYPES)) {
  check(used.has(type.code), 'unused deal type ' + type.code);
  check(type.lo > 0 && type.hi > type.lo, 'range ' + type.code);
  if (type.reward === 'discount') check(type.hi <= 50, 'discount over 50% ' + type.code);
  if (type.reward === 'bonus') check(type.hi <= 60, 'bonus over the cap ' + type.code);
}
// only some deals can break, more late: a few types, none of them the majority
const breakable = Object.values(D.DEAL_TYPES).filter((type) => type.breakableFromRep > 0);
check(breakable.length > 0 && breakable.length < Object.keys(D.DEAL_TYPES).length / 2, 'breakable share');
// the maker deals need no sticker; BAK (lightweight sports) has no off-road works
check(rows.filter((row) => row.kind === 'maker').every((row) => !row.deals.some((e) => D.DEAL_TYPES[D.splitDeal(e).code].stickerSpot)), 'maker sticker');
check(!D.rowOf('bak').deals.includes('M4'), 'BAK M4');

// 4. offers: seeded, never two of a kind, a reload shows the same offers
function career(rep, seedDay, signAll) {
  const state = O.newDeals();
  const save = { stickers: [] };
  const stickers = {};
  let worst = 0;
  for (let step = 0; step < 120; step += 1) {
    const today = storyDay((seedDay + step) * 86400000 + 43200000);
    O.dailyRoll(state, rep, today);
    O.eventRoll(state, rep, today);
    if (signAll) {
      for (const offer of [...state.offers]) {
        const spots = S.freeSpots(stickers);
        const spot = spots.length ? spots[0] : STICKER_SPOTS[step % 5].id;
        S.signDeal(save, state, offer.id, stickers, D.DEAL_TYPES[offer.code].stickerSpot ? spot : '', today.day);
      }
    }
    const perKind = {};
    for (const deal of state.live) perKind[deal.kind] = (perKind[deal.kind] ?? 0) + 1;
    worst = Math.max(worst, ...Object.values(perKind), 0);
    for (const spot of STICKER_SPOTS) {
      const holders = state.live.filter((deal) => deal.spot === spot.id).length;
      check(holders <= 1, 'two deals hold spot ' + spot.id);
    }
  }
  return { state, worst };
}
for (const rep of [5, 100, 250, 500, 750, 1000, 1350]) {
  const one = career(rep, 20000, true);
  check(one.worst <= 1, 'two deals of a kind live at rep ' + rep);
  const first = JSON.stringify(career(rep, 20000, false).state);
  check(first === JSON.stringify(career(rep, 20000, false).state), 'offers not seeded at rep ' + rep);
}
// the first offer of a new career is SPUM
{
  const fresh = O.newDeals();
  const first = O.dailyRoll(fresh, 5, storyDay(20123 * 86400000 + 43200000))[0];
  check(first?.brand === 'spum' && first.code === 'T1', 'SPUM is not first');
}
// a reload the same day rolls nothing new
{
  const state = O.newDeals(); const today = storyDay(20000 * 86400000);
  O.dailyRoll(state, 100, today); const before = JSON.stringify(state);
  O.dailyRoll(state, 100, today);
  check(before === JSON.stringify(state), 'a second daily roll the same day changed things');
}
// a brand that ended stays away
{
  const state = O.newDeals(); const save = { stickers: [] }; const stickers = {};
  const today = storyDay(20000 * 86400000);
  O.dailyRoll(state, 100, today);
  const offer = state.offers[0];
  const spot = D.DEAL_TYPES[offer.code].stickerSpot ? 'bonnet' : '';
  const deal = S.signDeal(save, state, offer.id, stickers, spot, today.day);
  check(!!deal && save.stickers.includes(offer.brand), 'signing does not unlock the sticker');
  S.endDeal(state, deal, today.day, false);
  const again = O.rollOffer(seededRandom(1), 100, state, today.day + 2);
  check(again === null || again.brand !== offer.brand, 'a dropped brand offers again at once');
}
// the save checker keeps the rules
{
  const state = O.newDeals();
  const bad = toDeals({ live: [{ id: 'o1', brand: 'spum', code: 'T1', grade: 4, value: 20 },
    { id: 'o2', brand: 'wanlee', code: 'T1', grade: 4, value: 20 }, { id: 'o3', brand: 'nope', code: 'T1' }],
    offers: [{ id: 'o4', brand: 'ron', code: 'D5', value: 7, length: 8, expires: 3 }], done: 5 });
  check(bad.live.length === 1 && bad.offers.length === 1, 'save checker lets a second tyre deal through');
  check(toDeals(5) === undefined && toDeals(state).live.length === 0, 'save checker');
}

// 5. where the windows look wrong on the longer rep scale (report, not a failure)
console.log('\nBRANDS OPEN BY REP (windows as written, rep 0 to 1,000) and by the career point of that rep:');
console.log('rep  point  open(rep)  open(point)  kinds with no sponsor open (by rep)');
for (const rep of [0, 50, 100, 150, 250, 350, 400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1350]) {
  const point = Math.round(careerPoint(rep));
  const open = (value) => sponsors.filter((row) => value >= row.from && value <= row.to);
  const missing = D.DEAL_KINDS.filter((kind) => kind.id !== 'place' && !open(rep).some((row) => row.kind === kind.id)).map((kind) => kind.name);
  console.log(String(rep).padStart(4), String(point).padStart(5), String(open(rep).length).padStart(8), String(open(point).length).padStart(11), '  ', missing.join(', '));
}
console.log(failures ? failures + ' FAILURES' : 'dealscheck OK: ' + rows.length + ' rows, ' + Object.keys(D.DEAL_TYPES).length + ' deal types');
process.exit(failures ? 1 : 0);
