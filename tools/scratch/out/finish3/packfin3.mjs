// packfin3.mjs: finish page 3 from the STANDARD template (only CARDS filled)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
const T = readFileSync('../../index.html', 'utf8'), dirs = process.argv.slice(2);
const F = (file, label = 'Play') => [[file, label]];
const cards = [
 { code: 'A', title: 'MID (4th to 10th): the near miss', what: 'It rises like 3rd place, then turns and falls like 11th and below, with no gap: it almost gets there and falls short. The three differ in where it turns and how long the fall is.', ask: 'Which one?',
   options: [['1: early turn, short fall', F('d42-finish-mid-1.wav')], ['2: middle turn, medium fall', F('d42-finish-mid-2.wav')], ['3: late turn, long fall (with the punch)', F('d42-finish-mid-3.wav')]] },
 { code: 'B', title: 'LAST: the sad sound into the arcade death', what: 'Last 3 (the drooping notes and bass drop) overlaps straight into low 2 (the punch and fall), one progressing sound. The three differ in how much they overlap: 0.2, 0.3, 0.4 s.', ask: 'Which one?',
   options: [['1: overlap 0.2 s', F('d42-finish-last-1.wav')], ['2: overlap 0.3 s', F('d42-finish-last-2.wav')], ['3: overlap 0.4 s', F('d42-finish-last-3.wav')]] },
 { code: 'C', title: 'The full set so far (your picks)', what: 'The four you picked, for hearing the whole scale: 1st, 2nd, 3rd, then 11th and below.', ask: 'Anything to change?',
   options: [['1st', F('d41-finish-1st-3.wav')], ['2nd', F('d41-finish-2nd-3.wav')], ['3rd', F('d41-finish-3rd-1.wav')], ['11th and below', F('d41-finish-low-1.wav')]] },
  { code: 'D', title: 'FINAL SET (your picks)', what: 'The six picks: 1st, 2nd, 3rd, 4th to 10th (the long rise of 3 blended into the short fall of 1), 11th and below, and LAST (the sad sound alone, no second death sound).', ask: 'Anything to change?',
   options: [['1st', F('d41-finish-1st-3.wav')], ['2nd', F('d41-finish-2nd-3.wav')], ['3rd', F('d41-finish-3rd-1.wav')], ['4th to 10th', F('d44-finish-mid.wav')], ['11th and below', F('d41-finish-low-1.wav')], ['LAST', F('d41-finish-last-3.wav')]] },
  { code: 'E', title: 'MID: two blend lengths', what: 'The long rise of 3 into the short fall of 1, blended over 100 ms (the one in the set above) or 150 ms.', ask: 'Which blend?',
   options: [['blend 100 ms', F('d44-finish-mid.wav')], ['blend 150 ms', F('d44-finish-mid-long.wav')]] },
];
const s = T.indexOf('const CARDS = ['), e = T.indexOf('\n];', s) + 3, page = T.slice(0, s) + 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';' + T.slice(e);
for (const d of dirs) { mkdirSync(d, { recursive: true });
  for (const n of [1, 2, 3]) { copyFileSync(`../fin3/d42-finish-mid-${n}.wav`, `${d}/d42-finish-mid-${n}.wav`); copyFileSync(`../fin3/d42-finish-last-${n}.wav`, `${d}/d42-finish-last-${n}.wav`); }
  for (const f of ['d44-finish-mid', 'd44-finish-mid-long']) copyFileSync(`../fin3/${f}.wav`, `${d}/${f}.wav`);
  copyFileSync('../fin2/d41-finish-last-3.wav', `${d}/d41-finish-last-3.wav`);
  for (const f of ['d41-finish-1st-3', 'd41-finish-2nd-3', 'd41-finish-3rd-1', 'd41-finish-low-1']) copyFileSync(`../fin2/${f}.wav`, `${d}/${f}.wav`);
  writeFileSync(`${d}/index.html`, page);
  writeFileSync(`${d}/LIST.txt`, 'FINISH v3 (worker/i-finish). d42-finish-mid-1..3 = d41 3rd-1 rising start cut over into d41 low-1 falling end (turn at 0.2/0.32/0.45 s; fall 0.55/0.75/0.9 s). d42-finish-last-1..3 = d41 last-3 overlapped into d41 low-2 by 0.2/0.3/0.4 s. Picks: 1st d41-1st-3, 2nd d41-2nd-3, 3rd d41-3rd-1, low d41-low-1. Generated, no credit needed.\n'); }
