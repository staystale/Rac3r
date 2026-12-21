// storysavecheck.mjs - node test of the Story save (src/story/save.ts): the code round trip, bad
// codes, an old and a newer version, a hand-edited blocked name, the gate table, a restart, a
// broken store. node tools/storysavecheck.mjs
import * as S from '../src/story/save.ts';
import { BLOCK_WHOLE } from '../src/nameblock.ts';

let bad = 0;
const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad++; };
const forge = (obj) => {
  const text = JSON.stringify(obj);
  const payload = Buffer.from(text, 'utf8').toString('base64url');
  return `R3S1-${payload}-${S.checkOf(payload)}`;
};

const save = S.newSave('rich');
save.money = 777; save.rep = 5; save.licences = ['driving']; save.done = ['tc-1']; save.tried = true;
save.started = true;
const code = S.encodeSave(save, { name: 'Ann Racer', raceNum: 42 });
const back = S.decodeSave(code);
check('round trip save', 'save' in back && JSON.stringify(back.save) === JSON.stringify(save));
check('round trip identity', back.identity?.name === 'Ann Racer' && back.identity?.raceNum === 42);
check('code is url-safe', /^R3S1-[A-Za-z0-9_-]+-[0-9a-f]{8}$/.test(code));
check('spaces and line breaks in a paste', 'save' in S.decodeSave('  ' + code.slice(0, 20) + '\n'
  + code.slice(20) + ' '));
check('start money', S.newSave('mobile').money === 3000 && S.newSave('game').money === 2200
  && S.newSave('realish').money === 1600 && S.newSave('rich').money === 1200
  && S.newSave('real').money === 900);

const why = (text) => S.decodeSave(text).why;
check('empty', why('') === 'empty' && why('   ') === 'empty');
check('not ours', why('hello world') === 'prefix');
check('wrong chars', why('R3S1-<script>alert(1)</script>-00000000') === 'chars');
check('cut code', why(code.slice(0, -12)) === 'check');
check('one char changed', why(code.slice(0, 10) + (code[10] === 'A' ? 'B' : 'A') + code.slice(11))
  === 'check');
check('too long', why('R3S1-' + 'A'.repeat(S.CODE_MAX)) === 'long');
check('garbage payload', why('R3S1-' + 'AAAA' + '-' + S.checkOf('AAAA')) === 'json');
check('non-object', why(forge(5)) === 'shape' && why(forge(null)) === 'shape');
check('old version (v0)', why(forge({ v: 0, diff: 'game' })) === 'old');
check('no version', why(forge({ diff: 'game' })) === 'old');
check('newer version', why(forge({ v: 2, diff: 'game' })) === 'newer');
check('bad difficulty', why(forge({ v: 1, diff: 'god' })) === 'shape');
for (const junk of [undefined, null, 5, {}, [], '\u0000']) {
  let threw = false; try { S.decodeSave(junk); } catch { threw = true; }
  if (threw) { check('never throws on ' + JSON.stringify(junk), false); }
}
check('never throws on junk', true);

const wild = S.decodeSave(forge({ v: 1, diff: 'real', money: -5, rep: 1e99, licences: ['driving',
  'hacker', 7], owned: ['<img src=x>', 'ok-car', 'ok-car'], done: 'nope', tried: 'yes',
  started: true, extra: { evil: 1 }, name: 'Bob', num: 150 }));
check('clamps and filters', wild.save.money === 0 && wild.save.rep === 99999999
  && wild.save.licences.join() === 'driving' && wild.save.owned.join() === 'ok-car'
  && wild.save.done.length === 0 && wild.save.tried === false && !('extra' in wild.save));
check('race number out of range dropped', wild.identity.raceNum === undefined
  && wild.identity.name === 'Bob');
const rude = [...BLOCK_WHOLE][0];
const edited = S.decodeSave(forge({ v: 1, diff: 'game', name: rude, num: 7 }));
check('hand-edited blocked name dropped (' + (rude ? 'list word' : 'none') + ')',
  edited.identity.name === undefined && edited.identity.raceNum === 7);
check('markup name dropped', S.decodeSave(forge({ v: 1, diff: 'game', name: '<b>x</b>' }))
  .identity.name === undefined);

