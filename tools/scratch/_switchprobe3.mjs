// _switchprobe3.mjs - what the first frame after a level change paints (the fly investigation,
// 12-22: _switchprobe2 measured one 3.5 s frame at CPU x1 after switching to the home): the JS
// profiler (CDP) over that frame, its time summed by function (self time, the top 30) and by the
// source file, from the main menu race to the home, then from the home back to the menu track.
// node tools/scratch/_switchprobe3.mjs [WxH] (default 440x746)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '440x746').split('x').map(Number);
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/**
 * Sums a CPU profile's self time by function and by file.
 * @param profile the CDP profile
 * @returns the top functions and files, ms
 */
function summarise(profile) {
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const self = new Map();
  const deltas = profile.timeDeltas;
  for (let index = 0; index < profile.samples.length; index++) {
    const id = profile.samples[index];
    self.set(id, (self.get(id) || 0) + (deltas[index] || 0) / 1000);
  }
  const fns = new Map(), files = new Map();
  for (const [id, ms] of self) {
    const frame = byId.get(id).callFrame;
    const file = (frame.url || '(native)').replace(/^.*\/src\//, 'src/');
    const name = `${frame.functionName || '(anon)'} ${file}:${frame.lineNumber + 1}`;
    fns.set(name, (fns.get(name) || 0) + ms);
    files.set(file, (files.get(file) || 0) + ms);
  }
  const top = (map, count) => [...map].sort((a, b) => b[1] - a[1]).slice(0, count)
    .map(([key, ms]) => `${Math.round(ms)} ms  ${key}`);
  return { functions: top(fns, 30), files: top(files, 15) };
}

try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&story=1&storyhub=1&night=0`,
    { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.menu && window.__game.level', null,
    { timeout: 120000 });
  await page.waitForTimeout(4000);
  const client = await context.newCDPSession(page);
  await client.send('Profiler.enable');
  await client.send('Profiler.setSamplingInterval', { interval: 200 });
  for (const target of ['storyhub', 'back']) {
    await page.evaluate(async (to) => {
      const { enterLevel, settleLevel } = await import('/src/game/controls.ts');
      window.__menuLevel ??= window.__game.level.id;
      enterLevel(to === 'back' ? window.__menuLevel : to);
      settleLevel();
    }, target);
    await client.send('Profiler.start');
    // (the first frame after the switch, and the next one)
    const ms = await page.evaluate(() => new Promise((done) => {
      const start = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => done(Math.round(performance.now()
        - start))));
    }));
    const { profile } = await client.send('Profiler.stop');
    const sum = summarise(profile);
    console.log(`== to ${target}: two frames ${ms} ms\n  FILES\n  ${sum.files.join('\n  ')}`
      + `\n  FUNCTIONS\n  ${sum.functions.join('\n  ')}`);
    await page.waitForTimeout(3000);
  }
  await context.close();
} finally {
  console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
  await browser.close();
  server.stop();
}
process.exit(0);
