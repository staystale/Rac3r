// homesounds.mjs - cuts the ambient sounds of the seven Story homes and renders the demo files for
// the owner's ear. Nothing here touches the game: it reads recordings from HOMESOUND_SRC, the
// codec packages from HOMESOUND_LIBS, and writes to the folder given as the first argument:
//   <out>/cut/loops/*-loop.wav, <out>/cut/shots/*.wav   game-ready (mono, 22050 Hz, 16 bit)
//   <out>/cut/homes.json                                the per-home gains and gaps
//   <out>/demo/*.mp3                                    day and night mixes, walk, one-shot list
//   <out>/sources.json, <out>/report.json               licences, levels, sizes, seams, times
//   node tools/homesounds.mjs <out>
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { RATE, fade, lufs, mp3Bytes, peakDb, seamCheck } from './lib/homesoundlib.mjs';
import { wavBytes } from './lib/dsp.mjs';
import { seededRandom, windowPower } from './lib/dsp.mjs';
import { SOURCES, OWN_SOUNDS } from './lib/homesoundsources.mjs';
import { buildStems } from './lib/homesoundstems.mjs';
import { HOMES, GAME_NOTES } from './lib/homesoundhomes.mjs';

const OUT = process.argv[2];
// the mixes are 50 s; one-shots come at the "demo" gaps (shorter than the game's, see homes.json)
const MIX_SEC = 50;
// every demo mix gets this one gain on top of the game's own per-home gains
// (the steps from home to home stay exactly as in the game)
const DEMO_LUFS_CARAVAN_DAY = -26;

/**
 * Adds a signal into a mix.
 * @param {Float64Array} mix the mix
 * @param {Float64Array} sig what to add
 * @param {number} atSec start, seconds
 * @param {number} gainDb its gain
 * @param {boolean} wrap tile it round the mix (a loop)
 */
function addInto(mix, sig, atSec, gainDb, wrap) {
  const gain = Math.pow(10, gainDb / 20), from = Math.round(atSec * RATE);
  if (wrap) {
    for (let i = 0; i < mix.length; i++) mix[i] += sig[(i + from) % sig.length] * gain;
    return;
  }
  for (let i = 0; i < sig.length && from + i < mix.length; i++) mix[from + i] += sig[i] * gain;
}

/**
 * The times and variants of one kind of one-shot in a mix (never the same variant twice running).
 * @param {object} spec {variants, gap: [min, max], db, first?: number, count?: number}
 * @param {Function} rand seeded random
 * @returns {{at: number, variant: string, db: number}[]} the events
 */
function schedule(spec, rand) {
  const events = [];
  let at = spec.first ?? 2 + rand() * 4, last = -1;
  while (at < MIX_SEC - 4 && events.length < (spec.count ?? 99)) {
    let pick = spec.cycle ? events.length % spec.variants.length
      : Math.floor(rand() * spec.variants.length);
    if (pick === last) pick = (pick + 1) % spec.variants.length;
    last = pick;
    events.push({ at, variant: spec.variants[pick], db: spec.db + (rand() - 0.5) * 3 });
    at += spec.gap[0] + rand() * (spec.gap[1] - spec.gap[0]);
  }
  return events;
}

/**
 * One home's mix at one time of day, before the demo gain.
 * @param {object} stems the stems by name
 * @param {string} home the home key
 * @param {'day'|'night'} when day or night
 * @returns {{mix: Float64Array, events: object[]}} the mix and what was heard when
 */
function renderMix(stems, home, when) {
  const spec = HOMES[home][when], rand = seededRandom(`${home}-${when}`);
  const mix = new Float64Array(MIX_SEC * RATE), events = [];
  for (const [name, db] of Object.entries(spec.loops ?? {})) {
    const loop = stems.loops[name];
    addInto(mix, loop, rand() * loop.length / RATE, db, true);
  }
  for (const [kind, shot] of Object.entries(spec.shots ?? {})) {
    for (const ev of schedule({ ...shot, variants: stems.variantsOf[kind] }, rand)) {
      addInto(mix, stems.shots[ev.variant], ev.at, ev.db, false);
      events.push({ kind, ...ev });
    }
  }
  fade(mix, 1.0, 1.5);
  return { mix, events: events.sort((a, b) => a.at - b.at) };
}

