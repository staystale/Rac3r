// n25-tandem.mjs (df-tandemsim.mjs with LEVEL and NOPROFILE; the same pairs) - the tandem battle's AI pair runs in node (?driftevent, docs/specs/drift.md
// section 12): COUNT AI at difficulty DIFF, each pair (i, i+1) run twice (each leads once)
// through game/tandemsim.ts. One line a pair run, then the totals: completion, proximity, contacts.
// COUNT=8 DIFF=2 SEED=3 CAR=drift-s13 node tools/scratch/df-tandemsim.mjs
process.env.DRIFT = '1';
process.env.DRIFTEVENT = '1';
process.env.MOREDRIFT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { newPair, placePair, stepPairFor, chasePoints } = await import('../../src/game/tandemsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
L.setLevel(process.env.LEVEL || 'ebisoo'); L.clearWear();
process.env.MOREDRIFT = '1';
if (process.env.NOPROFILE === '1') { delete L.LEVEL.drift.profile; delete L.LEVEL.drift.mistakes; }
const count = Number(process.env.COUNT ?? 8), diff = Number(process.env.DIFF ?? 2);
const seed = Number(process.env.SEED ?? 3);
game.car = makeCar(process.env.CAR || 'drift-s13');
const entries = [];
for (let i = 0; i < count; i++) {
  const { car } = dealtCar(i, count, seed);
  entries.push({ car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false });
}
const tot = { runs: 0, bothFinished: 0, leadOk: 0, chaseOk: 0, mistake: 0, prox: 0, proxN: 0, contacts: 0, passes: 0,
  chasePts: 0, leadPts: 0, steps: 0 };
const t0 = performance.now();
let counter = 0;
for (let i = 0; i < count; i++) {
  const a = entries[i], b = entries[(i + 1) % count];
  for (const [lead, chase] of [[a, b], [b, a]]) {
    const pair = newPair(lead.car, lead, chase.car, chase, counter);
    counter += 2;
    placePair(pair);
    while (!stepPairFor(pair, 1e9));
    const cj = pair.cj, prox = cj.measS > 0 ? cj.proxSum / cj.measS : 1;
    tot.runs++; tot.steps += Math.round(pair.t * 120);
    if (pair.lead.run.end === 'finished') tot.leadOk++;
    if (pair.chase.run.end === 'finished' && !cj.mistaken) tot.chaseOk++;
    if (cj.mistaken) tot.mistake++;
    if (pair.lead.run.end === 'finished' && pair.chase.run.end === 'finished') tot.bothFinished++;
    tot.prox += prox; tot.proxN++; tot.contacts += cj.contacts; tot.passes += cj.passes;
    tot.chasePts += chasePoints(pair); tot.leadPts += pair.lead.run.points;
    const cs = pair.chaseSplit;
    console.log(JSON.stringify({ lead: i, chase: (i + 1) % count, leadEnd: pair.lead.run.end, leadPts: pair.lead.run.points,
      chaseEnd: pair.chase.run.end, chasePts: chasePoints(pair), prox: +prox.toFixed(2), P: cs.prox, L: cs.line, A: cs.angle, S: cs.style, D: cs.deduct,
      contacts: cj.contacts, passes: cj.passes, t: +pair.t.toFixed(1) }));
  }
}
const ms = performance.now() - t0;
console.log(JSON.stringify({ count, diff, runs: tot.runs, bothFinished: tot.bothFinished, leadFinished: tot.leadOk,
  chaseFinishedClean: tot.chaseOk, leadMistake: tot.mistake, meanProx: +(tot.prox / tot.proxN).toFixed(2),
  contacts: tot.contacts, passes: tot.passes, meanChasePts: +(tot.chasePts / tot.runs).toFixed(1),
  meanLeadPts: +(tot.leadPts / tot.runs).toFixed(1), ms: Math.round(ms), usPerStep: +(ms * 1000 / tot.steps).toFixed(1) }));
