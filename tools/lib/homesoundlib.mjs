// homesoundlib.mjs - shared helpers for tools/homesounds.mjs (the ambient sounds of the seven Story
// homes): decode a source (mp3, ogg, flac, wav) to the game's mono 22050 Hz, loudness (BS.1770
// style LUFS), a seamless loop from a stretch of recording, fades, a click check, and an mp3 writer
// for the demo files. The codec libraries (lamejs, mpg123-decoder, ogg and flac decoders) are
// loaded from the folder in the HOMESOUND_LIBS environment variable (an npm folder outside the
// repo), so nothing is added to the game's dependencies.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { biquad } from './dsp.mjs';

/** The masters' sample rate (Hz); the game's files are cut down to GAME_RATE. */
export const RATE = 44100;
/** The game's sample rate (Hz). */
export const GAME_RATE = 22050;

/**
 * Loads a codec package from the HOMESOUND_LIBS folder.
 * @param {string} name the package name
 * @returns {Promise<any>} its module
 */
async function lib(name) {
  const base = process.env.HOMESOUND_LIBS;
  if (!base) throw new Error('set HOMESOUND_LIBS to the folder with the codec packages');
  const req = createRequire(base.replace(/[/\\]?$/, '/') + 'x.js');
  return import(pathToFileURL(req.resolve(name)).href);
}

/**
 * Mixes channels to mono and resamples to the game's rate.
 * @param {Float32Array[]} chans the channels
 * @param {number} rate their sample rate
 * @returns {Float64Array} mono at RATE
 */
export function toGameMono(chans, rate) {
  const len = chans[0].length, mono = new Float64Array(len);
  for (const chan of chans) for (let i = 0; i < len; i++) mono[i] += chan[i] / chans.length;
  if (rate === RATE) return mono;
  const antiAlias = rate > RATE ? biquad(biquad(mono, bq('lp', RATE * 0.42, 0.707, rate)),
    bq('lp', RATE * 0.42, 0.707, rate)) : mono;
  const step = rate / RATE, out = new Float64Array(Math.floor(len / step));
  for (let i = 0; i < out.length; i++) {
    const pos = i * step, idx = Math.floor(pos), frac = pos - idx;
    out[i] = antiAlias[idx] * (1 - frac) + (antiAlias[idx + 1] ?? antiAlias[idx]) * frac;
  }
  return out;
}

/**
 * RBJ biquad coefficients at any sample rate.
 * @param {'lp'|'hp'|'bp'} kind the filter
 * @param {number} freq the corner, Hz
 * @param {number} qual its Q
 * @param {number} rate the sample rate
 * @returns {number[]} the coefficients
 */
export function bq(kind, freq, qual, rate = RATE) {
  const omega = 2 * Math.PI * Math.min(freq, rate * 0.45) / rate;
  const alpha = Math.sin(omega) / (2 * qual), cosw = Math.cos(omega), a0 = 1 + alpha;
  let bee = [alpha, 0, -alpha];
  if (kind === 'lp') bee = [(1 - cosw) / 2, 1 - cosw, (1 - cosw) / 2];
  else if (kind === 'hp') bee = [(1 + cosw) / 2, -(1 + cosw), (1 + cosw) / 2];
  return [bee[0] / a0, bee[1] / a0, bee[2] / a0, -2 * cosw / a0, (1 - alpha) / a0];
}

/**
 * Reads a source file to mono at the game's rate.
 * @param {string} path the file (.mp3, .ogg, .oga, .flac, .wav)
 * @returns {Promise<Float64Array>} the signal
 */
