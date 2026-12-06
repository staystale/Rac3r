// roadsfxdemo.mjs - THE ROAD SOUNDS' LISTENING DEMOS (owner 12-05: easy to play, pre-mixed): drives
// the REAL game (the test track) and records every frame's telemetry, then renders it
// OFFLINE through the game's own code - src/audioroad.ts's updateRoadSounds (the squeal, the
// surface loops, the thumps) and src/audiosamples.ts's baked engine voice under it - in an
// OfflineAudioContext. 16-bit mono 22050 Hz WAV, peak-normalised to 0.7.
//   CHECK_PORT=8091 [ONLY=name,name] node tools/roadsfxdemo.mjs [outdir ...]   (default: the owner's listening folder)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { placeCar } from './lib/roadplace.mjs';
import { wavBytes } from './lib/dsp.mjs';

const dirs = process.argv.length > 2 ? process.argv.slice(2) : ['C:/Users/Admin/Desktop/G/rac3r/_listen'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const MAIN = [-60, -95, 0];
// a run: where, the speed, the keys held (for ms), a pause after
const PULL = [{ at: MAIN, speed: 15, keys: ['w'], ms: 4500 }, { at: MAIN, speed: 25, keys: ['w'], ms: 3500 }];
const RAIN_DRIVE = [{ at: MAIN, speed: 10, keys: ['w'], ms: 3500 },
  { at: MAIN, speed: 22, keys: ['w', 'd'], ms: 1500 }, { at: MAIN, speed: 30, keys: ['s'], ms: 2500 }];
const SNOW = [{ at: [37, -30, 0], speed: 4, keys: ['w'], ms: 1500 }, { at: [37, -30, 0], speed: 11, keys: ['w'], ms: 1500 },
  { at: [37, -30, 0], speed: 18, keys: ['w'], ms: 1500 }, { at: [37, -30, 0], speed: 16, keys: ['w', 'd', ' '], ms: 1800 }];
const ICE = [{ at: [-79, -30, 0], speed: 4, keys: ['w'], ms: 1500 }, { at: [-79, -30, 0], speed: 11, keys: ['w'], ms: 1500 },
  { at: [-79, -30, 0], speed: 18, keys: ['w'], ms: 1500 }, { at: [-79, -30, 0], speed: 16, keys: ['w', 'd', ' '], ms: 1800 }];
const DEMOS = {
  'road-r3-snow': { car: 'hatch-rwd', runs: SNOW },
  'road-r3-ice': { car: 'hatch-rwd', runs: ICE },
  'road-r2-motorway': { car: 'lambo-awd', runs: PULL },
  'rain-r1-light': { car: 'hatch-rwd', weather: 'rain', runs: RAIN_DRIVE },
  'rain-r1-heavy': { car: 'hatch-rwd', weather: 'heavy', runs: RAIN_DRIVE },
  'road-r1-tarmac': { car: 'seven-420r', runs: [
    { at: MAIN, speed: 20, keys: ['w', 'd'], ms: 1300 }, { at: MAIN, speed: 22, keys: ['w', 'a'], ms: 1300 },
    { at: MAIN, speed: 33, keys: ['s'], ms: 2500 }, { at: MAIN, speed: 26, keys: ['w', 'd', ' '], ms: 1800 },
    { at: MAIN, speed: 30, keys: ['w', 'a', ' '], ms: 1800 }, { at: MAIN, speed: 34, keys: [' ', 'd'], ms: 2800 } ] },
  'road-r1-gravel': { car: 'hatch-rwd', runs: [
    { at: [8, 25, 0], speed: 8, keys: ['w'], ms: 2400 }, { at: [8, 25, 0], speed: 16, keys: ['w', 'd', ' '], ms: 1500 },
    { at: [8, 30, 0], speed: 20, keys: ['w'], ms: 2000 } ] },
  'road-r1-grass': { car: 'hatch-rwd', runs: [
    { at: 'grass', speed: 8, keys: ['w'], ms: 2400 }, { at: 'grass', speed: 20, keys: ['w', 'd', ' '], ms: 1500 },
    { at: 'grass', speed: 24, keys: ['w'], ms: 2000 } ] },
  'road-r1-kerb': { car: 'hatch-rwd', runs: [
    { at: 'kerb', speed: 12, keys: ['w'], ms: 2000 }, { at: 'kerb', speed: 22, keys: ['w'], ms: 1500 },
    { at: [0, -95, 0], speed: 28, keys: ['w'], ms: 2500 } ] },
};

/** Page side: the recorder (every frame while on). */
async function startRecorder() {
  const game = window.__game, frames = [];
  const { WEATHER } = await import('/src/world/weather.ts');
  window.__rec = { frames, on: true };
  const tick = () => {
    if (!window.__rec.on) return;
    const car = game.car, t = car.t || {};
    frames.push({ time: performance.now() / 1000, rain: WEATHER.rain, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      groundVF: car.groundVF, groundVR: car.groundVR, rpm: car.rpm, gear: car.gear, boost: car.boost || 0,
      throttle: car.throttleUsed ?? (car.in ? car.in.throttle : 0),       surface: car.surface ? { id: car.surface.id, under: car.surface.under } : undefined,
      t: { ax: t.ax, satF: t.satF, satR: t.satR, slipSpeedF: t.slipSpeedF, slipSpeedR: t.slipSpeedR,
        lockedF: t.lockedF, lockedR: t.lockedR, vLong: t.vLong, vLat: t.vLat } });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Page side: renders the recorded frames offline through the game's code. */
async function render([frames, carId]) {
  const road = await import('/src/audioroad.ts');
  const samples = await import('/src/audiosamples.ts');
  const family = await import('/src/enginefamily.ts');
  const RATE = 22050, start = frames[0].time, length = frames[frames.length - 1].time - start + 1;
  const ctx = new OfflineAudioContext(1, Math.ceil(length * RATE), RATE);
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const man = await (await fetch('assets/sound/manifest.json')).json();
  const fam = family.familyOfCar(carId, 4) || 'i4';
  const bank = await samples.loadBank(ctx, man, fam, 'M', 'assets/sound/');
  const voice = samples.createSampleVoice(ctx, out, bank, samples.toneOfCar(carId, family.litresOfCar(carId)));
  for (const frame of frames) {
    const now = frame.time - start;
    road.updateRoadSounds(ctx, out, frame, now);
    road.updateRainSound(ctx, out, frame.rain, now);
    voice.update({ rpm: frame.rpm, gear: frame.gear, boost: frame.boost, throttle: frame.throttle || 0 }, now);
  }
  const buffer = await ctx.startRendering();
  return Array.from(buffer.getChannelData(0));
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const [name, demo] of Object.entries(DEMOS)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue;
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&noai=1&newsound=1`);
    await page.mouse.click(400, 200);
    await page.evaluate(async ([id, weather]) => {
      window.__game.launch('test-track', id, weather ? { ai: 0, weather: { mode: weather, season: 2 } } : { ai: 0 });
      await new Promise((done) => setTimeout(done, weather ? 9000 : 2500)); }, [demo.car, demo.weather]);
    await page.evaluate(startRecorder);
    for (const run of demo.runs) {
      await placeCar(page, run.at, run.speed);
      await page.waitForTimeout(150);
      for (const key of run.keys) await page.keyboard.down(key);
      await page.waitForTimeout(run.ms);
      for (const key of run.keys) await page.keyboard.up(key);
      await page.waitForTimeout(400);
    }
    const frames = await page.evaluate(() => { window.__rec.on = false; return window.__rec.frames; });
    const samples = await page.evaluate(render, [frames, demo.car]);
    let peak = 0;
    for (const val of samples) peak = Math.max(peak, Math.abs(val));
    const norm = peak > 0 ? 0.7 / peak : 1;
    for (const dir of dirs) writeFileSync(`${dir}/${name}.wav`, wavBytes(Float64Array.from(samples, (val) => val * norm)));
    console.log(name.padEnd(18), (samples.length / 22050).toFixed(1) + ' s', frames.length, 'frames, peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS',
      errs.length ? 'ERRORS ' + errs.join(' | ') : 'errors none');
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