/**
 * Writes a mono signal as an mp3 into demo/.
 * @param {string} name the file name without extension
 * @param {Float64Array} sig the signal
 * @returns {Promise<number>} the size in bytes
 */
async function writeDemo(name, sig) {
  const bytes = await mp3Bytes(sig);
  writeFileSync(`${OUT}/demo/${name}.mp3`, bytes);
  return bytes.length;
}

/**
 * The 8 s of a mix with the most one-shots starting in it.
 * @param {Float64Array} mix the mix (with demo gain)
 * @param {object[]} events its events
 * @returns {{sig: Float64Array, from: number}} the excerpt
 */
function busiest(mix, events) {
  let best = 0, bestCount = -1;
  for (let from = 2; from < MIX_SEC - 9; from += 0.5) {
    const hit = events.filter((ev) => ev.at >= from - 1 && ev.at < from + 6).length;
    if (hit > bestCount) { bestCount = hit; best = from; }
  }
  return { sig: fade(mix.slice(best * RATE, (best + 8) * RATE), 0.3, 0.3), from: best };
}

/**
 * The file with every one-shot in a row, and the list of times.
 * @param {object} stems the stems
 * @param {number} gainDb one common gain
 * @returns {{sig: Float64Array, list: object[]}} the audio and its list
 */
function oneShotRow(stems, gainDb) {
  const names = Object.keys(stems.shots), list = [];
  let total = 0;
  for (const name of names) total += stems.shots[name].length / RATE + 1.0;
  const sig = new Float64Array(Math.ceil(total + 1) * RATE);
  let at = 0.5;
  for (const name of names) {
    addInto(sig, stems.shots[name], at, gainDb, false);
    list.push({ name, at: +at.toFixed(1), sec: +(stems.shots[name].length / RATE).toFixed(1) });
    at += stems.shots[name].length / RATE + 1.0;
  }
  return { sig, list };
}

/**
 * Cuts every stem to the cut folder and records its levels and seams.
 * @param {object} stems the stems
 * @returns {object} per-file figures
 */
function writeCut(stems) {
  mkdirSync(`${OUT}/cut/loops`, { recursive: true });
  mkdirSync(`${OUT}/cut/shots`, { recursive: true });
  const files = {};
  for (const [name, sig] of Object.entries(stems.loops)) {
    writeFileSync(`${OUT}/cut/loops/${name}-loop.wav`, wavBytes(sig));
    files[`loops/${name}-loop.wav`] = { sec: +(sig.length / RATE).toFixed(1), lufs: +lufs(sig).toFixed(1),
      peakDb: +peakDb(sig).toFixed(1), seamRatio: +seamCheck(sig).ratio.toFixed(2),
      bytes: statSync(`${OUT}/cut/loops/${name}-loop.wav`).size };
  }
  for (const [name, sig] of Object.entries(stems.shots)) {
    writeFileSync(`${OUT}/cut/shots/${name}.wav`, wavBytes(sig));
    const raw = lufs(sig);
    files[`shots/${name}.wav`] = { sec: +(sig.length / RATE).toFixed(1),
      lufs: Number.isFinite(raw) ? +raw.toFixed(1) : null, peakDb: +peakDb(sig).toFixed(1),
      bytes: statSync(`${OUT}/cut/shots/${name}.wav`).size };
  }
  return files;
}

/**
 * How much of a sound's energy is above a frequency, dB under the whole (speech needs 1-4 kHz).
 * @param {Float64Array} sig the sound
 * @param {number} hz the limit
 * @returns {number} dB (more negative = less above)
 */
function energyAboveDb(sig, hz) {
  let above = 1e-12, all = 1e-12;
  for (let at = 0; at + 1024 <= sig.length; at += 512) {
    const pow = windowPower(sig, at, 1024);
    for (let bin = 1; bin < pow.length; bin++) {
      all += pow[bin];
      if (bin * RATE / 1024 > hz) above += pow[bin];
    }
  }
  return +(10 * Math.log10(above / all)).toFixed(1);
}

