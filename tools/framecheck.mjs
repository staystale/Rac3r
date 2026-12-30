// framecheck.mjs — frame times on a fast lap at phone-ish CPU speed (CDP CPU throttle x4), the lap driven by src/ai/autodrive.ts.
// node tools/framecheck.mjs <level> [extra query, e.g. &noshade=1]. Reports median / p95 / worst frame, frames over 33 ms and the
// cost of a ground tile. Built 2026-10-03 for "still seeing lag at high speeds".
// Work line: ms the game's own rAF callbacks take per frame (not the display gap).
// The race is STARTED by a key press (main.ts start, as renderhash does: a tap on the page did
// not start it, and every number before this measured a frozen grid - no sim, no AI moving); the
// live line prints the sim steps of the last frame and how many AI cars are moving, and a run
// whose sim never stepped fails (exit 1). CPU=1 sets the throttle (default x4). CAR=<id> the player's
// car (default track-rwd; the AI take the same). DAMAGE_AT=<frame> (0-599): at that frame of the
// measured 600 every car loses its panels (bonnet, both bumpers, four wings, boot, a door: their
// lost-parts pictures are made then - the spike - and drawn from then on); DAMAGE_CRUSH=1 crushes
// every corner then too (render/cardamage.ts: the dented pictures made at once).
import { startServer, launchBrowser } from './lib/browser.mjs';
const srv = await startServer();
let b;
try {
b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: Number((process.env.VIEW || '844x390').split('x')[0]), height: Number((process.env.VIEW || '844x390').split('x')[1]) }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p); const rate = Number(process.env.CPU || 4); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
await p.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window); window.__raf = raf; window.__work = [];
  window.requestAnimationFrame = (cb) => raf((t) => {
    const t0 = performance.now(); try { cb(t); } finally { window.__work.push(performance.now() - t0); if (window.__simGet) window.__simRows.push(window.__simGet()); }
  });
});
const extra = process.argv[3] || '';
await p.goto(srv.url + '/?touch=1&guide=0&level=' + (process.argv[2] || 'test-track') + '&car=' + (process.env.CAR || 'track-rwd') + extra); await p.tap?.('body').catch?.(() => {}); await p.touchscreen.tap(400, 200);
// the game object (a slow start can take well over 4 s) is waited for, with a clear error
await p.waitForFunction(() => !!window.__game, null, { timeout: Number(process.env.GAME_WAIT_MS || 60000) })
  .catch((err) => { throw new Error('framecheck: window.__game never appeared (' + err.message.split('\n')[0] + ')'); });
