// _pagesplit.mjs - MEASURE ONLY: a full field in the real page, where a frame's time goes, to set
// beside tools/fieldbench.mjs (the node bench). Moanaco, 19 AI, every car the Formula Won, the
// demo driver on yours, CPU x RATE (default 4, the phone stand-in). Over WINDOW_S of wall time:
//  - per frame: the frame time, the sim steps run, the steps owed and dropped (the wall time over
//    the physics step, less those run: the sim's real-time share), the sim's ms and the draw's ms
//    (game.simMs / game.drawMs are smoothed 0.9 / 0.1 - read every frame, the raw is recovered);
//  - a CPU profile's time by where it sits: the sim (runSimSteps) split by stepWorld's children
//    (the AI, your car, the contacts / police / lamps / flashes, the cones, the tyre marks, ...),
//    the draw (renderFrame) by its children, and the rest (the browser: GC, idle, other);
//    stepTrafficContacts split by its own children;
//  - the top 15 functions by self time.
// PACE=1 instead: no throttle, no profile - the AI's pace in a page race (the node bench's field ran
// 56-73 km/h): over 60 s, each AI car's mean speed and its distance along the lap, the field's
// mean, and the lap time that pace gives.
// node tools/scratch/_pagesplit.mjs [level] [ai] [rate]      (CHECK_PORT picks the server port)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const level = process.argv[2] || 'moanaco';
const aiCount = Number(process.argv[3] || 19);
const rate = Number(process.argv[4] || 4);
const PACE = !!process.env.PACE;
const WINDOW_S = 20, SETTLE_MS = 5000, PACE_S = 60;
const srv = await startServer();
const browser = await launchBrowser();

/**
 * Opens the page and starts the race with the demo driver on your car.
 * @returns the page, its CDP session and the page errors
 */
async function openRace() {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(srv.url + `/?touch=1&guide=0&menu=0&rules=0&level=${level}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(([lv, count]) => window.__game.launch(lv, 'track-rwd', { ai: count, laps: 9 }),
    [level, aiCount]);
  await page.waitForTimeout(1500);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(500);
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
  });
  return { ctx, page, cdp: await ctx.newCDPSession(page), errors };
}

/**
 * The AI's pace over PACE_S at full CPU.
 * @param page the race page
 */
async function measurePace(page) {
  await page.waitForTimeout(SETTLE_MS);
  const pace = await page.evaluate((seconds) => new Promise((resolve) => {
    const game = window.__game, total = game.level.subtrack.totalDist;
    const start = game.ai.map((entry) => entry.car._prog ?? 0);
    const speed = game.ai.map(() => 0);
    let frames = 0;
    const t0 = performance.now(), race0 = game.flow ? game.flow.t : null;
    const tick = () => {
      game.ai.forEach((entry, i) => { speed[i] += Math.hypot(entry.car.vx, entry.car.vy); });
      frames++;
      if (performance.now() - t0 < seconds * 1000) { requestAnimationFrame(tick); return; }
      resolve({ total, frames, wallS: (performance.now() - t0) / 1000,
        raceS: race0 == null ? null : (game.flow.t - race0),
        cars: game.ai.map((entry, i) => ({ kph: speed[i] / frames * 3.6,
          along: (entry.car._prog ?? 0) - start[i] })) });
    };
    requestAnimationFrame(tick);
  }), PACE_S);
  const simS = pace.raceS ?? pace.wallS;
  const kphs = pace.cars.map((car) => car.kph), alongs = pace.cars.map((car) => car.along);
  const meanKph = kphs.reduce((sum, kph) => sum + kph, 0) / kphs.length;
  const meanAlong = alongs.reduce((sum, along) => sum + along, 0) / alongs.length;
  console.log(`${level}, ${pace.cars.length} AI, full CPU, ${pace.wallS.toFixed(0)} s wall`
    + ` (${pace.raceS == null ? 'race time not read' : simS.toFixed(1) + ' s of race'}),`
    + ` lap ${pace.total.toFixed(0)} m`);
  console.log(`  the field's mean speed ${meanKph.toFixed(0)} km/h; along the lap`
    + ` ${(meanAlong / simS * 3.6).toFixed(0)} km/h - a lap in ~${(pace.total / (meanAlong / simS))
      .toFixed(0)} s`);
  console.log('  each car km/h (speed / along the lap): ' + pace.cars.map((car) =>
    `${car.kph.toFixed(0)}/${(car.along / simS * 3.6).toFixed(0)}`).join(' '));
}

/**
 * The frame meters over WINDOW_S under the throttle.
 * @param page the race page
 * @returns the per-frame rows
 */
function sampleFrames(page) {
  return page.evaluate((seconds) => new Promise((resolve) => {
    const game = window.__game, rows = [];
    let prevSim = game.simMs || 0, prevDraw = game.drawMs || 0, last = performance.now();
    const t0 = last;
    const tick = () => {
      const now = performance.now(), sim = game.simMs || 0, draw = game.drawMs || 0;
      rows.push({ frameMs: now - last, steps: game.stepsLastFrame || 0,
        simMs: (sim - 0.9 * prevSim) / 0.1, drawMs: (draw - 0.9 * prevDraw) / 0.1 });
      prevSim = sim;
      prevDraw = draw;
      last = now;
      if (now - t0 < seconds * 1000) requestAnimationFrame(tick); else resolve(rows);
    };
    requestAnimationFrame(tick);
  }), WINDOW_S);
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const p95 = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length * 0.95)];
const sum = (values) => values.reduce((total, value) => total + value, 0);

