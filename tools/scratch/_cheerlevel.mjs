// _cheerlevel.mjs - how loud each finish cheer file is: node tools/scratch/_cheerlevel.mjs
// Per file (mono mix of the channels): the whole-file RMS, the loudest 3 s window's RMS (the
// "body": a short-term loudness, unweighted, windows hop 0.1 s), the loudest 0.4 s, the RMS of each
// 0.5 s for the first 3 s, and the first second against the body. All in dBFS.
import { readFileSync } from 'node:fs';
const FILES = ['cheer-1', 'cheer-2', 'cheer-4', 'cheer-5'];
const db = (power) => 10 * Math.log10(power + 1e-12);
function readMono(name) {
  const buf = readFileSync('assets/sound/sfx/' + name + '.wav');
  let offset = 12, fmt = null, data = null;
  while (offset < buf.length - 8) {
    const id = buf.toString('ascii', offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(offset + 10), rate: buf.readUInt32LE(offset + 12) };
    if (id === 'data') data = buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  const frames = data.length / 2 / fmt.channels, mono = new Float64Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let ch = 0; ch < fmt.channels; ch++) sum += data.readInt16LE((i * fmt.channels + ch) * 2);
    mono[i] = sum / fmt.channels / 32768;
  }
  return { mono, rate: fmt.rate };
}
const powerOf = (mono, from, to) => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += mono[i] * mono[i];
  return sum / Math.max(1, to - from);
};
const out = {};
for (const name of FILES) {
  const { mono, rate } = readMono(name);
  const best = (windowS) => {
    const size = Math.round(windowS * rate), hop = Math.round(0.1 * rate);
    let top = 0;
    for (let at = 0; at + size <= mono.length; at += hop) top = Math.max(top, powerOf(mono, at, at + size));
    return db(top);
  };
  const halves = [];
  for (let at = 0; at < 3; at += 0.5) halves.push(db(powerOf(mono, Math.round(at * rate), Math.round((at + 0.5) * rate))).toFixed(1));
  const body = best(3), first = db(powerOf(mono, 0, rate));
  out[name] = body;
  console.log(name.padEnd(8), 'seconds', (mono.length / rate).toFixed(2), 'whole', db(powerOf(mono, 0, mono.length)).toFixed(1),
    'body3s', body.toFixed(1), 'loudest0.4s', best(0.4).toFixed(1), 'first1s', first.toFixed(1),
    'first1s-minus-body', (first - body).toFixed(1), 'per0.5s', halves.join(' '));
}
