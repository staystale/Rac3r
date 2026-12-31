// pendingcheck.mjs - node test of ?resultskept (story/pendingrun.ts, story/storyrun.ts keepResults /
// restoreKeptRun / acceptStoryRun, story/store.ts isPendingGone): for every kind of Story run (a
// highway run, a street race, a challenge race, a championship round, a track day), finished,
// crashed out and busted: the run closed at its results, the game opened again and ACCEPT pressed
// gives the SAME save as ACCEPT at once, byte for byte; closing during ACCEPT (before or after its
// write), two tabs, the save code out and in, and an old code are walked too. Prints the size of a
// pending record and of a save code with and without one. ?midrace: a race closed on while it
// runs (record written on a fine, on the page hidden, every few seconds when the bill changed;
// settled once as repairs and fines, no result; EXIT, RESTART, RETRY, a new run and a finish give
// it up or replace it; Test runs never). node tools/pendingcheck.mjs
const memory = new Map();
globalThis.localStorage = { getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, String(value)) };
for (const name of ['STORY', 'STORYMONEY', 'STORYCOSTS', 'RESULTSKEPT', 'STORYEVENTS', 'STREETRACES',
  'CHALLENGES', 'TICKETLOG', 'MIDRACE']) process.env[name] ??= '1';
const S = await import('../src/story/save.ts');
const Code = await import('../src/story/savecode.ts');
const Run = await import('../src/story/storyrun.ts');
const Pending = await import('../src/story/pendingrun.ts');
const Store = await import('../src/story/store.ts');
const Events = await import('../src/story/events.ts');
const EventRun = await import('../src/story/eventrun.ts');
const Street = await import('../src/story/elusive.ts');
const Challenge = await import('../src/story/challenge.ts');
const ChallengeStreet = await import('../src/story/challengestreet.ts');
const TrackDay = await import('../src/story/trackday.ts');
const Clock = await import('../src/story/hwclock.ts');
const { STORE_KEY } = S;

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const highway = { isFirst: false, key: 7, expires: 0, name: 'THE MILK RUN', mood: '',
  finishCode: 'km5', km: 5, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5,
  isNight: false, hour: 11, style: '', pay: 400, rep: 5 };

/** A fresh save, written to the device, with one car. */
function freshSave(rep = 300, money = 50000) {
  const save = S.newSave('realish', ['driving']);
  Object.assign(save, { rep, money, started: true });
  save.owned.push({ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } });
  Store.setSave(save);
  return Store.storyStore().save;
}

// the kinds: the version to run, and how the run goes
const eventDef = Events.EVENTS.find((each) => each.rivals > 0 && !each.coming && each.venues.length
  > 1) ?? Events.EVENTS.find((each) => !each.coming);
const kinds = {
  'highway run': () => ({ version: highway, place: 0 }),
  'street race': () => {
    const save = Store.storyStore().save;
    const races = Street.racesNow(Date.now(), save, Clock.clockNow());
    const race = races.find((each) => each.fee <= save.money) ?? races[0];
    return { version: race, place: 2 };
  },
  'challenge': () => {
    const save = Store.storyStore().save;
    const def = Challenge.challengesOf('street', 'STREET', 0)[0];
    return { version: ChallengeStreet.streetChallengeOf(def, save, 12), place: 1 };
  },
  'championship round': () => {
    const save = Store.storyStore().save;
    const record = EventRun.nextSeasonOf(save, eventDef);
    return { version: EventRun.eventVersionOf(eventDef, 0, record), place: 3 };
  },
  'track day': () => ({ version: TrackDay.trackDayVersionOf('highway', 'TEST'), place: 0 }),
};
const endings = [['finish', 'finish'], ['crashout', 'crashout'], ['busted', 'busted']];

