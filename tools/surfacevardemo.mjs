// surfacevardemo.mjs - THE SURFACE VARIATION ENGINE (?surfacevar=1), 20 s of gravel at a steady
// speed, NOW (one looping recording) and WITH the engine (src/audiosurfacevar.ts: several voices,
// random offsets, drifts and slow crossfades), one WAV each (the listening-page rule). Also the
// cost: voices alive (max), the JS ms a frame, and the offline render's ms per second of audio
// (the audio thread's proxy), plain against varied. SURF=grass|snow-0 picks another file.
//   CHECK_PORT=8095 node tools/surfacevardemo.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 44100, SECONDS = 20, FRAME_S = 1 / 60, LEVEL = 0.3;
const SURF = process.env.SURF || 'gravel';
const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/surfacevar/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/final2'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext()).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0`);
  const out = await page.evaluate(async ([rate, seconds, frameS, level, surf]) => {
    const varied = await import('/src/audiosurfacevar.ts');
    const man = await (await fetch('assets/sound/manifest.json')).json();
    const rel = surf === 'gravel' ? man.roadfx.gravel : surf === 'grass' ? man.roadfx.grass : man.roadfx.snow[0];
    const bytes = await (await fetch('assets/sound/' + rel)).arrayBuffer();
    const decoder = new OfflineAudioContext(1, 1, rate);
    const buffer = await decoder.decodeAudioData(bytes);
    let seed = 99;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const result = {};
    for (const mode of ['now', 'varied']) {
      const ctx = new OfflineAudioContext(1, rate * seconds, rate);
      let loop = null, maxVoices = 0, stepMs = 0, steps = 0;
      if (mode === 'now') {
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        source.buffer = buffer; source.loop = true; gain.gain.value = level;
        source.connect(gain); gain.connect(ctx.destination);
        source.start(0, rnd() * buffer.duration);
      } else {
        loop = varied.makeVaried(ctx, ctx.destination, [buffer]);
        const count = Math.floor(seconds / frameS);
        for (let i = 0; i < count; i++) {
          ctx.suspend(Math.floor(i * frameS * rate / 128) * 128 / rate + (i === 0 ? 0 : 0)).then(() => {
            const t0 = performance.now();
            varied.stepVaried(loop, level, 1, ctx.currentTime, 0.05, rnd);
            stepMs += performance.now() - t0; steps++;
            maxVoices = Math.max(maxVoices, varied.variedVoiceCount(loop));
            ctx.resume();
          }).catch(() => {});
        }
      }
      const t0 = performance.now();
      const rendered = await ctx.startRendering();
      result[mode] = { samples: Array.from(rendered.getChannelData(0)), maxVoices, renderMsPerS: (performance.now() - t0) / seconds,
        jsMsFrame: steps ? stepMs / steps : 0 };
    }
    return result;
  }, [RATE, SECONDS, FRAME_S, LEVEL, SURF]);
  let peak = 0;
  for (const mode of ['now', 'varied']) for (const val of out[mode].samples) peak = Math.max(peak, Math.abs(val));
  const norm = peak > 0 ? 0.9 / peak : 1;
  ['now', 'varied'].forEach((mode, i) => {
    const sig = Float64Array.from(out[mode].samples, (val) => val * norm);
    for (const dir of dirs) writeFileSync(`${dir}/surface-${SURF}-${i + 1}-${mode === 'now' ? 'now' : 'with-variation'}.wav`, wavBytes(sig));
    console.log(`${mode.padEnd(7)} voices max ${out[mode].maxVoices}  JS ${out[mode].jsMsFrame.toFixed(4)} ms/frame  render ${out[mode].renderMsPerS.toFixed(1)} ms per s of audio`);
  });
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
