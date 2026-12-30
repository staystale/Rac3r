// _n58cards.mjs - the YOUR GARAGE card's data (?homegarage, ?owncards): told once for a home with a
// garage, a save with no guides field is told once, a home without a garage is told nothing, the
// field survives the save's own reader. env: HOMEGARAGE=1 HOMEBUY=1 STORYHUB=1 STORY=1 CARSTLE=1
// OWNCARDS=1 STORYEVENTS=1 NEWEVENTS=1 DEALS=1   node tools/scratch/_n58cards.mjs
import { takeGuides } from '../../src/story/owncards.ts';
import { toCardsTold } from '../../src/story/cardssave.ts';

let failed = 0;
const check = (label, ok) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + label);
  if (!ok) failed++;
};
const base = (home, cards) => ({ v: 1, rep: 1700, money: 0, home, owned: [], licences: [], done: [],
  told: { rep: 1700, events: [], licences: [] }, ...(cards ? { cards } : {}) });
const fresh = base('detached', { homes: ['detached'], offers: [] });
check('a detached owner with no guides field is told the garage', takeGuides(fresh).length === 1);
check('and it is kept in the save', fresh.cards.guides?.join() === 'garage');
check('not told a second time', takeGuides(fresh).length === 0);
check('the mansion is told, the castle too', takeGuides(base('mansion', { homes: [], offers: [] }))
  .length === 1 && takeGuides(base('carstle', { homes: [], offers: [] })).length === 1);
check('the semi has no garage card', takeGuides(base('semi', { homes: [], offers: [] })).length === 0);
check('the caravan has none', takeGuides(base('caravan', { homes: [], offers: [] })).length === 0);
const read = toCardsTold({ homes: ['detached'], offers: [], guides: ['garage', 'nonsense', 3] });
check('the save reader keeps a known guide and drops the rest', read?.guides?.join() === 'garage');
check('an old cards record has no guides field', toCardsTold({ homes: [], offers: [] })?.guides
  === undefined);
const noCards = base('detached');
check('a save with no cards record at all is given one and told the garage',
  takeGuides(noCards).length === 1 && Array.isArray(noCards.cards.homes));
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