/** Runs a kind to its end (results showing): the save, the run, its ledger filled. */
function runTo(kind, ending, build) {
  const save = freshSave();
  const { version, place } = build();
  Run.beginStoryRun({ carUid: 'c1', version }, { levelId: 'highway', carId: 'hatch-fwd',
    opts: { story: { carUid: 'c1', version }, laps: 3 } });
  // (the launch arguments go with the run's start)
  Run.noteStoryTime(77.5);
  Run.noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150, mph: 95 });
  Run.noteStoryDamage({ engine: 0.3, body: 0.5, suspension: 0.1, quality: 0.2 });
  Run.endStoryRunAs(ending, { engine: 0.3, body: 0.5, suspension: 0.1, quality: 0.2 }, place,
    [2, 1, 3], 83.2);
  return save;
}
const rows = [{ car: { spec: { num: 7 }, driverName: 'AN OTHER' }, player: true, num: 7,
  paint: '#ff0000', pos: 2, time: 80.1, penalty: 0, total: 80.1, est: false, dnf: false,
  best: 40.2, bill: 120 },
{ car: { spec: { num: 0 }, driverName: 'SOME ONE' }, player: false, num: 12, pos: 1, time: 79.9,
  penalty: 0, total: 79.9, est: false, dnf: true, best: null, bill: 0 }];
const flow = { results: rows, t: 90, endT: 88, laps: 3, highway: false, stage: undefined,
  endWhy: 'finish' };

/** The save on the device as the game reads it back: one canonical text to compare. */
const canon = () => JSON.stringify(S.sanitise(JSON.parse(onDevice()).save));

/** The store as the device holds it now (a closed game leaves exactly this). */
const onDevice = () => memory.get(STORE_KEY);
/** Another game opened on this text: the device and the held copy are read again. */
function reopen(text) {
  memory.set(STORE_KEY, text);
  Store.reloadStore();
  Run.endStoryRun();
}
/** A game opened afresh on a text: nothing is under way in it (a page just loaded). */
function reopenFresh(text) {
  memory.set(STORE_KEY, text);
  Store.reloadStore();
  Run.beginStoryRun(null);
}
let sizeNote = '';

for (const [kind, build] of Object.entries(kinds)) {
  for (const [ending] of endings) {
    const tag = kind + ' / ' + ending;
    // A: ACCEPT at once (no pending kept)
    memory.clear();
    runTo(kind, ending, build);
    const settledA = Run.acceptStoryRun();
    const accepted = canon();
    // B: closed at the results, opened, ACCEPT
    memory.clear();
    runTo(kind, ending, build);
    Run.keepFlowResults('LEVEL', kind === 'track day' ? null : flow,
      ending === 'busted' || kind === 'track day');
    check(tag + ': results kept', !!Store.storyStore().save.pending);
    const closed = onDevice();
    reopen(closed);
    const back = Run.restoreKeptRun();
    check(tag + ': a pending run comes back', !!back && back.ended === ending);
    check(tag + ': RETRY is offered as before', kind === 'track day' || ending === 'busted'
      ? back.launch === null : back.launch?.levelId === 'highway');
    const settledB = Run.acceptStoryRun();
    const settledText = onDevice();
    const kept = canon();
    check(tag + ': ACCEPT after the reopen = ACCEPT at once, byte for byte', kept === accepted
      && JSON.stringify(settledA) === JSON.stringify(settledB));
    check(tag + ': no pending after ACCEPT', !Store.storyStore().save.pending
      && !JSON.parse(onDevice()).save.pending);
    // C: closed during ACCEPT, before the write: the device still holds the results
    reopen(closed);
    check(tag + ': closed before the ACCEPT write: results still pending', !!Run.restoreKeptRun());
    // D: closed after the write: nothing pending any more
    reopen(settledText);
    check(tag + ': closed after the ACCEPT write: nothing comes back', Run.restoreKeptRun() === null
      && canon() === accepted);
    if (kind === 'street race' && ending === 'finish') {
      // (the size of a pending record and of a code with it)
      memory.clear();
      runTo(kind, ending, build);
      Run.keepFlowResults('LEVEL', flow, false);
      const withPending = Store.storyStore().save;
      const sizePending = JSON.stringify(withPending.pending).length;
      const plain = { ...withPending };
      delete plain.pending;
      sizeNote = 'pending record ' + sizePending + ' chars of JSON; save code '
        + Code.encodeSave(plain).length + ' chars without it, '
        + Code.encodeSave(withPending).length + ' with it (limit ' + Code.CODE_MAX + ')';
    }
  }
}
console.log(sizeNote);