export async function readSource(path) {
  const bytes = readFileSync(path), ext = path.toLowerCase().split('.').pop();
  if (ext === 'wav') return readAnyWav(bytes);
  let decoder, result;
  if (ext === 'mp3') {
    decoder = new (await lib('mpg123-decoder')).MPEGDecoder();
  } else if (ext === 'flac') {
    decoder = new (await lib('@wasm-audio-decoders/flac')).FLACDecoder();
  } else {
    decoder = new (await lib('@wasm-audio-decoders/ogg-vorbis')).OggVorbisDecoder();
  }
  await decoder.ready;
  result = decoder.decode ? decoder.decode(new Uint8Array(bytes)) : null;
  if (!result.channelData?.length || result.samplesDecoded === 0) throw new Error('no audio ' + path);
  const out = toGameMono(result.channelData, result.sampleRate);
  decoder.free();
  return out;
}

/**
 * A PCM WAV of 16 bit (or float 32), any rate and channels, to mono at the game's rate.
 * @param {Buffer} bytes the file
 * @returns {Float64Array} the signal
 */
function readAnyWav(bytes) {
  let pos = 12, fmt = null, data = null;
  while (pos < bytes.length - 8) {
    const id = bytes.toString('ascii', pos, pos + 4), size = bytes.readUInt32LE(pos + 4);
    if (id === 'fmt ') fmt = { tag: bytes.readUInt16LE(pos + 8), chans: bytes.readUInt16LE(pos + 10),
      rate: bytes.readUInt32LE(pos + 12), bits: bytes.readUInt16LE(pos + 22) };
    if (id === 'data') data = bytes.subarray(pos + 8, pos + 8 + size);
    pos += 8 + size + (size & 1);
  }
  const bytesPer = fmt.bits / 8, frames = Math.floor(data.length / bytesPer / fmt.chans);
  const chans = Array.from({ length: fmt.chans }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) for (let c = 0; c < fmt.chans; c++) {
    const at = (i * fmt.chans + c) * bytesPer;
    chans[c][i] = fmt.tag === 3 ? data.readFloatLE(at) : fmt.bits === 16 ? data.readInt16LE(at) / 32768
      : fmt.bits === 24 ? data.readIntLE(at, 3) / 8388608 : (data[at] - 128) / 128;
  }
  return toGameMono(chans, fmt.rate);
}

/**
 * K-weighted integrated loudness (ITU-R BS.1770 with its two gates) of a mono signal.
 * @param {Float64Array} sig the signal at RATE
 * @returns {number} LUFS (-Infinity when silent)
 */
export function lufs(sig) {
  const shelf = highShelf(1681.97, 0.7072, 3.9998), hp38 = bq('hp', 38.13, 0.5003);
  const weighted = biquad(biquad(sig, shelf), hp38);
  const block = Math.round(0.4 * RATE), hop = Math.round(0.1 * RATE), powers = [];
  for (let at = 0; at + block <= weighted.length; at += hop) {
    let sum = 0;
    for (let i = at; i < at + block; i++) sum += weighted[i] * weighted[i];
    powers.push(sum / block);
  }
  const toLufs = (pow) => -0.691 + 10 * Math.log10(pow);
  const gated = powers.filter((pow) => toLufs(pow) > -70);
  if (!gated.length) return -Infinity;
  const mean = gated.reduce((sum, pow) => sum + pow, 0) / gated.length;
  const keep = gated.filter((pow) => toLufs(pow) > toLufs(mean) - 10);
  return toLufs(keep.reduce((sum, pow) => sum + pow, 0) / keep.length);
}

/**
 * High shelf biquad coefficients (BS.1770 stage one, any rate).
 * @param {number} freq the corner, Hz
 * @param {number} qual its Q
 * @param {number} gainDb the boost, dB
 * @returns {number[]} the coefficients
 */
function highShelf(freq, qual, gainDb) {
  const amp = Math.pow(10, gainDb / 40), omega = 2 * Math.PI * freq / RATE;
  const alpha = Math.sin(omega) / (2 * qual), cosw = Math.cos(omega), root = 2 * Math.sqrt(amp) * alpha;
  const a0 = (amp + 1) - (amp - 1) * cosw + root;
  return [amp * ((amp + 1) + (amp - 1) * cosw + root) / a0,
    -2 * amp * ((amp - 1) + (amp + 1) * cosw) / a0,
    amp * ((amp + 1) + (amp - 1) * cosw - root) / a0,
    2 * ((amp - 1) - (amp + 1) * cosw) / a0,
    ((amp + 1) - (amp - 1) * cosw - root) / a0];
}