/**
 * Prints the frame meters: frame, steps run / owed / dropped, sim and draw ms.
 * @param rows the frames
 */
function reportFrames(rows) {
  const frames = rows.slice(1), wallMs = sum(frames.map((row) => row.frameMs));
  const run = sum(frames.map((row) => row.steps)), owed = wallMs / (1000 / 120);
  console.log(`${level}, ${aiCount} AI, CPU x${rate}, ${frames.length} frames in`
    + ` ${(wallMs / 1000).toFixed(1)} s`);
  console.log(`  frame ms median ${median(frames.map((row) => row.frameMs)).toFixed(1)}, p95`
    + ` ${p95(frames.map((row) => row.frameMs)).toFixed(1)}`);
  console.log(`  steps run ${run}, owed ${owed.toFixed(0)}, dropped ${(owed - run).toFixed(0)}`
    + ` - the sim at ${(100 * run / owed).toFixed(0)} % of real time; steps a frame median`
    + ` ${median(frames.map((row) => row.steps))}, max ${Math.max(...frames.map((row) => row.steps))}`);
  console.log(`  sim ms a frame median ${median(frames.map((row) => row.simMs)).toFixed(1)}`
    + ` (${(sum(frames.map((row) => row.simMs)) / Math.max(1, run)).toFixed(2)} ms a step);`
    + ` draw ms a frame median ${median(frames.map((row) => row.drawMs)).toFixed(1)};`
    + ` sim + draw ${(100 * sum(frames.map((row) => row.simMs + row.drawMs)) / wallMs)
      .toFixed(0)} % of the wall time`);
}

/**
 * The profile's time by the function just under a parent in the stack (inclusive).
 * @param profile the CPU profile
 * @param parentName the parent function's name
 * @returns ms by child
 */
function childTimes(profile, parentName) {
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const parentOf = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parentOf.set(child, node.id);
  const times = {};
  for (let i = 0; i < profile.samples.length; i++) {
    let below = null;
    for (let id = profile.samples[i]; id != null; id = parentOf.get(id)) {
      const name = byId.get(id).callFrame.functionName;
      if (name === parentName) {
        const key = below ? (byId.get(below).callFrame.functionName || '(anon)') : '(self)';
        times[key] = (times[key] || 0) + (profile.timeDeltas[i] || 0) / 1000;
        break;
      }
      below = id;
    }
  }
  return times;
}

/**
 * Prints the profile: sim / draw / the rest, stepWorld's and renderFrame's children, the top self.
 * @param profile the CPU profile
 * @param steps the steps run in the window
 */
function reportProfile(profile, steps) {
  const totalMs = sum(profile.timeDeltas) / 1000;
  const top = childTimes(profile, 'loop');
  const simMs = childTimes(profile, 'runSimSteps'), drawMs = childTimes(profile, 'renderFrame');
  const simTotal = sum(Object.values(simMs)), drawTotal = sum(Object.values(drawMs));
  console.log(`  profile ${totalMs.toFixed(0)} ms: the sim ${(100 * simTotal / totalMs).toFixed(0)}`
    + ` %, the draw ${(100 * drawTotal / totalMs).toFixed(0)} %, the rest`
    + ` ${(100 * (totalMs - simTotal - drawTotal) / totalMs).toFixed(0)} %`
    + ` (the game's loop() ${(100 * sum(Object.values(top)) / totalMs).toFixed(0)} %)`);
  const show = (title, times, per) => {
    console.log(`  ${title}:`);
    for (const [name, ms] of Object.entries(times).sort((a, b) => b[1] - a[1]).slice(0, 14))
      console.log('    ' + (per ? (ms / per).toFixed(3) : ms.toFixed(0)).padStart(8) + '  ' + name);
  };
  show('stepWorld by child, ms a step', childTimes(profile, 'stepWorld'), steps);
  show('stepTrafficContacts by child, ms a step', childTimes(profile, 'stepTrafficContacts'), steps);
  show('stepAICar by child, ms a step', childTimes(profile, 'stepAICar'), steps);
  show('aiWant by child, ms a step', childTimes(profile, 'aiWant'), steps);
  show('stepAIPhysics by child, ms a step', childTimes(profile, 'stepAIPhysics'), steps);
  show('clampWorld by child, ms a step', childTimes(profile, 'clampWorld'), steps);
  show('renderFrame by child, ms in the window', drawMs);
  const byId = new Map(profile.nodes.map((node) => [node.id, node])), self = {};
  for (let i = 0; i < profile.samples.length; i++) {
    const frame = byId.get(profile.samples[i]).callFrame;
    const key = (frame.functionName || '(anon)') + ' ' + (frame.url.split('/').pop() || '') + ':'
      + frame.lineNumber;
    self[key] = (self[key] || 0) + (profile.timeDeltas[i] || 0) / 1000;
  }
  console.log('  top self time (% of the profile):');
  for (const [name, ms] of Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 15))
    console.log('    ' + (100 * ms / totalMs).toFixed(1).padStart(5) + '%  ' + name);
}

try {
  const { ctx, page, cdp, errors } = await openRace();
  if (PACE) await measurePace(page);
  else {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await page.waitForTimeout(SETTLE_MS);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
    const rows = await sampleFrames(page);
    const { profile } = await cdp.send('Profiler.stop');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    reportFrames(rows);
    reportProfile(profile, sum(rows.slice(1).map((row) => row.steps)));
  }
  if (errors.length) console.log('page errors: ' + errors.slice(0, 3).join(' | '));
  await ctx.close();
} finally {
  await browser.close();
  srv.stop();
}
