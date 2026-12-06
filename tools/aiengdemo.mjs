// aiengdemo.mjs - THE DISTANCE LAW AND THE OTHER CARS' ENGINES, FOR THE EAR (owner 12-05: easy to
// play, pre-mixed): rendered OFFLINE through the game's own code in an OfflineAudioContext, with
// ?sounddist=1&aiengines=1.
//  - dist-ingame.wav: another car's light, medium and heavy crash at 10, 40, 100 and 250 m
//    (audiocrash.ts playCrashes: sizes 3 / 7.5 / 14 m/s), then the siren (audiosiren.ts) driving
//    toward you from 300 m, past, and away
//  - ai-r1-pass.wav: the real game's cars on the highway, recorded each frame as game/aiengines.ts
//    hands them to the sound (your car, the cars within reach, the parked ones) and replayed
//    through audioaiengines.ts's updateAiEngines, your own engine under it (audiosamples.ts)
//   CHECK_PORT=8091 node tools/aiengdemo.mjs [outdir ...]   (default tools/scratch/out/)
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2)
  : [fileURLToPath(new URL('./scratch/out/', import.meta.url))];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const RATE = 22050;

/** Page side: the crashes at distances, then the siren passing, offline. */
async function renderDistance() {
  const crash = await import('/src/audiocrash.ts');
  const siren = await import('/src/audiosiren.ts');
  const nav = await import('/src/audionew.ts');
  const length = 14 + 4 * 12 * 0.0 + 22;
  const ctx = new OfflineAudioContext(1, Math.ceil(length * 22050), 22050);
  const out = ctx.createGain();
  out.connect(ctx.destination);
  await crash.loadCrashBank(ctx);
  const SIZES = [['light', 3], ['medium', 7.5], ['heavy', 14]];
  const events = [];
  let when = 0.5;
  for (const dist of [10, 40, 100, 250]) {
    for (const [, size] of SIZES) { events.push({ when, size, dist }); when += 1.1; }
    when += 0.6;
  }
  for (const event of events) {
    ctx.suspend(event.when).then(() => {
      crash.playCrashes(ctx, out, out, [{ size: event.size, kind: null, isWheelHit: false,
        isOwn: false, distanceM: event.dist }]);
      ctx.resume();
    });
  }
  // the siren: 300 m away to 300 m past you, 25 m/s, on a line 4 m beside yours
  let loop = nav.sirenLoopOf(ctx);
  for (let tries = 0; (!loop || loop === 'failed') && tries < 200; tries++) {
    await new Promise((done) => setTimeout(done, 20));
    loop = nav.sirenLoopOf(ctx);
  }
  const voices = siren.buildSirens(ctx, out, loop);
  const start = when + 1;
  for (let frame = 0; frame < 24 * 60; frame++) {
    const time = frame / 60, along = -300 + 25 * time;
    siren.updateSirenVoices(voices, [{ isOn: true, dx: 4, dy: along }, { isOn: false, dx: 0, dy: 0 }],
      start + time);
  }
  const buffer = await ctx.startRendering();
  return { samples: Array.from(buffer.getChannelData(0)), events: events.length, sirenAt: start };
}

/** Page side: records what the game hands the sound, each frame, for a while. */
async function record([seconds]) {
  const audio = window.__game.audio, orig = audio.aiEngines.bind(audio);
  const frames = [], t0 = performance.now();
  audio.aiEngines = (frame) => {
    orig(frame);
    const own = window.__game.car;
    frames.push({ time: (performance.now() - t0) / 1000, listener: { ...frame.listener },
      own: { rpm: own.rpm, gear: own.gear, throttle: own.throttleUsed || 0 },
      cars: frame.cars.slice(0, frame.count).map((entry) => ({ parked: entry.parked, isReal: entry.isReal,
        distM: entry.distM, key: entry.car.__demoKey ??= (window.__demoKeys = (window.__demoKeys || 0) + 1),
        car: { x: entry.car.x, y: entry.car.y, vx: entry.car.vx, vy: entry.car.vy, rpm: entry.car.rpm,
          gear: entry.car.gear, throttleUsed: entry.car.throttleUsed, partLost: entry.car.partLost,
          wreck: entry.car.wreck ? { power: entry.car.wreck.power } : null,
          levels: entry.car.levels || null, spec: { id: entry.car.spec.id, cyl: entry.car.spec.cyl,
            gears: entry.car.spec.gears, finalDrive: entry.car.spec.finalDrive, wheelR: entry.car.spec.wheelR,
            downshiftRpm: entry.car.spec.downshiftRpm, idleRpm: entry.car.spec.idleRpm,
            redline: entry.car.spec.redline } } })) });
  };
  await new Promise((done) => setTimeout(done, seconds * 1000));
  audio.aiEngines = orig;
  return frames;
}

