// repfloorcheck.mjs - node test of ?repfloor (story/repfloor.ts): every way to lose rep, through the
// game's own ACCEPT; one loss stops at -9, from -9 any loss is -10 = the career over; the warnings,
// each time; a -5 and a -10 save through a reload and the save code; what reads rep below 0 gives
// what a rep of 0 gives; a new career keeps the licences and the tried mark. With REPFLOOR=0 it
// checks that rep stops at 0 as before. node tools/repfloorcheck.mjs
for (const name of ['REPFLOOR', 'TICKETLOG', 'STORY', 'STORYMONEY', 'STORYCOSTS', 'STREETRACES',
  'STORYEVENTS', 'CAREERRAMP', 'REPLADDER']) process.env[name] ??= '1';
const [S, F, R, Q, H, E, L, Homes, Suits, Bank, Grid] = await Promise.all(['save', 'repfloor',
  'runcosts', 'streetrace', 'highwayrun', 'eventrun', 'eventladder', 'homes', 'suitsevent', 'bank',
  'gridplace'].map((name) => import('../src/story/' + name + '.ts')));
const { encodeSave, decodeSave } = await import('../src/story/savecode.ts');
const { EVENTS, eventMoney, lockReasonOf } = await import('../src/story/events.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const isOn = process.env.REPFLOOR !== '0';

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const same = (one, two) => JSON.stringify(one) === JSON.stringify(two);
const NOW = 40 * H.OFFER_WINDOW_MS + 5, DAY = { hour: 12, isNight: false };
const saveAt = (rep) => {
  const save = S.newSave('realish', ['driving', 'advanced', 'ards']);
  Object.assign(save, { rep, money: 90000, tried: true, started: true, done: ['tc5', 'hw-first'] });
  S.addOwnedCar(save, 'hatch-fwd', 'good', stockLevels('hatch-fwd'));
  return save;
};

// every way to lose rep, by the game's own ACCEPT
const highway = H.offersNow(NOW, saveAt(0), DAY)[0], street = Q.streetOffers(NOW, saveAt(0), DAY)[0];
const event = EVENTS.find((each) => !each.coming && each.rivals && each.venues.length > 1
  && each.licence === 'driving');
const accept = (save, version, end, ledger = {}) => R.acceptRun(save, version,
  { ...R.newLedger(), ...ledger }, save.owned[0], end);
const bust = (stars) => (save) => accept(save, highway, 'busted', { stars });
const lastPlace = (save) => accept(save, street, 'finish', { place: street.rivals + 1 });
const gotAway = (save) => accept(save, street, 'crashout', { place: 3 });
const lastRound = (save) => {
  E.takeEventFee(save, event);
  const version = E.eventVersionOf(event, 0, E.nextSeasonOf(save, event));
  return accept(save, version, 'finish', { place: event.rivals + 1,
    rivalPlaces: Array.from({ length: event.rivals }, (unused, slot) => slot + 1) });
};
const WAYS = [['busted 1 star', bust(1), 3], ['busted 2 stars', bust(2), 6],
  ['busted 3 stars', bust(3), 10], ['street race, last', lastPlace, 1],
  ['street race, they got away', gotAway, 1], ['championship round, last', lastRound, 1]];
for (const [what, lose, cost] of WAYS) {
  for (const from of [20, 5, 0, ...(isOn ? [-5, -8, -9] : [])]) {
    const save = saveAt(from), settled = lose(save);
    const want = !isOn ? Math.max(0, from - cost) : from === -9 ? -10 : Math.max(-9, from - cost);
    const isSaid = settled.rep === want - from || (!isOn && what.startsWith('champ'));
    check(`${what}: from ${from} to ${want}, and the REP line says so`, save.rep === want && isSaid,
      `rep ${save.rep}, said ${settled.rep}`);
  }
}
for (const [what, save, version, end] of [['a highway run not finished', saveAt(5), highway,
  'crashout'], ['a championship round not finished', saveAt(5),
  E.eventVersionOf(event, 0, E.nextSeasonOf(saveAt(5), event)), 'crashout']]) {
  accept(save, version, end);
  check(what + ' costs no rep', save.rep === 5, String(save.rep));
}

const reload = (save) => {
  let text = '';
  S.writeStore({ setItem: (key, value) => { text = value; } }, { v: 1, save, backedOut: true });
  return S.readStore({ getItem: () => text }).save;
};
const coded = (save) => decodeSave(encodeSave(save)).save;

if (isOn) {
  // the warnings
  const save = saveAt(2);
  F.moveRep(save, -1);
  check('2 to 1: no warning', F.takeRepWarning(save) === null);
  F.moveRep(save, -3);
  check('a warning not shown yet survives a reload', F.takeRepWarning(reload(save)) === 'below');
  check('1 to -2: REP BELOW ZERO, once', F.takeRepWarning(save) === 'below'
    && F.takeRepWarning(save) === null);
  F.moveRep(save, -1);
  check('-2 to -3: none', F.takeRepWarning(save) === null);
  F.moveRep(save, 5);
  F.moveRep(save, -6);
  check('back up to 2, then to -4: again', F.takeRepWarning(save) === 'below');
  F.moveRep(save, -10);
  check('-4 to -9: LAST CHANCE alone', save.rep === -9 && F.takeRepWarning(save) === 'last'
    && F.takeRepWarning(save) === null);
  F.moveRep(save, 4);
  F.moveRep(save, -6);
  check('up to -5 and at -9 again: LAST CHANCE again', F.takeRepWarning(save) === 'last');
  const jump = saveAt(0);
  F.moveRep(jump, -10);
  check('0 to -9 at once: LAST CHANCE only', F.takeRepWarning(jump) === 'last'
    && F.takeRepWarning(jump) === null);
  F.moveRep(jump, -1);
  check('from -9 to -10: over, no warning', F.isCareerOver(jump) && F.takeRepWarning(jump) === null);
  F.moveRep(jump, 50);
  check('nothing lifts a career that is over', jump.rep === -10);

  // the save
  for (const rep of [-5, -10]) {
    const held = saveAt(rep), again = reload(held), pasted = coded(held);
    check(`a ${rep} save survives a reload and the save code`, again.rep === rep
      && pasted.rep === rep && same(again, pasted) && F.isCareerOver(again) === (rep === -10));
  }
  check('a forged rep is cleaned', S.sanitise({ ...saveAt(0), rep: -500 }).rep === -10
    && S.sanitise({ ...saveAt(0), rep: -0.5 }).rep === 0 && S.sanitise({ ...saveAt(0), rep: 'x' }).rep === 0);
  const ended = saveAt(-10);
  ended.card = { helmet: 2, visor: 3, day: 4 };
  ended.tickets = ['b1.300.0.c.FIRST RUN'];
  const fresh = reload(S.restartSave(reload(ended), ended.diff));
  check('START AGAIN: rep 0, start money, all three licences, the card and the tried mark kept',
    fresh.rep === 0 && fresh.money === S.START_MONEY.realish && fresh.tried && fresh.started
    && same(fresh.licences, ['driving', 'advanced', 'ards']) && same(fresh.card, ended.card));
  check('START AGAIN: no cars, tickets, trophies or loan', !fresh.owned.length && !fresh.tickets
    && !fresh.events && !fresh.diamonds && !fresh.loan);

  // what reads rep: below 0 gives what 0 gives
  let differ = 0, offers = 0;
  const low = saveAt(-5), zero = saveAt(0);
  for (let slot = 0; slot < 400; slot++) {
    const at = NOW + slot * H.OFFER_WINDOW_MS / 3;
    for (const deal of [H.offersNow, Q.streetOffers]) {
      offers++;
      if (!same(deal(at, low, DAY), deal(at, zero, DAY))) differ++;
    }
  }
  check('highway and street offers are those of rep 0', differ === 0, `${differ} of ${offers} differ`);
  const paid = Q.streetOffers(NOW, low, DAY)[0];
  Q.takeFee(low, paid);
  check('a race paid for below 0 keeps its field after a reload', Q.rampRepOf(reload(low), paid.key)
    === 0 && same(reload(low).street, low.street));
  check('starter events are open, the next home is the flat', EVENTS.filter((each) =>
    !lockReasonOf(each, low.licences, L.gateRepOf(low))).length === EVENTS.filter((each) =>
    !lockReasonOf(each, zero.licences, L.gateRepOf(zero))).length
    && same(Homes.nextHome(-5), Homes.nextHome(0)) && !lockReasonOf(EVENTS.find((each) =>
    each.rep === L.RUNG_START && !each.coming), low.licences, L.gateRepOf(low)));
  const hatch = stockLevels('hatch-fwd');
  check('adverts name the same events', same(Suits.openEventsFor('hatch-fwd', hatch, ['driving'], -5)
    .map((each) => each.id), Suits.openEventsFor('hatch-fwd', hatch, ['driving'], 0)
    .map((each) => each.id)));
  check('loans, fees, prizes, fines, start place, class locks', EVENTS.every((each) =>
    same(eventMoney(each, -5), eventMoney(each, 0))) && same(Bank.offersAt(-5), Bank.offersAt(0))
    && [1, 2, 3].every((stars) => R.bustFineAt(stars, -5) === R.bustFineAt(stars, 0))
    && [1, 2, 3].every((seed) => ['lower', 'ladder', 'street'].every((kind) =>
      Grid.startSlotByRep(kind, -5, 15, seed, 100) === Grid.startSlotByRep(kind, 0, 15, seed, 100))));
} else {
  check('a rep below 0 reads as 0', S.sanitise({ ...saveAt(0), rep: -5 }).rep === 0
    && coded({ ...saveAt(0), rep: -10 }).rep === 0);
  const save = saveAt(2);
  F.moveRep(save, -10);
  check('no warning, no end', save.rep === 0 && F.takeRepWarning(save) === null
    && !F.isCareerOver({ ...save, rep: -10 }) && same(save.done, ['tc5', 'hw-first']));
}
console.log(failed ? 'FAILED ' + failed : 'ALL OK');
process.exit(failed ? 1 : 0);
