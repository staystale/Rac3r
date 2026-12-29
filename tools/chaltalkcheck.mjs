// chaltalkcheck.mjs - node test of ?chaltalk (story/challenge.ts unlockRepOf, listOrder; story/chaltalk.ts): the
// challenges spread through a type's list in the order they open, strictly rising reps, one tried or beaten stays
// open, the challenger's lines. tools/challengecheck.mjs runs it. node tools/chaltalkcheck.mjs
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync('tools/scratch/_n36q10t.txt', 'utf8').trim().split(/[&,]/)) {
  const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1';
}
globalThis.localStorage = { getItem: () => null, setItem() {} };
let failed = 0;
const check = (what, ok, detail = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : '')); if (!ok) failed++; };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const C = await im('src/story/challenge.ts'), T = await im('src/story/chaltalk.ts'), S = await im('src/story/save.ts');
const E = await im('src/story/events.ts');
const { addStageLevels } = await im('src/stagegen.ts'); addStageLevels();
const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
check('a type opening at 5 keeps today\'s steps', RANKS.map((r) => C.unlockRepOf(r, 5)).join() === '5,150,400,700,900,1100');
check('a type opening at 500: about 500, 580, 715, 880, 990, 1100',
  RANKS.map((r) => C.unlockRepOf(r, 500)).join() === '500,580,715,880,990,1100', RANKS.map((r) => C.unlockRepOf(r, 500)).join());
let rising = true, first = true;
for (const open of [5, 50, 100, 190, 350, 500, 750, 900, 1000, 1100, 1300]) {
  const reps = RANKS.map((r) => C.unlockRepOf(r, open));
  if (!reps.every((rep, i) => i === 0 || rep > reps[i - 1])) rising = false;
  if (reps[0] !== Math.max(5, open)) first = false;
}
check('every type: each next challenge strictly later (any opening rep 5..1300)', rising);
check('the first challenge opens with the type', first);
const KINDS = ['grass', 'stock', 'hill', 'rally', 'rx', 'folk', 'circuit'];
let order = true, eventsKept = true, equalEvent = true;
for (const kind of KINDS) {
  const events = E.EVENTS.filter((e) => e.kind === kind).sort((a, b) => a.rep - b.rep), opens = (e) => e.rep;
  const rows = C.listOrder(events, opens, C.challengesOf(kind, kind, Math.min(...events.map(opens))));
  const evOnly = rows.filter((r) => 'event' in r).map((r) => r.event.id).join();
  if (evOnly !== events.map((e) => e.id).join()) eventsKept = false;
  const defs = rows.filter((r) => 'def' in r).map((r) => r.def.unlockRep);
  if (defs.length !== 6 || !defs.every((d, i) => i === 0 || d > defs[i - 1])) order = false;
  rows.forEach((r, i) => { if ('def' in r) { const next = rows.slice(i + 1).find((x) => 'event' in x);
    if (next && next.event.rep < r.def.unlockRep) order = false; } else { const before = rows.slice(0, i).filter((x) => 'def' in x);
    if (before.some((x) => x.def.unlockRep >= r.event.rep)) equalEvent = false; } });
}
check('every list: events keep their own order', eventsKept);
check('every list: six challenges, rising, each placed before the first event that opens after it', order);
check('an event opening at the same rep as a challenge comes first', equalEvent);
// the kept ones
const save = S.newSave('game', ['driving']); save.rep = 5;
const def = C.challengesOf('folk', 'FOLK RACE', 500)[2];
check('no record, rep below: locked', C.stateOfChallenge(save, def) === 'locked');
save.challenges = { [def.id]: { won: false, day: 0, tries: 1 } };
check('tried (not won): stays open, whatever the rep', C.stateOfChallenge(save, def) === 'open');
save.challenges = { [def.id]: { won: true, day: 0 } };
check('beaten: stays open (a rematch)', ['beaten', 'tomorrow'].includes(C.stateOfChallenge(save, def)));
// the lines
const all = [...T.SAYS, ...T.REMATCH_SAYS];
check('every line is 40 letters or fewer (a few more allowed for the map line: 41)', all.every((s) => s.one.length <= 41 && s.many.length <= 41), all.map((s) => s.many.length).join(' '));
check('the owner\'s two first lines are first', T.SAYS[0].one.startsWith('YOU THINK YOU') && T.SAYS[1].many.endsWith('BEAT US, LOSER.'));
check('"me" for one rival and "us" for several', T.SAYS[1].one.includes('ME,') && T.SAYS[1].many.includes('US,') && T.SAYS[8].one.endsWith('ME.') && T.SAYS[8].many.endsWith('US.'));
let again = true, prev = null; const names = ['COLIN'];
for (let i = 0; i < 40; i++) { const talk = T.lineFor('chal-test-x', names, false); if (talk.text === prev) again = false; prev = talk.text; }
check('a retry never says the same line twice running (40 tries)', again);
check('the speaker is the first rival', T.lineFor('chal-test-y', ['COLIN', 'NAN'], false).name === 'COLIN');
check('several rivals: "us"', ['BLINK AND YOU\'LL MISS US.', 'WE\'LL WAIT FOR YOU AT THE FINISH.', 'WE\'VE BEATEN BETTER. IN A VAN.', 'YOU\'RE TOO SLOW TO BEAT US, LOSER.'].some((x) => { for (let i = 0; i < 60; i++) if (T.lineFor('chal-many' + i, ['A', 'B'], false).text === x) return true; return false; }));
const rem = new Set(); for (let i = 0; i < 40; i++) rem.add(T.lineFor('chal-rem' + i, ['A'], true).text);
check('a rematch has its own two lines', [...rem].sort().join('|') === 'LUCKY LAST TIME.|NOT THIS TIME, PAL.', [...rem].join('|'));
console.log(failed ? 'FAILED ' + failed : 'ALL OK'); process.exit(failed ? 1 : 0);