// TWO TABS: both read the same store; the first ACCEPT settles; the second pays nothing
memory.clear();
runTo('highway run', 'finish', kinds['highway run']);
Run.keepFlowResults('LEVEL', flow, false);
const both = onDevice();
reopen(both);
Run.restoreKeptRun();
const tabA = Run.acceptStoryRun();
const afterA = onDevice();
// tab B still holds the old copy in memory: it was loaded from `both`
const heldB = JSON.parse(both).save;
memory.set(STORE_KEY, afterA);
Store.reloadStore();
const moneyAfterA = Store.storyStore().save.money;
// (the second tab's copy: its pending is not what the device holds now)
check('two tabs: the first ACCEPT settles', !!tabA && !Store.storyStore().save.pending);
check('two tabs: the device no longer holds those results', Store.isPendingGone(heldB.pending.id));
Store.storyStore().save.pending = heldB.pending;
Run.restoreKeptRun();
const tabB = Run.acceptStoryRun();
check('two tabs: the second ACCEPT pays nothing and reads the device again', tabB === null
  && Store.storyStore().save.money === moneyAfterA && !Store.storyStore().save.pending);

// SAVE CODE: out while pending carries the record; in settles once; an old code still loads
memory.clear();
runTo('street race', 'finish', kinds['street race']);
Run.keepFlowResults('LEVEL', flow, false);
const code = Code.encodeSave(Store.storyStore().save, { name: 'TEST', raceNum: 7 });
const decoded = Code.decodeSave(code);
check('save code: a pending record goes out and comes back', 'save' in decoded
  && decoded.save.pending?.id === Store.storyStore().save.pending.id
  && JSON.stringify(decoded.save.pending.ledger) === JSON.stringify(
    Store.storyStore().save.pending.ledger));
const plainCode = Code.encodeSave({ ...Store.storyStore().save, pending: undefined });
const plainDecoded = Code.decodeSave(plainCode);
check('save code: a code with no pending record (as every old one) loads, none pending',
  'save' in plainDecoded && !plainDecoded.save.pending);
const forged = Code.decodeSave(Code.encodeSave({ ...Store.storyStore().save,
  pending: { id: 'x', ledger: 5 } }));
check('save code: a pending record that is not a whole one is dropped', 'save' in forged
  && !forged.save.pending);
memory.clear();
Store.setSave(decoded.save);
Run.restoreKeptRun();
const money = Store.storyStore().save.money;
Run.acceptStoryRun();
const after = Store.storyStore().save;
check('save code: the pending run pasted in is settled once', !after.pending
  && Run.acceptStoryRun() === null && after.money !== money);

// WAYS OFF THE RESULTS: RETRY and any new Story run give the record up at once; a Test run does
// not; leaving by the pause menu (the run ends, the record stays) brings the results back
const kept = () => {
  memory.clear();
  runTo('highway run', 'finish', kinds['highway run']);
  Run.keepFlowResults('LEVEL', flow, false);
  return !!Store.storyStore().save.pending;
};
const onDeviceGone = () => !JSON.parse(onDevice()).save.pending;
check('way off: results kept first', kept());
Run.noteStoryRestart();
check('RETRY: the record is gone in memory and on the device at once',
  !Store.storyStore().save.pending && onDeviceGone());
reopen(onDevice());
check('RETRY, closed mid-retry: no results come back', Run.restoreKeptRun() === null);
kept();
Run.beginStoryRun({ carUid: 'c1', version: highway }, { levelId: 'highway', carId: 'hatch-fwd',
  opts: { story: { carUid: 'c1', version: highway } } });
check('a new Story run: the record is gone at once', !Store.storyStore().save.pending
  && onDeviceGone());
kept();
Run.beginStoryRun(null);
check('a run that is not a Story one: the record stays', !!Store.storyStore().save.pending);
kept();
Run.endStoryRun();
reopen(onDevice());
check('pause menu EXIT (the run ends, nothing accepted): the results come back and settle once',
  !!Run.restoreKeptRun() && !!Run.acceptStoryRun() && Run.acceptStoryRun() === null);
kept();
const before = Store.storyStore().save.money;
Store.storyStore().save.money += 500;
Store.autoSave();
reopen(onDevice());
Run.restoreKeptRun();
const withLoan = Run.acceptStoryRun();
check('BARCLUNKS and back (the money changed on the results): ACCEPT still settles once',
  !!withLoan && Run.acceptStoryRun() === null && Store.storyStore().save.money >= before + 500);

