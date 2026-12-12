// node tools/jinglebeats.mjs - the note onsets (seconds) of each finish jingle, printed as the
// table src/game/jinglebeats.ts holds. Method: the file mixed to mono, the RMS energy of every
// 10 ms hop over a 20 ms window, in dB; an onset is a hop where that rises at least RISE_DB over
// the level 30 ms before it, with the level above FLOOR_DB below the file's peak, and at least
// GAP_S after the last onset (the first hop of the rise counts). Any sample rate, 16 bit PCM.
import { readFileSync } from 'node:fs';

const DIR = new URL('../assets/sound/sfx/', import.meta.url);
const NAMES = ['1st', '2nd', '3rd', 'mid', 'low', 'last'];
const HOP_S = 0.01, WINDOW_S = 0.02, LOOKBACK_HOPS = 3, RISE_DB = 6, FLOOR_DB = -35, GAP_S = 0.12;

/** @returns {{rate: number, mono: Float32Array}} the file as mono floats */
function readWav(name) {
  const buf = readFileSync(new URL(name + '.wav', DIR));
  let offset = 12, fmt = null, data = null;
  while (offset < buf.length - 8) {
    const id = buf.toString('ascii', offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(offset + 10),
      rate: buf.readUInt32LE(offset + 12), bits: buf.readUInt16LE(offset + 22) };
    if (id === 'data') data = buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  if (fmt.bits !== 16) throw new Error(name + ' is not 16 bit');
  const frames = Math.floor(data.length / 2 / fmt.channels), mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let ch = 0; ch < fmt.channels; ch++) sum += data.readInt16LE((i * fmt.channels + ch) * 2);
    mono[i] = sum / fmt.channels / 32768;
  }
  return { rate: fmt.rate, mono };
}

function onsetsOf({ rate, mono }) {
  const hop = Math.round(HOP_S * rate), win = Math.round(WINDOW_S * rate), levels = [];
  for (let at = 0; at + win <= mono.length; at += hop) {
    let sum = 0;
    for (let i = at; i < at + win; i++) sum += mono[i] * mono[i];
    levels.push(10 * Math.log10(sum / win + 1e-12));
  }
  const peak = Math.max(...levels), found = [];
  const risesAt = (h) => levels[h] - levels[Math.max(0, h - LOOKBACK_HOPS)] >= RISE_DB
    && levels[h] > peak + FLOOR_DB;
  for (let h = 0; h < levels.length; h++) {
    const isFirstHop = h === 0 && levels[0] > peak + FLOOR_DB;
    const startsRise = risesAt(h) && (h === 0 || !risesAt(h - 1));
    const timeS = h * HOP_S;
    const isApart = !found.length || timeS - found[found.length - 1] >= GAP_S;
    if ((startsRise || isFirstHop) && isApart) found.push(+timeS.toFixed(2));
  }
  return found;
}

for (const name of NAMES) {
  const wav = readWav('finish-' + name);
  const lengthS = (wav.mono.length / wav.rate).toFixed(2);
  console.log(`  'finish-${name}': { onsetsS: [${onsetsOf(wav).join(', ')}], lengthS: ${lengthS} },`);
}
