// audiosoundtest.ts - THE SOUND TEST PAGE (?soundtest=1, owner 12-05): a plain panel over the
// menu to listen to the baked engines (audiosamples.ts): pick a FAMILY and a VARIANT, an RPM
// slider, a THROTTLE hold, GEAR, BLOW-OFF, POPS, a TURBO toggle, and a SWEEP (idle to redline on
// throttle over 4 s, then a lift) - so the owner hears the revving and picks a variant per family
// on the phone. Its own audio context, started by the first tap (a phone starts audio only from
// one). It also renders the listening demos (tools/soundemo.mjs) through the SAME voice code in
// an OfflineAudioContext: window.__soundDemo.
import { createSampleVoice, fetchManifest, grabSound, loadBank, newTriggers, stepTriggers,
  toneOfCar } from './audiosamples.ts';
import { buildSirens, updateSirenVoices } from './audiosiren.ts';
import { loadCrashBank, loadLayerKeys, playCrashes, scatterBits, updateScrapes }
  from './audiocrash.ts';
import type { MaterialId } from './crashmaterials.ts';
import { CRASH_BITS } from './crashtable.ts';
import type { CrashEvent, PartCause, ScrapeEvent } from './audiocrash.ts';
import type { SampleBank, SampleVoice, SoundManifest } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { renderRimDemo, rimDemoList } from './audiorimdemo.ts';
import { variantFor } from './enginefamily.ts';
import type { FamilyId } from './enginefamily.ts';
import { installLevels } from './audiolevels.ts';
import { installWorst } from './audioworst.ts';

const FAMILY_NAMES: [string, string][] = [['i4', 'I4'], ['v8', 'V8'], ['diesel', 'DIESEL'],
  ['six', 'SIX'], ['ten', 'V10'], ['five', 'FIVE'], ['three', 'THREE'], ['twin', 'TWIN'],
  ['twostroke', '2-STROKE'], ['ev', 'EV']];
const VARIANT_NAMES: [string, string][] = [['auto', 'AUTO by level'], ['M', 'R2 meaty'],
  ['X', 'R2 meatier']];
// the sweep: s of full throttle up, s of the fall back to idle
const SWEEP_UP_S = 4, SWEEP_DOWN_S = 1.6;
// the voice's update step on the page, ms
const STEP_MS = 30;

/** The test page's state. */
interface Page {
  ctx: AudioContext | null; manifest: SoundManifest | null; fam: string; variant: string;
  level: number;
  bank: SampleBank | null; voice: SampleVoice | null; rpm: number; throttleTarget: number;
  throttle: number; boost: number; hasTurbo: boolean; gear: number; sweepAt: number;
  triggers: ReturnType<typeof newTriggers>; backfires: number; status: HTMLElement;
  slider: HTMLInputElement; rpmText: HTMLElement;
}

/**
 * The scripted drive of a listening demo: idle 1 s, full throttle up through 3 gears (each
 * change drops the revs), a lift at high revs (blow-off and pops), back to idle. About 10 s.
 * @param time seconds into the demo
 * @param idle the idle rpm
 * @param redline the top rpm of the family's points
 * @returns the car's rpm, throttle, gear and the backfires so far
 */
export function demoDrive(time: number, idle: number, redline: number): { rpm: number;
  throttle: number; gear: number; backfires: number } {
  const range = redline - idle;
  const mix = (from: number, goal: number, frac: number) =>
    from + (goal - from) * Math.max(0, Math.min(1, frac));
  // each gear: its first and last rpm share, when it starts and ends (s); then a 0.2 s shift
  const gears = [{ from: 0, to: 0.9, start: 1, end: 3.2 }, { from: 0.58, to: 0.92, start: 3.4,
    end: 5.4 }, { from: 0.61, to: 0.97, start: 5.6, end: 7.6 }];
  const backfires = [7.65, 8.6].filter((when) => time >= when).length;
  if (time < gears[0].start) return { rpm: idle, throttle: 0, gear: 1, backfires };
  for (let idx = 0; idx < 3; idx++) {
    const gear = gears[idx], next = gears[idx + 1];
    if (time < gear.end) {
      const held = (time - gear.start) / (gear.end - gear.start);
      return { rpm: idle + range * mix(gear.from, gear.to, 1 - (1 - held) * (1 - held)),
        throttle: 1, gear: idx + 1, backfires };
    }
    if (next && time < next.start) {
      // the shift: the revs fall, the throttle eases
      return { rpm: idle + range * mix(gear.to, next.from, (time - gear.end) / 0.2),
        throttle: 0.6, gear: idx + 1, backfires };
    }
  }
  const fall = mix(0.97, 0, (time - gears[2].end) / 2.4);
  return { rpm: idle + range * fall, throttle: 0, gear: 3, backfires };
}

