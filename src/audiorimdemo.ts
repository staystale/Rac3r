// audiorimdemo.ts - THE RIM AND AXLE DEMO (?soundtest=1, tools/soundemo.mjs SOUNDEMO=rim): the
// game's own rim voices (audiorim.ts) driven by a scripted car state - a rim rolling at 30 / 60 /
// 90 km/h, a locked rim braking, a torn-off wheel's axle dragging at 20 / 50 km/h, then the same
// on gravel and a rim on ice - with the i4 engine, rendered offline.
import { createSampleVoice, fetchManifest, loadBank, toneOfCar } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { createRimVoices, loadRimBank } from './audiorim.ts';
import type { RimCar } from './audiorim.ts';

/** One part of the demo: what the car is doing, from speed to speed (km/h), on what ground. */
interface Segment {
  start: number; secs: number; what: 'rim' | 'locked' | 'axle'; from: number; end: number;
  ground: string; throttle: number;
}

// the demo's timeline (a gap of 0.8 s between parts)
function timeline(): Segment[] {
  const list: Segment[] = [];
  let cursor = 0.5;
  const add = (what: Segment['what'], from: number, end: number, ground: string, secs = 4,
    throttle = 0.6) => {
    list.push({ start: cursor, secs, what, from, end, ground, throttle });
    cursor += secs + 0.8;
  };
  for (const kmh of [30, 60, 90]) add('rim', kmh, kmh, 'tarmac');
  add('locked', 90, 0, 'tarmac', 3.5, 0);
  for (const kmh of [20, 50]) add('axle', kmh, kmh, 'tarmac', 3.5);
  add('rim', 60, 60, 'gravel');
  add('locked', 60, 5, 'gravel', 3, 0);
  for (const kmh of [20, 50]) add('axle', kmh, kmh, 'gravel', 3.5);
  add('rim', 60, 60, 'ice');
  return list;
}

/**
 * The car state of a segment at a moment.
 * @param seg the segment (null: nothing on the ground)
 * @param into seconds into it
 * @returns the car and its speed, km/h
 */
function carAt(seg: Segment | null, into: number): { car: RimCar; kmh: number } {
  const kmh = seg ? seg.from + (seg.end - seg.from) * into / seg.secs : 0;
  const car: RimCar = { vx: kmh / 3.6, vy: 0, surface: { id: seg ? seg.ground : 'tarmac' },
    onRim: [false, false, false, false], wheelOff: [false, false, false, false], t: {} };
  if (seg && seg.what === 'axle') car.wheelOff![2] = true;
  else if (seg) car.onRim![0] = true;
  if (seg && seg.what === 'locked') car.t = { lockedF: true, lockedR: true };
  return { car, kmh };
}

/**
 * Renders the demo.
 * @returns the mono samples at 22050 Hz
 */
export async function renderRimDemo(): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate;
  const segments = timeline(), last = segments[segments.length - 1];
  const seconds = Math.ceil(last.start + last.secs + 1.5);
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  const engine = createSampleVoice(ctx, ctx.destination, await loadBank(ctx, manifest, 'i4', 'M',
    SOUND_BASE), toneOfCar('rimdemo', 1.6));
  const voices = createRimVoices(ctx, ctx.destination, await loadRimBank(ctx));
  for (let time = 0; time < seconds; time += 1 / 60) {
    const seg = segments.find((one) => time >= one.start && time < one.start + one.secs) ?? null;
    const { car, kmh } = carAt(seg, seg ? time - seg.start : 0);
    engine.update({ rpm: 900 + kmh * 55, throttle: seg ? seg.throttle : 0, boost: 0, gear: 2 },
      time);
    voices.update(car, time);
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

/**
 * The demo's list of what plays when.
 * @returns one line per segment
 */
export function rimDemoList(): string[] {
  const names = { rim: 'RIM ROLLING', locked: 'RIM LOCKED', axle: 'STUB AXLE DRAGGING' };
  return timeline().map((seg) => `${seg.start.toFixed(1)}-${(seg.start + seg.secs).toFixed(1)} s  `
    + `${names[seg.what]}  ${seg.from}${seg.end !== seg.from ? ' -> ' + seg.end : ''} km/h  `
    + `on ${seg.ground.toUpperCase()}`);
}
