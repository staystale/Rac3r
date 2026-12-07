// packimp3.mjs: impacts3 page (standard template, CARDS only): tree leaves long fades, new wood breaks
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const T = readFileSync('../../index.html', 'utf8'), src = JSON.parse(readFileSync('../raw/sources.json', 'utf8')), [dir, repoDir] = process.argv.slice(2);
const B = (f) => [[f, 'Play']];
const W = { 1: ['624150', 'snapped wood, a clean snap'], 2: ['569694', 'wood planks breaking (two hits)'], 3: ['873248', 'thin plywood board cracking and splintering'], 4: ['452109', 'a branch breaking: snap and crunch'], 5: ['723974', 'a wooden door breaking'], 6: ['109359', 'wood breaking: crack, snap, snap'] };
const cards = [
  { code: 'A', title: 'TREE LEAVES: full length, slow fade, quieter', what: 'impact-treeleaves-4 at its full 1.5 s from the same start, 3 dB quieter, fading out slowly and nearly silent by 88 %. The fade starts at 30 %, 40 % or 50 % of the length.', ask: 'Which fade?', options: [['fade from 30 %', B('impact-treeleaves-4-fade30.wav')], ['fade from 40 %', B('impact-treeleaves-4-fade40.wav')], ['fade from 50 %', B('impact-treeleaves-4-fade50.wav')]] },
  { code: 'B', title: 'WOOD: clean breaks and snaps (no vehicles)', what: 'Close recordings of wood breaking, with no engines in them. Peak -3 dBFS like the crash layers. Today\'s wood-2 and wood-4 are at the end for comparison.', ask: 'Which are better than today\'s?', options: [...Object.entries(W).map(([n, [, d]]) => [`${n}: ${d}`, B(`impact-wood-new-${n}.wav`)]), ['today wood-2', B('ref-wood-2.wav')], ['today wood-4', B('ref-wood-4.wav')]] },
];
const s = T.indexOf('const CARDS = ['), e = T.indexOf('\n];', s) + 3, page = T.slice(0, s) + 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';' + T.slice(e);
let list = 'IMPACTS 3 (worker/i-impacts). impact-treeleaves-4-fade30/40/50.wav = impact-treeleaves-4 (399246 shaking a small tree, CC0) at full length, x0.708 (-3 dB), cosine fade from 30/40/50 % to silence at 88 %.\nWood breaks (Freesound previews, default client header; all CC0, no credit needed), peak -3 dBFS:\n';
for (const [n, [id]] of Object.entries(W)) { const r = src[id]; list += `impact-wood-new-${n}.wav  <- ${r.title} by ${r.author}, ${r.licence}, ${r.page}\n`; }
for (const d of [dir, repoDir]) { mkdirSync(d, { recursive: true }); for (const f of readdirSync('../imp3')) copyFileSync(`../imp3/${f}`, `${d}/${f}`);
  copyFileSync('../../impacts2/ref-wood-2.wav', `${d}/ref-wood-2.wav`); copyFileSync('../../impacts2/ref-wood-4.wav', `${d}/ref-wood-4.wav`); writeFileSync(`${d}/index.html`, page); writeFileSync(`${d}/LIST.txt`, list); }