// the turbo demo's pulls: [start s, end s, rpm share at the start, at the end, gear] and the lift
// (s) after each, the revs falling this much share; the backfires (pops) land in the lifts
const TURBO_PULLS: [number, number, number, number, number][] = [[1, 4, 0.05, 0.55, 1],
  [4.8, 7.8, 0.35, 0.8, 2], [8.6, 11.6, 0.5, 0.97, 3], [12.4, 14.4, 0.6, 0.97, 3]];
const TURBO_LIFT_S = 0.8, TURBO_LIFT_DROP = 0.25;
const TURBO_BACKFIRES = [7.9, 11.7, 11.85, 14.5, 14.65, 14.8];

/**
 * The turbo demo's drive: four pulls with a lift after each (at mid, then high revs), the dump
 * valve at every lift and pops in the last three, then the revs fall to idle. About 17 s.
 * @param time seconds into the demo
 * @param idle the idle rpm
 * @param redline the top rpm of the family's points
 * @returns the car's rpm, throttle, gear and the backfires so far
 */
export function turboDrive(time: number, idle: number, redline: number): { rpm: number;
  throttle: number; gear: number; backfires: number } {
  const range = redline - idle;
  const backfires = TURBO_BACKFIRES.filter((when) => time >= when).length;
  let last = { share: 0, gear: 1, end: 0 };
  for (const [start, end, from, upTo, gear] of TURBO_PULLS) {
    if (time >= start && time < end) {
      return { rpm: idle + range * (from + (upTo - from) * (time - start) / (end - start)),
        throttle: 1, gear, backfires };
    }
    if (time >= end && time < end + TURBO_LIFT_S) {
      const fall = TURBO_LIFT_DROP * (time - end) / TURBO_LIFT_S;
      return { rpm: idle + range * (upTo - fall), throttle: 0, gear, backfires };
    }
    if (time >= end) last = { share: upTo - TURBO_LIFT_DROP, gear, end: end + TURBO_LIFT_S };
  }
  const back = Math.min(1, Math.max(0, (time - last.end) / 2));
  return { rpm: idle + range * last.share * (1 - back), throttle: 0, gear: last.gear, backfires };
}

/**
 * Renders one listening demo offline, through the voice of audiosamples.ts.
 * @param famId the family
 * @param varId the variant
 * @param kind 'drive' (the scripted drive) or 'shots' (each one-shot in turn)
 * @returns the mono samples at 22050 Hz
 */
