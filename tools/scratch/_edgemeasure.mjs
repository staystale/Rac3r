// _edgemeasure.mjs - ?openedge cost, off vs on: the game's frame work (the time inside each
// animation frame, ms) and the memory it holds (core/memorybudget.ts heldMb: canvases + built
// levels, MB; the canvas count) for a level, the car driven for SECONDS at the floor's edge or well
// inside it. One page per run, software rendering: compare the pairs, not the numbers to a phone.
// LEVELS=lab,knobhill SECONDS=12 node tools/scratch/_edgemeasure.mjs 844x390
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const SECONDS = Number(process.env.SECONDS || 12);
const levels = (process.env.LEVELS || 'lab').split(',');
const HOME = 'storyhub';
// PROFILE=1 also prints the 12 functions with the most self time in each run's window
const PROFILE = !!process.env.PROFILE;
const MODES = (process.env.MODES || 'edge,inside').split(',');
const server = await startServer();
// GPU=1: the browser's own graphics (the GPU ground painter, as a phone), else software
const browser = await launchBrowser({ args: [...(process.env.GPU ? [] : ['--disable-gpu']),
  '--enable-precise-memory-info'] });

/** Percentile of a sorted list. */
const percentile = (sorted, share) => sorted[Math.min(sorted.length - 1,
  Math.floor(sorted.length * share))];

/** The functions with the most self time in a CPU profile, as text rows. */
function topSelf(profile) {
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const micros = new Map();
  profile.samples.forEach((id, index) => {
    micros.set(id, (micros.get(id) || 0) + (profile.timeDeltas[index] || 0));
  });
  const byName = new Map();
  for (const [id, time] of micros) {
    const frame = byId.get(id).callFrame;
    const name = `${frame.functionName || '(anon)'} ${frame.url.replace(/^.*\/(src|tools)\//, '$1/')}:${frame.lineNumber + 1}`;
    byName.set(name, (byName.get(name) || 0) + time);
  }
  return [...byName].sort((one, two) => two[1] - one[1]).slice(0, 12)
    .map(([name, time]) => `${(time / 1000).toFixed(0).padStart(6)} ms  ${name}`);
}

/** One run: a fresh page, the level launched, the car driven along the edge or inside. */
async function run(level, query, mode) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.__tiles = [];
    window.requestAnimationFrame = (callback) => raf((time) => {
      const began = performance.now();
      const renderer = window.__game && window.__game.renderer;
      const paintedBefore = renderer ? renderer.groundRenders : 0;
      const tileMsBefore = renderer ? renderer.tileMs : 0;
      try { callback(time); } finally {
        window.__work.push(performance.now() - began);
        window.__tiles.push(renderer ? [renderer.groundRenders - paintedBefore,
          renderer.tileMs - tileMsBefore] : [0, 0]);
      }
    });
  });
  const home = level === HOME ? '&story=1&storyhub=1' : '';
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
    + `${home}${query}`, { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 1 }), level);
  await page.waitForTimeout(8000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  const session = PROFILE ? await context.newCDPSession(page) : null;
  if (session) {
    await session.send('Profiler.enable');
    await session.send('Profiler.start');
  }
  const result = await page.evaluate(async ([seconds, where]) => {
    const bounds = await import('/src/world/bounds.ts');
    const budget = await import('/src/core/memorybudget.ts');
    const game = window.__game;
    // (the car drives along the east edge, 15 m inside it, or the same line 100 m inside)
    const inset = where === 'edge' ? 15 : 100, middleY = (bounds.FY0 + bounds.FY1) / 2;
    const place = () => {
      Object.assign(game.car, { x: bounds.FX1 - inset, y: middleY, heading: -Math.PI / 2,
        vx: 0, vy: -15, yawRate: 0 });
      game.renderer.snap?.(game.car);
    };
    game.input.update = () => ({ steer: 0, throttle: 0.3, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    place();
    window.__work.length = 0;
    window.__tiles.length = 0;
    const started = performance.now();
    while (performance.now() - started < seconds * 1000) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      place();
    }
    // (the frames over 30 ms: how many painted a ground tile and the tile ms in them)
    let spikes = 0, spikeTiles = 0, spikeTileMs = 0, tileFrames = 0, tileMsAll = 0;
    window.__work.forEach((ms, index) => {
      const [painted, tileMs] = window.__tiles[index] || [0, 0];
      tileMsAll += tileMs;
      if (painted) tileFrames++;
      if (ms > 30) {
        spikes++;
        if (painted) spikeTiles++;
        spikeTileMs += tileMs;
      }
    });
    const work = window.__work.slice().sort((one, two) => one - two);
    return { spikes, spikeTiles, spikeTileMs, tileFrames, tileMsAll, frames: work.length, heldMb: budget.heldMb(), canvases: budget.canvasCount(),
      heapMb: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null, work };
  }, [SECONDS, mode]);
  if (session) {
    const { profile } = await session.send('Profiler.stop');
    console.log('PROFILE ' + level + ' ' + (query || 'off') + ' ' + mode + '\n'
      + topSelf(profile).map((row) => '  ' + row).join('\n'));
  }
  await context.close();
  const work = result.work;
  const mean = work.reduce((sum, value) => sum + value, 0) / (work.length || 1);
  console.log('EDGEMEASURE ' + JSON.stringify({ level, query: query || 'off', mode, frames: work.length,
    meanMs: +mean.toFixed(2), p50Ms: +percentile(work, 0.5).toFixed(2),
    p95Ms: +percentile(work, 0.95).toFixed(2), heldMb: +result.heldMb.toFixed(1),
    canvases: result.canvases, heapMb: result.heapMb && +result.heapMb.toFixed(1),
    spikes: result.spikes, spikesWithTile: result.spikeTiles,
    spikeTileMs: Math.round(result.spikeTileMs), tileFrames: result.tileFrames,
    tileMs: Math.round(result.tileMsAll),
    errors: errors.length ? errors.slice(0, 2) : 0 }));
}

for (const level of levels) {
  for (const mode of MODES) {
    for (const query of ['', '&openedge=1']) {
      try {
        await run(level, query, mode);
      } catch (error) {
        console.log('EDGEMEASURE ' + JSON.stringify({ level, query, mode, error: String(error).slice(0, 200) }));
      }
    }
  }
}
await browser.close();
process.exit(0);
