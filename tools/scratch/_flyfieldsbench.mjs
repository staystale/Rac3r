// _flyfieldsbench.mjs - THE STORY FLY MEASURED ON THE PHONE'S PATH (the bundle; the automation flag
// hidden): each way, at a CPU rate: the level change, the landing's readying (overview, tiles,
// uploads), every long task, the frame times and the longest pause. The menu's track is the one a
// seeded dice picks (SEEDS), so a run can be repeated.
// node tools/scratch/_flyfieldsbench.mjs   env: CPU=4  SIZES=390x844,844x390  SEEDS=3,5  EXTRA=&x=1
// GPU=1: the machine's own graphics (default: software)
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const CPU = Number(process.env.CPU) || 4, SEEDS = (process.env.SEEDS || '3,5').split(',').map(Number);
const SIZES = (process.env.SIZES || '390x844,844x390').split(',').map((one) => one.split('x').map(Number));
const EXTRA = (process.env.EXTRA || '') + extraQuery();
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const QUERY = '&story=1&storyhub=1&flylive=1&menu=1&loadscreen=0&night=0&hubcar=hatch-rwd&tapgate=0'
  + EXTRA;
const args = ['--disable-blink-features=AutomationControlled'];
if (!process.env.GPU) args.push('--disable-gpu');
const server = await startServer();
await fetch(`${server.url}/__bundle.js`).then((res) => res.arrayBuffer());
const browser = await launchBrowser({ args });
const errors = [];

