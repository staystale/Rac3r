// the ?crowdwind option demos, rendered offline THROUGH the game's own code: audiocrowdwind.ts (the
// crowd and the wind: its levels, loops, glide; tuneGains sets the option's gain), crowdscene.ts
// (standEdgeDistance: the stand's nearest edge) and audionew.ts (the baked engine voice of the car),
// mixed at the game's real relative levels. Each SET of three options shares one gain, so the
// loudest file's peak is 0.7 and the three differ only by their option's level:
//   cw-v1/2/3-stand.wav  hatch-rwd at 150 km/h past a 45 x 11 m grandstand, its edge 15 m off the line
//   cw-v1/2/3-rally.wav  hatch-rwd at 90 km/h past a rally crowd 18 m off the line
//   cw-w1/2/3.wav        lambo-awd, 140 -> 260 km/h
// The engine's rpm / gear are a scripted shift pattern from the car's own gears (not a driven run).
// node tools/scratch/_cwdemo.mjs [folder]   (default tools/scratch/out, untracked)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const outDir = process.argv[2] || 'tools/scratch/out';
mkdirSync(outDir, { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
// (a fresh page for each: audionew.ts keeps one voice, tied to the context it was made on)
const render = async (carId, secs, frameSrc, tune) => {
  const ctxBrowser = await b.newContext({ viewport: { width: 844, height: 390 } });
  const p = await ctxBrowser.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
  const result = await p.evaluate(async ([carId, secs, frameSrc, tune]) => {
  const cw = await import('/src/audiocrowdwind.ts'), nw = await import('/src/audionew.ts');
  const sc = await import('/src/game/crowdscene.ts');
  cw.tuneGains(tune);
  const veh = await import('/src/vehicle.ts');
  const spec = veh.makeCar(carId).spec;
  const frame = new Function('sc', 'return ' + frameSrc)(sc);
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
}, [carId, secs, frameSrc, tune]);
  await ctxBrowser.close();
  return result;
};
// the three options of a set rendered, one common gain (the loudest peak -> 0.7), written
const saveSet = (names, sets) => {
  let peak = 0; for (const samples of sets) for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const gain = 0.7 / peak;
  sets.forEach((samples, i) => {
    const out = Float64Array.from(samples, (v) => v * gain);
    writeFileSync(`${outDir}/${names[i]}`, wavBytes(out));
    let sum = 0, top = 0; for (const v of out) { sum += v * v; top = Math.max(top, Math.abs(v)); }
    console.log(names[i], (out.length / 22050).toFixed(1) + ' s', 'rms', (10 * Math.log10(sum / out.length)).toFixed(1), 'dB, peak', top.toFixed(2));
  });
  console.log('  set gain x' + gain.toFixed(2));
};
const PASS = [0.45, 0.6, 0.8], WIND = [1.0, 1.3, 1.6];
// a grandstand 45 x 11 m, 15 m (its edge) from the line the car drives along x, at 150 km/h
const STAND = `(t) => { const x = -250 + t * 150 / 3.6; return { speed: 150 / 3.6, scene: { stadium: 0,
  crowdM: sc.standEdgeDistance({ x: 0, y: 20.5, w: 45, h: 11, rot: 0 }, x, 0) } }; }`;
// a rally crowd 18 m off the line (the stage dressing's offset), 90 km/h
const RALLY = `(t) => { const x = -140 + t * 90 / 3.6; return { speed: 90 / 3.6, scene: { stadium: 0,
  crowdM: Math.hypot(x, 18) } }; }`;
const WINDRUN = `(t) => ({ speed: (140 + 120 * Math.min(1, t / 15)) / 3.6, scene: { stadium: 0, crowdM: Infinity } })`;
for (const [tag, car, secs, src, levels, key, names] of [
  ['stand', 'hatch-rwd', 13, STAND, PASS, 'pass', [1, 2, 3].map((n) => `cw-v${n}-stand.wav`)],
  ['rally', 'hatch-rwd', 12, RALLY, PASS, 'pass', [1, 2, 3].map((n) => `cw-v${n}-rally.wav`)],
  ['wind', 'lambo-awd', 17, WINDRUN, WIND, 'wind', [1, 2, 3].map((n) => `cw-w${n}.wav`)]]) {
  const sets = [];
  for (const level of levels) sets.push(await render(car, secs, src, { [key]: level }));
  console.log(tag, key, levels.join(' / '));
  saveSet(names, sets);
}
await b.close(); srv.stop();
