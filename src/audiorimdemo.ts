// audiorimdemo.ts - THE RIM AND AXLE SOUND DEMOS (investigation; ?soundtest=1, tools/soundemo.mjs
// SOUNDEMO=rim; not in the game): candidate loops (tools/scratch/_g2rimbake.mjs) for a rim
// rolling (a), a rim dragging or locked (b) and a stub axle / frame dragging (c), played with the
// engine through an OfflineAudioContext as a game voice would be: the loop's pitch and level
// follow the speed, a rolling rim's tremolo runs at the wheel's turning rate, a soft surface
// (gravel, grass, snow) darkens the sound and takes its level down.
import { createSampleVoice, fetchManifest, grabSound, loadBank,
  toneOfCar } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';

// where the candidate loops are
const CAND = 'tools/scratch/out/rimdrag/cand/';
// the wheel's radius, m (its turning rate is speed / (2 pi radius))
const WHEEL_R = 0.33;
// a voice's [low, high] gain over speed 0..90 km/h, its pitch factor [low, high], its tremolo depth
const VOICES: Record<string, { gain: [number, number]; rate: [number, number]; depth: number }> = {
  a: { gain: [0.35, 0.8], rate: [0.7, 1.4], depth: 0.5 },
  b: { gain: [0.6, 1.0], rate: [0.9, 1.3], depth: 0 },
  c: { gain: [0.5, 1.0], rate: [0.8, 1.2], depth: 0 },
};
// a soft surface: the sound's low-pass (Hz) and its level share
const SOFT = { a: [900, 0.4], b: [900, 0.45], c: [600, 0.5] } as const;

/** One part of the demo: what plays, the speed it runs from and to (km/h), on what. */
interface Segment {
  start: number; secs: number; kind: 'a' | 'b' | 'c'; from: number; end: number; soft: boolean;
  throttle: number;
}

// the demo's timeline: rim rolling at 30 / 60 / 90, a locked rim braking from 90, an axle dragging
// at 20 / 50 on tarmac, then the same on gravel
function timeline(): Segment[] {
  const list: Segment[] = [];
  let cursor = 0.5;
  const add = (kind: Segment['kind'], from: number, end: number, soft: boolean, secs = 4,
    throttle = 0.6) => {
    list.push({ start: cursor, secs, kind, from, end, soft, throttle });
    cursor += secs + 0.8;
  };
  for (const kmh of [30, 60, 90]) add('a', kmh, kmh, false);
  add('b', 90, 0, false, 3.5, 0);
  for (const kmh of [20, 50]) add('c', kmh, kmh, false, 3.5);
  add('a', 60, 60, true);
  add('b', 60, 5, true, 3, 0);
  for (const kmh of [20, 50]) add('c', kmh, kmh, true, 3.5);
  return list;
}

/**
 * The speed of a segment at a time into it, km/h.
 * @param seg the segment
 * @param into seconds into it
 * @returns km/h
 */
const speedAt = (seg: Segment, into: number) =>
  seg.from + (seg.end - seg.from) * into / seg.secs;

/**
 * Starts one candidate's looping source (silent) with its filter, tremolo and level nodes.
 * @param ctx the context
 * @param buffer the loop
 * @param kind a, b or c
 * @returns the nodes
 */
function startVoice(ctx: OfflineAudioContext, buffer: AudioBuffer, kind: 'a' | 'b' | 'c') {
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
  const level = ctx.createGain(), tremolo = ctx.createGain(), wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = 12000;
  level.gain.value = 0;
  const share = VOICES[kind].depth;
  tremolo.gain.value = 1 - share / 2;
  depth.gain.value = share / 2;
  wobble.frequency.value = 3;
  wobble.connect(depth);
  depth.connect(tremolo.gain);
  source.connect(filter);
  filter.connect(tremolo);
  tremolo.connect(level);
  level.connect(ctx.destination);
  source.start(0);
  wobble.start(0);
  return { source, filter, level, wobble };
}

/**
 * Renders the demo of one candidate set (a1 b1 c1, a2 b2 c2 or a3 b3 c3) with the i4 engine.
 * @param set 1, 2 or 3
 * @returns the mono samples at 22050 Hz
 */
export async function renderRimDemo(set: number): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate;
  const segments = timeline(), last = segments[segments.length - 1];
  const seconds = Math.ceil(last.start + last.secs + 1.5);
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  const bank = await loadBank(ctx, manifest, 'i4', 'M', SOUND_BASE);
  const engine = createSampleVoice(ctx, ctx.destination, bank, toneOfCar('rimdemo', 1.6));
  const voices = {} as Record<string, ReturnType<typeof startVoice>>;
  for (const kind of ['a', 'b', 'c'] as const) {
    voices[kind] = startVoice(ctx, await grabSound(ctx, CAND, `${kind}${set}.wav`), kind);
  }
  for (let time = 0; time < seconds; time += 1 / 60) {
    const seg = segments.find((one) => time >= one.start && time < one.start + one.secs);
    const kmh = seg ? speedAt(seg, time - seg.start) : 0;
    engine.update({ rpm: 900 + kmh * 55, throttle: seg ? seg.throttle : 0, boost: 0, gear: 2 },
      time);
    for (const kind of ['a', 'b', 'c'] as const) {
      const active = seg && seg.kind === kind, voice = voices[kind], spec = VOICES[kind];
      const share = Math.min(1, kmh / 90), soft = seg && seg.soft ? SOFT[kind] : null;
      const loudness = spec.gain[0] + (spec.gain[1] - spec.gain[0]) * share;
      voice.level.gain.setValueAtTime(active ? loudness * (soft ? soft[1] : 1) * 0.6 : 0, time);
      voice.source.playbackRate.setValueAtTime(spec.rate[0] + (spec.rate[1] - spec.rate[0]) * share,
        time);
      voice.filter.frequency.setValueAtTime(soft ? soft[0] : 12000, time);
      voice.wobble.frequency.setValueAtTime(Math.max(0.5, kmh / 3.6 / (2 * Math.PI * WHEEL_R)),
        time);
    }
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

/**
 * The demo's list of what plays when (printed by tools/soundemo.mjs).
 * @returns one line per segment
 */
export function rimDemoList(): string[] {
  const names = { a: 'RIM ROLLING', b: 'RIM LOCKED / DRAGGING', c: 'STUB AXLE / FRAME DRAGGING' };
  return timeline().map((seg) => `${seg.start.toFixed(1)}-${(seg.start + seg.secs).toFixed(1)} s  `
    + `${names[seg.kind]}  ${seg.from}${seg.end !== seg.from ? ' -> ' + seg.end : ''} km/h  `
    + `${seg.soft ? 'on GRAVEL (dull)' : 'on TARMAC'}`);
}
