// aisquealdemo.mjs - THE AI CAR'S TYRE SQUEAL (?aisqueal=1) ON ITS OWN, one WAV per distance (the
// listening-page rule: one button per sound): a car cornering at 20 m/s, steady slip, 5, 15 and
// 30 m away, through the real voices (src/audioaisqueal.ts) and the distance law, into the WORLD
// group's level (the master at 1). One scale for all three, so the loudness steps are real.
//   CHECK_PORT=8095 node tools/aisquealdemo.mjs [outdir ...]
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { wavBytes } from './lib/dsp.mjs';

const RATE = 44100, SECONDS = 4;
const dirs = process.argv.length > 2 ? process.argv.slice(2) : [
  fileURLToPath(new URL('./scratch/demos/aisqueal/', import.meta.url)),
  'C:/Users/Admin/Desktop/G/rac3r/_listen/final2'];
for (const dir of dirs) mkdirSync(dir, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext()).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&aisqueal=1`);
  const out = await page.evaluate(async ([rate, seconds]) => {
    const road = await import('/src/audioroad.ts');
    const squeal = await import('/src/audioaisqueal.ts');
    const first = new OfflineAudioContext(2, rate, rate);
    road.preloadRoad(first);
    for (let wait = 0; wait < 200 && !road.squealBuffers(); wait++) await new Promise((r) => setTimeout(r, 100));
    const rendered = {};
    for (const dist of [5, 15, 30]) {
      const ctx = new OfflineAudioContext(2, rate * seconds, rate);
      const car = { vx: 20, vy: 0, yawRate: 0.3, surface: { id: 'tarmac' },
        t: { satF: 1.3, satR: 1.3, slipSpeedF: 0, slipSpeedR: 0, vLat: 3, vLong: 20, ax: 0 } };
      const frame = { listener: { x: 0, y: 0, vx: 0, vy: 0 }, count: 1,
        cars: [{ car, parked: false, isReal: true, distM: dist }] };
      squeal.updateAiSqueals(ctx, ctx.destination, frame, 0);
      const buffer = await ctx.startRendering();
      rendered[dist] = Array.from(buffer.getChannelData(0));
    }
    return rendered;
  }, [RATE, SECONDS]);
  let peak = 0;
  for (const dist of Object.keys(out)) for (const val of out[dist]) peak = Math.max(peak, Math.abs(val));
  const scale = peak > 0 ? 0.9 / peak : 1;
  for (const dist of Object.keys(out)) {
    const sig = Float64Array.from(out[dist], (val) => val * scale);
    let sum = 0, top = 0;
    for (const val of out[dist]) { sum += val * val; top = Math.max(top, Math.abs(val)); }
    console.log(`${dist} m: peak ${top.toFixed(3)}, RMS ${(10 * Math.log10(sum / out[dist].length + 1e-12)).toFixed(1)} dBFS (unscaled)`);
    for (const dir of dirs) writeFileSync(`${dir}/aisqueal-${String(dist).padStart(2, '0')}m.wav`, wavBytes(sig));
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