async function renderDemo(famId: string, varId: string, kind: string): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate;
  // ('turbo': four pulls with a lift after each, turboDrive)
  const seconds = kind === 'shots' ? 14 : kind === 'turbo' ? 17.5 : 10.5;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  const bank = await loadBank(ctx, manifest, famId, varId, SOUND_BASE);
  if (kind === 'shots') {
    let when = 0.3;
    // (the gear changes and the pop sets 1 s apart; the blow-offs after them)
    for (const list of [bank.gear, bank.pops, bank.blowoff]) {
      for (const buffer of list) {
        const src = ctx.createBufferSource(), gain = ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = 0.8;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(when);
        when += Math.max(1, buffer.duration + 0.3);
      }
    }
  } else {
    const voice = createSampleVoice(ctx, ctx.destination, bank, toneOfCar(famId + varId, 2));
    const triggers = newTriggers(), points = bank.points;
    let turboBoost = 0;
    for (let time = 0; time < seconds; time += 1 / 60) {
      const isTurbo = kind === 'turbo';
      const car = isTurbo ? turboDrive(time, points[0], points[points.length - 1])
        : demoDrive(time, points[0], points[points.length - 1]);
      // ('engine': no turbo, no blow-off, no pops - the engine alone)
      const isEngineOnly = kind === 'engine';
      // (the turbo demo's boost builds on the throttle and falls on a lift, as the car's does)
      turboBoost += (car.throttle - turboBoost) * (car.throttle > turboBoost ? 0.03 : 0.12);
      const boost = isTurbo ? turboBoost
        : car.throttle > 0 && !isEngineOnly ? Math.min(1, 0.15 + (time - 1) * 0.5) : 0;
      // (the electric car has one gear: no gear change to hear)
      const gear = famId === 'ev' ? 1 : car.gear;
      const input = { rpm: car.rpm, throttle: car.throttle, gear, boost };
      voice.update(input, time);
      stepTriggers(triggers, voice, input, isEngineOnly ? 0 : car.backfires, time,
        famId !== 'diesel');
    }
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

// the demo police car's speed past the listener, m/s, and the lane's offset, m
const SIREN_PASS_MPS = 40, SIREN_PASS_LANE_M = 8;

/**
 * Renders the game's siren voice (audiosiren.ts) for one police car approaching, passing and
 * leaving, offline.
 * @returns the mono samples at 22050 Hz, 14 s
 */
async function renderSirenPass(): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate, seconds = 14;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  const loop = await grabSound(ctx, SOUND_BASE, manifest.siren.file);
  const voices = buildSirens(ctx, ctx.destination, loop);
  const spots = [{ isOn: true, dx: 0, dy: 0 }, { isOn: false, dx: 0, dy: 0 }];
  for (let time = 0; time < seconds; time += 1 / 60) {
    spots[0].dx = (time - seconds / 2) * SIREN_PASS_MPS;
    spots[0].dy = SIREN_PASS_LANE_M;
    updateSirenVoices(voices, spots, time);
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

// the crash demo's script: [s, size m/s, what it hit, your car?, distance m] and the scrapes
// [from s, to s, speed m/s, your car?, distance m]
/** A demo script's crash: [s, size m/s, what it hit, your car?, distance m, a tyre knock?]. */
export type CrashRow = [number, number, string | null, boolean, number, boolean?, PartCause?,
  MaterialId?, string?, boolean?];
const CRASH_SCRIPT: CrashRow[] = [[1, 2.5, 'wall', true, 0],
  [2.5, 7, 'wall', true, 0], [4, 13, 'car', true, 0], [6, 5, 'tyrestack', true, 0],
  [8, 8, 'car', false, 15], [10, 8, 'car', false, 150]];
export type ScrapeRow = [number, number, number, boolean, number, boolean?];
const SCRAPE_SCRIPT: ScrapeRow[] = [[12, 14, 15, true, 0],
  [15, 16.5, 8, false, 12], [17.5, 17.9, 10, true, 0]];

// the object's own sound by material, as the game plays it (audiocrash.ts): [s,
// size m/s, what it hit, yours?, distance m, knock?, part?, a layer ALONE, the layer's recording
// key, no layer from this crash's hit]
const LAYERS_SCRIPT: CrashRow[] = [
  // a wall (the material is silent: only the car's crash), a rail with each scrape cut a, b, c
  [1, 8, 'wall', true, 0], [2.5, 8, 'armco', true, 0, false, undefined, undefined, 'rail-a'],
  [4, 8, 'armco', true, 0, false, undefined, undefined, 'rail-b'],
  [5.5, 8, 'armco', true, 0, false, undefined, undefined, 'rail-c'],
  // another car, a tree, three lamp posts (pole 2, pole 4, then the random pick)
  [7, 8, 'car', true, 0], [8.5, 8, 'tree', true, 0],
  [10, 6, 'lamp', true, 0, false, undefined, undefined, 'pole-2'],
  [11.2, 6, 'lamp', true, 0, false, undefined, undefined, 'pole-4'], [12.4, 6, 'lamp', true, 0],
  // a pallet smashed at 40 km/h (the layer alone: the car barely slows): smash 3, smash 1, random
  [13.8, 11, null, true, 0, false, undefined, 'smash', 'smash-3'],
  [14.8, 11, null, true, 0, false, undefined, 'smash', 'smash-1'],
  [15.8, 11, null, true, 0, false, undefined, 'smash'],
  // a wooden fence knocked at 60 km/h (wood 2, wood 4), then broken (the smash and the car's crash)
  [17.3, 5, 'woodfence', true, 0, false, undefined, undefined, 'wood-2'],
  [18.6, 5, 'woodfence', true, 0, false, undefined, undefined, 'wood-4'],
  [20, 5, 'woodfence', true, 0, false, undefined, undefined, undefined, true],
  [20, 14, null, true, 0, false, undefined, 'hut'],
  // a marshal box at 30 km/h: smashed (the smash and a light car crash), then a knock at 10 km/h
  [22, 3.7, 'marshal', true, 0, false, undefined, undefined, undefined, true],
  [22, 8.3, null, true, 0, false, undefined, 'hut'], [23.8, 2.5, 'marshal', true, 0],
  // a big crash with a window breaking 60 ms behind, then a roll: the roof and a side meet it
  [25, 13, 'car', true, 0], [25.06, 12, null, true, 0, false, undefined, 'glass'],
  [27, 9, null, true, 0, false, undefined, 'roll'],
  [28.3, 7, null, true, 0, false, undefined, 'roll'],
];

/**
 * Renders the crash layers (audiocrash.ts) offline as the game plays them: a wall, a rail with each
 * scrape cut, a car, a tree, three lamp posts, a pallet, a wooden fence knocked and broken, a
 * marshal box smashed and knocked, glass, a roll.
 * @returns the mono samples at 22050 Hz, 30 s
 */
async function renderLayersDemo(): Promise<number[]> {
  return renderScripted(LAYERS_SCRIPT, [], 30, ['rail-a', 'rail-b', 'rail-c', 'pole-2', 'pole-4',
    'smash-1', 'smash-3', 'wood-2', 'wood-4', 'glass-2', 'roll-1', 'car-2']);
}

/**
 * Renders the crash sounds (audiocrash.ts) offline as the game plays them: a light tap, a medium
 * and a heavy hit, a tyre wall, a car crashing near and far, a slide along a wall, a rub against
 * another car, a tap on a lamppost.
 * @returns the mono samples at 22050 Hz, 19 s
 */
async function renderCrashDemo(): Promise<number[]> {
  return renderScripted(CRASH_SCRIPT, SCRAPE_SCRIPT, 19);
}

// the tyre demo: a car into a tyre wall at 30, 60 and 100 km/h (closing 8.3, 16.7, 27.8 m/s), a
// nudge at 15 km/h (4.2), a burst tyre rolling into another (a knock, 4 and 8 m/s)
const TYRE_SCRIPT: CrashRow[] = [[1, 8.3, 'tyrestack', true, 0], [3, 16.7, 'tyrestack', true, 0],
  [5, 27.8, 'tyrestack', true, 0], [7.5, 4.2, 'tyrestack', true, 0],
  [10, 4, 'tyre', false, 3, true], [10.4, 8, 'tyre', false, 3, true]];

// the parts demo: a hard crash throwing a bumper and a mirror (they come off, hit the wall, tumble
// and slide), a car hitting a lying bumper, a car rolling over a lying bumper and a mirror, a
// car pushing a bumper along
const part = (kind: string, why: 'off' | 'hit' | 'over', closing = 0): PartCause =>
  ({ kind, why, closing });
const PARTS_SCRIPT: CrashRow[] = [[1, 13, 'wall', true, 0],
  [1.05, 0, 'bumper', false, 3, false, part('bumper', 'off')],
  [1.1, 0, 'mirror', false, 3, false, part('mirror', 'off')],
  [1.4, 6, 'bumper', false, 4, false, part('bumper', 'hit', 6)],
  [1.7, 3, 'mirror', false, 5, false, part('mirror', 'hit', 3)],
  [2.9, 2.5, 'mirror', false, 7, false, part('mirror', 'hit', 2.5)],
  [4.5, 7, 'bumper', true, 2, false, part('bumper', 'hit', 7)],
  [6.5, 0, 'bumper', true, 1, false, part('bumper', 'over')],
  [7.2, 0, 'mirror', true, 1, false, part('mirror', 'over')]];
const PARTS_SLIDES: ScrapeRow[] = [[1.3, 2.6, 9, false, 4, true], [1.3, 2.0, 6, false, 6, true],
  [4.55, 5.2, 5, false, 3, true], [9, 11.2, 6, false, 2, true]];

/**
 * Renders the car part sounds (audiocrash.ts) as the game plays them (see PARTS_SCRIPT).
 * @returns the mono samples at 22050 Hz, 13 s
 */
async function renderPartsDemo(): Promise<number[]> {
  return renderScripted(PARTS_SCRIPT, PARTS_SLIDES, 13);
}

// the bits demo: a heavy crash with each candidate's bits falling after it (a, b, c), then each
// candidate's bits on their own [s, candidate, with a crash?]
const BITS_SCRIPT: [number, string, boolean][] = [[1, 'a', true], [5, 'b', true], [9, 'c', true],
  [13.5, 'a', false], [16.5, 'b', false], [19.5, 'c', false]];

/**
 * Renders the bits-falling candidates (audiocrash.ts scatterBits) as the game plays them.
 * @returns the mono samples at 22050 Hz, 23 s
 */
async function renderBitsDemo(): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate, seconds = 23;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  await loadCrashBank(ctx);
  for (const [when, key, withCrash] of BITS_SCRIPT) {
    ctx.suspend(when).then(() => {
      CRASH_BITS.key = key;
      if (withCrash) {
        playCrashes(ctx, ctx.destination, ctx.destination, [{ size: 14, kind: 'wall',
          isWheelHit: false, isOwn: true, distanceM: 0 }]);
      } else scatterBits(ctx, ctx.destination, 1, key);
      return ctx.resume();
    }).catch(() => {});
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

/**
 * Renders the tyre thuds (audiocrash.ts) as the game plays them (see TYRE_SCRIPT).
 * @returns the mono samples at 22050 Hz, 13 s
 */
async function renderTyreDemo(): Promise<number[]> {
  return renderScripted(TYRE_SCRIPT, [], 13);
}

/**
 * Renders a script of crashes and scrapes offline through audiocrash.ts.
 * @param crashes the crashes
 * @param scrapeRows the scrapes
 * @param seconds the length
 * @returns the mono samples at 22050 Hz
 */
export async function renderScripted(crashes: CrashRow[], scrapeRows: ScrapeRow[],
  seconds: number, extraKeys: string[] = []): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  await loadCrashBank(ctx);
  await loadLayerKeys(ctx, extraKeys);
  const step = 0.05;
  for (let moment = step; moment < seconds; moment = Math.round((moment + step) * 1000) / 1000) {
    const when = moment;
    ctx.suspend(when).then(() => {
      const events: CrashEvent[] = crashes.filter((row) => Math.abs(row[0] - when) < step / 2)
        .map((row) => ({ size: row[1], kind: row[2], isWheelHit: false, isKnock: !!row[5],
          isOwn: row[3], distanceM: row[4], part: row[6], layer: row[7], layerKey: row[8],
          noLayer: !!row[9] }));
      const scrapes: ScrapeEvent[] = scrapeRows.filter((row) => when >= row[0] && when < row[1])
        .map((row) => ({ key: row, speed: row[2], isOwn: row[3], distanceM: row[4],
          isPart: !!row[5] }));
      playCrashes(ctx, ctx.destination, ctx.destination, events);
      updateScrapes(ctx, ctx.destination, ctx.destination, scrapes, step);
      return ctx.resume();
    }).catch(() => {});
  }
  const done = await ctx.startRendering();
  return Array.from(done.getChannelData(0));
}

/**
 * Makes a button.
 * @param parent where to put it
 * @param label its text
 * @param onTap what it does
 * @returns the button
 */
function makeButton(parent: HTMLElement, label: string, onTap: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = label;
  button.style.cssText = 'min-height:48px;min-width:64px;padding:6px 12px;margin:3px;'
    + 'font:bold 15px monospace;background:#2a2230;color:#f6eee6;border:2px solid #6e3a1c;'
    + 'border-radius:4px;touch-action:manipulation';
  button.addEventListener('click', onTap);
  parent.appendChild(button);
  return button;
}

/**
 * The variant that plays: the picked one, or with AUTO the one the engine level gives (as the
 * game does: enginefamily.ts variantFor).
 * @param page the page state
 * @returns M or X
 */
function playing(page: Page): string {
  return page.variant === 'auto' ? variantFor(page.fam as FamilyId, page.level) : page.variant;
}

/**
 * Starts the audio context on the first tap and loads the picked sounds into a voice.
 * @param page the page state
 */
async function pickSounds(page: Page): Promise<void> {
  if (!page.ctx) {
    page.ctx = new AudioContext();
    page.manifest = await fetchManifest(SOUND_BASE);
  }
  if (page.ctx.state === 'suspended') await page.ctx.resume();
  if (!page.manifest) return;
  const which = playing(page);
  page.status.textContent = 'loading ' + page.fam + ' ' + which + ' ...';
  const bank = await loadBank(page.ctx, page.manifest, page.fam, which, SOUND_BASE);
  if (page.voice) page.voice.stop();
  page.bank = bank;
  page.voice = createSampleVoice(page.ctx, page.ctx.destination, bank,
    toneOfCar(page.fam + which, 2));
  page.slider.min = String(bank.points[0]);
  page.slider.max = String(bank.points[bank.points.length - 1]);
  page.rpm = Math.max(bank.points[0], Math.min(bank.points[bank.points.length - 1], page.rpm));
  page.slider.value = String(page.rpm);
  page.status.textContent = page.fam + ' ' + which + ' ready';
}

/**
 * One tick of the page: the sweep, the smoothing, the voice.
 * @param page the page state
 */
function tick(page: Page): void {
  const { ctx, voice, bank } = page;
  if (!ctx || !voice || !bank) return;
  const low = bank.points[0], high = bank.points[bank.points.length - 1];
  if (page.sweepAt >= 0) {
    const since = (performance.now() - page.sweepAt) / 1000;
    if (since < SWEEP_UP_S) {
      page.rpm = low + (high - low) * since / SWEEP_UP_S;
      page.throttleTarget = 1;
    } else if (since < SWEEP_UP_S + SWEEP_DOWN_S) {
      const back = (since - SWEEP_UP_S) / SWEEP_DOWN_S;
      page.rpm = high - (high - low) * Math.sqrt(back);
      page.throttleTarget = 0;
    } else {
      page.rpm = low;
      page.sweepAt = -1;
    }
    page.slider.value = String(page.rpm);
  }
  page.throttle += (page.throttleTarget - page.throttle) * 0.4;
  const boostGoal = page.hasTurbo ? page.throttle : 0;
  page.boost += (boostGoal - page.boost) * 0.06;
  const input = { rpm: page.rpm, throttle: page.throttle, boost: page.boost, gear: page.gear };
  const now = ctx.currentTime;
  voice.update(input, now);
  stepTriggers(page.triggers, voice, input, page.backfires, now);
  page.rpmText.textContent = 'RPM ' + Math.round(page.rpm) + '   throttle '
    + page.throttle.toFixed(2) + '   boost ' + page.boost.toFixed(2);
}

/**
 * A row of exclusive choices.
 * @param parent where to put it
 * @param title the row's name
 * @param names [value, label] choices
 * @param onPick called with the value
 */
function addChoice(parent: HTMLElement, title: string, names: [string, string][],
  onPick: (value: string) => void): void {
  const row = document.createElement('div');
  row.textContent = title;
  row.style.cssText = 'margin-top:8px;font-size:13px;color:#b3a39b';
  parent.appendChild(row);
  const buttons: HTMLButtonElement[] = [];
  names.forEach(([value, label], idx) => {
    buttons.push(makeButton(row, label, () => {
      buttons.forEach((btn, other) => {
        btn.style.borderColor = other === idx ? '#ff7a1a' : '#6e3a1c';
      });
      onPick(value);
    }));
  });
  buttons[0].style.borderColor = '#ff7a1a';
}

/**
 * The ENGINE LEVEL slider (1-10): with AUTO the version follows it, as in the game.
 * @param root the page
 * @param page the page state
 * @param reload loads the sounds again
 */
function addLevel(root: HTMLElement, page: Page, reload: () => void): void {
  const text = document.createElement('div');
  text.style.cssText = 'margin-top:8px;font-size:13px;color:#b3a39b';
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '1';
  slider.max = '10';
  slider.value = String(page.level);
  slider.style.cssText = 'width:100%;min-height:44px;accent-color:#ff7a1a';
  const show = () => {
    text.textContent = 'ENGINE LEVEL ' + page.level + ' -> ' + (playing(page) === 'X'
      ? 'R2 meatier' : 'R2 meaty') + ' (AUTO)';
  };
  slider.addEventListener('input', () => {
    const before = playing(page);
    page.level = Number(slider.value);
    show();
    if (page.variant === 'auto' && playing(page) !== before) reload();
  });
  root.appendChild(text);
  root.appendChild(slider);
  show();
}

/**
 * Mounts the test page over the menu.
 */
export function mountSoundTest(): void {
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#17141b;color:#f6eee6;'
    + 'font:14px monospace;padding:10px 14px;overflow:auto;box-sizing:border-box';
  document.body.appendChild(root);
  const title = document.createElement('div');
  title.textContent = 'SOUND TEST - tap SOUND ON, pick, listen';
  title.style.cssText = 'font:bold 16px monospace;color:#ff7a1a';
  root.appendChild(title);
  const page: Page = { ctx: null, manifest: null, fam: 'i4', variant: 'auto', level: 4, bank: null,
    voice: null, rpm: 800, throttleTarget: 0, throttle: 0, boost: 0, hasTurbo: false, gear: 1,
    sweepAt: -1, triggers: newTriggers(), backfires: 0, status: document.createElement('div'),
    slider: document.createElement('input'), rpmText: document.createElement('div') };
  const reload = () => {
    pickSounds(page).catch((err) => { page.status.textContent = String(err); });
  };
  makeButton(root, 'SOUND ON', reload);
  addChoice(root, 'FAMILY', FAMILY_NAMES, (value) => { page.fam = value; reload(); });
  addChoice(root, 'VARIANT', VARIANT_NAMES, (value) => { page.variant = value; reload(); });
  addLevel(root, page, reload);
  page.slider.type = 'range';
  page.slider.style.cssText = 'width:100%;min-height:44px;margin-top:10px;accent-color:#ff7a1a';
  page.slider.addEventListener('input', () => { page.rpm = Number(page.slider.value); });
  root.appendChild(page.rpmText);
  root.appendChild(page.slider);
  const hold = makeButton(root, 'THROTTLE (hold)', () => {});
  hold.style.minWidth = '170px';
  hold.addEventListener('pointerdown', () => { page.throttleTarget = 1; page.sweepAt = -1; });
  for (const evName of ['pointerup', 'pointerleave', 'pointercancel']) {
    hold.addEventListener(evName, () => { if (page.sweepAt < 0) page.throttleTarget = 0; });
  }
  makeButton(root, 'SWEEP', () => { page.sweepAt = performance.now(); });
  const shot = (kind: 'gear' | 'blowoff' | 'pops') => () => {
    if (page.voice && page.ctx) page.voice.oneShot(kind, page.ctx.currentTime);
  };
  makeButton(root, 'GEAR', shot('gear'));
  makeButton(root, 'BLOW-OFF', shot('blowoff'));
  makeButton(root, 'POPS', shot('pops'));
  const turbo = makeButton(root, 'TURBO: off', () => {
    page.hasTurbo = !page.hasTurbo;
    turbo.textContent = 'TURBO: ' + (page.hasTurbo ? 'on' : 'off');
  });
  page.status.style.marginTop = '8px';
  root.appendChild(page.status);
  setInterval(() => tick(page), STEP_MS);
  // (the tools read it)
  (window as unknown as { __soundPage: Page }).__soundPage = page;
  (window as unknown as { __soundDemo: typeof renderDemo }).__soundDemo = renderDemo;
  (window as unknown as { __sirenDemo: typeof renderSirenPass }).__sirenDemo = renderSirenPass;
  (window as unknown as { __crashDemo: typeof renderCrashDemo }).__crashDemo = renderCrashDemo;
  (window as unknown as { __layersDemo: typeof renderLayersDemo }).__layersDemo = renderLayersDemo;
  (window as unknown as { __tyreDemo: typeof renderTyreDemo }).__tyreDemo = renderTyreDemo;
  (window as unknown as { __partsDemo: typeof renderPartsDemo }).__partsDemo = renderPartsDemo;
  (window as unknown as { __bitsDemo: typeof renderBitsDemo }).__bitsDemo = renderBitsDemo;
  (window as unknown as { __rimDemo: typeof renderRimDemo }).__rimDemo = renderRimDemo;
  (window as unknown as { __rimList: typeof rimDemoList }).__rimList = rimDemoList;
  installLevels();
  installWorst();
}
