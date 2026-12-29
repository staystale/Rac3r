// challengecheck.mjs - node test of the CHALLENGES (?challenges; src/story/challenge.ts,
// challengefield.ts, challengesave.ts): the table of every challenge (type, rank, rep, rivals, pay,
// rep), rivals' cars never quicker than yours and in your class, the save's field (old saves load,
// junk is dropped), a win pays once and a rematch half, a loss costs its rep. node tools/challengecheck.mjs
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const { EVENTS } = await import('../src/story/events.ts');
const { addStageLevels } = await import('../src/stagegen.ts');
addStageLevels();
const C = await import('../src/story/challenge.ts');
const F = await import('../src/story/challengefield.ts');
const S = await import('../src/story/save.ts');
const CS = await import('../src/story/challengesave.ts');
const { groundOf, paceFigure } = await import('../src/story/carpace.ts');
const { specAt } = await import('../src/seriesspec.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { classMates, racingClassOf } = await import('../src/carclass.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const TYPES = [['STREET RACES', 'street', []], ['GRASS TRACK', 'grass', 'grass'],
  ['STOCK CARS', 'stock', 'stock'], ['HILL CLIMBS', 'hill', 'hill'], ['RALLIES', 'rally', 'rally'],
  ['RALLYCROSS', 'rx', 'rx'], ['FOLK RACE', 'folk', 'folk'], ['CIRCUIT RACING', 'circuit', 'circuit']]
  .map(([name, slug, kind]) => ({ name, slug, events: kind ? EVENTS.filter((e) => e.kind === kind) : [] }));
const newSave = () => {
  const save = S.newSave('game', ['driving']);
  save.owned.push({ id: 'c1', carId: 'coarsa-c', condition: 'good',
    levels: { engine: 1, body: 1, suspension: 1, drivetrain: 1, quality: 3 } });
  save.rep = 259;
  return save;
};

console.log('type | rank | opens at rep | rivals | win at 259 / at open rep | rep');
const ids = new Set();
for (const type of TYPES) {
  const first = type.events.length ? Math.min(...type.events.map((e) => e.rep)) : 20;
  const defs = C.challengesOf(type.slug, type.name, first);
  check(type.name + ' has six, rising', defs.length === 6 && defs.every((d, i) => i === 0
    || d.openRep >= defs[i - 1].openRep));
  check(type.name + ' none before its first event', defs.every((d) => d.openRep >= first));
  for (const def of defs) {
    ids.add(def.id);
    const save = newSave(), now = C.moneyOfChallenge(save, def);
    save.rep = def.openRep;
    const at = C.moneyOfChallenge(save, def);
    console.log([type.name, def.rank, def.openRep, def.rivals, now.prize + ' / ' + at.prize, at.rep, def.names.join(' + ')].join(' | '));
  }
}
check('every id is unique and save-shaped', ids.size === 48 && [...ids].every((id) => /^chal-[a-z0-9-]{1,40}$/.test(id)));

// the rivals' cars: of the player's class, never quicker than the player's own figure
const save = newSave(), car = save.owned[0];
let worst = 0;
for (const type of TYPES.filter((t) => t.events.length)) {
  const def = C.challengesOf(type.slug, type.name, 0)[1];
  const event = C.challengeEvent(def, type.events, car);
  if (!event) { console.log('note ' + type.name + ': the Coarsa fits none of its events'); continue; }
  const field = F.challengeField(def.rank, def.rivals, car, { diff: 1, rep: 259, ground: groundOf(event), bands: event.bands, seed: C.hashOf(def.id), names: def.names, scene: 'club', yours: '#c8302c', isNumbered: true });
  const figure = paceFigure(roadIdOf(car.carId), specAt(car.carId, car.levels).kwPerTonne, groundOf(event));
  check(type.name + ' field: aims all at your figure, one dial set a rival',
    field.front.aims.every((a) => a === figure) && field.tune.kinds.length === def.rivals);
  const own = new Set(classMates(car.carId, car.levels).map(roadIdOf));
  check(type.name + ' field is one model of your class', field.front.pool.length === 1);
  check(type.name + ' field pool is of your class', field.front.pool.every((c) => own.has(roadIdOf(c))), field.front.pool.join(','));
  worst++;
}
check('some type was checked', worst > 0);

// the card refuses a car over the limits it shows: read from the card's own source, as the card needs
// a page (the class alone let any upgrade in)
const cardSource = (await import('node:fs')).readFileSync(new URL('../src/menu/challengecard.ts', import.meta.url), 'utf8');
check('the card asks the limit of the event it shows', /limitReasonOf\(eventOf\(type, def, car\)/.test(cardSource));

// the prize follows the challenge, never the player's rep
const early = newSave(), late = newSave();
late.rep = 1300;
const chalDefs = C.challengesOf('grass', 'GRASS TRACK', 0);
check('the prize does not move with the player rep', chalDefs.every((d) => C.moneyOfChallenge(early, d).prize === C.moneyOfChallenge(late, d).prize));
check('VETERAN and EXPERT pay once the field prize, the rest twice', C.CHALLENGE_TABLE.payTimes.VETERAN === 1 && C.CHALLENGE_TABLE.payTimes.EXPERT === 1 && C.CHALLENGE_TABLE.payTimes.PRO === 2);

// street wins on the real offers against the best challenge open at that rep
const Q = await import('../src/story/streetrace.ts');
console.log('rep | best street win | best open challenge');
for (const rep of [20, 100, 150, 259, 399, 400, 699, 700, 899, 900, 1099, 1100, 1300]) {
  const sv = newSave();
  sv.rep = rep;
  let best = 0;
  for (let slot = 0; slot < 600; slot++) {
    const when = 86400000 * 40 + slot * 3600000 * 1.37;
    best = Math.max(best, Q.streetVersionOf(when, slot % 3, sv, { hour: 12, isNight: false }).ladder[0]);
  }
  const open = chalDefs.filter((d) => d.openRep <= rep).map((d) => C.moneyOfChallenge(sv, d).prize);
  const top = Math.max(0, ...open);
  console.log(rep + ' | ' + best + ' | ' + top);
  // (not a failure: below rep 150 only the ROOKIE challenge is open and a long street offer pays
  // more; the owner decides, see docs/specs/challenges.md)
  console.log((best < top ? 'ok   ' : 'NOTE ') + 'rep ' + rep + ': the best street win ' + best + (best < top ? ' is under ' : ' is OVER ') + 'the best open challenge ' + top);
}

// the save: a record survives a round trip; junk and old saves are safe
const def = C.challengesOf('grass', 'GRASS TRACK', 0)[0], paySave = newSave();
const before = { money: paySave.money, rep: paySave.rep };
C.payChallenge(paySave, def, 1);
const won = C.moneyOfChallenge(newSave(), def);
check('a win pays the prize and the rep', paySave.money === before.money + won.prize && paySave.rep === before.rep + won.rep, `${paySave.money - before.money} / ${paySave.rep - before.rep}`);
check('a win is written down', paySave.challenges[def.id].won && paySave.challenges[def.id].best === 1);
const back = S.readSave ? null : null;
const parsed = CS.toChallenges(JSON.parse(JSON.stringify(paySave.challenges)));
check('the record round-trips', parsed[def.id].won === true);
check('junk is dropped', CS.toChallenges({ 'bad id': { won: true }, 'chal-x': 7, 'chal-ok': { won: 'yes', best: -4, day: 1.5 } })['chal-ok'].won === false);
check('an old save has no field', CS.toChallenges(undefined) === undefined);
const re = C.moneyOfChallenge(paySave, def);
// (the rep moved up by the win: the full prize at the rep now, from a save that never won)
const fresh = newSave();
fresh.rep = paySave.rep;
const full = C.moneyOfChallenge(fresh, def);
check('a rematch is half pay and half rep', re.isRematch && re.prize === Math.round(full.prize * 0.5 / 5) * 5 && re.rep === 15, JSON.stringify(re) + ' full ' + full.prize);
const money = paySave.money, rep = paySave.rep;
C.payChallenge(paySave, def, 3);
check('a loss costs its rep and no money', paySave.money === money && paySave.rep === rep - 3 && paySave.challenges[def.id].won, `${paySave.rep - rep}`);
// ?chaltalk: the spread through the lists and the challenger's lines (tools/chaltalkcheck.mjs, its own switches)
{
  const { spawnSync } = await import('node:child_process');
  const run = spawnSync(process.execPath, ['tools/chaltalkcheck.mjs'], { encoding: 'utf8' });
  console.log((run.status === 0 ? 'ok   ' : 'FAIL ') + 'chaltalkcheck: ' + (run.stdout.trim().split('\n').pop() ?? ''));
  if (run.status !== 0) { console.log(run.stdout); failed++; }
}
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
