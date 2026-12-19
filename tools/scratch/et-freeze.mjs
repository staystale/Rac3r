// et-freeze.mjs - THE HELD-THROTTLE START FREEZE (TODO B1): a launch with the throttle held from the
// lights (MODE=hold) or tapped (MODE=tap), CPU x4 (CPU=), 844x390. Per 1.5 s window: the frame gaps
// (worst, frames over 100 ms, the time lost over 50 ms), sim steps per frame, the game's work, the
// speed, and the CDP profile's top self-time functions. LEVEL= CAR= OPTS="ai=5,diff=2" QUERY="tracks=1,racegrip=1" (commas for &, cmd.exe)
// SECS=14 (seconds from the first moving frame) WAIT=20 (s to wait for the car to move; a staggered stage queues) TOP=6.  node tools/scratch/et-freeze.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const env = process.env;
const LEVEL = env.LEVEL || 'moanaco', CAR = env.CAR || 'track-rwd', MODE = env.MODE || 'hold';
const QUERY = env.QUERY ? '&' + env.QUERY.replace(/,/g, '&') : '';
const PROF = env.PROF !== '0';
const WAIT = +(env.WAIT || 20);
const SECS = +(env.SECS || 14), TOP = +(env.TOP || 6), RATE = +(env.CPU || 4), WIN = 1500;
const opts = {};
for (const pair of (env.OPTS || 'ai=3,diff=2').split(',').filter(Boolean)) {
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
  page.on('pageerror', (err) => errors.push(String(err.stack || err).split('\n').slice(0, 4).join(' / ')));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = raf;
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((t) => {
      const t0 = performance.now();
      try { cb(t); } finally { window.__work.push(performance.now() - t0); }
    });
  });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${LEVEL}${QUERY}`);
  await page.waitForFunction(() => window.__game && window.__game.level && window.__game.launch,
    null, { timeout: 180000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(([level, car, launchOpts]) => { window.__game.launch(level, car, launchOpts); },
    [LEVEL, CAR, opts]);
  await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null,
    { timeout: 180000, polling: 100 });
  // the sampler: one row per frame
  await page.evaluate(() => {
    window.__rows = [];
    window.__errs = 0;
    window.__errT = [];
    addEventListener('error', () => { window.__errs++; window.__errT.push(performance.now()); });
    let last = performance.now();
    const tick = (now) => {
      const game = window.__game;
      window.__rows.push([now - last, game.stepsLastFrame || 0,
        window.__work[window.__work.length - 1] || 0,
        Math.hypot(game.car.vx, game.car.vy) * 3.6, performance.now()]);
      last = now;
      window.__raf(tick);
    };
    window.__raf(tick);
  });
  const lights = await page.evaluate(() => ({ on: window.__game.start?.on, held: window.__game.raceHeld }));
  console.log(`${LEVEL} ${CAR} ${JSON.stringify(opts)} ${MODE} CPU x${RATE} ${QUERY} lights`, JSON.stringify(lights));
  if (MODE === 'hold') await page.keyboard.down('ArrowUp');
  const t0 = Date.now();
  let tapOn = false, next = 0;
  const all = [];
  let movedAt = -1;
  for (let at = 0; movedAt < 0 ? at < WAIT * 1000 : at - movedAt < SECS * 1000; at += WIN) {
    if (PROF) {
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
      await cdp.send('Profiler.start');
    }
    const from = await page.evaluate(() => window.__rows.length);
    const errsFrom = await page.evaluate(() => window.__errs);
    const winEnd = Date.now() + WIN;
    while (Date.now() < winEnd) {
      if (MODE === 'tap' && Date.now() >= next) {
        tapOn = !tapOn;
        await page.keyboard[tapOn ? 'down' : 'up']('ArrowUp');
        next = Date.now() + (tapOn ? 120 : 200);
      }
      await page.waitForTimeout(20);
    }
    const profile = PROF ? (await cdp.send('Profiler.stop')).profile : { nodes: [], samples: [], timeDeltas: [] };
    const rows = await page.evaluate((index) => window.__rows.slice(index), from);
    const errsNow = (await page.evaluate(() => window.__errs)) - errsFrom;
    if (movedAt < 0 && rows.some((row) => row[3] > 1)) movedAt = at;
    if (movedAt < 0) continue;
    all.push(...rows);
    const gaps = rows.map((row) => row[0]);
    const lost = gaps.filter((gap) => gap > 50).reduce((sum, gap) => sum + gap - 16.7, 0);
    const mean = (index) => rows.length ? rows.reduce((sum, row) => sum + row[index], 0) / rows.length : 0;
    const byNode = new Map(profile.nodes.map((node) => [node.id, node]));
    const self = new Map();
    profile.samples.forEach((id, i) => {
      const frame = byNode.get(id).callFrame;
      const where = (frame.url || '').split('/src/')[1] || '';
      const key = `${frame.functionName || '(anon)'} ${where}:${frame.lineNumber + 1}`;
      self.set(key, (self.get(key) || 0) + (profile.timeDeltas[i] || 0) / 1000);
    });
    const top = [...self].sort((a, b) => b[1] - a[1]).slice(0, TOP)
      .map(([key, ms]) => `${ms.toFixed(0)}ms ${key}`).join(' | ');
    console.log(`t ${(at / 1000).toFixed(1)}s frames ${rows.length} worst ${Math.max(...gaps).toFixed(0)}ms`
      + ` over100 ${gaps.filter((gap) => gap > 100).length} lost ${lost.toFixed(0)}ms steps ${mean(1).toFixed(1)}`
      + ` work ${mean(2).toFixed(1)}ms ${mean(3).toFixed(0)}km/h errors ${errsNow}`);
    console.log('    ' + top);
  }
  const gaps = all.map((row) => row[0]);
  // a frame that threw before it drew (an error since the last frame): the picture did not move
  const errT = await page.evaluate(() => window.__errT);
  let frozenFrames = 0, frozenMs = 0, run = 0, longest = 0;
  all.forEach((row, index) => {
    const before = index ? all[index - 1][4] : 0;
    if (errT.some((at) => at > before && at <= row[4])) {
      frozenFrames++;
      frozenMs += row[0];
      run += row[0];
      longest = Math.max(longest, run);
    } else run = 0;
  });
  console.log(`FROZEN (frames that threw before drawing): ${frozenFrames} of ${all.length} frames, ${(frozenMs / 1000).toFixed(2)} s, longest run ${(longest / 1000).toFixed(2)} s`);
  console.log(`TOTAL worst gap ${Math.max(...gaps).toFixed(0)} ms, frames over 100 ms ${gaps.filter((gap) => gap > 100).length},`
    + ` frozen (time over 100 ms gaps) ${(gaps.filter((gap) => gap > 100).reduce((sum, gap) => sum + gap, 0) / 1000).toFixed(2)} s,`
    + ` max steps ${Math.max(...all.map((row) => row[1]))}, errors ${errors.length}`);
  if (errors.length) console.log('FIRST ERROR ' + errors[0]);
  if (env.DUMP) console.log('GAPS ' + all.map((row) => row[0].toFixed(0) + '/' + row[1]).join(' '));
} finally {
  await browser?.close();
  server.stop();
}
process.exit(0);