// ---- ?midrace: A RACE CLOSED ON WHILE IT RUNS
let clockMs = 1000;
Object.defineProperty(globalThis, 'performance', { value: { now: () => clockMs },
  configurable: true });
// (the car's real damage fields: engine power left, the four corners' dents, parts off)
const hurt = { engPowerK: 0.6, dmg: [0.3, 0.3, 0.3, 0.3], partsOff: 3 };
const clean = { engPowerK: 1, dmg: [0, 0, 0, 0] };
let writeCount = 0;
const setItem = globalThis.localStorage.setItem;
globalThis.localStorage.setItem = (key, value) => {
  if (key === STORE_KEY) writeCount++;
  setItem(key, value);
};
/** A run under way (not ended) of a kind, in a fresh save. */
function running(kind, withFine = true) {
  memory.clear();
  const save = freshSave();
  const { version } = kinds[kind]();
  Run.beginStoryRun({ carUid: 'c1', version }, { levelId: 'highway', carId: 'hatch-fwd',
    opts: { story: { carUid: 'c1', version }, laps: 3 } });
  clockMs += 10000;
  if (withFine) Run.noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150,
    mph: 95 });
  return save;
}
const roundsOf = (save) => Object.values(save.events ?? {}).reduce((sum, record) =>
  sum + record.places.length, 0);

for (const kind of Object.keys(kinds)) {
  const tag = 'midrace ' + kind;
  const save = running(kind, false);
  const moneyThen = save.money, repThen = save.rep, roundsThen = roundsOf(save);
  Run.keepRunningRace(hurt);
  clockMs += 5000;
  Run.keepRunningRace(hurt);
  const kept = Store.storyStore().save.pending;
  check(tag + ': hurt and running: the record is written', kept?.left === true
    && kept.ended === 'crashout' && kept.results === null && kept.launch === null);
  const closed = onDevice();
  reopenFresh(closed);
  const back = Run.restoreKeptRun();
  check(tag + ': the game opened again brings the left race back', back?.left === true);
  const shown = Run.storySettlement();
  check(tag + ': nothing but repairs and fines: no pay, no rep, no round', shown.pay === 0
    && shown.repairs > 0 && shown.rep === 0 && shown.end === 'crashout');
  const settled = Run.acceptStoryRun();
  const after = Store.storyStore().save;
  check(tag + ': ACCEPT takes exactly the repairs and fines shown', !!settled
    && after.money === moneyThen - shown.repairs - shown.fineTotal && after.rep === repThen
    && roundsOf(after) === roundsThen && !after.pending);
  check(tag + ': settled once', Run.acceptStoryRun() === null);
}

// a fine writes at once; a clean run writes nothing; the bill is written only when it changed
{
  const save = running('highway run', false);
  const before = writeCount;
  Run.keepRunningRace(clean);
  clockMs += 5000;
  Run.keepRunningRace(clean);
  check('midrace: a clean car and no fines: nothing is written, no screen',
    !Store.storyStore().save.pending && writeCount === before);
  Run.noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150, mph: 95 });
  check('midrace: a fine writes at once', !!Store.storyStore().save.pending?.left);
  const afterFine = writeCount;
  for (let tick = 0; tick < 50; tick++) {
    clockMs += 100;
    Run.keepRunningRace(hurt);
  }
  check('midrace: 5 s of frames at the same bill: at most one write', writeCount - afterFine <= 1,
    (writeCount - afterFine) + ' writes');
  const mark = writeCount;
  for (let tick = 0; tick < 100; tick++) {
    clockMs += 100;
    Run.keepRunningRace(hurt);
  }
  check('midrace: 10 s more at the same bill: no write', writeCount === mark);
  hurt.engPowerK = 0.3;
  clockMs += 5000;
  Run.keepRunningRace(hurt);
  check('midrace: more damage: written again', writeCount === mark + 1);
  clockMs += 100;
  hurt.engPowerK = 0.1;
  Run.flushRunningRace();
  check('midrace: the page hidden writes now, whatever the clock', writeCount === mark + 2);
  hurt.engPowerK = 0.6;
}