/**
 * The files one home loads (its loops and the variants of its one-shots), in bytes.
 * @param {object} files the figures per cut file
 * @param {object} stems the stems
 * @param {string} home the home
 * @returns {{wav: number, mp3: number, names: string[]}} totals
 */
function homeLoad(files, stems, home) {
  const names = new Set();
  for (const when of ['day', 'night']) {
    for (const name of Object.keys(HOMES[home][when].loops ?? {})) names.add(`loops/${name}-loop.wav`);
    for (const kind of Object.keys(HOMES[home][when].shots ?? {})) {
      for (const variant of stems.variantsOf[kind]) names.add(`shots/${variant}.wav`);
    }
  }
  let wav = 0, mp3 = 0;
  for (const name of names) { wav += files[name].bytes; mp3 += files[name].mp3; }
  return { wav, mp3, files: names.size };
}

/** Renders everything. */
async function main() {
  mkdirSync(`${OUT}/demo`, { recursive: true });
  const stems = await buildStems();
  const files = writeCut(stems);
  for (const [name, sig] of Object.entries({ ...stems.loops, ...stems.shots })) {
    const key = stems.loops[name] ? `loops/${name}-loop.wav` : `shots/${name}.wav`;
    files[key].mp3 = (await mp3Bytes(sig)).length;
  }
  const mixes = {};
  for (const home of Object.keys(HOMES)) {
    for (const when of ['day', 'night']) mixes[`${home}-${when}`] = renderMix(stems, home, when);
  }
  const boost = DEMO_LUFS_CARAVAN_DAY - lufs(mixes['caravan-day'].mix);
  const gain = Math.pow(10, boost / 20), report = { demoGainDb: +boost.toFixed(1), mixes: {} };
  const walk = [];
  let order = 0;
  for (const [key, entry] of Object.entries(mixes)) {
    const sig = entry.mix.map((val) => val * gain);
    const size = await writeDemo(`${String(++order).padStart(2, '0')}-${key}`, sig);
    report.mixes[key] = { lufs: +lufs(sig).toFixed(1), peakDb: +peakDb(sig).toFixed(1), bytes: size,
      events: entry.events.map((ev) => `${ev.at.toFixed(0)}s ${ev.variant}`) };
    entry.sig = sig;
  }
  for (const when of ['day', 'night']) {
    for (const home of Object.keys(HOMES)) {
      const pick = busiest(mixes[`${home}-${when}`].sig, mixes[`${home}-${when}`].events);
      walk.push({ home, when, from: pick.from, sig: pick.sig });
    }
  }
  const walkSig = new Float64Array(walk.length * 8 * RATE);
  walk.forEach((part, idx) => addInto(walkSig, part.sig, idx * 8, 0, false));
  report.walk = walk.map((part, idx) => `${idx * 8}s ${part.home} ${part.when} (from ${part.from}s of its mix)`);
  report.walkBytes = await writeDemo('00-walk-through-the-homes', walkSig);
  const row = oneShotRow(stems, boost - 14);
  report.rowBytes = await writeDemo('00-all-one-shots-in-a-row', row.sig);
  report.row = row.list;
  report.files = files;
  report.perHome = Object.fromEntries(Object.keys(HOMES).map((home) => [home, homeLoad(files, stems, home)]));
  report.voiceAbove700HzDb = Object.fromEntries(Object.entries(stems.shots)
    .filter(([name]) => name.startsWith('voice')).map(([name, sig]) => [name, energyAboveDb(sig, 700)]));
  report.notes = GAME_NOTES;
  writeFileSync(`${OUT}/cut/homes.json`, JSON.stringify(HOMES, null, 1));
  writeFileSync(`${OUT}/sources.json`, JSON.stringify({ sources: SOURCES, own: OWN_SOUNDS }, null, 1));
  writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ demoGainDb: report.demoGainDb, lufs: Object.fromEntries(
    Object.entries(report.mixes).map(([key, val]) => [key, val.lufs + ' / pk ' + val.peakDb])) }, null, 1));
}

await main();
