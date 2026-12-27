// newevents.mjs - node test of ?newevents (src/story/newevents.ts, save.ts lists): an old save gets
// its lists from what it raced and what is open (no ribbons on raced events, no card for old
// unlocks); a new career starts empty; a licence, a rep step and a home each tell once; a rep lost
// and earned again tells nothing; opening a card takes the ribbon off for good, and an event with
// a result never has one; the lists survive a save code; the switch off changes nothing. Prints
// what opens at each step of a new career (the first-time flood). node tools/newevents.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ON = { STORY: '1', STORYEVENTS: '1', STORYMONEY: '1', STREETRACES: '1', MORECIRCUITS: '1',
  MOREEVENTS: '1', REPLADDER: '1', EARLYEVENTS: '1', FIRSTRUN: '1', ARDSTEST: '1', ADVLICENCE: '1',
  MILESTONES: '1', REPGRID: '1', REPFLOOR: '1', NEWEVENTS: '1', ARDS: '1' };
if (process.argv[2] === 'off') {
  const S = await import('../src/story/save.ts');
  const N = await import('../src/story/newevents.ts');
  const save = S.newSave('game');
  console.log(JSON.stringify({ fields: 'told' in save || 'opened' in save, lists: N.ensureLists(save)
    && 'told' in save,
    taken: N.takeUnlocks(save).length, fresh: N.isNewEvent(save, { id: 'trackday', coming: false }) }));
  process.exit(0);
}
Object.assign(process.env, ON);
const S = await import('../src/story/save.ts');
const N = await import('../src/story/newevents.ts');
const E = await import('../src/story/events.ts');
const L = await import('../src/story/eventladder.ts');
const C = await import('../src/story/savecode.ts');
const H = await import('../src/story/highwayrun.ts');
const R = await import('../src/story/repscale.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const kinds = (list) => list.reduce((out, each) => ({ ...out, [each.kind]: (out[each.kind] ?? 0)
  + 1 }), {});
const open = (save) => E.EVENTS.filter((each) => !each.coming && !E.lockReasonOf(each,
  save.licences, L.gateRepOf(save)));
const record = { season: 1, paid: true, dealt: 5, places: [2], pts: [8], best: [2], bonus: false,
  rv: [] };

// an old save: no lists
const old = S.newSave('game', ['driving']);
delete old.opened;
delete old.told;
old.started = true;
old.rep = 120;
old.done = ['tc5', 'hw-first'];
old.events = { 'mud-monday': record };
const raced = E.EVENTS.find((each) => each.id === 'mud-monday');
const unraced = open(old).find((each) => each.id !== 'mud-monday');
check('an old save has no lists, then raced = opened and open = told', !old.told
  && !N.isNewEvent(old, raced) && N.isNewEvent(old, unraced) && !!old.told && !!old.opened);
check('an old save: no card for what was open', N.takeUnlocks(old).length === 0);

// an event with any result never has a ribbon, whatever the lists say
const odd = S.newSave('game', ['driving']);
N.ensureLists(odd);
odd.done.push(H.FIRST_RUN_ID);
odd.rep = 500;
odd.events = Object.fromEntries(open(odd).map((each) => [each.id, record]));
check('an event with a result never has the ribbon (lists empty, every open event raced)',
  open(odd).length > 10 && N.newCountOf(odd, E.EVENTS) === 0 && odd.opened.length === 0);

// a new career
const fresh = S.newSave('game');
N.ensureLists(fresh);
check('a new career, drawn first at rep 0, has empty lists', Array.isArray(fresh.opened)
  && !fresh.opened.length && fresh.told.rep === 0 && !fresh.told.licences.length);
const rows = [];
const step = (name, change) => {
  change(fresh);
  const got = N.takeUnlocks(fresh);
  rows.push([name, got.length, kinds(got)]);
  return got;
};
const test = step('DRIVING TEST PASSED', (save) => S.recordMissionPass(save, S.DRIVING_TEST_ID));
check('the driving licence tells once, as a licence', test.some((each) => each.key
  === 'licence:driving') && !N.takeUnlocks(fresh).length);
step('FIRST HIGHWAY RUN DONE (rep 5)', (save) => {
  save.done.push(H.FIRST_RUN_ID);
  save.rep = L.RUNG_START;
});
const upTo50 = step('REP 50', (save) => { save.rep = L.RUNG_EARLY; });
check('the step at 50 tells its events', upTo50.some((each) => each.kind === 'event'));
step('REP 100 (ARDS rung)', (save) => { save.rep = L.RUNG_ARDS; });
step('ARDS LICENCE EARNED (+25 rep)', (save) => {
  save.licences.push('ards');
  save.rep += 25;
});
step('ADVANCED LICENCE EARNED (+15 rep)', (save) => {
  save.licences.push('advanced');
  save.rep += 15;
});
for (const rung of L.RUNGS.slice(3)) step('REP ' + rung.rep, (save) => { save.rep = rung.rep; });

// rep lost and earned again: told once
const lost = S.newSave('game', ['driving']);
lost.rep = 0;
N.ensureLists(lost);
lost.done.push(H.FIRST_RUN_ID);
lost.rep = 120;
N.takeUnlocks(lost);
lost.rep = 30;
const down = N.takeUnlocks(lost);
lost.rep = 120;
const again = N.takeUnlocks(lost);
check('a rep lost and earned again tells nothing', !down.length && !again.length);
lost.rep = 400;
check('a higher rep than ever tells the rest', N.takeUnlocks(lost).length > 0);