/** Page side: replays recorded frames through the game's engine voices, your own under it. */
async function renderPass([frames, ownCar]) {
  const engines = await import('/src/audioaiengines.ts');
  const samples = await import('/src/audiosamples.ts');
  const family = await import('/src/enginefamily.ts');
  const start = frames[0].time, length = frames[frames.length - 1].time - start + 1;
  const ctx = new OfflineAudioContext(1, Math.ceil(length * 22050), 22050);
  const out = ctx.createGain();
  out.connect(ctx.destination);
  // (the banks the game loads for a live AudioContext are decoded again here, by loadBank)
  const man = await (await fetch('assets/sound/manifest.json')).json();
  const mine = await samples.loadBank(ctx, man, family.familyOfCar(ownCar, 4), 'M', 'assets/sound/');
  const voice = samples.createSampleVoice(ctx, out, mine, samples.toneOfCar(ownCar, 0));
  const cars = new Map();
  for (const frame of frames) {
    const now = frame.time - start;
    const list = frame.cars.map((entry) => {
      let held = cars.get(entry.key);
      if (!held) { held = { ...entry.car, spec: entry.car.spec }; cars.set(entry.key, held); }
      Object.assign(held, entry.car);
      return { car: held, parked: entry.parked, isReal: entry.isReal, distM: entry.distM };
    });
    engines.updateAiEngines(ctx, out, { listener: frame.listener, cars: list, count: list.length }, now);
    voice.update({ rpm: frame.own.rpm, gear: frame.own.gear, boost: 0, throttle: frame.own.throttle }, now);
  }
  const buffer = await ctx.startRendering();
  return Array.from(buffer.getChannelData(0));
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const save = (name, samples) => {
  let peak = 0;
  for (const val of samples) peak = Math.max(peak, Math.abs(val));
  const norm = peak > 0 ? 0.7 / peak : 1;
  for (const dir of dirs) writeFileSync(`${dir}/${name}.wav`, wavBytes(Float64Array.from(samples, (val) => val * norm)));
  console.log(name.padEnd(16), (samples.length / RATE).toFixed(1) + ' s', 'peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
};
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&sounddist=1&aiengines=1`);
  await page.mouse.click(400, 200);
  const dist = await page.evaluate(renderDistance);
  save('dist-ingame', dist.samples);
  console.log(`  ${dist.events} crashes (light / medium / heavy at 10, 40, 100, 250 m), the siren from ${dist.sirenAt.toFixed(1)} s`);
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
  await page.context().close();
  // the pass: the real highway, recorded, replayed
  const road = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(road, `${srv.url}/?pc=1&guide=0&menu=0&sounddist=1&aiengines=1&autopilot=1`);
  await road.mouse.click(400, 200);
  await road.evaluate(async () => {
    window.__game.launch('highway', 'hatch-rwd', { ai: 3, traffic: 1.5 });
    await new Promise((done) => setTimeout(done, 6000));
  });
  const frames = await road.evaluate(record, [Number(process.env.SECONDS || 30)]);
  const heard = new Map();
  for (const frame of frames) for (const entry of frame.cars) {
    const row = heard.get(entry.key) || { id: entry.car.spec.id, parked: entry.parked, near: 99 };
    row.near = Math.min(row.near, entry.distM);
    heard.set(entry.key, row);
  }
  console.log(`  recorded ${frames.length} frames, ${heard.size} cars within reach (` + [...heard.values()].map((row) =>
    `${row.id}${row.parked ? ' parked' : ''} ${row.near.toFixed(0)} m`).join(', ') + ')');
  save('ai-r1-pass', await road.evaluate(renderPass, [frames, 'hatch-rwd']));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
  await road.context().close();
} finally { await browser.close(); srv.stop(); }
