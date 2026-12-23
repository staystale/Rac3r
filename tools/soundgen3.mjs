// soundgen3.mjs - THE REDO SET (car, rail, tree, tarmac roll, mud): level-matches each new sound to
// its Now sound and writes it to tools/sounds/listen/redo/ (the APPROVED ones stay there: the
// bake, tools/lib/variantbake.mjs, reads them). Only the sounds still WAITING for the owner's
// verdict (PENDING) are made by default, and they alone go on the listening page,
// tools/sounds/listen/waiting/ (index.html, the new files and their Now sound for comparison).
// --all makes the approved ones again too (their level may then move by a dB or so).
// Nothing is wired into the game.  node tools/soundgen3.mjs [--all]
import { writeFileSync, mkdirSync } from 'node:fs';
import { wavBytes, rms, saturate, SAMPLE_RATE } from './lib/dsp.mjs';
import { makeRedo, treeNow } from './lib/gensounds3.mjs';
import { readAsset, matchLevel } from './lib/genmatch.mjs';

const outDir = new URL('./sounds/listen/redo/', import.meta.url);
const pageDir = new URL('./sounds/listen/waiting/', import.meta.url);
mkdirSync(outDir, { recursive: true });
mkdirSync(pageDir, { recursive: true });
// the sounds waiting for a verdict (name prefixes), and the box letters
const PENDING = ['mud-'];
const isPending = (name) => PENDING.some((prefix) => name.startsWith(prefix));
// the saturation drive that brings a generated hit's crest factor near a recording's
const HIT_DRIVE = 2.5;
const dbOf = (value) => 20 * Math.log10(value || 1e-9);
const peakOf = (sig) => sig.reduce((top, value) => Math.max(top, Math.abs(value)), 0);

const BOXES = [
  { code: 'A', title: 'Crash: hitting a car (redone, closer to the old one)', prefix: 'car-',
    now: ['car-2', 'crashlayers/car-2.wav'] },
  { code: 'B', title: 'Crash: scraping down a rail (more cuts of the scrape sound)', prefix: 'rail-',
    now: ['rail-a', 'crashlayers/rail-a.wav'] },
  { code: 'C', title: 'Crash: hitting a tree (leaves and breaking wood mixed)', prefix: 'tree-',
    now: ['tree-now', null] },
  { code: 'J', title: 'Driving on tarmac: the road roll', prefix: 'tarmacroll-',
    now: ['roll-1-loop', 'roadfx/roll-1-loop.wav'] },
  { code: 'K', title: 'Driving in mud: the bed (a mix of layers)', prefix: 'mud-',
    now: ['grass-1-loop', 'roadfx/grass-1-loop.wav'] },
];

const rows = [];
const sounds = Object.fromEntries(Object.entries(makeRedo())
  .filter(([name]) => process.argv.includes('--all') || isPending(name)));
const refOf = (ref) => ref === 'tree-now' ? treeNow() : readAsset(ref);
for (const [name, row] of Object.entries(sounds)) {
  const refSig = refOf(row.ref);
  const isHit = Number.isFinite(row.window);
  const source = Float64Array.from(row.signal);
  if (isHit) saturate(source, HIT_DRIVE);
  const sig = matchLevel(source, refSig, row.window);
  writeFileSync(new URL(name + '.wav', outDir), wavBytes(sig));
  sounds[name].final = sig;
  rows.push({ name, seconds: sig.length / SAMPLE_RATE, peakDb: dbOf(peakOf(sig)), rmsDb: dbOf(rms(sig)),
    refRmsDb: dbOf(rms(refSig)), refPeakDb: dbOf(peakOf(refSig)) });
}
const cards = BOXES.filter((box) => PENDING.includes(box.prefix)).map((box) => {
  const nowFile = 'Now-' + box.now[0] + '.wav';
  const nowSig = box.now[1] ? readAsset(box.now[1]) : treeNow();
  writeFileSync(new URL(nowFile, pageDir), wavBytes(box.now[1] ? nowSig
    : nowSig.map((v) => v * 0.9 / peakOf(nowSig))));
  for (const row of rows.filter((one) => one.name.startsWith(box.prefix))) {
    writeFileSync(new URL(row.name + '.wav', pageDir), wavBytes(sounds[row.name].final));
  }
  const options = [['Now', [[nowFile, 'Play']]],
    ...rows.filter((row) => row.name.startsWith(box.prefix)).map((row) => [
      'New ' + row.name.slice(row.name.lastIndexOf('-') + 1), [[row.name + '.wav', 'Play']]])];
  return { code: box.code, title: box.title, what: '"Now" is the sound in the game today.',
    ask: 'Keep which new ones? (e.g. "' + box.code + ' keep B", "' + box.code + ' none")', options };
});
const page = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" '
  + 'content="width=device-width,initial-scale=1"><title>Sounds to test: redo</title><style>'
  + 'body{font-family:system-ui,sans-serif;background:#17141a;color:#eee;margin:14px;max-width:760px}'
  + 'h1{font-size:21px;color:#ff7a1a}.card{border:2px solid #3a2a40;border-radius:10px;padding:12px;'
  + 'margin:0 0 16px;background:#1e1a22}.code{display:inline-block;background:#ff7a1a;color:#17141a;'
  + 'font-weight:800;border-radius:6px;padding:2px 8px;margin-right:6px}.title{font-size:18px;'
  + 'font-weight:700}.what,.ask{font-size:14px;margin:6px 0;color:#ccc}.opt{display:flex;'
  + 'align-items:center;gap:8px;margin:8px 0}.opt b{min-width:54px}button{font-size:15px;'
  + 'padding:12px 14px;border-radius:8px;border:2px solid #6b3a1f;background:#2a2230;color:#eee}'
  + 'button.on{border-color:#ff7a1a}#bar{position:sticky;bottom:0;background:#17141a;padding:8px 0}'
  + '</style></head><body><h1>Sounds to test: the redo set</h1><div id="list"></div><div id="bar">'
  + '<button id="stop">STOP</button> <span id="status">tap a sound</span></div><script>const CARDS = '
  + JSON.stringify(cards) + ';\nconst list = document.getElementById("list");'
  + 'const status = document.getElementById("status");let current = null, lit = null;'
  + 'function stop() { if (current) { current.pause(); current = null; } if (lit) lit.className = ""; }'
  + 'document.getElementById("stop").onclick = stop;'
  + 'for (const card of CARDS) { const box = document.createElement("div"); box.className = "card";'
  + 'box.innerHTML = "<span class=code>" + card.code + "</span><span class=title>" + card.title'
  + ' + "</span><div class=what>" + card.what + "</div><div class=ask>" + card.ask + "</div>";'
  + 'for (const [name, files] of card.options) { const row = document.createElement("div");'
  + 'row.className = "opt"; row.innerHTML = "<b>" + name + "</b>";'
  + 'for (const [file, label] of files) { const button = document.createElement("button");'
  + 'button.textContent = label; button.onclick = () => { stop(); current = new Audio(file);'
  + 'lit = button; button.className = "on"; current.onended = stop; current.play();'
  + 'status.textContent = "playing " + card.code + " " + name; }; row.appendChild(button); }'
  + 'box.appendChild(row); } list.appendChild(box); }</script></body></html>';
writeFileSync(new URL('index.html', pageDir), page);
for (const row of rows) {
  console.log(row.name.padEnd(14), row.seconds.toFixed(2) + 's', 'peak', row.peakDb.toFixed(1),
    'rms', row.rmsDb.toFixed(1), '(Now rms', row.refRmsDb.toFixed(1) + ', peak '
    + row.refPeakDb.toFixed(1) + ')');
}