// the ribbon goes when the card is opened, for good
const rib = S.newSave('game', ['driving']);
N.ensureLists(rib);
rib.done.push(H.FIRST_RUN_ID);
rib.rep = 5;
const some = open(rib)[0];
const before = N.newCountOf(rib, E.EVENTS);
check('an open event never opened has the ribbon, a locked one not', N.isNewEvent(rib, some)
  && E.EVENTS.filter((each) => !open(rib).includes(each)).every((each) => !N.isNewEvent(rib, each)),
  before + ' new');
check('opening its card takes it off for good, the count falls by one', N.markOpened(rib, some.id)
  && !N.isNewEvent(rib, some) && N.newCountOf(rib, E.EVENTS) === before - 1
  && !N.markOpened(rib, some.id));
check('an event with no suitable car still has the ribbon (the car is no part of it)',
  rib.owned.length === 0 && N.newCountOf(rib, E.EVENTS) > 0);

// the save code and the restart
const code = C.encodeSave(rib), back = C.decodeSave(code);
check('the lists survive a save code', 'save' in back && JSON.stringify(back.save.opened)
  === JSON.stringify(rib.opened) && JSON.stringify(back.save.told) === JSON.stringify(rib.told));
const restart = S.restartSave(fresh, 'game');
N.ensureLists(restart);
check('a new career after CAREER OVER: clean lists, the licences carried are not told again',
  !restart.opened.length && restart.told.rep === 0 && restart.told.licences.includes('driving')
  && !N.takeUnlocks(restart).some((each) => each.kind === 'licence'));

// the words of the card
const asEvents = (list) => list.map((each) => ({ key: 'event:' + each.id, kind: 'event',
  name: each.name }));
const some4 = asEvents(open(rib).slice(0, 4));
const one = N.wordsOfUnlocks(some4.slice(0, 1), null), many = N.wordsOfUnlocks(some4, null);
const lots = N.wordsOfUnlocks(asEvents(open(rib)), null);
check('one event: NEW EVENT!, its name, the small confetti', one.title === 'NEW EVENT!'
  && one.lines.length === 1 && one.size === 'small');
check('several: N NEW EVENTS!, names only, the middle confetti', many.title === '4 NEW EVENTS!'
  && many.lines.length === 4 && many.size === 'middle');
check('many: at most six lines, the last "+N MORE"', lots.lines.length === 6 && /^\+\d+ MORE$/.test(
  lots.lines[5]) && lots.title === open(rib).length + ' NEW EVENTS!');
const ards = { key: 'licence:ards', kind: 'licence', name: 'ARDS RACE LICENCE' };
const alone = N.wordsOfUnlocks([{ key: 'licence:advanced', kind: 'licence',
  name: 'ADVANCED LICENCE' }], null);
const withEvents = N.wordsOfUnlocks([ards, ...some4], null);
check('a licence once, by its name, with what it gives when it opened nothing', alone.title
  === 'ADVANCED LICENCE!' && alone.lines.length === 1 && /REP/.test(alone.lines[0])
  && alone.size === 'big');
check('a licence that opened events: its name, then the events\' names', withEvents.title
  === 'ARDS RACE LICENCE!' && withEvents.lines[0] === some4[0].name && withEvents.size === 'big');
const flood = N.wordsOfUnlocks([...asEvents(open(rib)), { key: 'lessons:advanced', kind: 'lessons',
  name: 'ADVANCED LESSONS' }], null);
check('events lead and the rest has its own line, no THINGS', flood.title.endsWith('NEW EVENTS!')
  && flood.lines.includes('+ ADVANCED LESSONS') && !flood.title.includes('THINGS')
  && flood.lines.length <= 6);
const both = N.wordsOfUnlocks(some4, { title: 'WELCOME TO THE NEXT STEP', lines: ['ROOKIE', 'GRID'] });
check('a step in the same moment: one card, five lines at most, its first line, the count',
  both.title === 'WELCOME TO THE NEXT STEP' && both.lines.length <= 5 && both.lines[0] === 'ROOKIE'
  && both.lines[1] === '4 NEW EVENTS' && !both.lines.includes('GRID') && both.size === 'big');
const home = N.wordsOfUnlocks([{ key: 'home:flat', kind: 'home', name: 'FLAT' }], null);
check('homes are not told yet (a constant), the words are ready', home.title === 'NEW HOME!'
  && !N.unlocksOf({ ...rib, rep: 1000 }).some((each) => each.kind === 'home'));

// the switch off, in a child process
const off = JSON.parse(spawnSync(process.execPath, [SELF, 'off'], { encoding: 'utf8',
  env: { ...process.env, NEWEVENTS: '' } }).stdout);
check('?newevents off: no fields, no lists, nothing told, no ribbon', !off.fields && !off.lists
  && !off.taken && !off.fresh, JSON.stringify(off));
check('careerPoint(50) is where it was', R.careerPoint(50) === 10);

console.log('\nWHAT OPENS AT EACH STEP OF A NEW CAREER (all unlocks, by kind):');
for (const [name, count, by] of rows) {
  console.log('  ' + name.padEnd(36) + String(count).padStart(3) + '  ' + JSON.stringify(by));
}
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
