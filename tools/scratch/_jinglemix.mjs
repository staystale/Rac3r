// _jinglemix.mjs - the finish moment from the asset files. ON (?jingleclear): the cheer and the flag
// (+6 dB) from t=0 over the podium; when the table opens (1.6 s + a 2.5 s podium) the cheer fades
// out over 0.4 s, the race bus glides to MENU_RACE_LEVEL 0.32 and the jingle plays 3 dB louder.
// OFF: the old mix (jingle at 1.6 s, cheer to the end, race at full, flag at its table gain).
// node _jinglemix.mjs <jingle> <outdir>
import { readFileSync, writeFileSync } from 'node:fs';
const [jingle = 'finish-mid', out = '.'] = process.argv.slice(2);
const dir = 'assets/sound/sfx/';
function readWav(name) {
  const buf = readFileSync(dir + name + '.wav');
  let offset = 12, fmt = null, data = null;
  while (offset < buf.length - 8) {
    const id = buf.toString('ascii', offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(offset + 10),
      rate: buf.readUInt32LE(offset + 12), bits: buf.readUInt16LE(offset + 22) };
    if (id === 'data') data = buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  if (fmt.bits !== 16) throw new Error(name + ' not 16 bit');
  const frames = data.length / 2 / fmt.channels, mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let ch = 0; ch < fmt.channels; ch++) sum += data.readInt16LE((i * fmt.channels + ch) * 2);
    mono[i] = sum / fmt.channels / 32768;
  }
  if (fmt.rate === 44100) return { rate: 44100, mono };
  const step = fmt.rate / 44100, resampled = new Float32Array(Math.floor(frames / step));
  for (let i = 0; i < resampled.length; i++) {
    const at = i * step, low = Math.floor(at), share = at - low;
    resampled[i] = mono[low] * (1 - share) + (mono[Math.min(low + 1, frames - 1)] * share);
  }
  return { rate: 44100, mono: resampled };
}
const RATE = 44100, LENGTH_S = 9, PODIUM_S = 1.6, TABLE_S = 4.1, FADE_S = 0.4;
const cheer = readWav('cheer-1'), flag = readWav('flag'), tune = readWav(jingle);
const gainOf = (db) => 10 ** (db / 20);
for (const on of [false, true]) {
  const mix = new Float32Array(RATE * LENGTH_S);
  const add = (sound, atS, db, isRace, isCheer) => {
    for (let i = 0; i < sound.mono.length; i++) {
      const at = Math.round(atS * RATE) + i;
      if (at >= mix.length) break;
      const timeS = at / RATE, since = timeS - (on ? TABLE_S : PODIUM_S);
      const bus = isRace && on && since > 0 ? 0.32 + 0.68 * Math.exp(-since / 0.15) : 1;
      const fade = isCheer && on && since > 0 ? Math.max(0, 1 - since / FADE_S) : 1;
      mix[at] += sound.mono[i] * gainOf(db) * bus * fade;
    }
  };
  add(cheer, 0, -3.3, true, true);
  add(flag, 0, on ? 11 : 5, true, false);
  add(tune, on ? TABLE_S : PODIUM_S, on ? -1 : -4, false, false);
  const pcm = Buffer.alloc(44 + mix.length * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + mix.length * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(RATE, 24); pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(mix.length * 2, 40);
  for (let i = 0; i < mix.length; i++)
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i])) * 32767), 44 + i * 2);
  const file = `${out}/results-${jingle}-${on ? 'ON-jingleclear' : 'OFF-today'}.wav`;
  writeFileSync(file, pcm);
  console.log(file);
}