/**
 * Sample peak in dBFS.
 * @param {Float64Array} sig the signal
 * @returns {number} dBFS
 */
export function peakDb(sig) {
  let top = 0;
  for (let i = 0; i < sig.length; i++) top = Math.max(top, Math.abs(sig[i]));
  return 20 * Math.log10(Math.max(1e-9, top));
}

/**
 * A copy scaled so its loudness is the target.
 * @param {Float64Array} sig the signal
 * @param {number} target the wanted LUFS
 * @returns {Float64Array} the scaled copy
 */
export function toLufsTarget(sig, target) {
  const gain = Math.pow(10, (target - lufs(sig)) / 20);
  return sig.map((val) => val * gain);
}

/**
 * Fades the start and end in place (a raised-cosine).
 * @param {Float64Array} sig the signal
 * @param {number} inSec fade in, seconds
 * @param {number} outSec fade out, seconds
 * @returns {Float64Array} the same array
 */
export function fade(sig, inSec, outSec) {
  const fin = Math.round(inSec * RATE), fout = Math.round(outSec * RATE);
  for (let i = 0; i < fin && i < sig.length; i++) sig[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fin);
  for (let i = 0; i < fout && i < sig.length; i++) {
    sig[sig.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fout);
  }
  return sig;
}

/**
 * A seamless loop from a stretch of recording: the tail is cross-faded (equal power) over the head.
 * @param {Float64Array} src the stretch
 * @param {number} xfadeSec the cross-fade length, seconds
 * @returns {Float64Array} the loop, xfadeSec shorter than the stretch
 */
export function makeLoop(src, xfadeSec) {
  const xfade = Math.round(xfadeSec * RATE), len = src.length - xfade, out = src.slice(0, len);
  for (let i = 0; i < xfade; i++) {
    const phase = Math.PI / 2 * i / xfade;
    out[i] = src[i] * Math.sin(phase) + src[len + i] * Math.cos(phase);
  }
  return out;
}

/**
 * A loop's seam jump against its usual step (the check of tools/soundclicks.mjs).
 * @param {Float64Array} sig the loop
 * @returns {{jump: number, ratio: number}} last-to-first jump and its ratio to the 95th percentile
 * step
 */
export function seamCheck(sig) {
  const steps = new Float64Array(sig.length - 1);
  for (let i = 1; i < sig.length; i++) steps[i - 1] = Math.abs(sig[i] - sig[i - 1]);
  const sorted = steps.slice().sort();
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 1e-9;
  const jump = Math.abs(sig[0] - sig[sig.length - 1]);
  return { jump, ratio: jump / p95 };
}

/**
 * The window of a signal with the least change of level, found by sliding RMS (a calm stretch).
 * @param {Float64Array} sig the signal
 * @param {number} sec the window length, seconds
 * @returns {number} the start sample
 */
export function calmestStart(sig, sec) {
  const win = Math.round(sec * RATE), hop = Math.round(RATE / 4);
  let best = 0, bestScore = Infinity;
  for (let at = 0; at + win <= sig.length; at += hop) {
    const levels = [];
    for (let k = 0; k < 8; k++) {
      let sum = 0;
      const from = at + Math.floor(win * k / 8), to = at + Math.floor(win * (k + 1) / 8);
      for (let i = from; i < to; i++) sum += sig[i] * sig[i];
      levels.push(Math.sqrt(sum / (to - from)));
    }
    const mean = levels.reduce((sum, val) => sum + val, 0) / 8;
    const score = Math.max(...levels) / Math.max(1e-6, mean);
    if (score < bestScore) { bestScore = score; best = at; }
  }
  return best;
}

