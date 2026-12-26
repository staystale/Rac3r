// firstruncheck.mjs - node test of ?firstrun (story/eventladder.ts, story/highwayrun.ts): after the
// driving licence only the first highway run is open; finishing it gives 5 rep and opens what
// opened at rep 0; old saves lose nothing. node tools/firstruncheck.mjs
process.env.FIRSTRUN = '1';
process.env.STORY = '1';
process.env.STORYEVENTS = '1';
process.env.STORYMONEY = '1';
process.env.STREETRACES = '1';

const S = await import('../src/story/save.ts');
const H = await import('../src/story/highwayrun.ts');
const L = await import('../src/story/eventladder.ts');
const E = await import('../src/story/events.ts');
const A = await import('../src/story/advanced.ts');
const Q = await import('../src/story/streetrace.ts');
const { classLabel, CAR_CLASSES } = await import('../src/carclass.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const fresh = () => {
  const save = S.newSave('realish', ['driving']);
  save.owned.push({ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } });
  return save;
};
const openCount = (save) => E.EVENTS.filter((event) => !E.lockReasonOf(event, save.licences,
  L.gateRepOf(save))).length;
// (the ones the driving licence alone can enter: an ARDS event has its own licence reason first)
const lowest = E.EVENTS.filter((event) => event.rep === L.RUNG_START && event.licence === 'driving' && !event.coming);

check('the first rung is 5', L.RUNG_START === 5 && H.FIRST_RUN_REP === 5);
check('the ladder starts with the first run alone', L.LADDER[0].rep === 0
  && L.LADDER[1].rep === 5 && L.LADDER.length === 10);
check('ARDS stays 20', L.RUNG_ARDS === 20);
check('events at the first rung exist', lowest.length > 0, String(lowest.length));

const start = fresh();
check('fresh: the start rung is shut', !L.isStartOpen(start) && L.gateRepOf(start) === 0);
check('fresh: nothing at the first rung is open', lowest.every((event) =>
  E.lockReasonOf(event, start.licences, L.gateRepOf(start)) === 'REP 5'));
check('fresh: the advanced licence is locked', A.advancedLockedReason(start) === 'NEEDS REP 5');
const offers = H.offersNow(Date.now(), start);
check('fresh: only the first run is offered', offers.length === 1 && offers[0].isFirst
  && offers[0].rep === 5, JSON.stringify(offers.map((each) => [each.isFirst, each.rep])));

// a failed or quit first run changes nothing: still the first run on offer
check('a run not finished leaves the first run on offer', H.offersNow(Date.now(), start)[0].isFirst);

H.payRun(start, offers[0], 0);
check('finished: 5 rep and the run marked done', start.rep === 5 && start.done.includes(H.FIRST_RUN_ID));
check('finished: the start rung is open', L.isStartOpen(start) && lowest.every((event) =>
  !E.lockReasonOf(event, start.licences, L.gateRepOf(start))));
check('finished: the advanced licence is open', A.advancedLockedReason(start) === '');
check('finished: the next offers are the normal ones', !H.offersNow(Date.now(), start)[0].isFirst);
check('finished: ARDS still shut', E.EVENTS.filter((event) => event.rep === L.RUNG_ARDS)
  .every((event) => E.lockReasonOf(event, start.licences, L.gateRepOf(start))));

// no rep before the run opens the rest except what it gives: 4 rep is not enough
const four = fresh();
four.rep = 4;
check('4 rep, run not done: still shut', !L.isStartOpen(four) && openCount(four) === 0);

// old saves: nothing already open is ever lost
const olds = {
  'first run done, 2 rep': (save) => { save.done.push(H.FIRST_RUN_ID); save.rep = 2; },
  'more than 5 rep': (save) => { save.rep = 60; },
  'an event result': (save) => { save.events = { 'grass-1': { season: 1, places: [1] } }; },
  'a highway run done': (save) => { save.hw = { done: [3] }; },
  'a street race done': (save) => { save.street = { done: [7], paid: [7] }; },
};
for (const [name, make] of Object.entries(olds)) {
  const save = fresh();
  make(save);
  check('old save, ' + name + ': the start rung is open', L.isStartOpen(save)
    && lowest.every((event) => !E.lockReasonOf(event, save.licences, L.gateRepOf(save)))
    && A.advancedLockedReason(save) === '');
}

// the classes: a road class is open to an old save at 2 rep, shut to a fresh one
const road = CAR_CLASSES.find((each) => each.family === 'road');
const old = fresh();
old.done.push(H.FIRST_RUN_ID);
old.rep = 2;
check('classes: a road class opens for the old save, not the fresh one',
  L.isClassOpen(road, L.gateRepOf(old)) && !L.isClassOpen(road, L.gateRepOf(fresh())),
  classLabel(road) + ' ' + typeof Q);

// the bank's loans: shut until the first run has been driven, whatever its ending
const B = await import('../src/story/loanopen.ts'), K = await import('../src/story/runcosts.ts');
const first = (save) => H.offersNow(0, save).find((each) => each.isFirst);
check('loans: shut before the first run', !B.isLoanOpen(fresh()));
for (const end of ['finish', 'busted', 'crashout']) {
  const save = fresh(), version = first(save), ledger = K.newLedger();
  K.acceptRun(save, version, ledger, undefined, end);
  check('loans: open once the first run ended: ' + end, B.isLoanOpen(save), 'rep ' + save.rep);
}
for (const [name, make] of Object.entries(olds)) {
  const save = fresh();
  make(save);
  check('loans: an old save keeps them, ' + name, B.isLoanOpen(save));
}

// the police let a career off once, ever
const warned = fresh();
check('police: let off the first time only', K.takeLetOff(warned) && !K.takeLetOff(warned)
  && !K.takeLetOff(warned));

process.exit(failed ? 1 : 0);
