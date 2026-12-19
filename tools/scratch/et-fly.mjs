// et-fly.mjs - WHAT THE EARLIER CARS' TRACKS COST AS THE CAMERA FLIES IN (?tracks=1, TODO B1): a stage
// launched with AI at CPU x4, the CDP profile run from the launch to a few seconds after the race is
// free. Prints the fly-in's frame gaps and the time in marktrack.ts drawStored / drawChunk (inclusive),
// the biggest bursts of it (consecutive samples), and the load stages' wall time.
// LEVEL= CAR= OPTS="ai=5,diff=2" QUERY="tracks=1" CPU=4 AFTER=4.  node tools/scratch/et-fly.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const env = process.env;
const LEVEL = env.LEVEL || 'sweaty-lamb', CAR = env.CAR || 'hatch-rwd', RATE = +(env.CPU || 4);
const QUERY = env.QUERY ? '&' + env.QUERY.replace(/,/g, '&') : '', AFTER = +(env.AFTER || 4);
const opts = {};
for (const pair of (env.OPTS || 'ai=5,diff=2').split(',').filter(Boolean)) {
  const [key, value] = pair.split('=');
  opts[key] = Number.isNaN(+value) ? value : +value;
}
const server = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err.stack || err).split('\n').slice(0, 3).join(' / ')));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${LEVEL}${QUERY}`);
  await page.waitForFunction(() => window.__game && window.__game.level && window.__game.launch,
    null, { timeout: 180000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Profiler.start');
  const flown = await page.evaluate(([level, car, launchOpts, after]) => new Promise((done) => {
    const rows = [];
    let last = performance.now(), freeAt = 0;
    const t0 = last;
    window.__game.launch(level, car, launchOpts);
    const tick = (now) => {
      const game = window.__game;
      rows.push([now - last, performance.now() - t0, game.raceHeld ? 1 : 0]);
      last = now;
      if (game.car && !game.raceHeld && !freeAt) freeAt = performance.now();
      if (freeAt && performance.now() - freeAt > after * 1000) done({ rows, freeAt: freeAt - t0 });
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), [LEVEL, CAR, opts, AFTER]);
  const { profile } = await cdp.send('Profiler.stop');
  // the fly-in: the frames while the race was held, after the level was built
  const held = flown.rows.filter((row) => row[2]);
  const gaps = held.map((row) => row[0]);
  console.log(`${LEVEL} ${CAR} ${JSON.stringify(opts)} CPU x${RATE} ${QUERY}: launch to free ${(flown.freeAt / 1000).toFixed(1)} s,`
    + ` held frames ${held.length}, worst gap ${Math.max(...gaps).toFixed(0)} ms, over 100 ms ${gaps.filter((g) => g > 100).length}`);
  const byNode = new Map(profile.nodes.map((node) => [node.id, node]));
  const parent = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parent.set(child, node.id);
  const onStack = (id, name) => {
    for (let at = id; at != null; at = parent.get(at)) if (byNode.get(at).callFrame.functionName === name) return true;
    return false;
  };
  const cache = new Map();
  const has = (id, name) => {
    const key = id + name;
    if (!cache.has(key)) cache.set(key, onStack(id, name));
    return cache.get(key);
  };
  for (const name of ['drawStored', 'drawChunk', 'noteStoredCells', 'laySpawnTracks']) {
    let total = 0, burst = 0, last = -1;
    const bursts = [];
    profile.samples.forEach((id, i) => {
      const ms = (profile.timeDeltas[i] || 0) / 1000;
      if (has(id, name)) {
        total += ms;
        if (last === i - 1) burst += ms;
        else { if (burst) bursts.push(burst); burst = ms; }
        last = i;
      }
    });
    if (burst) bursts.push(burst);
    bursts.sort((a, b) => b - a);
    console.log(`  ${name}: total ${total.toFixed(0)} ms in ${bursts.length} bursts; biggest ${bursts.slice(0, 6).map((b) => b.toFixed(0)).join(', ')} ms`);
  }
  const self = new Map();
  profile.samples.forEach((id, i) => {
    const frame = byNode.get(id).callFrame;
    const key = `${frame.functionName || '(anon)'} ${(frame.url || '').split('/src/')[1] || ''}:${frame.lineNumber + 1}`;
    self.set(key, (self.get(key) || 0) + (profile.timeDeltas[i] || 0) / 1000);
  });
  console.log('  top self: ' + [...self].sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([key, ms]) => `${ms.toFixed(0)}ms ${key}`).join(' | '));
  console.log(`  errors ${errors.length} ${errors[0] || ''}`);
} finally {
  await browser?.close();
  server.stop();
}
process.exit(0);
