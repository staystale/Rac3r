// surfacevardemo.mjs - THE SURFACE VARIATION ENGINE, 20 s on one ground at a steady
// speed, NOW (the game's one looping recording) and WITH the engine (src/audiosurfaceset.ts: that
// ground's own recordings in src/audiosurfacevar.ts's voices - random offsets, drifts and slow
// crossfades - and, on gravel and dirt, the rare stones), one WAV each (the listening-page rule).
// Also the cost: voices alive (max), the JS ms a frame, and the offline render's ms per second of
// audio (the audio thread's proxy). SURF=gravel|dirt|grass|snow, SPEED=m/s (default 15).
//   CHECK_PORT=8095 node tools/surfacevardemo.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 44100, SECONDS = 20, FRAME_S = 1 / 60, LEVEL = 0.3;
const SURF = process.env.SURF || 'gravel', SPEED = Number(process.env.SPEED || 15);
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
  const out = await page.evaluate(async ([rate, seconds, frameS, level, surf, speed]) => {
    const varied = await import('/src/audiosurfacevar.ts');
    const sets = await import('/src/audiosurfaceset.ts');
    const man = await (await fetch('assets/sound/manifest.json')).json();
    const decoder = new OfflineAudioContext(1, 1, rate);
    const load = async (rel) => decoder.decodeAudioData(await (await fetch('assets/sound/' + rel)).arrayBuffer());
    const roadfx = man.roadfx, more = roadfx.variants;
    const files = { gravel: await load(roadfx.gravel), grass: await load(roadfx.grass),
      snow: await Promise.all(roadfx.snow.map(load)), ice: [],
      more: { gravel: await Promise.all(more.gravel.map(load)), dirt: await Promise.all(more.dirt.map(load)),
        grass: await Promise.all(more.grass.map(load)), snow: await Promise.all(more.snow.map(load)),
        sand: await Promise.all(more.sand.map(load)), mud: await Promise.all(more.mud.map(load)),
        ping: await load(more.stone.ping), thud: await load(more.stone.thud),
        extra: { ice: [], mudBed: [], roll: [] } } };
    const buffer = surf === 'grass' || surf === 'mud' ? files.grass : surf === 'snow' ? files.snow[1]
      : files.gravel;
    const key = surf === 'snow' ? null : surf;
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
        const set = sets.makeSurfaceSets(ctx, ctx.destination, files);
        const loopOf = surf === 'snow' ? set.snow[1] : set.loops[key];
        const count = Math.floor(seconds / frameS);
        for (let i = 0; i < count; i++) {
          ctx.suspend(Math.floor(i * frameS * rate / 128) * 128 / rate).then(() => {
            const t0 = performance.now();
            if (surf === 'snow') varied.stepVaried(loopOf, level, 1, ctx.currentTime, 0.05, rnd, speed);
            else sets.stepSurfaceSets(set, key, level, 1, speed, ctx.currentTime, 0.05, rnd);
            stepMs += performance.now() - t0; steps++;
            maxVoices = Math.max(maxVoices, varied.variedVoiceCount(loopOf));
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
  }, [RATE, SECONDS, FRAME_S, LEVEL, SURF, SPEED]);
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
