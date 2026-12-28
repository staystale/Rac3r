// _n32frames.mjs - a drive on one level in chosen weather and hour at the owner's phone size
// (440x746, dpr 3), CPU slowed, every frame's cost recorded and the slow frames compared with the
// good ones, then a CPU profile grouped by part of the game. Measure only.
// env: LEVEL (highway) AI (7) TRAFFIC (1) CAR (pugoat-406est) WEATHER (heavy) HOUR (23)
//      CPU (4) SECONDS (25) PROFSEC (12) VIEW (440x746) RAC3R_QUERY (commas for &) LABEL
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const env = process.env, LEVEL = env.LEVEL || 'highway', AI = +(env.AI ?? 7), CPU = +(env.CPU || 4);
const SEC = +(env.SECONDS || 25), PROF = +(env.PROFSEC || 12), LABEL = env.LABEL || LEVEL;
const [viewW, viewH] = (env.VIEW || '440x746').split('x').map(Number);

/** Page side, before the game loads: counts the big 2D blends a frame (screens of pixels). */
function installCounters() {
  const stat = window.__big = { px: 0, calls: 0, images: 0, fills: 0, alpha: 0, keys: {}, frames: 0 };
  const proto = CanvasRenderingContext2D.prototype;
  const wrap = (name, area) => {
    const real = proto[name];
    proto[name] = function (...args) {
      const px = area(args, this.canvas), screen = this.canvas.width * this.canvas.height;
      if (px >= 0.25 * screen && screen > 200000) {
        stat.px += px / screen; stat.calls++;
        if (name === 'drawImage') stat.images++; else stat.fills++;
        if (this.globalAlpha < 1) stat.alpha++;
        const from = (new Error().stack.split('\n')[2] || '').replace(/^.*at (\S+).*$/, '$1');
        const key = name + ' ' + this.globalCompositeOperation + ' a' + this.globalAlpha.toFixed(2)
          + ' into ' + this.canvas.width + 'x' + this.canvas.height + ' ' + (px / screen).toFixed(2)
          + ' by ' + from;
        stat.keys[key] = (stat.keys[key] || 0) + 1;
      }
      return real.apply(this, args);
    };
  };
  wrap('fillRect', (a) => Math.abs(a[2] * a[3]));
  wrap('drawImage', (a) => a.length >= 9 ? Math.abs(a[7] * a[8]) : a.length >= 5 ? Math.abs(a[3] * a[4])
    : (a[0].width || 0) * (a[0].height || 0));
  wrap('fill', (a, c) => c.width * c.height);
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--enable-precise-memory-info'] });
try {
  const ctx = await browser.newContext({ viewport: { width: viewW, height: viewH },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.addInitScript(installCounters);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${LEVEL}`
    + `&traffic=${env.TRAFFIC || 1}${extraQuery()}`);
  await page.waitForTimeout(1500);
  await page.touchscreen.tap(viewW / 2, viewH / 2);
  await page.waitForTimeout(800);
  await page.evaluate(([level, car, ai, weather, hour, traffic]) => window.__game.launch(level, car,
    { ai, diff: 2, traffic, weather: { mode: weather, season: 0 }, time: hour }),
  [LEVEL, env.CAR || 'pugoat-406est', AI, env.WEATHER || 'heavy', +(env.HOUR ?? 23), +(env.TRAFFIC || 1)]);
  await page.waitForTimeout(2500);
  await page.evaluate(async (isHw) => {
    const game = window.__game, A = { ...await import('/src/ai/circuit.ts'),
      ...await import('/src/ai/traits.ts') };
    const H = isHw ? await import('/src/highwayrace.ts') : null;
    const drv = A.createAIDriver(game.level, A.aiTraits(4, 0, 1));
    game.input.update = () => {
      const others = [...game.ai.map((one) => one.car), ...(game.traffic ? game.traffic.cars : [])];
      if (H) H.hwFrames(game.level, [game.car, ...others]);
      return { ...drv.drive(game.car, 1 / 60, { cars: others }), reverse: 0, shiftUp: false,
        shiftDown: false };
    };
  }, LEVEL === 'highway');
  await page.waitForTimeout(3000);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const run = await page.evaluate((seconds) => new Promise((done) => {
    const game = window.__game, rows = [], big = window.__big;
    let last = performance.now(), sim0 = 0, draw0 = 0, ground0 = 0, up0 = 0, heap0 = 0;
    const end = last + seconds * 1000;
    const heap = () => performance.memory ? performance.memory.usedJSHeapSize : 0;
    const frame = (now) => {
      const sim = game.simMs || 0, draw = game.drawMs || 0, ground = game.renderer.groundRenders;
      const ups = game.renderer.gpuCounts ? game.renderer.gpuCounts.uploads : 0, mem = heap();
      rows.push([now - last, (sim - 0.9 * sim0) / 0.1, (draw - 0.9 * draw0) / 0.1, game.stepsLastFrame,
        ground - ground0, ups - up0, mem - heap0, big.px, big.calls, big.images, big.alpha,
        Math.hypot(game.car.vx, game.car.vy) * 3.6, game.traffic ? game.traffic.cars.length : 0]);
      big.px = big.calls = big.images = big.fills = big.alpha = 0;
      last = now; sim0 = sim; draw0 = draw; ground0 = ground; up0 = ups; heap0 = mem;
      if (now < end) requestAnimationFrame(frame); else done(rows);
    };
    requestAnimationFrame(frame);
  }), SEC);
  const rows = run.slice(10), N = rows.length;
  const q = (list, share) => [...list].sort((one, two) => one - two)[Math.floor(share * (list.length - 1))];
  const dts = rows.map((row) => row[0]);
  const bad = rows.filter((row) => row[0] > 25), good = rows.filter((row) => row[0] <= 20);
  const avg = (list, at) => list.length ? (list.reduce((sum, row) => sum + Math.max(0, row[at]), 0)
    / list.length).toFixed(2) : '-';
  const growth = (list) => list.length ? (list.reduce((sum, row) => sum + Math.max(0, row[6]), 0)
    / list.length / 1024).toFixed(1) : '-';
  console.log(`${LABEL}: ${LEVEL} ${env.WEATHER || 'heavy'} hour ${env.HOUR ?? 23} ai ${AI} traffic `
    + `${env.TRAFFIC || 1} cars ${avg(rows, 12)} cpu x${CPU} ${viewW}x${viewH}: ${N} frames, median `
    + `${q(dts, .5).toFixed(1)} p95 ${q(dts, .95).toFixed(1)} p99 ${q(dts, .99).toFixed(1)} worst `
    + `${q(dts, 1).toFixed(1)}; over 25 ms ${bad.length} (${(100 * bad.length / N).toFixed(1)} %), `
    + `over 50 ms ${rows.filter((row) => row[0] > 50).length}; speed ${avg(rows, 11)} km/h`);
  for (const [name, list] of [['good (<=20)', good], ['bad (>25)', bad]]) {
    console.log(`  ${name.padEnd(12)} n ${String(list.length).padStart(5)} sim ${avg(list, 1)} draw `
      + `${avg(list, 2)} steps ${avg(list, 3)} tiles ${avg(list, 4)} uploads ${avg(list, 5)} `
      + `heap +${growth(list)} KB/frame | big blends: ${avg(list, 8)} calls, ${avg(list, 7)} screens `
      + `of pixels, ${avg(list, 9)} images, ${avg(list, 10)} translucent`);
  }
  const keys = await page.evaluate(() => window.__big.keys);
  console.log('  big 2D blends a frame over the whole drive (op, composite, alpha, target, share of target, caller):');
  Object.entries(keys).sort((one, two) => two[1] - one[1]).slice(0, 14)
    .forEach(([key, count]) => console.log('    ' + (count / (N + 10)).toFixed(2) + ' x ' + key));
  const drops = rows.filter((row) => row[6] < -500000).length;
  console.log(`  heap: drops over 0.5 MB (collections) ${drops} in ${(dts.reduce((a, b) => a + b, 0) / 1000)
    .toFixed(0)} s; of the bad frames ${bad.filter((row) => row[6] < -500000).length} had one`);
  // the profile
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Profiler.start');
  await page.waitForTimeout(PROF * 1000);
  const { profile } = await cdp.send('Profiler.stop');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const parents = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parents.set(child, node.id);
  const callers = new Map(), self = new Map(), parts = new Map();
  let total = 0;
  profile.samples.forEach((id, at) => {
    const took = (profile.timeDeltas[at] || 0) / 1000, { callFrame: frame } = nodes.get(id);
    total += took;
    const file = (frame.url || '').replace(/^.*\/src\//, ''), name = frame.functionName || '(anon)';
    const key = `${name} ${file}:${frame.lineNumber + 1}`;
    self.set(key, (self.get(key) || 0) + took);
    if (!file || name === 'drawImage') {
      let up = parents.get(id), shown = '';
      for (; up && !shown; up = parents.get(up)) {
        const one = nodes.get(up).callFrame, from = (one.url || '').replace(/^.*\/src\//, '');
        if (from && one.functionName) shown = one.functionName + ' ' + from + ':' + (one.lineNumber + 1);
      }
      const label = name + ' < ' + shown;
      callers.set(label, (callers.get(label) || 0) + took);
    }
    const part = !file ? name : file.split('/').slice(0, 2).join('/').replace(/\.ts.*/, '');
    parts.set(part, (parts.get(part) || 0) + took);
  });
  const top = (map, many) => [...map].sort((one, two) => two[1] - one[1]).slice(0, many)
    .map(([name, ms]) => `${(100 * ms / total).toFixed(1)}% ${name}`);
  console.log(`  profile ${PROF} s at x${CPU}: by part of the game`);
  top(parts, 14).forEach((line) => console.log('    ' + line));
  const folders = new Map();
  for (const [name, ms] of parts) { const folder = name.split('/')[0]; folders.set(folder, (folders.get(folder) || 0) + ms); }
  console.log('  profile: by folder ' + top(folders, 12).join(' | '));
  const hudMs = [...parts].filter(([name]) => name.startsWith('hud/')).reduce((sum, [, ms]) => sum + ms, 0);
  console.log(`  HUDMS ${hudMs.toFixed(1)} of ${total.toFixed(0)} ms profiled (${(100 * hudMs / total).toFixed(2)} %)`);
  console.log('  profile: top functions by own time');
  top(self, 26).forEach((line) => console.log('    ' + line));
  console.log('  profile: who calls the native time (program, drawImage...)');
  top(callers, 14).forEach((line) => console.log('    ' + line));
  console.log('  errors', errors.length ? errors.slice(0, 3).join(' || ') : 'none');
  await ctx.close();
} finally {
  await browser.close();
  server.stop();
}
