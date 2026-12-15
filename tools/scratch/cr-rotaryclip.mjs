// cr-rotaryclip.mjs - renders the IN-GAME rotary voices (audiosamples.ts, the baked rotary
// families, an OfflineAudioContext) through the candidate tool's timeline: idle, a blip, a rev
// up, a high-rev pass (Doppler pitch + distance gain). 7.4 s per car, peak-limited as the
// candidates were, WAV into the folder given. Needs the bake done (assets/sound/).
//   CHECK_PORT=8192 node tools/scratch/cr-rotaryclip.mjs <outDir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes, rms } from '../lib/dsp.mjs';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext()).newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, server.url + '/?menu=1&guide=0&soundtest=1&rotary=1', 'window.__soundDemo');
  const cars = [['rx7', 'rotary2', 850, 7500], ['787b', 'rotary4', 2500, 9500],
    ['ref-i4', 'i4', 800, 7500], ['ref-v8', 'v8', 650, 6500]];
  for (const [name, fam, idle, top] of cars) {
    const samples = await page.evaluate(async ([famId, idleRpm, topRpm]) => {
      const sampler = await import('/src/audiosamples.ts');
      const man = await sampler.fetchManifest('assets/sound/'), rate = man.sampleRate;
      const seconds = 7.4, ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
      const bank = await sampler.loadBank(ctx, man, famId, 'M', 'assets/sound/');
      const out = ctx.createGain();
      out.connect(ctx.destination);
      const voice = sampler.createSampleVoice(ctx, out, bank, sampler.toneOfCar('cr' + famId, 1.3));
      const rpmAt = (t) => {
        if (t < 1.3) return idleRpm * (1 + 0.025 * Math.sin(t * 5.1));
        if (t < 1.7) { const u = (t - 1.3) / 0.4; return idleRpm + (idleRpm * 1.3) * Math.sin(Math.PI * u) ** 2; }
        if (t < 2.0) return idleRpm;
        if (t < 4.2) { const u = (t - 2) / 2.2; return idleRpm + (topRpm - idleRpm) * (1 - (1 - u) ** 1.7); }
        return topRpm * (1 - 0.012 * Math.sin((t - 4.2) * 2.2));
      };
      for (let t = 0; t < seconds; t += 1 / 60) {
        let pitch = 1, gain = 1;
        if (t >= 4.2) {
          const mid = 5.55, x = 55 * (t - mid), dist = Math.hypot(x, 9), vr = 55 * x / dist;
          const blend = Math.min(1, (t - 4.2) / 0.7), w = blend * blend * (3 - 2 * blend);
          pitch = 1 + (343 / (343 + vr) - 1) * w;
          gain = 1 + (Math.max(0.3, Math.min(1.35, (14 / dist) ** 0.8)) - 1) * w;
        }
        out.gain.setValueAtTime(gain, t);
        const throttle = t < 1.3 ? 0.15 : t < 4.2 ? 1 : 0.85;
        voice.update({ rpm: rpmAt(t), throttle, gear: 1, boost: 0, pitch }, t);
      }
      const done = await ctx.startRendering();
      return Array.from(done.getChannelData(0));
    }, [fam, idle, top]);
    let sig = Float64Array.from(samples), peak = 0;
    for (const v of sig) peak = Math.max(peak, Math.abs(v));
    const dbRms = 20 * Math.log10(rms(sig));
    // no level change: the clip is as the game plays it (peak and rms reported)
    writeFileSync(`${name.startsWith('ref') ? 'tools/scratch/out' : OUT}/ingame-${name}.wav`, wavBytes(sig));
    console.log(`${name}: ${(sig.length / 22050).toFixed(2)} s peak ${(20 * Math.log10(peak)).toFixed(1)} rms ${dbRms.toFixed(1)} dBFS`);
  }
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
} finally { await browser.close(); server.stop(); }