await p.waitForTimeout(1000);
await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
const lv = process.argv[2] || 'test-track';
// launch a session, then let the demo driver drive it (the same driver as the menu demo lap)
const damageAt = process.env.DAMAGE_AT ? Number(process.env.DAMAGE_AT) : -1;
const spanMs = process.env.SPAN_S ? Number(process.env.SPAN_S) * 1000 : 0;
const r = await p.evaluate(async ([lv, damageAt, crush, spanMs, hwDrive, simClock, wetSwing]) => {
  // (an async function, not a promise with an async executor: an error in it rejects the evaluate)
  const g = window.__game;
  const A = await import('/src/ai/autodrive.ts');
  window.__spriteStats = (await import('/src/render/spritepixels.ts')).READ_STATS;
  // SIMCLOCK=1 (with &report=1): each frame's sim clock (ui/simclock.ts), printed below
  if (simClock) { window.__simRows = []; window.__simGet = (await import('/src/ui/simclock.ts')).takeSimStats; }
  if (hwDrive && lv === 'highway') {
    // HW_DRIVE=1: the endless road is launched as the setup does (5 AI, default traffic) and driven
    // by the highway AI driver, as tools/hwprofile.mjs does (the autodriver leaves the car parked)
    const H = await import('/src/highwayrace.ts');
    const C = { ...await import('/src/ai/circuit.ts'), ...await import('/src/ai/traits.ts') };
    g.launch('highway', 'saloon-rwd', { ai: 5, diff: 2, traffic: +new URLSearchParams(location.search).get('traffic') });
    await new Promise((wait) => setTimeout(wait, 2500));
    const hw = C.createAIDriver(g.level, C.aiTraits(4, 0, 1));
    g.input.update = () => { const others = [...g.ai.map((a) => a.car), ...g.traffic.cars]; H.hwFrames(g.level, [g.car, ...others]);
      return { ...hw.drive(g.car, 1 / 60, { cars: others }), reverse: 0, shiftUp: false, shiftDown: false }; };
  } else {
    // a level with no racing line (a test ground) has nothing to drive by: with SPAN_S the player then stands still
    // (reported as drove:false) instead of the run failing; without SPAN_S the error stands as before
    try {
      const drv = A.createAutoDriver(g.level.subtrack);
      g.input.update = () => ({ ...drv.drive(g.car), reverse: 0, shiftUp: false, shiftDown: false });
    } catch (err) { if (!spanMs) throw err; window.__noDrive = String(err.message).slice(0, 80); }
  }
  // WETSWING=1: the ground's wetness steps a band every second (as a changing weather does), so the AI's grip plan is made again each time
  if (wetSwing) { const wx = await import('/src/world/weather.ts'); let wet = 0.3; setInterval(() => { wet = wet >= 0.9 ? 0.3 : wet + 0.1; wx.setWetness(wet); }, 1000); }
  // (the start lights: the field goes on the green, ~4 s after the start)
  await new Promise((wait) => setTimeout(wait, 6000));
  const w0 = window.__work.length; const times = []; let last = performance.now(), n = 0;
  const panelsOff = () => { for (const car of [g.car, ...(g.ai || []).map((entry) => entry.car)]) { car.partLost = 'bonnet:0,bumper:0,wing:0,wing:1,wing:2,wing:3,boot:2,bumper:2,panel:1'; if (crush) Object.assign(car, { dmg: [0.5, 0.45, 0.45, 0.5], crushL: [0.5, 0.4, 0.4, 0.3], crushS: [0.1, 0.3, 0.1, 0.3] }); } };
  return new Promise((res) => {
    const tStart = performance.now();
    function f(now) { if (n === damageAt) panelsOff(); times.push(now - last); last = now; n++; if (spanMs ? now - tStart < spanMs : n < 600) window.__raf(f); else res({ sprites: window.__spriteStats ? JSON.parse(JSON.stringify(window.__spriteStats)) : null, work: window.__work.slice(w0), times, tiles: g.renderer.groundRenders, tileMs: g.renderer.tileMs, noDrive: window.__noDrive || '', steps: g.stepsLastFrame || 0, moving: (g.ai || []).filter((entry) => Math.hypot(entry.car.vx, entry.car.vy) > 2).length, ai: (g.ai || []).length, speed: Math.hypot(g.car.vx, g.car.vy), simRows: window.__simRows || [] }); }
    window.__raf(f);
  });
}, [lv, damageAt, !!process.env.DAMAGE_CRUSH, spanMs, !!process.env.HW_DRIVE, !!process.env.SIMCLOCK, !!process.env.WETSWING]);
const t = r.times.slice(30).sort((a, b) => a - b);
const pct = (q) => t[Math.floor(q * (t.length - 1))].toFixed(1);
console.log(`${lv} (CPU x${rate}, autodrive lap): frame ms median ${pct(0.5)} | p95 ${pct(0.95)} | worst ${t[t.length - 1].toFixed(1)} | frames over 33 ms: ${t.filter((x) => x > 33).length} of ${t.length} | tiles painted ${r.tiles}, ${(r.tileMs / r.tiles).toFixed(1)} ms each`);
const wk = r.work.slice(30).sort((a, b) => a - b);
const wp = (q) => wk[Math.floor(q * (wk.length - 1))].toFixed(1);
console.log(`${lv} work ms median ${wp(0.5)} | p95 ${wp(0.95)} | worst ${wk[wk.length - 1].toFixed(1)} ` +
  `| over 8 ms: ${wk.filter((x) => x > 8).length} ` +
  `| over 14 ms: ${wk.filter((x) => x > 14).length} ` +
  `| over 16.7 ms: ${wk.filter((x) => x > 16.7).length} | over 33 ms: ${wk.filter((x) => x > 33).length} of ${wk.length} frames`);
