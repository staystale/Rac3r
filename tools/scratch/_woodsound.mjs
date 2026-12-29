// _woodsound.mjs - THE WOODEN DECK'S SOUND FOR THE EAR: for each variant one ready-mixed file of
// 8 s, rendered offline through the game's own code at full level (the engine voice, the road
// voices): the engine and the tarmac at 50 km/h, over a 13 m deck, tarmac again; then at 100 km/h
// the same. Also tarmac-only (no deck) and engine-only, for comparison, and the levels (RMS dBFS)
// of each. node tools/scratch/_woodsound.mjs [out dir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';

const OUT = (process.argv[2] || 'woodsound') + '/';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext()).newPage();
page.setDefaultTimeout(240000);
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(server.url + '/?pc=1&guide=0&menu=0');
await page.waitForFunction('window.__game', null, { timeout: 120000 });

/** Page side: renders one mix. mode: 'engine' (no road), 'tarmac' (no deck), or a variant 0..2. */
async function mix(mode) {
  return page.evaluate(async (which) => {
    const levels = await import('/src/audiolevels.ts');
    const road = await import('/src/audioroad.ts');
    const woodSound = await import('/src/audiowood.ts');
    const samples = await import('/src/audiosamples.ts');
    const nav = await import('/src/audionew.ts');
    const man = await samples.fetchManifest(nav.SOUND_BASE);
    const SECONDS = 8, DECK_M = 13;
    const rate = man.sampleRate, ctx = new OfflineAudioContext(1, SECONDS * rate, rate);
    // the speed (m/s) at a time: 50 km/h, an acceleration from 3.6 s to 4.4 s, then 100 km/h
    const speedAt = (time) => {
      const slow = 50 / 3.6, fast = 100 / 3.6;
      if (time < 3.6) return slow;
      if (time > 4.4) return fast;
      const share = (time - 3.6) / 0.8;
      return slow + (fast - slow) * share * share * (3 - 2 * share);
    };
    // the deck: 13 m long, entered at 1.5 s and at 5.5 s
    const deck = [[1.5, 1.5 + DECK_M / (50 / 3.6)], [5.5, 5.5 + DECK_M / (100 / 3.6)]];
    const isDeck = (time) => deck.some(([from, to]) => time >= from && time < to);
    const knockOnly = typeof which === 'string' && which.startsWith('knock');
    if (knockOnly) woodSound.forceWoodRumble(true, Number(which.slice(5)));
    else if (typeof which === 'number') woodSound.forceWoodRumble(true, which);
    else woodSound.forceWoodRumble(false);
    const bank = await samples.loadBank(ctx, man, 'i4', 'M', nav.SOUND_BASE);
    const voice = knockOnly ? null : samples.createSampleVoice(ctx, ctx.destination, bank,
      samples.toneOfCar('i4M', 2));
    const idle = bank.points[0], top = bank.points[bank.points.length - 1];
    if (knockOnly) {
      await levels.until(() => {
        woodSound.updateWoodRumble(ctx, ctx.destination, 'wood', 10, 0);
        return true;
      });
    } else if (which !== 'engine') {
      await levels.until(() => road.updateRoadSounds(ctx, ctx.destination,
        levels.roadCar(speedAt(0), 'tarmac'), 0));
    }
    levels.onClock(ctx, (time) => {
      const speed = speedAt(time), accel = time > 3.6 && time < 4.4;
      voice?.update({ rpm: idle + (top - idle) * (0.16 + 0.34 * speed / 27.8),
        throttle: accel ? 0.7 : 0.25, boost: 0, gear: 3 }, time);
      if (knockOnly) {
        woodSound.updateWoodRumble(ctx, ctx.destination, isDeck(time) ? 'wood' : 'tarmac', speed,
          time);
      } else if (which !== 'engine') {
        road.updateRoadSounds(ctx, ctx.destination, levels.roadCar(speed,
          isDeck(time) && typeof which === 'number' ? 'wood' : 'tarmac'), time);
      }
    }, SECONDS);
    const buffer = await ctx.startRendering();
    woodSound.forceWoodRumble(false);
    return Array.from(buffer.getChannelData(0));
  }, mode);
}

const rmsDb = (samples, from, to) => {
  const part = samples.slice(Math.round(from * 22050), Math.round(to * 22050));
  return 20 * Math.log10(Math.sqrt(part.reduce((sum, value) => sum + value * value, 0)
    / part.length) || 1e-9);
};
const jobs = [['engine-only', 'engine'], ['tarmac-only', 'tarmac'], ['knock-1', 'knock0'],
  ['knock-3', 'knock1'], ['wood-1c', 0], ['wood-3c', 1]];
for (const [name, mode] of jobs) {
  const samples = await mix(mode);
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  const kept = peak > 0.98 ? samples.map((value) => value * 0.98 / peak) : samples;
  writeFileSync(`${OUT}${name}.wav`, wavBytes(Float64Array.from(kept)));
  console.log(name, 'peak', peak.toFixed(3), 'deck 50 km/h', rmsDb(samples, 1.5, 2.4).toFixed(1),
    'dB; deck 100 km/h', rmsDb(samples, 5.5, 5.95).toFixed(1), 'dB; whole', rmsDb(samples, 0, 8)
      .toFixed(1), 'dB');
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
