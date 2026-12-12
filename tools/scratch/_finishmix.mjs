// (made from _cheermix.mjs) flag (3 flaps, 0.2 s apart, gainDb 5 + boost) + cheer-1 (gainDb -3.3) from 0.05 s, through a
// limiter like the game's (threshold -6 dB, ratio 12, attack 3 ms, release 120 ms). node <script> <outdir>
import { readFileSync, writeFileSync } from 'node:fs';
const out = process.argv[2];
const RATE = 44100;
function readWav(name) {
  const buf = readFileSync('assets/sound/sfx/' + name + '.wav');
  let offset = 12, fmt = null, data = null;
  while (offset < buf.length - 8) {
    const id = buf.toString('ascii', offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(offset + 10), rate: buf.readUInt32LE(offset + 12) };
    if (id === 'data') data = buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  const frames = data.length / 2 / fmt.channels, mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let ch = 0; ch < fmt.channels; ch++) sum += data.readInt16LE((i * fmt.channels + ch) * 2);
    mono[i] = sum / fmt.channels / 32768;
  }
  const step = fmt.rate / RATE, res = new Float32Array(Math.floor(frames / step));
  for (let i = 0; i < res.length; i++) {
    const at = i * step, low = Math.floor(at), share = at - low;
    res[i] = mono[low] * (1 - share) + mono[Math.min(low + 1, frames - 1)] * share;
  }
  return res;
}
// finish-same: the flag (gain 5 + 6 dB) then each cheer at its table gain -3.3 + trim + the ?jingleclear match
const TRIM = [-1.1, 0.4, 1, -0.3], MATCH = [7.3, 6.2, 8.8, 8], FILES = ['cheer-1', 'cheer-2', 'cheer-4', 'cheer-5'];
const flag = readWav('flag');
for (let v = 0; v < 4; v++) {
  const cheer = readWav(FILES[v]);
  const mix = new Float32Array(RATE * 5);
  const add = (sound, atS, db) => {
    const gain = 10 ** (db / 20), start = Math.round(atS * RATE);
    for (let i = 0; i < sound.length && start + i < mix.length; i++) mix[start + i] += sound[i] * gain;
  };
  for (const at of [0, 0.2, 0.4]) add(flag, at, 11);
  add(cheer, 0.05, -3.3 + TRIM[v] + MATCH[v]);
  let env = 0;
  const attack = Math.exp(-1 / (0.003 * RATE)), release = Math.exp(-1 / (0.12 * RATE));
  for (let i = 0; i < mix.length; i++) {
    const level = Math.abs(mix[i]);
    env = level > env ? attack * env + (1 - attack) * level : release * env + (1 - release) * level;
    const overDb = 20 * Math.log10(Math.max(env, 1e-9)) + 6;
    const cutDb = overDb > 0 ? overDb * (1 - 1 / 12) : 0;
    mix[i] *= 10 ** (-cutDb / 20);
  }
  const pcm = Buffer.alloc(44 + mix.length * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + mix.length * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(RATE, 24); pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(mix.length * 2, 40);
  for (let i = 0; i < mix.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i])) * 32767), 44 + i * 2);
  const name = `${out}/finish-flag-then-${FILES[v]}.wav`;
  writeFileSync(name, pcm);
  console.log(name);
}
