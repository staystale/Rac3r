// the ?tyreliquid demo, rendered offline THROUGH the game's own code: audioliquid.ts (the voices,
// the levels, the caps), game/liquidsounds.ts addLeaks (what a car's leak fields make of the loops)
// and audionew.ts (the baked engine, idling, under it all). A timeline of what the game would send:
//   0.5 s blow-out | 3 s puncture | 6 s slow puncture (7 s leaking, air falling to flat) |
//   16 s crash oil spill (the splash 120 ms after) | 20 s radiator burst, then its water leak
//   (fast rate falling to slow) | 31 s an oil leak alone (the same loop at 0.6 of the water's)
// node tools/scratch/_tldemo.mjs [out.wav]   (default tools/scratch/out/tyreliquid-ingame.wav)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const out = process.argv[2] || 'tools/scratch/out/tyreliquid-ingame.wav';
mkdirSync('tools/scratch/out', { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
const result = await p.evaluate(async () => {
  const al = await import('/src/audioliquid.ts'), ls = await import('/src/game/liquidsounds.ts');
  const nw = await import('/src/audionew.ts'), veh = await import('/src/vehicle.ts');
  const secs = 36, step = 1 / 30;
  const ctx = new OfflineAudioContext(1, Math.round(secs * 22050), 22050);
  const spec = veh.makeCar('hatch-rwd').spec;
  const engine = { rpm: 900, gear: 1, throttleUsed: 0, boost: 0, backfires: 0, levels: null,
    spec: { id: 'hatch-rwd', cyl: spec.cyl } };
  const you = { x: 0, y: 0, tyreP: [1, 1, 1, 1], tyreLeak: [0, 0, 0, 0], engLeak: 0, engWater: 1,
    oilLeak: 0, engOil: 1 };
  const shots = [[0.5, 'blowout'], [3, 'puncture'], [6, 'slowpunct'], [16, 'oilspill'], [20, 'burst']];
  const leaksAt = (t) => {
    you.tyreLeak = [0, 0, 0, 0]; you.tyreP = [1, 1, 1, 1]; you.engLeak = 0; you.oilLeak = 0;
    if (t >= 6 && t < 14) { you.tyreLeak[1] = 0.1; you.tyreP[1] = Math.max(0, 1 - (t - 6) / 7); }
    if (t >= 20 && t < 30) { you.engLeak = (1 / 30) * Math.max(0.1, 1 - (t - 20) / 8); }
    if (t >= 31 && t < 35) { you.oilLeak = (1 / 30) * 0.8; }
    const leaks = []; ls.addLeaks(you, true, 0, leaks); return leaks;
  };
  // the first frames start the loads (the files and the engine), then wait until both are in
  while (!nw.newSoundDebug() || !al.liquidReady()) {
    al.playLiquid(ctx, ctx.destination, ctx.destination, []);
    nw.updateNewSound(ctx, ctx.destination, engine, 0);
    await new Promise(r => setTimeout(r, 50));
  }
  const doFrame = (t) => {
    nw.updateNewSound(ctx, ctx.destination, engine, t);
    const events = shots.filter(([at]) => Math.abs(at - t) < step / 2).map(([, kind]) => ({ kind, isOwn: true, distanceM: 0 }));
    if (events.length) al.playLiquid(ctx, ctx.destination, ctx.destination, events);
    al.updateLeaks(ctx, ctx.destination, ctx.destination, leaksAt(t), step);
  };
  // OfflineAudioContext.currentTime is 0 until it renders: suspend at each frame to run the game's
  // calls at that time, then go on
  const frames = Math.floor(secs / step);
  for (let i = 1; i < frames; i++) {
    const t = Math.round(i * step * 22050 / 128) * 128 / 22050;
    ctx.suspend(t).then(() => { doFrame(i * step); ctx.resume(); });
  }
  doFrame(0);
  const buf = await ctx.startRendering();
  return { data: Array.from(buf.getChannelData(0)), log: al.LIQUID_LOG.slice(-8), leaks: al.LEAK_LEVELS };
});
let peak = 0; for (const v of result.data) peak = Math.max(peak, Math.abs(v));
const gain = peak > 0 ? 0.7 / peak : 1;
writeFileSync(out, wavBytes(Float64Array.from(result.data, v => v * gain)));
console.log(out, (result.data.length / 22050).toFixed(1) + ' s, raw peak', peak.toFixed(2), 'x', gain.toFixed(2));
console.log(JSON.stringify(result.log), JSON.stringify(result.leaks));
await b.close(); srv.stop();
