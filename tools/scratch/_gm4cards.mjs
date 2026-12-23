// _gm4cards.mjs - a few Story highway run cards at several reps (lengths, pay). node tools/scratch/_gm4cards.mjs
import * as H from '../../src/story/highwayrun.ts';
import * as S from '../../src/story/save.ts';
import { storyDay } from '../../src/story/storyday.ts';

const noon = new Date(2026, 5, 1, 12).getTime();
for (const rep of [0, 100, 400]) {
  const save = S.newSave('game'); save.rep = rep;
  for (let day = 0; day < 4; day++) {
    const v = H.versionOf(storyDay(noon + day * 86400000), save);
    console.log(`rep ${rep}: ${v.name} · ${v.km} KM · traffic ${v.traffic} litter ${v.litter} · pays £${v.pay} · rep +${v.rep}`);
  }
}
console.log('base pay by km: ' + [1, 2, 3, 5, 8, 10, 12, 15, 20].map((km) => km + 'km £' + Math.round(H.baseOf(km))).join(', '));