/**
 * The sample positions of one-shot events (loudness bursts) in a recording.
 * @param {Float64Array} sig the signal
 * @param {number} minGapSec least gap between events, seconds
 * @param {number} dbAboveFloor how far over the quiet floor an event must rise
 * @returns {{start: number, end: number}[]} events (samples)
 */
export function findEvents(sig, minGapSec, dbAboveFloor) {
  const hop = Math.round(RATE * 0.02), env = [];
  for (let at = 0; at + hop <= sig.length; at += hop) {
    let sum = 0;
    for (let i = at; i < at + hop; i++) sum += sig[i] * sig[i];
    env.push(10 * Math.log10(sum / hop + 1e-12));
  }
  const sorted = env.slice().sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.2)];
  const events = [], gap = Math.round(minGapSec / 0.02);
  let open = null, quiet = 0;
  env.forEach((db, idx) => {
    if (db > floor + dbAboveFloor) {
      if (open === null) open = idx;
      quiet = 0;
    } else if (open !== null && ++quiet > gap) {
      events.push({ start: open * hop, end: (idx - quiet + 1) * hop });
      open = null; quiet = 0;
    }
  });
  if (open !== null) events.push({ start: open * hop, end: env.length * hop });
  return events;
}

/**
 * A 16-bit mono WAV file at any rate.
 * @param {Float64Array} sig the signal, -1..1
 * @param {number} rate the sample rate
 * @returns {Buffer} the file
 */
export function wavAt(sig, rate) {
  const data = Buffer.alloc(sig.length * 2);
  for (let i = 0; i < sig.length; i++) {
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(sig[i] * 32767))), i * 2);
  }
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

/**
 * Resamples (linear, after an anti-alias low-pass when going down).
 * @param {Float64Array} sig the signal
 * @param {number} from its rate
 * @param {number} to the new rate
 * @returns {Float64Array} the new signal
 */
export function resample(sig, from, to) {
  if (from === to) return sig;
  const src = from > to ? biquad(biquad(sig, bq('lp', to * 0.45, 0.707, from)),
    bq('lp', to * 0.45, 0.707, from)) : sig;
  const step = from / to, out = new Float64Array(Math.floor(sig.length / step));
  for (let i = 0; i < out.length; i++) {
    const pos = i * step, idx = Math.floor(pos), frac = pos - idx;
    out[i] = src[idx] * (1 - frac) + (src[idx + 1] ?? src[idx]) * frac;
  }
  return out;
}

/**
 * Encodes a mono signal to mp3 for the demo files.
 * @param {Float64Array} sig the signal at RATE (the left channel with a right one)
 * @param {number} kbps the bit rate
 * @param {Float64Array|null} right the right channel (none: mono)
 * @param {number} rate the signal's sample rate
 * @returns {Promise<Buffer>} the mp3 file
 */
export async function mp3Bytes(sig, kbps = 128, right = null, rate = RATE) {
  // the package's bundled build (its src entry misses an import)
  const req = createRequire(process.env.HOMESOUND_LIBS.replace(/[/\\]?$/, '/') + 'x.js');
  const Lame = new Function(readFileSync(req.resolve('lamejs/lame.all.js'), 'utf8')
    + '; return lamejs;')();
  const enc = new Lame.Mp3Encoder(right ? 2 : 1, rate, kbps), parts = [], chunk = 1152;
  const toPcm = (arr) => Int16Array.from(arr, (val) => Math.max(-32768, Math.min(32767,
    Math.round(val * 32767))));
  const left16 = toPcm(sig), right16 = right ? toPcm(right) : null;
  for (let i = 0; i < left16.length; i += chunk) {
    const buf = right16 ? enc.encodeBuffer(left16.subarray(i, i + chunk), right16.subarray(i, i + chunk))
      : enc.encodeBuffer(left16.subarray(i, i + chunk));
    if (buf.length) parts.push(Buffer.from(buf));
  }
  const tail = enc.flush();
  if (tail.length) parts.push(Buffer.from(tail));
  return Buffer.concat(parts);
}