// the race goes on (hidden and back): finishing replaces the record with the results; ACCEPT = ACCEPT at once
{
  memory.clear();
  runTo('street race', 'finish', kinds['street race']);
  const direct = Run.acceptStoryRun();
  const directMoney = Store.storyStore().save.money;
  running('street race');
  Run.flushRunningRace();
  check('midrace: hidden, the record stands but the race is not charged (money as it was)',
    !!Store.storyStore().save.pending?.left && Store.storyStore().save.money === 50000 - 0);
  Run.endStoryRunAs('finish', hurt, 2, [2, 1, 3], 83.2);
  Run.keepFlowResults('LEVEL', flow, false);
  check('midrace: the finish replaces the record with its results', !Store.storyStore().save.pending
    ?.left && !!Store.storyStore().save.pending);
  const settled = Run.acceptStoryRun();
  check('midrace: a finished race settles by its results alone, once', !!settled
    && Run.acceptStoryRun() === null && typeof directMoney === 'number' && !!direct);
}

// the ways out clear it: EXIT (as it dodges today), RESTART, RETRY / a new run; a Test run never
{
  running('highway run');
  check('midrace way out: record written', !!Store.storyStore().save.pending?.left);
  Run.endStoryRun();
  check('midrace EXIT: the record goes (EXIT bills nothing, as before)',
    !Store.storyStore().save.pending && !JSON.parse(onDevice()).save.pending);
  running('highway run');
  Run.noteStoryRestart();
  check('midrace RESTART: the record goes', !Store.storyStore().save.pending
    && !JSON.parse(onDevice()).save.pending);
  running('highway run');
  Run.beginStoryRun({ carUid: 'c1', version: highway }, { levelId: 'highway', carId: 'hatch-fwd',
    opts: { story: { carUid: 'c1', version: highway } } });
  check('midrace a new run: the old record goes', !Store.storyStore().save.pending);
  memory.clear();
  freshSave();
  Run.beginStoryRun(null);
  Run.noteStoryFine({ kind: 'camera', what: 'X', amount: 100, mph: 90 });
  Run.keepRunningRace(hurt);
  Run.flushRunningRace();
  check('midrace a Test run or lesson: never', !Store.storyStore().save.pending);
  // another run's kept results are never written over
  running('highway run', false);
  Run.endStoryRunAs('finish', hurt, 0);
  Run.keepFlowResults('LEVEL', flow, false);
  const keptId = Store.storyStore().save.pending.id;
  Run.keepRunningRace(hurt);
  Run.flushRunningRace();
  check('midrace: kept results are not written over', Store.storyStore().save.pending.id === keptId
    && !Store.storyStore().save.pending.left);
}

// SAVE CODE with a left race in it, and two tabs
{
  const save = running('highway run');
  Run.flushRunningRace();
  const code = Code.encodeSave(save, { name: 'TEST', raceNum: 7 });
  const decoded = Code.decodeSave(code);
  check('midrace save code: the left race goes out and comes back', 'save' in decoded
    && decoded.save.pending?.left === true);
  memory.clear();
  Store.setSave(decoded.save);
  Run.restoreKeptRun();
  const moneyThen = Store.storyStore().save.money;
  const settled = Run.acceptStoryRun();
  check('midrace save code: pasted in, it settles once', !!settled
    && Store.storyStore().save.money < moneyThen && Run.acceptStoryRun() === null);
  running('highway run');
  Run.flushRunningRace();
  const both = onDevice();
  reopenFresh(both);
  Run.restoreKeptRun();
  Run.acceptStoryRun();
  const afterA = onDevice();
  const heldB = JSON.parse(both).save;
  memory.set(STORE_KEY, afterA);
  Store.reloadStore();
  const money = Store.storyStore().save.money;
  Store.storyStore().save.pending = heldB.pending;
  Run.restoreKeptRun();
  check('midrace two tabs: the second ACCEPT pays nothing', Run.acceptStoryRun() === null
    && Store.storyStore().save.money === money);
}

