// _n36all.mjs: BEST PRIZE and POUNDS A MINUTE for each kind of race, at fixed reps, for the list's switches. Minutes:
// street race and highway run: the highway bot's target time for the length (highwayrun.ts targetOf, the pace the
// bot-run proof races also keep); an event round: story/events.ts' round length by rep (210 s early to 480 s top,
// the owner's), a series paying its first prize each round. A challenge: its race is a round of its type.
// node tools/scratch/_n36all.mjs LIST > JSON-ish lines
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const S = await im('src/story/streetrace.ts'), V = await im('src/story/save.ts'), E = await im('src/story/events.ts'), H = await im('src/story/highwayrun.ts');
const CH = await im('src/story/challenge.ts'), R = await im('src/story/repscale.ts');
const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))] ?? 0; };
const minutesOf = (km) => H.targetOf({ km, traffic: 0.3, road: 'motorway', isNight: false }) / 60;
const roundMin = (rep) => { const climbed = Math.min(1, Math.max(0, R.careerPoint(rep)) / 800); return (210 + (480 - 210) * climbed) / 60; };
const out = {};
for (const rep of [0, 150, 400, 534, 700, 900, 1100, 1350]) {
  const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  const st = [], hw = []; for (let d = 0; d < 200; d++) { const t = 1.7e12 + d * 4.1 * 36e5; st.push(...S.streetOffers(t, save, { hour: 14, isNight: false })); hw.push(...H.offersNow(t, save)); }
  const ev = E.EVENTS.filter((e) => e.rivals && e.rep <= rep).map((e) => E.eventMoney(e, rep).pay?.ladder[0] ?? 0);
  const ch = []; for (const [slug, name] of [['street', 'STREET RACES'], ['grass', 'GRASS TRACK'], ['circuit', 'CIRCUIT RACING']]) for (const def of CH.challengesOf(slug, name, 0)) if (def.openRep <= rep) ch.push(CH.moneyOfChallenge(save, def).prize);
  const stMin = st.reduce((s, v) => s + minutesOf(v.km), 0) / st.length, hwMin = hw.reduce((s, v) => s + minutesOf(v.km), 0) / hw.length;
  const row = { street: q(st.map((v) => v.ladder[0]), 0.5), streetBest: q(st.map((v) => v.ladder[0]), 1), streetMin: stMin, run: q(hw.map((v) => v.pay), 0.5), runBest: q(hw.map((v) => v.pay), 1), runMin: hwMin,
    event: q(ev, 0.5), eventBest: q(ev, 1), eventMin: roundMin(rep), challenge: q(ch, 1) };
  out[rep] = row;
}
console.log(JSON.stringify(out));
