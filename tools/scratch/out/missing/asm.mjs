// asm.mjs: demo assembly: a demo = options in sequence with a clear gap; LIST.txt says what plays when. Candidate WAV files go
// in the same folder. node asm.mjs <group.json>  (group: [{id,file,title,engine?,gapS,options:[{label,source,parts:[{wav,at,gain?}]}]}])
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { setPeak, rms, R } from './util.mjs';
const OUT = process.env.OUT || '../out';
const rd = (p) => { const b = readFileSync(p); const n = (b.length - 44) >> 1; const s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
const group = JSON.parse(readFileSync(process.argv[2], 'utf8'));
mkdirSync(OUT, { recursive: true });
const base = existsSync('../base-i4-drive.wav') ? rd('../base-i4-drive.wav') : null;
const lines = [];
for (const d of group) {
  const gap = d.gapS ?? 1.5; let t = 0.6; const placed = [];
  const lens = d.options.map((o) => Math.max(...o.parts.map((p) => p.at + rd(p.wav).length / R)));
  const total = 0.6 + lens.reduce((a, l) => a + l + gap, 0);
  const mix = new Float64Array(Math.ceil(total * R) + R);
  if (d.engine && base) { // the driving engine under the whole demo (the baked inline-4 drive, repeated)
    const g = d.engineGain ?? 1; for (let i = 0; i < mix.length; i++) mix[i] += base[i % base.length] * g * (i > 0 && i % base.length < 2 ? 0 : 1);
  }
  d.options.forEach((o, k) => {
    for (const p of o.parts) { const s = rd(p.wav), at = Math.round((t + p.at) * R), g = (p.gain ?? 1) * (d.engine ? (d.level ?? 0.5) : 1); for (let i = 0; i < s.length; i++) mix[at + i] += s[i] * g; }
    placed.push(`  ${t.toFixed(1)} s  option ${k + 1}: ${o.label}  [${o.source}]`);
    t += lens[k] + gap;
  });
  let pk = 0; for (const v of mix) pk = Math.max(pk, Math.abs(v)); const y = mix.map((v) => v * (pk > 0.9 ? 0.9 / pk : 1));
  writeFileSync(`${OUT}/${d.file}`, wav16(y));
  lines.push(`${d.file}  -  ${d.title}${d.engine ? ' (over a driving engine)' : ' (on its own)'}`, ...placed, '');
  console.log(d.file, (mix.length / R).toFixed(1) + ' s');
}
appendFileSync(`${OUT}/LIST.txt`, lines.join('\n') + '\n');
