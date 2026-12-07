// firsttap.mjs - THE FIRST TAP'S COST (owner 12-07, iPhone: "a huge lag upon pressing the first
// button for test mode"): the menu is up with its race behind it, the sound files prefetched as
// bytes; the page is slowed (CPU x RATE, default 4) and the first tap is a click on the first
// menu button. Over the next seconds the main thread's long tasks (over 50 ms) and the worst
// frame gaps are recorded: the tap must respond within a frame, and no task after it should block.
//   CHECK_PORT=8095 RATE=4 node tools/firsttap.mjs [extra query]
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
const extra = process.argv[2] ?? '', RATE = Number(process.env.RATE || 4);
const srv = await startServer();
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    window.__tasks = []; window.__gaps = []; window.__tapAt = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__tasks.push({ at: entry.startTime, ms: entry.duration });
    }).observe({ entryTypes: ['longtask'] });
    let last = performance.now();
    const tick = (now) => { window.__gaps.push({ at: now, gap: now - last }); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=1${extra}`);
  // the prefetch: wait until the bytes are in (about 8 s on this link)
  await page.waitForTimeout(Number(process.env.PREFETCH_MS || 9000));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.waitForTimeout(500);
  const profile = process.env.PROFILE === '1';
  if (profile) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  await page.evaluate(() => { window.__tapAt = performance.now(); });
  const button = page.locator('button:visible').first();
  await button.click({ force: true, noWaitAfter: true });
  await page.waitForTimeout(6000);
  if (profile) {
    const { profile: prof } = await cdp.send('Profiler.stop');
    const self = new Map();
    const byId = new Map(prof.nodes.map((node) => [node.id, node]));
    prof.samples.forEach((id, i) => { const node = byId.get(id); const key = node.callFrame.functionName + ' ' + node.callFrame.url.split('/').slice(-2).join('/') + ':' + node.callFrame.lineNumber; self.set(key, (self.get(key) || 0) + (prof.timeDeltas[i] || 0) / 1000); });
    const rows = [...self.entries()].sort((one, two) => two[1] - one[1]).slice(0, 14);
    console.log('top self ms:');
    for (const [key, ms] of rows) console.log('  ' + Math.round(ms) + ' ' + key);
  }
  const result = await page.evaluate(() => {
    const from = window.__tapAt;
    const tasks = window.__tasks.filter((task) => task.at >= from - 50).map((task) => ({ after: Math.round(task.at - from), ms: Math.round(task.ms) }));
    const gaps = window.__gaps.filter((gap) => gap.at >= from).map((gap) => Math.round(gap.gap));
    return { tasks, worstGap: Math.max(0, ...gaps), gapsOver100: gaps.filter((gap) => gap > 100).length,
      state: window.__game.audio.state };
  });
  const blocked = result.tasks.reduce((sum, task) => sum + task.ms, 0);
  console.log(`CPU x${RATE} [${extra}] audio ${result.state}: long tasks after the tap ${result.tasks.length}, total ${blocked} ms, `
    + `worst task ${Math.max(0, ...result.tasks.map((task) => task.ms))} ms, worst frame gap ${result.worstGap} ms, gaps over 100 ms ${result.gapsOver100}`);
  console.log('tasks:', JSON.stringify(result.tasks.slice(0, 14)));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
