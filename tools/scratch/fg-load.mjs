// fg-load.mjs - WHAT LOADS WHEN, AND HOW TRUE THE BAR IS (worker FG, ?loadall). One launch per page
// (a new level, as the menu's start), CPU throttled, from the call to a few seconds after the race is
// free. Prints one JSON line: the screen's time, the moments (fade, free, first sim step), the long
// tasks (>50 ms) after the fade with the top functions inside each, the frames' worst gaps, the marks
// and ground tiles made after the fade, the bar's trace against the elapsed share, the tip's length.
// LEVEL= W= H= CPU=4 AI=8 QUERY="tracks=1,linevary=1" AFTER=3 SHOT=dir  node tools/scratch/fg-load.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const env = process.env;
const LEVEL = env.LEVEL || 'sweaty-lamb', RATE = +(env.CPU || 4), AI = +(env.AI || 8);
const WIDTH = +(env.W || 844), HEIGHT = +(env.H || 390), AFTER = +(env.AFTER || 9);
const QUERY = env.QUERY ? '&' + env.QUERY.replace(/,/g, '&') : '';
const SHOT = env.SHOT || '', SCALE = +(env.DSF || 3);
const road = LEVEL === 'highway' ? { road: 'motorway' } : {};
const opts = { ai: LEVEL === 'highway' || LEVEL === 'testcentre' ? 0 : AI, diff: 2, ...road };
const server = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err.stack || err).split('\n').slice(0, 3).join(' / ')));
  const cdp = await ctx.newCDPSession(page);
  const url = `${server.url}/?touch=1&guide=0&menu=0&rules=0${QUERY}`;
  if (env.TWICE) {
    // (a first load of the same start in this browser, its stage times kept for the second)
    const first = await ctx.newPage();
    await first.goto(url);
    await first.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 180000 });
    await first.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await first.evaluate(([level, launchOpts]) => window.__game.launch(level, 'hatch-rwd', launchOpts),
      [LEVEL, opts]);
    await first.waitForFunction(() => window.__game.car && !window.__game.raceHeld
      && document.getElementById('loadscreen').className === 'gone', null, { timeout: 400000 });
    await first.close();
  }
  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 180000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Profiler.start');
  await cdp.send('Performance.enable');
  // the profiler's clock and the page's: read together (the profile is placed on the page's clock)
  const [metrics, ref] = await Promise.all([cdp.send('Performance.getMetrics'),
    page.evaluate(() => performance.now())]);
  const clockMs = metrics.metrics.find((item) => item.name === 'Timestamp').value * 1000;
  const run = page.evaluate(([level, opts, after]) => new Promise((done) => {
    const game = window.__game, frames = [], longTasks = [], targets = [];
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) longTasks.push([entry.startTime, entry.duration]);
    });
    observer.observe({ type: 'longtask', buffered: true });
    const root = () => document.getElementById('loadscreen');
    const fill = () => root() && root().querySelector('.fill');
    let lastTarget = '';
    const began = performance.now();
    window.__fgBegan = began;
    game.launch(level, 'hatch-rwd', opts);
    const callMs = performance.now() - began;
    let freeAt = 0;
    const tick = (now) => {
      const el = root(), bar = fill();
      const cls = el ? el.className : '';
      let value = -1;
      if (bar) {
        const matrix = getComputedStyle(bar).transform;
        value = matrix && matrix !== 'none' ? +matrix.split('(')[1].split(',')[0] : 1;
        const target = bar.style.transform + '|' + bar.style.transition;
        if (target !== lastTarget) { lastTarget = target; targets.push([now, target]); }
      }
      const tiles = game.marks && game.marks.tiles ? game.marks.tiles.byKey.size : 0;
      frames.push([now, cls, value, game.raceHeld ? 1 : 0, game.renderer.groundRenders || 0,
        tiles, game.stepsLastFrame || 0, game.renderer.flying ? 1 : 0, game.renderer.tileMs || 0]);
      if (game.car && !game.raceHeld && !freeAt) freeAt = now;
      if (freeAt && now - freeAt > after * 1000) {
        observer.disconnect();
        const tip = root() && root().querySelector('.tip');
        done({ frames, longTasks, targets, began, callMs, freeAt,
          tip: tip ? tip.textContent : '', errors: [],
          marks: performance.getEntriesByType('mark').filter((mark) => mark.name.startsWith('load:'))
            .map((mark) => [mark.name.slice(5), mark.startTime]) });
      } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), [LEVEL, opts, AFTER]);
  const result = await run;
  const { profile } = await cdp.send('Profiler.stop');
  const rel = (time) => time - result.began;
  const frames = result.frames.map((row) => ({ t: rel(row[0]), cls: row[1], bar: row[2], held: row[3],
    ground: row[4], tiles: row[5], steps: row[6], flying: row[7], tileMs: row[8] }));
  const shown = frames.find((row) => row.cls === '' && row.bar >= 0);
  const fade = frames.find((row) => row.cls === 'fading' || row.cls === 'gone' && row.t > 100);
  const fadeAt = fade ? fade.t : null;
  const free = rel(result.freeAt);
  const firstStep = frames.find((row) => row.steps > 0 && !row.held && row.t >= free - 1);
  const atFade = frames[Math.max(0, frames.indexOf(fade))];
  const atFree = frames.find((row) => row.t >= free) || frames.at(-1);
  const longBefore = result.longTasks.filter(([start]) => rel(start) < (fadeAt ?? 0) - 50).length;
  // the profile's samples placed on the page's clock
  const times = [];
  let clock = profile.startTime / 1000;
  for (const delta of profile.timeDeltas) { clock += delta / 1000; times.push(clock); }
  const offset = ref - clockMs;
  const byNode = new Map(profile.nodes.map((node) => [node.id, node]));
  const nameOf = (id) => {
    const frame = byNode.get(id).callFrame;
    return `${frame.functionName || '(anon)'} ${(frame.url || '').split('/src/')[1] || ''}:${frame.lineNumber + 1}`;
  };
  const selfIn = (from, to) => {
    const map = new Map();
    profile.samples.forEach((id, i) => {
      const time = times[i] + offset;
      if (time >= from && time <= to) {
        map.set(nameOf(id), (map.get(nameOf(id)) || 0) + (profile.timeDeltas[i] || 0) / 1000);
      }
    });
    return [...map].sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([key, ms]) => `${Math.round(ms)}ms ${key}`);
  };
  // inclusive ms by function over the window after the fade (each function once a sample)
  const parent = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parent.set(child, node.id);
  const inclusiveOf = (from, to) => {
    const map = new Map();
    profile.samples.forEach((id, i) => {
      const time = times[i] + offset - result.began;
      if (time < from || time > to) return;
      const seen = new Set();
      for (let at = id; at != null; at = parent.get(at)) {
        const key = nameOf(at);
        if (!seen.has(key)) {
          seen.add(key);
          map.set(key, (map.get(key) || 0) + (profile.timeDeltas[i] || 0) / 1000);
        }
      }
    });
    return map;
  };
  const windowFrom = result.began + (fadeAt ?? 0), windowTo = result.began + free + AFTER * 1000;
  const inclusive = inclusiveOf(fadeAt ?? 0, free + 3000);
  // first 3 s of the race against a later 3 s (the steady cost): what is first-use work
  const early = inclusiveOf(free, free + 3000), later = inclusiveOf(free + 6000, free + 9000);
  // the marks work, ms inclusive by window: the load, the fly-in, the first 3 s, a later 3 s
  const marksNames = ['drawStored', 'drawChunk', 'makeTile', 'noteStoredCells', 'laidSlice',
    'replayNear', 'drawTiledMarks', 'fadeTiles', 'stepTrackWear'];
  const sumOf = (map) => Object.fromEntries(marksNames.map((name) => [name, Math.round(
    [...map].filter(([key]) => key.startsWith(name + ' ')).reduce((sum, [, ms]) => sum + ms, 0))]));
  const loadNames = ['spawnAI', 'startField', 'buildLine', 'smoothLine', 'racingLine', 'bandLine',
    'layStageTracks', 'laySpawnTracks', 'enterLevel', 'settleLevel', 'launchSession', 'selectCar',
    'prerollSlice', 'readyFlyIn', 'paintOverview', 'warmReachField', 'renderFrame', 'startMission'];
  const loadMs = Object.fromEntries(loadNames.map((name) => [name, Math.round(
    [...inclusiveOf(0, fadeAt ?? 0)].filter(([key]) => key.startsWith(name + ' '))
      .reduce((sum, [, ms]) => sum + ms, 0))]));
  const marksMs = { load: sumOf(inclusiveOf(0, fadeAt ?? 0)), fly: sumOf(inclusiveOf(fadeAt ?? 0, free)),
    early: sumOf(early), later: sumOf(later) };
  const generic = /loop|renderFrame|drawFrame|frame render|guardStages|^\((root|program|idle)|runSimSteps|stepWorld|tick /;
  const excess = [...early].filter(([key]) => !generic.test(key))
    .map(([key, ms]) => [key, ms, later.get(key) || 0]).filter(([, ms, steady]) => ms - steady > 15)
    .sort((one, two) => (two[1] - two[2]) - (one[1] - one[2])).slice(0, 25)
    .map(([key, ms, steady]) => Math.round(ms) + '-' + Math.round(steady) + 'ms ' + key);
  // native self time (getImageData, fillText, texImage2D...) by the first source function above it
  const native = new Map();
  profile.samples.forEach((id, i) => {
    const time = times[i] + offset;
    if (time < windowFrom || time > windowTo || byNode.get(id).callFrame.url) return;
    let at = id;
    while (at != null && !byNode.get(at).callFrame.url) at = parent.get(at);
    const key = byNode.get(id).callFrame.functionName + ' <- ' + (at == null ? '?' : nameOf(at));
    native.set(key, (native.get(key) || 0) + (profile.timeDeltas[i] || 0) / 1000);
  });
  const nativeTop = [...native].sort((a, b) => b[1] - a[1]).slice(0, 14)
    .map(([key, ms]) => Math.round(ms) + 'ms ' + key);
  const top = [...inclusive].filter(([key]) => !/^\((root|program|idle)/.test(key)).sort((a, b) => b[1] - a[1])
    .slice(0, +(env.TOP || 40)).map(([key, ms]) => Math.round(ms) + 'ms ' + key);
  if (env.RANGES) { const ranges = {}; profile.samples.forEach((id, i) => { const key = nameOf(id).split(' ')[0]; const time = times[i] + offset - result.began; const r = ranges[key] ||= [1e9, -1e9, 0]; r[0] = Math.min(r[0], time); r[1] = Math.max(r[1], time); r[2]++; }); console.log('RANGES', JSON.stringify(Object.entries(ranges).filter(([k]) => /^(step|readyFlyIn|paintTile|laidSlice|loop|stepWorld|grabSound)$/.test(k)).map(([k, r]) => [k, Math.round(r[0]), Math.round(r[1]), r[2]]))); }
  const tasks = result.longTasks.filter(([start]) => rel(start) >= (fadeAt ?? 0) - 50
    && rel(start) <= free + 3000).map(([start, dur]) => ({ at: Math.round(rel(start)),
    ms: Math.round(dur), top: selfIn(start, start + dur) }));
  // the frames after the fade
  const post = frames.filter((row) => row.t >= (fadeAt ?? 0) && row.t <= free + 3000);
  const gaps = post.map((row, i) => (i ? row.t - post[i - 1].t : 0));
  // the bar from the marks the loader set (a target and an ease each; the page is blocked in
  // between, so frame samples cannot see it): the bar's curve, its plateaus (no move for 500 ms
  // or more) and its distance from the share of the time gone to the fade
  const total = fadeAt ?? 1;
  const marks = result.targets.map(([time, text]) => {
    const [value, ease] = [+text.match(/scaleX\(([\d.]+)\)/)?.[1] ?? NaN,
      +text.match(/transform (\d+)ms/)?.[1] ?? 0];
    return { t: rel(time), value, ease };
  }).filter((mark) => Number.isFinite(mark.value) && mark.t >= -500);
  const curve = (time) => {
    let level = 0, from = 0;
    for (const mark of marks) {
      if (mark.t > time) break;
      const done = mark.ease ? Math.min(1, (time - mark.t) / mark.ease) : 1;
      level = from + (mark.value - from) * done;
      if (done >= 1) from = mark.value;
      else { from = level; break; }
    }
    return level;
  };
  const plateaus = [];
  let back = 0, jump = 0;
  marks.forEach((mark, i) => {
    const prior = i ? marks[i - 1].value : 0, next = marks[i + 1]?.t ?? total;
    if (mark.value < prior - 0.001) back += prior - mark.value;
    if (mark.value > prior) {
      jump = Math.max(jump, mark.value - prior);
      const still = next - (mark.t + mark.ease);
      if (still >= 500) plateaus.push([Math.round(mark.t + mark.ease), Math.round(still)]);
    }
  });
  let worstOff = 0, sumSquares = 0, samples = 0;
  for (let time = 0; time <= total; time += 50) {
    const off = Math.abs(curve(time) - Math.min(1, time / total));
    worstOff = Math.max(worstOff, off);
    sumSquares += off * off;
    samples++;
  }
  const trace = [0.1, 0.25, 0.5, 0.75, 0.9].map((share) => `${Math.round(share * 100)}%t->${curve(share * total).toFixed(2)}`);
  const summary = {
    level: LEVEL, size: `${WIDTH}x${HEIGHT}`, cpu: RATE, query: QUERY, ai: opts.ai,
    callMs: Math.round(result.callMs), screenUpMs: Math.round(fadeAt ?? -1),
    freeMs: Math.round(free), firstStepMs: firstStep ? Math.round(firstStep.t) : null,
    tipChars: result.tip.length, tip: result.tip.slice(0, 40),
    longTasksBeforeFade: longBefore, longTasksAfterFade: tasks.length,
    longMsAfterFade: tasks.reduce((sum, task) => sum + task.ms, 0), tasks: tasks.slice(0, 12),
    postGapsOver50: gaps.filter((gap) => gap > 50).length, postWorstGap: Math.round(Math.max(0, ...gaps)),
    marksTilesAtFade: atFade.tiles, marksTilesAtFree: atFree.tiles, marksTilesEnd: frames.at(-1).tiles,
    groundPaintsAtFade: atFade.ground, groundPaintsAtFree: atFree.ground,
    groundPaintsEnd: frames.at(-1).ground,
    bar: { backSum: +back.toFixed(3), maxJump: +jump.toFixed(3), plateauCount: plateaus.length,
      plateauMs: plateaus.reduce((sum, item) => sum + item[1], 0),
      longestPlateauMs: Math.max(0, ...plateaus.map((item) => item[1])), plateaus: plateaus.slice(0, 6),
      worstOffTimeShare: +worstOff.toFixed(2), rmsOff: +Math.sqrt(sumSquares / samples).toFixed(3),
      trace },
    stages: result.marks.map(([name, time]) => `${name}@${Math.round(rel(time))}`),
    bigTasks: tasks.filter((task) => task.ms >= 100).map((task) => task.ms),
    targets: result.targets.map(([time, target]) => `${Math.round(rel(time))}:${target.replace('scaleX', 'x')}`)
      .slice(0, 12),
    top, nativeTop, excess, marksMs, loadMs,
    errors,
  };
  console.log(JSON.stringify(summary));
} finally {
  await browser?.close();
  server.stop();
}
process.exit(0);