/** Before the page's own scripts: the save, the seeded dice. */
function prepare([store, seed]) {
  localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  let state = seed;
  Math.random = () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** In the page: logs frames, long tasks, the fly's own calls and the level changes. */
function arm() {
  const log = window.__log = { frames: [], tasks: [], marks: [] };
  const mark = (name, value) => log.marks.push([Math.round(performance.now()), name, value]);
  new PerformanceObserver((list) => list.getEntries().forEach((one) =>
    log.tasks.push([Math.round(one.startTime), Math.round(one.duration)])))
    .observe({ entryTypes: ['longtask'] });
  const prep = window.__game.renderer.flyPrep;
  for (const name of ['begin', 'finish', 'end']) {
    const real = prep[name];
    prep[name] = (...values) => {
      const result = real(...values);
      mark(name, name === 'finish' ? { ...prep.stats } : result);
      return result;
    };
  }
  let last = performance.now(), level = window.__game.level.id, zoom = 0;
  const loop = (now) => {
    log.frames.push([now, now - last]);
    last = now;
    if (window.__game.level.id !== level) mark('level', level = window.__game.level.id);
    if (window.__game.renderer.drawnZoom !== zoom) zoom = window.__game.renderer.drawnZoom;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  new MutationObserver((list) => list.forEach((one) => {
    one.addedNodes.forEach((node) => node.style?.zIndex === '15' && mark('cover up'));
    one.removedNodes.forEach((node) => node.style?.zIndex === '15' && mark('cover gone'));
  })).observe(document.body, { childList: true });
}

/** PROFILE=1: what ran in the longest task after the level change: the time under each function. */
function printLongest(profile, origin, tasks, swapAt) {
  const [start, long] = tasks.filter(([at]) => at > swapAt + 500).sort((one, two) => two[1] - one[1])[0]
    ?? [0, 0];
  if (!long) return console.log('  no task after the mark');
  const nodes = new Map(profile.nodes.map((node) => [node.id, node])), parents = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parents.set(child, node.id);
  const under = new Map(), own = new Map(), chains = new Map();
  let now = 0;
  profile.samples.forEach((id, index) => {
    now += profile.timeDeltas[index] / 1000;
    const at = origin + now;
    if (at < start || at > start + long) return;
    const seen = new Set(), took = profile.timeDeltas[index] / 1000, path = [];
    const leaf = nodes.get(id).callFrame.functionName || '(anonymous)';
    own.set(leaf, (own.get(leaf) || 0) + took);
    for (let each = id; each && path.length < 7; each = parents.get(each)) {
      path.push(nodes.get(each).callFrame.functionName || '?');
    }
    chains.set(path.join(' < '), (chains.get(path.join(' < ')) || 0) + took);
    for (let each = id; each; each = parents.get(each)) {
      const { functionName: name, lineNumber } = nodes.get(each).callFrame, key = `${name}:${lineNumber}`;
      if (seen.has(key)) continue;
      seen.add(key);
      under.set(key, (under.get(key) || 0) + profile.timeDeltas[index] / 1000);
    }
  });
  console.log(`  longest task after the swap: ${long} ms at ${start}; under it: `
    + [...under].sort((one, two) => two[1] - one[1]).slice(0, 34)
      .map(([name, ms]) => `${name} ${Math.round(ms)}`).join(', '));
  for (const [title, map] of [['own time', own], ['by callers', chains]]) {
    console.log(`  ${title}: ` + [...map].sort((one, two) => two[1] - one[1]).slice(0, 8)
      .map(([name, ms]) => `${name} ${Math.round(ms)}`).join(' | '));
  }
}

/** Presses a button, waits until the fly is over, prints what it cost. */
async function fly(page, label, button, client) {
  let origin = 0;
  if (process.env.PROFILE) {
    await client.send('Profiler.enable');
    await client.send('Profiler.setSamplingInterval', { interval: 1000 });
    await client.send('Profiler.start');
    origin = await page.evaluate(() => performance.now());
  }
  await page.evaluate(() => { Object.assign(window.__log, { frames: [], tasks: [], marks: [] }); });
  await page.locator('#menu button', { hasText: button }).first().click();
  await page.waitForTimeout(1500);
  // (over: the readying's last "end" and the cover gone)
  await page.waitForFunction(() => window.__log.marks.some((one, index) => one[1] === 'level'
    && window.__log.marks.slice(index).some((later) => later[1] === 'end'))
    && performance.now() - window.__log.marks[window.__log.marks.length - 1][0] > 1200, null,
  { timeout: 90000, polling: 200 });
  const { frames, tasks, marks } = await page.evaluate(() => window.__log);
  const from = marks[0][0], until = marks[marks.length - 1][0];
  const gaps = frames.filter(([now]) => now >= from && now <= until).map((row) => row[1])
    .sort((one, two) => one - two);
  const swapAt = marks.find((one) => one[1] === 'level')[0];
  if (process.env.PROFILE) {
    const { profile } = await client.send('Profiler.stop');
    // (PROFILE=live: the longest task after the layer is gone, the live landing; else after the swap)
    const goneAt = marks.filter((one) => one[1] === 'cover gone').map((one) => one[0]).pop();
    printLongest(profile, origin, tasks, process.env.PROFILE === 'live' && goneAt ? goneAt - 500
      : swapAt);
  }
  const swap = tasks.filter(([start, long]) => start <= swapAt && start + long >= swapAt - 400);
  console.log(`${label}: ${until - from} ms, ${gaps.length} frames, median `
    + `${Math.round(gaps[gaps.length >> 1])}, p95 ${Math.round(gaps[Math.floor(gaps.length * 0.95)])}, `
    + `longest ${gaps.slice(-4).reverse().map(Math.round)}; over 50: `
    + `${gaps.filter((gap) => gap > 50).length}\n  tasks round the swap ${JSON.stringify(swap)}`
    + `\n  longest tasks ${JSON.stringify([...tasks].sort((one, two) => two[1] - one[1]).slice(0, 6))}`
    + `\n  fields ${JSON.stringify(await page.evaluate(() =>
      window.__game.renderer.flyView?.stats ?? null))}`
    + `\n  marks ${JSON.stringify(marks.map(([at, name, value]) => [at - from, name, value]))}`);
}

for (const seed of SEEDS) for (const [width, height] of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3 });
  await context.addInitScript(prepare, [STORE, seed]);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  const client = await context.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
  await page.waitForFunction(() => {
    const bar = document.getElementById('bootbar');
    return !bar || bar.className === 'gone';
  }, null, { timeout: 90000 });
  await page.waitForTimeout(12000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  await page.evaluate(arm);
  const track = await page.evaluate(() => window.__game.level.id);
  const label = `x${CPU} ${width}x${height} seed ${seed} ${track}`;
  await fly(page, label + ' STORY', /^STORY$/, client);
  await page.waitForTimeout(4000);
  await fly(page, label + ' MAIN MENU', /MAIN MENU/, client);
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('\n') : 'page errors: 0');
await browser.close();
server.stop();
process.exit(0);
