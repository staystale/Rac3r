import { EVENTS, poolOf, specOf } from '../../src/story/events.ts';
import { stockLevels } from '../../src/carlevels.ts';
import { roadIdOf } from '../../src/raceversions.ts';
import { frontCountOf } from '../../src/story/frontrunners.ts';
import { payoutOf } from '../../src/story/payout.ts';
console.log('event            kind      rivals front  engine: stock avg / rest top / limit   body: stock avg / rest top / limit');
for (const e of EVENTS) { const sp = specOf(e); if (!sp) { console.log(e.id.padEnd(16), e.kind, e.rivals, '(no spec: road-car field or none)'); continue; }
  const st = poolOf(e).map((c) => stockLevels(roadIdOf(c))).filter(Boolean), avg = (k) => st.reduce((a, l) => a + l[k], 0) / st.length;
  const restAvg = (k, top) => st.reduce((a, l) => a + (l[k] + Math.max(l[k], top)) / 2, 0) / st.length;
  console.log(e.id.padEnd(16), e.kind.padEnd(9), String(e.rivals).padEnd(6), String(frontCountOf(e.rivals)).padEnd(5), `${avg('engine').toFixed(1)} / ${sp.engine.aiTop} (rest avg ${restAvg('engine', sp.engine.aiTop).toFixed(1)}) / ${sp.engine.top}     ${avg('body').toFixed(1)} / ${sp.body.aiTop} (rest avg ${restAvg('body', sp.body.aiTop).toFixed(1)}) / ${sp.body.top}`); }
for (const [rep, cars] of [[20, 11], [20, 15]]) { const p = payoutOf(rep, cars); console.log('payout rep', rep, cars, 'cars', JSON.stringify(p.ladder.slice(0, 6))); }
