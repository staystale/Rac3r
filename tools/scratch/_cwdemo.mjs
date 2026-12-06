// the ?crowdwind demos, rendered offline THROUGH the game's own audiocrowdwind.ts (its levels, its
// loops, its glide): crowd-r1-start.wav, crowd-r1-rally.wav, wind-r1-speed.wav into the folder given
// (default C:/Users/Admin/Desktop/G/rac3r/_listen). node tools/scratch/_cwdemo.mjs [folder]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const outDir = process.argv[2] || 'C:/Users/Admin/Desktop/G/rac3r/_listen';
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
const render = (name, secs, frame) => p.evaluate(async ([secs, frameSrc]) => {
  const cw = await import('/src/audiocrowdwind.ts');
  const frame = new Function('return ' + frameSrc)();
  const ctx = new OfflineAudioContext(1, Math.round(secs * 22050), 22050);
  // load the files (the first frame starts it), wait until the voices exist
  cw.updateCrowdWind(ctx, ctx.destination, ctx.destination, { vx: 0, vy: 0 }, 0);
  while (!cw.crowdWindDebug().loaded) {
    await new Promise(r => setTimeout(r, 50));
    cw.setCrowdScene({ stadium: 0, crowdM: Infinity });
    cw.updateCrowdWind(ctx, ctx.destination, ctx.destination, { vx: 0, vy: 0 }, 0);
  }
  for (let t = 0; t < secs; t += 1 / 60) {
    const f = frame(t, cw);
    cw.setCrowdScene(f.scene);
    cw.updateCrowdWind(ctx, ctx.destination, ctx.destination, { vx: f.speed, vy: 0 }, t);
  }
  const buf = await ctx.startRendering();
  return Array.from(buf.getChannelData(0));
}, [secs, frame]);
const save = (name, samples) => {
  writeFileSync(`${outDir}/${name}`, wavBytes(Float64Array.from(samples)));
  let sum = 0, peak = 0; for (const v of samples) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  console.log(name, (samples.length / 22050).toFixed(1) + ' s', 'rms', (10 * Math.log10(sum / samples.length)).toFixed(1), 'dB peak', (20 * Math.log10(peak)).toFixed(1), 'dB');
};
// a stadium start as the game ran it (_cwstart.mjs on thruston): the fly-in and the countdown
// ~5.8 s of full crowd (the load screen's end to the green), then 2 s fade from the green
const GREEN = 6;
save('crowd-r1-start.wav', await render('start', 11, `(t) => ({ speed: 0, scene: { stadium: t < ${GREEN} ? 1 : Math.max(0, 1 - (t - ${GREEN}) / 2), crowdM: Infinity } })`));
// a rally stage pass: 60 km/h along a road whose crowd stands 18 m off its middle, -80 m .. +80 m
save('crowd-r1-rally.wav', await render('rally', 11, `(t) => ({ speed: 60 / 3.6, scene: { stadium: 0, crowdM: Math.hypot(-80 + t * 60 / 3.6 * 1, 18) } })`));
// a top-speed run: 100 km/h up to 290 km/h over 19 s, then held 3 s
save('wind-r1-speed.wav', await render('wind', 22, `(t) => ({ speed: (100 + 190 * Math.min(1, t / 19)) / 3.6, scene: { stadium: 0, crowdM: Infinity } })`));
await b.close(); srv.stop();