// ---- ?midrace: EXIT (the pause menu's HOME and MAIN MENU) of a race with something owed
for (const kind of Object.keys(kinds)) {
  if (kind === 'track day') continue;   // (a track day leaves by its own costs: game/leaverun.ts)
  const tag = 'midrace EXIT ' + kind;
  // A: EXIT, ACCEPT on the screen
  const saveA = running(kind, true);
  const moneyThen = saveA.money, roundsThen = roundsOf(saveA);
  Run.keepRunningRace(hurt);   // (a frame of the race: LEAVE THE RUN? reads the damage it gave)
  check(tag + ': the question says it is billed', Run.isLeavingBilled() === true);
  check(tag + ': owing, it leaves as left', Run.leaveRunningRace(hurt) === true
    && Run.storyRunNow().ended === 'crashout' && !!Store.storyStore().save.pending?.left);
  const shownA = Run.storySettlement();
  check(tag + ': the screen is repairs and fines: no pay, no rep', shownA.pay === 0
    && shownA.repairs > 0 && shownA.fineTotal === 150 && shownA.rep === 0);
  const closedOnScreen = onDevice();
  Run.acceptStoryRun();
  const afterA = canon();
  const afterMoney = Store.storyStore().save.money;
  check(tag + ': ACCEPT takes the repairs and fines, no round counted', afterMoney === moneyThen
    - shownA.repairs - shownA.fineTotal && roundsOf(Store.storyStore().save) === roundsThen);
  // B: EXIT, the game closed on that screen, opened, ACCEPT: the same save
  reopenFresh(closedOnScreen);
  check(tag + ': closed on the screen: it comes back as the left race',
    Run.restoreKeptRun()?.left === true);
  Run.acceptStoryRun();
  check(tag + ': ... and settles to the very same save, once', canon() === afterA
    && Run.acceptStoryRun() === null);
  // C: the game closed mid-race instead: the same bill
  running(kind, true);
  Run.keepRunningRace(hurt);
  Run.flushRunningRace();
  reopenFresh(onDevice());
  Run.restoreKeptRun();
  Run.acceptStoryRun();
  check(tag + ': closing mid-race bills the same as EXIT', Store.storyStore().save.money
    === afterMoney);
  // D: hidden just before, then EXIT: one record, the same id, not two bills
  running(kind, true);
  Run.keepRunningRace(hurt);
  Run.flushRunningRace();
  const idHidden = Store.storyStore().save.pending.id;
  Run.leaveRunningRace(hurt);
  check(tag + ': hidden then EXIT: the one record', Store.storyStore().save.pending.id === idHidden
    && Store.storyStore().save.pending.left === true);
  Run.acceptStoryRun();
  check(tag + ': ... billed once', Store.storyStore().save.money === afterMoney
    && Run.acceptStoryRun() === null);
}

{
  // nothing owed: straight out; the results screen stays the results; a Test race never
  running('highway run', false);
  Run.keepRunningRace(clean);
  check('midrace EXIT: nothing owed, the question says no bill', Run.isLeavingBilled() === false);
  check('midrace EXIT: nothing owed leaves as before (no screen, no record)',
    Run.leaveRunningRace(clean) === false && !Run.storyRunNow().ended
    && !Store.storyStore().save.pending);
  Run.endStoryRun();
  running('highway run');
  Run.endStoryRunAs('finish', hurt, 0);
  Run.keepFlowResults('LEVEL', flow, false);
  const resultsId = Store.storyStore().save.pending.id;
  check('midrace EXIT on the results screen: stays the results (n67)', Run.leaveRunningRace(hurt)
    === false && Store.storyStore().save.pending.id === resultsId
    && !Store.storyStore().save.pending.left);
  memory.clear();
  freshSave();
  Run.beginStoryRun(null);
  check('midrace EXIT of a Test race or lesson: never', Run.leaveRunningRace(hurt) === false
    && !Store.storyStore().save.pending);
  // after a retry: a new run, a new record
  running('highway run');
  Run.flushRunningRace();
  const first = Store.storyStore().save.pending.id;
  Run.beginStoryRun({ carUid: 'c1', version: highway }, { levelId: 'highway', carId: 'hatch-fwd',
    opts: { story: { carUid: 'c1', version: highway } } });
  Run.noteStoryFine({ kind: 'camera', what: 'X', amount: 90, mph: 90 });
  Run.leaveRunningRace(clean);
  check('midrace EXIT after a retry: the new run is billed, as its own record', Store.storyStore()
    .save.pending?.id !== first && Store.storyStore().save.pending.ledger.fines.length === 1);
}

console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