console.log(`${lv} gaps over 25 ms: ${t.filter((x) => x > 25).length} | over 50 ms: ${t.filter((x) => x > 50).length} | longest ${t[t.length - 1].toFixed(0)} ms of ${t.length} frames`);
if (r.sprites) console.log(`${lv} SPRITE reads: queued ${r.sprites.queued} (${r.sprites.queuedMs.toFixed(0)} ms), on demand ${r.sprites.demand} (${r.sprites.demandMs.toFixed(0)} ms) ${r.sprites.demandLabels.join(' ; ')}`);
if (process.env.SIMCLOCK) {
  // the sim's clock per frame (SIM_FIELDS order): mean ms over all frames, and over the frames whose
  // steps took over 6 ms together (the phone report's "sim over 6 ms"), with the slowest step
  const names = ['phys', 'ai', 'aiPhys', 'aiThink', 'aiRest', 'clamp', 'ground', 'traffic', 'contacts', 'cones', 'marks', 'lamps', 'world', 'flow', 'steps', 'maxStep'];
  const rows = r.simRows.slice(30);
  const mean = (list) => names.map((name, i) => name + ' ' + (list.reduce((sum, row) => sum + row[i], 0) / (list.length || 1)).toFixed(2)).join(' | ');
  const heavy = rows.filter((row) => row[14] > 6);
  console.log(lv + ' SIMCLOCK all ' + rows.length + ' frames: ' + mean(rows));
  console.log(lv + ' SIMCLOCK sim>6ms ' + heavy.length + ' frames: ' + mean(heavy));
  const worst = rows.map((row) => row[15]).sort((a, b) => a - b);
  console.log(lv + ' SIMCLOCK slowest single step: median ' + worst[worst.length >> 1].toFixed(2) + ' | p99 ' + worst[Math.floor(worst.length * 0.99)].toFixed(2) + ' | max ' + worst[worst.length - 1].toFixed(2) + ' ms');
}
if (process.env.FLJSON) {
  // FLJSON=1: one JSON line for tools/scratch/fl-sweep.mjs (frame gap and our work per frame; a gap over 20 ms is a missed 60 Hz refresh)
  const q = (arr, f) => +arr[Math.floor(f * (arr.length - 1))].toFixed(2);
  const share = (arr, lim) => +(100 * arr.filter((x) => x > lim).length / arr.length).toFixed(2);
  console.log('FLJSON ' + JSON.stringify({ lv, view: process.env.VIEW || '844x390', cpu: rate, frames: t.length, gapMed: q(t, 0.5), gapP95: q(t, 0.95), gapP99: q(t, 0.99), gapMax: q(t, 1), gapOver20: share(t, 20), gapOver33: share(t, 33), longFrames33: t.filter((x) => x > 33).length,
    workMed: q(wk, 0.5), workP95: q(wk, 0.95), workP99: q(wk, 0.99), workMax: q(wk, 1), workOver16: share(wk, 16.7), workOver33: share(wk, 33), ai: r.ai, moving: r.moving, noDrive: r.noDrive, steps: r.steps, kmh: Math.round(r.speed * 3.6), tiles: r.tiles, tileMs: +(r.tileMs / (r.tiles || 1)).toFixed(2) }));
}
console.log(`${lv} live: sim steps last frame ${r.steps} | AI moving ${r.moving} of ${r.ai} | car ${(r.speed * 3.6).toFixed(0)} km/h`);
if (!r.steps) {
  console.log(`${lv} FROZEN: the sim never stepped - not a measure of the game`);
  process.exitCode = 1;
}
await b.close();
} finally {
  await b?.close();
  srv.stop();
}
