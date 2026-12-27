// ticketcheck.mjs - node test of ?ticketlog (story/tickets.ts and its way in: story/storyrun.ts
// noteStoryFine, story/runcosts.ts acceptRun): cameras and busts are kept at ACCEPT, newest first,
// the last 10; a run started over or not accepted leaves none; the save code carries them and an
// old save loads; every offence the police know has words; a busted run has no place and its REP
// line is what was really lost. node tools/ticketcheck.mjs
import { readFileSync } from 'node:fs';

for (const name of ['TICKETLOG', 'STORY', 'STORYMONEY', 'STORYCOSTS']) process.env[name] ??= '1';
const S = { ...await import('../src/story/save.ts'), ...await import('../src/story/savecode.ts') };
const T = await import('../src/story/tickets.ts');
const Run = await import('../src/story/storyrun.ts');
const Heat = await import('../src/ai/policeHeat.ts');
const Flow = await import('../src/ai/hwFlow.ts');
const { setSave, storyStore } = await import('../src/story/store.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const version = { isFirst: false, key: 7, expires: 0, name: 'THE MILK RUN', mood: '',
  finishCode: 'km5', km: 5, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5,
  isNight: false, hour: 11, style: '', pay: 100, rep: 5 };
const start = (rep = 20, money = 90000) => {
  const save = S.newSave('realish', ['driving']);
  save.rep = rep;
  save.money = money;
  save.owned.push({ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } });
  setSave(save);
  Run.beginStoryRun({ carUid: 'c1', version });
  return storyStore().save;
};
const camera = (mph) => Run.noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA ' + mph + ' MPH',
  amount: 100 + (mph - 70) * 10, mph });
const bust = (stars, why) => {
  Run.noteStoryFine({ kind: 'bust', what: 'BUSTED ' + stars + ' STARS', amount: 500 * stars, stars,
    why });
  Run.endStoryRunAs('busted', {});
};
const titles = () => (storyStore().save.tickets ?? []).map((each) => T.ticketTitle(T.readTicket(each)));

start();
camera(112);
bust(3, ['speeding', 'crash', 'pileup']);
check('nothing is kept before ACCEPT', !storyStore().save.tickets);
Run.acceptStoryRun();
check('a camera and a bust are kept at ACCEPT, newest first',
  titles().join() === 'BUSTED 3 STARS,SPEED CAMERA 112 MPH', titles().join());
const kept = T.readTicket(storyStore().save.tickets?.[0] ?? '');
check('the bust says why, where and how much', !!kept && T.ticketReasons(kept)
  === 'SPEEDING, HIT A CAR, CAUSED A PILE-UP' && kept.run === 'THE MILK RUN' && kept.fine === 1500);
Run.acceptStoryRun();
check('ACCEPT twice keeps them once', titles().length === 2);

start();
camera(80);
Run.noteStoryRestart();
Run.endStoryRunAs('finish', {});
Run.acceptStoryRun();
check('a run started over: no charge, no ticket', !storyStore().save.tickets);
start();
camera(80);
Run.endStoryRun();
check('a run left: no ticket', !storyStore().save.tickets);
check('no Story run (Test): no ticket', camera(90) === false && !storyStore().save.tickets);
start(20, 0);
camera(90);
Run.endStoryRunAs('crashout', {});
Run.acceptStoryRun();
check('a fine owed on the car is a ticket too', titles().join() === 'SPEED CAMERA 90 MPH'
  && storyStore().save.owned[0].owed === 300);

const full = start();
for (let mph = 71; mph <= 84; mph++) camera(mph);
Run.endStoryRunAs('finish', {});
Run.acceptStoryRun();
check('14 in one run: the last 10, newest first', titles().length === 10
  && titles()[0] === 'SPEED CAMERA 84 MPH' && titles()[9] === 'SPEED CAMERA 75 MPH');
Run.beginStoryRun({ carUid: 'c1', version });
bust(1, ['lane']);
Run.acceptStoryRun();
check('one more: the oldest goes', titles().length === 10 && titles()[0] === 'BUSTED 1 STAR'
  && titles()[9] === 'SPEED CAMERA 76 MPH');

const longest = { ...full, tickets: Array.from({ length: 10 }, () => T.packTicket({ kind: 'bust',
  figure: 3, fine: 2000, day: 1200, why: ['speeding', 'crash', 'pileup'],
  run: 'BANK HOLIDAY CRAWL' })) };
const { tickets: unused, ...without } = longest;
void unused;
const before = S.encodeSave(without).length, after = S.encodeSave(longest).length;
const back = S.decodeSave(S.encodeSave(longest));
check('the save code carries 10 tickets', 'save' in back
  && back.save.tickets.join() === longest.tickets.join(),
'code ' + before + ' characters without, ' + after + ' with 10 (most allowed ' + S.CODE_MAX + ')');
const old = S.decodeSave(S.encodeSave(S.newSave('game')));
check('a save without the field loads, with none', 'save' in old && !('tickets' in old.save));
const forged = S.sanitise({ ...S.newSave('game'), tickets: ['c80.200.3..<b>X</b>', 7, null,
  'x1.1.1..A', ...Array(15).fill('c80.200.3..THE STAG DO')] });
check('a forged list: junk and markup dropped, 10 at most', forged.tickets.length === 10
  && forged.tickets.every((each) => each === 'c80.200.3..THE STAG DO'));

const source = readFileSync(new URL('../src/ai/policeHeat.ts', import.meta.url), 'utf8');
const kinds = [...source.matchAll(/(?:heatAtLeast|raiseHeat)\(heat,[^;]*?'([a-z]+)'\)/g)]
  .map((each) => each[1]);
check('every offence the police know has words', kinds.length >= 7
  && kinds.every((each) => T.OFFENCES[each]), kinds.join(' '));
const letters = Object.values(T.OFFENCES).map((each) => each.letter);
check('no two offences share a letter', new Set(letters).size === letters.length);
const heat = Heat.createHeat();
heat.offences.push('speeding');
Heat.clearHeat(heat);
heat.offences.push('lane', 'crash', 'crash');
check('only this chase\'s offences, each once', Heat.offencesOf(heat).join() === 'lane,crash');

for (const [rep, lost] of [[0, 0], [2, -2], [20, -10]]) {
  start(rep);
  bust(3, ['speeding']);
  const shown = Run.storySettlement().rep;
  Run.acceptStoryRun();
  check('busted at 3 stars with ' + rep + ' rep: the line says ' + lost, shown === lost
    && storyStore().save.rep === rep + lost, 'said ' + shown + ', rep now ' + storyStore().save.rep);
}
const car = (road) => ({ _hwf: { s: road }, num: 1, spec: { paint: '' }, dmgBill: 0 });
const ended = (why) => {
  const flow = { t: 60, flags: [], entries: [] };
  Flow.endRace({ flow, sRef: 0, entries: [{ car: car(900), player: true },
    { car: car(500), player: false }] }, why);
  return flow;
};
check('a busted run has no place, any other end still has', ended('busted').results.every(
  (row) => row.pos === 0) && !ended('busted').myPlace && ended('time').myPlace === 1
  && ended('time').results.map((row) => row.pos).join() === '1,2');
console.log(failed ? 'FAILED ' + failed : 'ALL OK');
process.exit(failed ? 1 : 0);
