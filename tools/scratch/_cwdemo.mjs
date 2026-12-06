// the ?crowdwind demos, rendered offline THROUGH the game's own code: audiocrowdwind.ts (the crowd
// and the wind: its levels, loops, glide) and audionew.ts (the baked engine voice of the car) mixed
// at the game's real relative levels, each file's peak normalised to 0.7:
// crowd-r1-start.wav (hatch, idling), crowd-r1-rally.wav (hatch at 60 km/h past a crowd),
// wind-r1-speed.wav (lambo-awd, 100 -> 290 km/h). The engine's rpm / gear are a scripted shift
// pattern from the car's own gears (not a driven run).
// node tools/scratch/_cwdemo.mjs [folder]   (default C:/Users/Admin/Desktop/G/rac3r/_listen)
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const outDir = process.argv[2] || 'C:/Users/Admin/Desktop/G/rac3r/_listen';
const srv = await startServer(); const b = await launchBrowser();
// (a fresh page for each: audionew.ts keeps one voice, tied to the context it was made on)
const render = async (carId, secs, frameSrc) => {
  const ctxBrowser = await b.newContext({ viewport: { width: 844, height: 390 } });
  const p = await ctxBrowser.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
  const result = await p.evaluate(async ([carId, secs, frameSrc]) => {
  const cw = await import('/src/audiocrowdwind.ts'), nw = await import('/src/audionew.ts');
  const veh = await import('/src/vehicle.ts');
  const spec = veh.makeCar(carId).spec;
  const frame = new Function('return ' + frameSrc)();
  const ctx = new OfflineAudioContext(1, Math.round(secs * 22050), 22050);
  // rpm / gear from the speed: the lowest gear that stays under the car's upshift rpm
  const engineAt = (speed, idle) => {
    if (idle) return { rpm: spec.idleRpm || 900, gear: 1, thr: 0 };
    for (let g = 1; g <= spec.gears.length; g++) {
      const rpm = speed / (spec.wheelR || 0.3) * spec.gears[g - 1] * spec.finalDrive * 60 / (2 * Math.PI);
      if (rpm <= spec.upshiftRpm || g === spec.gears.length) return { rpm: Math.max(spec.idleRpm || 900, Math.min(spec.redline, rpm)), gear: g, thr: 1 };
    }
  };
  const make = (speed, idle) => { const e = engineAt(speed, idle);
    return { rpm: e.rpm, gear: e.gear, throttleUsed: e.thr, boost: 0, backfires: 0, spec: { id: carId, cyl: spec.cyl }, levels: null, vx: speed, vy: 0 }; };
  const step = (t, f) => {
    const car = make(f.speed, f.idle);
    nw.updateNewSound(ctx, ctx.destination, car, t);
    cw.setCrowdScene(f.scene);
    cw.updateCrowdWind(ctx, ctx.destination, ctx.destination, car, t);
  };
  // load the files (the first frames start it), wait until both voices exist
  const f0 = frame(0);
  while (!(cw.crowdWindDebug().loaded && nw.newSoundDebug())) {
    await new Promise(r => setTimeout(r, 50)); step(0, f0);
  }
  for (let t = 0; t < secs; t += 1 / 60) step(t, frame(t));
  const buf = await ctx.startRendering();
  return Array.from(buf.getChannelData(0));
}, [carId, secs, frameSrc]);
  await ctxBrowser.close();
  return result;
};
const save = (name, samples) => {
  let peak = 0; for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const gain = 0.7 / peak;
  const out = Float64Array.from(samples, (v) => v * gain);
  writeFileSync(`${outDir}/${name}`, wavBytes(out));
  let sum = 0; for (const v of out) sum += v * v;
  console.log(name, (out.length / 22050).toFixed(1) + ' s', 'rms', (10 * Math.log10(sum / out.length)).toFixed(1), 'dB, peak 0.7 (raw peak', (20 * Math.log10(peak)).toFixed(1), 'dB, x' + gain.toFixed(1) + ')');
};
const GREEN = 6;
save('crowd-r1-start.wav', await render('hatch-rwd', 11, `(t) => ({ speed: 0, idle: true, scene: { stadium: t < ${GREEN} ? 1 : Math.max(0, 1 - (t - ${GREEN}) / 2), crowdM: Infinity } })`));
save('crowd-r1-rally.wav', await render('hatch-rwd', 11, `(t) => ({ speed: 60 / 3.6, scene: { stadium: 0, crowdM: Math.hypot(-80 + t * 60 / 3.6, 18) } })`));
save('wind-r1-speed.wav', await render('lambo-awd', 22, `(t) => ({ speed: (100 + 190 * Math.min(1, t / 19)) / 3.6, scene: { stadium: 0, crowdM: Infinity } })`));
await b.close(); srv.stop();
