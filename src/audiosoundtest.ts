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
import type { SampleBank, SampleVoice, SoundManifest } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { variantFor } from './enginefamily.ts';
import type { FamilyId } from './enginefamily.ts';

const FAMILY_NAMES: [string, string][] = [['i4', 'I4'], ['v8', 'V8'], ['diesel', 'DIESEL']];
const VARIANT_NAMES: [string, string][] = [['auto', 'AUTO by level'], ['M', 'R2 meaty'],
  ['X', 'R2 meatier'], ['B', 'R1 sporty']];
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

/**
 * Renders one listening demo offline, through the voice of audiosamples.ts.
 * @param famId the family
 * @param varId the variant
 * @param kind 'drive' (the scripted drive) or 'shots' (each one-shot in turn)
 * @returns the mono samples at 22050 Hz
 */
async function renderDemo(famId: string, varId: string, kind: string): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate;
  // ('turbo': the same drive stretched 1.6 times, so the pull lasts and the whoosh builds)
  const stretch = kind === 'turbo' ? 1.6 : 1;
  const seconds = kind === 'shots' ? 14 : 10.5 * stretch;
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
    for (let time = 0; time < seconds; time += 1 / 60) {
      const car = demoDrive(time / stretch, points[0], points[points.length - 1]);
      // ('engine': no turbo, no blow-off, no pops - the engine alone)
      const isEngineOnly = kind === 'engine';
      const boost = car.throttle > 0 && !isEngineOnly ? Math.min(1, 0.15 + (time - 1) * 0.5) : 0;
      const input = { rpm: car.rpm, throttle: car.throttle, gear: car.gear, boost };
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
 * @param isRecording true: the baked recording's loop (?newsound); false: the generated siren
 * @returns the mono samples at 22050 Hz, 14 s
 */
async function renderSirenPass(isRecording: boolean): Promise<number[]> {
  const manifest = await fetchManifest(SOUND_BASE), rate = manifest.sampleRate, seconds = 14;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  const loop = isRecording ? await grabSound(ctx, SOUND_BASE, manifest.siren.file) : null;
  const voices = buildSirens(ctx, ctx.destination, undefined, loop);
  const spots = [{ isOn: true, dx: 0, dy: 0 }, { isOn: false, dx: 0, dy: 0 }];
  for (let time = 0; time < seconds; time += 1 / 60) {
    spots[0].dx = (time - seconds / 2) * SIREN_PASS_MPS;
    spots[0].dy = SIREN_PASS_LANE_M;
    updateSirenVoices(voices, spots, time);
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
 * @returns M, X or B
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
      ? 'R2 meatier' : playing(page) === 'M' ? 'R2 meaty' : 'R1 sporty') + ' (AUTO)';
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
}
