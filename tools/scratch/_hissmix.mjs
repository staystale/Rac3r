// _hissmix.mjs - the owner's premix (scratch, offline): the puncture, the slow puncture, the blow-out, then 3 s of the slow
// tyre-leak loop at full air, as the game plays them (the files at 48000 Hz, the LIQUID gains, the trim's settle after the
// blast, the loop's 0.3 s fade-in), 1 s gaps. OUT=dir node tools/scratch/_hissmix.mjs  -> hisses-on.wav, hisses-off.wav
import { readFileSync, writeFileSync } from 'node:fs';
import { ROWS, play, OUT_RATE, level } from './_hissmeasure.mjs';
const dir = process.env.OUT, src = readFileSync('src/audioliquid.ts', 'utf8');
const LEVEL = Number(src.match(/HISS_LEVEL_DB = (-?[\d.]+)/)[1]);
const off = Object.fromEntries([...src.match(/HISS_MATCH_DB[^=]*= \{([^}]*)\}/s)[1].matchAll(/(\w+):\s*(-?[\d.]+)/g)].map((x) => [x[1], Number(x[2])]));
const wav = (sig) => {
  const pcm = Buffer.alloc(sig.length * 2);
  sig.forEach((v, i) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(OUT_RATE, 24); hdr.writeUInt32LE(OUT_RATE * 2, 28);
  hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([hdr, pcm]);
};
for (const [label, trimOf] of [['on', (r) => LEVEL + off[r.name]], ['off', () => -10]]) {
  const parts = [], gap = new Float64Array(OUT_RATE);
  let peak = 0;
  for (const r of ROWS) {
    let sig = play(r, trimOf(r));
    if (r.name === 'loop') {
      // 3 s of the loop (it repeats), fading in as the game's voice does (setTargetAtTime, tau 0.1 s)
      const n = 3 * OUT_RATE, tiled = new Float64Array(n);
      for (let i = 0; i < n; i++) tiled[i] = sig[i % sig.length] * (1 - Math.exp(-i / OUT_RATE / 0.1));
      sig = tiled;
    }
    for (const v of sig) peak = Math.max(peak, Math.abs(v));
    parts.push(sig, gap);
  }
  const all = new Float64Array(parts.reduce((a, p) => a + p.length, 0));
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  writeFileSync(`${dir}/hisses-${label}.wav`, wav(all));
  console.log(label, (all.length / OUT_RATE).toFixed(1), 's, peak', peak.toFixed(3), ROWS.map((r) => `${r.name} ${level(r, trimOf(r)).toFixed(1)}`).join(', '));
}
