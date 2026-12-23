// soundgen1.mjs - BATCH 1 of the generated sounds (tools/lib/gensounds.mjs): the materials with no
// sound (concrete, plastic, paper / straw, cloth, metal) and the car crash tiers' extra variants.
// Writes tools/sounds/listen/batch1/<name>.wav and a listening page there (index.html: every
// sound labelled, big play buttons, one at a time, works from a phone). Nothing is wired into the
// game. node tools/soundgen1.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { wavBytes, SAMPLE_RATE } from './lib/dsp.mjs';
import { makeGeneratedSounds } from './lib/gensounds.mjs';

const outDir = new URL('./sounds/listen/batch1/', import.meta.url);
mkdirSync(outDir, { recursive: true });
const sounds = makeGeneratedSounds();
const GROUPS = [
  ['Concrete (walls, blocks, buildings) - is it wanted at all?', 'concrete'],
  ['Plastic (cone, bin, crash cushion)', 'plastic'],
  ['Paper / straw (straw, cardboard, mesh, fluff)', 'paper'],
  ['Cloth (tarp, windsock)', 'cloth'],
  ['Metal hull / plate (yacht, container wall, footbridge)', 'metal'],
  ['Car crash, light: B and C (the owner\'s light one is the first)', 'crash-light'],
  ['Car crash, medium: B and C', 'crash-medium'],
  ['Car crash, heavy: B and C', 'crash-heavy'],
];
let html = '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" '
  + 'content="width=device-width,initial-scale=1"><title>Sounds batch 1</title>'
  + '<style>body{font:18px sans-serif;margin:12px}h2{font-size:16px;margin:18px 0 6px}'
  + 'button{font-size:20px;padding:14px;margin:4px;min-width:46%}</style><h1>Batch 1</h1>';
for (const [title, prefix] of GROUPS) {
  html += '<h2>' + title + '</h2>';
  for (const [name, sig] of Object.entries(sounds)) {
    if (!name.startsWith(prefix + '-')) continue;
    writeFileSync(new URL(name + '.wav', outDir), wavBytes(sig));
    html += '<button onclick="play(\'' + name + '\')">' + name + ' ('
      + (sig.length / SAMPLE_RATE).toFixed(1) + ' s)</button>';
  }
}
html += '<script>let now;function play(n){if(now)now.pause();now=new Audio(n+".wav");now.play();}'
  + '</script>';
writeFileSync(new URL('index.html', outDir), html);
console.log(Object.keys(sounds).length + ' sounds written to tools/sounds/listen/batch1/');
