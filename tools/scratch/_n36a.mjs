import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const S = await im('src/story/streetrace.ts'), V = await im('src/story/save.ts'), P = await im('src/story/payout.ts');
const B = await im('src/story/bank.ts'), R = await im('src/story/repscale.ts');
const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
for (const rep of [5, 100, 250, 400, 534, 700, 900, 1100, 1350]) {
  const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  save.owned.push({ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: { engine: 4, body: 4, suspension: 4, drivetrain: 4, quality: 5 } });
  const st = []; for (let d = 0; d < 200; d++) st.push(...S.streetOffers(1.7e12 + d * 4.1 * 36e5, save, { hour: 14, isNight: false }));
  const w = st.map((v) => v.ladder[0]);
  console.log(rep, 'street win p10/med/p90/max', q(w, 0.1), q(w, 0.5), q(w, 0.9), q(w, 1), '| event first (10 cars)', P.payoutOf(rep, 10).ladder[0], '| winBase', Math.round(P.winBaseOf(rep)), '| loan limit', B.limitOf(rep), '| careerPoint', Math.round(R.careerPoint(rep)));
}
