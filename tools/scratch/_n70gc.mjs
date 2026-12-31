// _n70gc.mjs - WHAT A DRIVE ALLOCATES and how often the page collects it: a race on the demo driver with N AI cars, a
// frame-by-frame record of the JS heap (the saw-tooth: a drop is a collection) and of the frame gap against our own work
// (frames with a long gap and little work of ours: what coincided), then the allocation sampling profile (collected objects
// included) with the top places. Phone-like CPU with CPU=4.
// node tools/scratch/_n70gc.mjs <level> [ai 18] [seconds 30] [profile seconds 20]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [level = 'knobhill', aiArg = '18', secArg = '30', profArg = '20'] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', (error) => errs.push(error.message));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 1) });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); window.__raf = raf; window.__rows = [];
    window.requestAnimationFrame = (cb) => raf((time) => {
      const began = performance.now(), heap = performance.memory ? performance.memory.usedJSHeapSize : 0;
      try { cb(time); } finally { window.__rows.push([time, performance.now() - began, heap]); }
    });
  });
  await page.goto(server.url + `/?touch=1&guide=0&menu=0&rules=0&level=${level}&noaudio=1`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 90000 });
  await page.evaluate(([lv, count]) => window.__game.launch(lv, 'escourt-rs2000z', { ai: count, laps: 9, diff: 2 }), [level, +aiArg]);
  await page.waitForTimeout(1500); await page.mouse.click(422, 195); await page.waitForTimeout(500);
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
  });
  await page.waitForTimeout(9000);
  const ai = await page.evaluate(() => window.__game.ai.length);
  await page.evaluate(() => { window.__rows.length = 0; });
  await page.waitForTimeout(+secArg * 1000);
  const rows = await page.evaluate(() => window.__rows.slice());
  const frames = rows.length, seconds = (rows[frames - 1][0] - rows[0][0]) / 1000;
  const gaps = rows.slice(1).map((row, i) => row[0] - rows[i][0]);
  // the saw-tooth: a drop of the heap of over 256 KB between two frames is a collection
  let allocated = 0, drops = 0, freed = 0; const dropAt = [];
  for (let i = 1; i < frames; i++) { const delta = rows[i][2] - rows[i - 1][2]; if (delta >= 0) allocated += delta; else if (-delta > 262144) { drops++; freed += -delta; dropAt.push(i); } else allocated += 0; }
  const long = gaps.map((gap, i) => [i + 1, gap]).filter(([, gap]) => gap > 25);
  const gcFrames = new Set(dropAt.flatMap((i) => [i, i + 1]));
  const median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
  console.log(`${level} ${ai} AI, ${frames} frames in ${seconds.toFixed(1)} s (CPU x${process.env.CPU || 1}): our work median ${median(rows.map((r) => r[1])).toFixed(1)} ms, gap median ${median(gaps).toFixed(1)} ms`);
  console.log(`heap: ${(allocated / 1048576).toFixed(1)} MB allocated (${(allocated / frames / 1024).toFixed(0)} KB a frame, ${(allocated / seconds / 1048576).toFixed(1)} MB a second); ${drops} collections over 256 KB freeing ${(freed / 1048576).toFixed(1)} MB, one every ${(seconds / Math.max(1, drops)).toFixed(1)} s`);
  console.log(`frames with a gap over 25 ms: ${long.length}; of them next to a collection: ${long.filter(([i]) => gcFrames.has(i)).length}; long gap with our work under 10 ms: ${long.filter(([i]) => rows[i][1] < 10).length}`);
  const withGc = dropAt.map((i) => gaps[i - 1]).filter(Number.isFinite), without = gaps.filter((gap, i) => !gcFrames.has(i + 1));
  console.log(`gap on a collection frame: median ${median(withGc).toFixed(1)} ms, max ${Math.max(...withGc).toFixed(1)}; other frames: median ${median(without).toFixed(1)}, p99 ${[...without].sort((a, b) => a - b)[Math.floor(without.length * 0.99)].toFixed(1)}`);
  // the sampling profile
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  const framesBefore = await page.evaluate(() => window.__rows.length);
  await page.waitForTimeout(+profArg * 1000);
  const framesAfter = await page.evaluate(() => window.__rows.length);
  const { profile } = await cdp.send('HeapProfiler.stopSampling');
  const places = new Map(); let total = 0;
  const walk = (node) => { const frame = node.callFrame; const key = frame.functionName + ' ' + frame.url.split('/').slice(-2).join('/') + ':' + (frame.lineNumber + 1); places.set(key, (places.get(key) || 0) + node.selfSize); total += node.selfSize; node.children.forEach(walk); };
  walk(profile.head);
  const framesRun = framesAfter - framesBefore;
  console.log(`sampling profile: ${(total / 1048576).toFixed(1)} MB in ${profArg} s (${(total / Math.max(1, framesRun) / 1024).toFixed(0)} KB a frame); the top 14:`);
  [...places].sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([place, bytes]) => console.log('  ' + (bytes / 1048576).toFixed(2) + ' MB  ' + (100 * bytes / total).toFixed(1) + ' %  ' + place));
  console.log(errs.length ? 'PAGE ERRORS ' + errs.slice(0, 2).join(' | ') : 'page errors: none');
} finally { await browser.close(); server.stop?.(); }
process.exit(0);