// the gate
const store = (savePart, backedOut = false) => ({ v: 1, save: savePart, backedOut });
const plain = S.newSave('game');
const tried = { ...S.newSave('game'), tried: true };
const licensed = { ...S.newSave('game'), licences: ['driving'] };
check('gate off: open', S.gateOf(false, store(null)) === 'open');
check('gate: never opened Story -> locked', S.gateOf(true, store(null)) === 'locked'
  && S.gateOf(true, store(plain)) === 'locked');
check('gate: backed out -> tc-only', S.gateOf(true, store(null, true)) === 'tc-only');
check('gate: tried -> tc-only', S.gateOf(true, store(tried)) === 'tc-only');
check('gate: licence -> open', S.gateOf(true, store(licensed)) === 'open'
  && S.gateOf(true, store(licensed, true)) === 'open');
check('gate: other licence only stays tc-only', S.gateOf(true, store({ ...tried,
  licences: ['ards'] })) === 'tc-only');

// restart: only licences (and tried) stay, the difficulty may change
const rich = { ...licensed, money: 50, rep: 9, owned: ['a'], done: ['x'], tried: true,
  started: true };
const restarted = S.restartSave(rich, 'real');
check('restart', restarted.diff === 'real' && restarted.money === 900 && restarted.rep === 0
  && restarted.owned.length === 0 && restarted.done.length === 0
  && restarted.licences.join() === 'driving' && restarted.tried && restarted.started);

// the store on the device
const mem = (value) => ({ getItem: () => value, setItem: () => { throw new Error('full'); } });
check('store: bad json', S.readStore(mem('{not json')).save === null);
check('store: wrong shape', S.readStore(mem('[1,2]')).save === null
  && S.readStore(mem('{"save":{"diff":"x"}}')).save === null);
check('store: no storage', S.readStore(null).save === null);
check('store: good', S.readStore(mem(JSON.stringify(store(save, true)))).save?.money === 777
  && S.readStore(mem(JSON.stringify(store(save, true)))).backedOut === true);
let threw = false; try { S.writeStore(mem(null), store(null)); } catch { threw = true; }
check('store: full storage does not throw', !threw);

// missions passed and the driving licence
const run = S.newSave('game');
check('pass tc1: done, no licence', !S.recordMissionPass(run, 'tc1') && run.done.join() === 'tc1'
  && run.licences.length === 0);
check('pass tc1 twice: listed once', !S.recordMissionPass(run, 'tc1') && run.done.length === 1);
check('pass the test: licence earned once', S.recordMissionPass(run, S.DRIVING_TEST_ID)
  && run.licences.join() === 'driving' && !S.recordMissionPass(run, S.DRIVING_TEST_ID)
  && run.licences.length === 1);
check('licence opens the gate', S.gateOf(true, { v: 1, save: run, backedOut: false }) === 'open');
check('bad id refused', !S.recordMissionPass(run, 'TC 5<') && !run.done.includes('TC 5<'));
const runBack = S.decodeSave(S.encodeSave(run));
check('done + licence round trip', 'save' in runBack
  && JSON.stringify(runBack.save) === JSON.stringify(run));

// the licence card (?licacc): made only when asked, kept, sanitised, carried by the code
const noCard = S.newSave('game');
S.recordMissionPass(noCard, S.DRIVING_TEST_ID);
check('no card without ?licacc', noCard.card === undefined && !('card' in noCard));
const carded = S.newSave('game');
S.recordMissionPass(carded, S.DRIVING_TEST_ID, 41);
check('card made with the day', carded.card?.day === 41 && carded.card.helmet === 0
  && carded.card.visor === 0);
carded.card.helmet = 5; carded.card.visor = 7;
const cardBack = S.decodeSave(S.encodeSave(carded, { name: 'PLAYER', raceNum: 7 }));
check('card round trip', 'save' in cardBack
  && JSON.stringify(cardBack.save) === JSON.stringify(carded));
const wildCard = S.decodeSave(forge({ v: 1, diff: 'game', card: { helmet: 99, visor: 1, day: 3 } }));
check('card with a bad pick dropped', wildCard.save.card === undefined);
const oddCard = S.decodeSave(forge({ v: 1, diff: 'game',
  card: { helmet: 2, visor: 3, day: -4, x: 1 } }));
check('card clamped, unknown keys dropped', JSON.stringify(oddCard.save.card)
  === JSON.stringify({ helmet: 2, visor: 3, day: 0 }));
check('restart keeps the card', JSON.stringify(S.restartSave(carded, 'real').card)
  === JSON.stringify(carded.card));

console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
