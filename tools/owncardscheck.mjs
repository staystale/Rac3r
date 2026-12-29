// owncardscheck.mjs - node test of ?owncards (src/story/owncards.ts, cardssave.ts): a home and the
// sponsor offers are told once each, on cards of their own, apart from the events; an old save
// opens without a flood; a card not shown stays waiting; telling an offer does not see it; the
// lists survive a save code; the switch off changes nothing. node tools/owncardscheck.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const SELF = fileURLToPath(import.meta.url);
const ON = { STORY: '1', STORYEVENTS: '1', STORYMONEY: '1', STREETRACES: '1', MORECIRCUITS: '1',
  MOREEVENTS: '1', EARLYEVENTS: '1', FIRSTRUN: '1', ARDSTEST: '1', ADVLICENCE: '1',
  MILESTONES: '1', REPGRID: '1', REPFLOOR: '1', NEWEVENTS: '1', ARDS: '1', STORYHUB: '1',
  HOMEBUY: '1', STICKERS: '1', DEALS: '1', OWNCARDS: '1' };
if (process.argv[2] === 'off') {
  const S = await import('../src/story/save.ts');
  const W = await import('../src/story/owncards.ts');
  const save = S.newSave('game', ['driving']);
  save.rep = 900;
  console.log(JSON.stringify({ lists: W.ensureCards(save), cards: 'cards' in save,
    homes: W.takeHomes(save).length, offers: W.takeOffers(save, { offers: [{ id: 'o1' }] }).length }));
  process.exit(0);
}
Object.assign(process.env, ON);
const S = await import('../src/story/save.ts');
const N = await import('../src/story/newevents.ts');
const W = await import('../src/story/owncards.ts');
const D = await import('../src/story/dealoffers.ts');
const C = await import('../src/story/savecode.ts');
const H = await import('../src/story/homes.ts');
const F = await import('../src/story/highwayrun.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const offer = (id) => ({ id, brand: 'spum', code: 'T1', param: '', grade: 1, variant: '', value: 5,
  second: 0, length: 3, expires: 99 });
const career = () => {
  const save = S.newSave('game', ['driving']);
  N.ensureLists(save);
  W.ensureCards(save);
  save.done.push(F.FIRST_RUN_ID);
  save.deals = D.newDeals();
  return save;
};
const flat = H.HOMES[1], terrace = H.HOMES[2];

// a home with events: two cards (the events without the home, then the home)
const one = career();
one.rep = flat.rep;
const taken = N.takeUnlocks(one);
const events = taken.filter((each) => each.kind === 'event');
check('a home opening with events: the events card has events, the home is a card of its own',
  taken.some((each) => each.kind === 'home') && events.length > 0
  && W.takeHomes(one).map((each) => each.id).join() === flat.id);
check('the home is told once', W.takeHomes(one).length === 0 && !N.takeUnlocks(one).length);

// a home alone (the events were told before)
const alone = career();
alone.rep = flat.rep;
N.takeUnlocks(alone);
alone.cards.homes = [];
check('a home alone: one card, no events left', N.takeUnlocks(alone).length === 0
  && W.takeHomes(alone).length === 1);

// two homes at once: one card, each told
const two = career();
two.rep = terrace.rep;
check('two homes at once: one card with both, smallest first', W.takeHomes(two).map(
  (each) => each.id).join() === flat.id + ',' + terrace.id && W.homeTitle(2).startsWith('2 NEW'));
// a home no bigger than the one owned is no news
const moved = career();
moved.home = 'terrace';
moved.rep = terrace.rep;
check('homes no bigger than the one owned are marked told and not given',
  W.takeHomes(moved).length === 0 && moved.cards.homes.includes('flat'));
check('the figures are the HOMES table\'s', flat.price > 0 && flat.deposit > 0 && flat.cars > 0
  && flat.rack > 0);

// offers
const offers = career();
offers.rep = 150;
offers.deals.offers.push(offer('o1'), offer('o2'));
const seenBefore = offers.deals.seen.join();
const told = W.takeOffers(offers, offers.deals);
check('two offers: one card, both', told.length === 2 && W.offerTitle(2) === '2 NEW SPONSOR OFFERS!'
  && W.offerTitle(1) === 'NEW SPONSOR OFFER!');
check('told once', W.takeOffers(offers, offers.deals).length === 0);
check('telling an offer does not mark it seen (the ribbon stays)',
  offers.deals.seen.join() === seenBefore);
offers.deals.offers.push(offer('o3'));
check('a later offer is told, alone', W.takeOffers(offers, offers.deals).map(
  (each) => each.id).join() === 'o3');
const low = career();
low.rep = 50;
check('below the sponsors\' rep nothing is told', W.takeOffers(low, { offers: [offer('o1')] })
  .length === 0);

// SHOW ME on the first keeps the second for later (nothing is marked until its card shows)
const later = career();
later.rep = 250;
later.deals.offers.push(offer('o1'));
const first = W.takeHomes(later);
check('the home card shown, the offers still wait', first.length === 1
  && later.cards.offers.length === 0 && W.takeOffers(later, later.deals).length === 1);

// an old save: what is there counts as told
const old = S.newSave('game', ['driving']);
N.ensureLists(old);
old.rep = 700;
N.takeUnlocks(old);
old.deals = D.newDeals();
old.deals.offers.push(offer('o1'), offer('o2'));
delete old.cards;
check('an old save: no card for the homes open nor the offers waiting',
  W.takeHomes(old).length === 0 && W.takeOffers(old, old.deals).length === 0);
old.deals.offers.push(offer('o7'));
old.rep = 800;
check('an old save: a later home and a later offer are told', W.takeHomes(old).length === 1
  && W.takeOffers(old, old.deals).length === 1);

// the list is capped, and survives a save code
const many = career();
many.rep = 150;
many.deals.offers = Array.from({ length: 60 }, (_, index) => offer('o' + index));
W.takeOffers(many, many.deals);
check('the offer list is capped', many.cards.offers.length === 40
  && many.cards.offers[39] === 'o59');
const back = C.decodeSave(C.encodeSave(one));
check('the lists survive a save code', 'save' in back && JSON.stringify(back.save.cards)
  === JSON.stringify(one.cards), JSON.stringify(back.save?.cards));
const junk = { homes: ['flat', 'x<script>', 5], offers: ['o1', '<b>', 'o2'] };
const SV = await import('../src/story/cardssave.ts');
check('a bad list is cleaned', JSON.stringify(SV.toCardsTold(junk)) === JSON.stringify({ homes: ['flat'], offers: ['o1', 'o2'] }));

// a championship under way holds the news: nothing is taken before the early return
const home = readFileSync(new URL('../src/menu/storyhome.ts', import.meta.url), 'utf8');
check('the championship hold comes before any card is taken', home.indexOf('activeSeries(save)')
  > 0 && home.indexOf('activeSeries(save)') < home.indexOf('showOwnCards(menu, way'));

// the switch off, in a child process
const off = JSON.parse(spawnSync(process.execPath, [SELF, 'off'], { encoding: 'utf8',
  env: { ...process.env, OWNCARDS: '' } }).stdout);
check('?owncards off: no lists, nothing told', !off.lists && !off.cards && !off.homes
  && !off.offers, JSON.stringify(off));

console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
