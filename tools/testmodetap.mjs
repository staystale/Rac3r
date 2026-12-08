// testmodetap.mjs - THE TEST MODE BUTTON'S COST (owner 12-07, iPhone: "a huge lag upon pressing the
// first button for test mode"): the menu is up, the page slowed (CPU x RATE, default 4); the tap on
// the TEST MODE button; the time until the screen it opens is on the page (the menu's own pane
// changes), the long tasks (over 50 ms) in the 3 s after it and the worst one's CPU profile.
//   CHECK_PORT=8095 RATE=4 [PROFILE=1] node tools/testmodetap.mjs [extra query]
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
    window.__tasks = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__tasks.push({ at: entry.startTime, ms: entry.duration });
    }).observe({ entryTypes: ['longtask'] });
  });
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=1${extra}`);
  await page.waitForTimeout(Number(process.env.PREFETCH_MS || 10000));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.waitForTimeout(800);
  const profile = process.env.PROFILE === '1';
  if (profile) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  const before = await page.evaluate(() => [...document.querySelectorAll('button')].map((btn) => btn.textContent).join('|'));
  const tapAt = await page.evaluate(() => performance.now());
  if (process.env.NOTAP === '1') {
    await page.waitForTimeout(3000);
    const idle = (await page.evaluate(() => window.__tasks)).filter((task) => task.at >= tapAt);
    console.log('IDLE (no tap) CPU x' + RATE + ': long tasks in 3 s ' + idle.length + ', total ' + idle.reduce((sum, task) => sum + task.ms, 0) + ' ms, worst ' + Math.max(0, ...idle.map((task) => task.ms)));
    await browser.close(); srv.stop(); process.exit(0);
  }
  await page.locator('button', { hasText: 'TEST MODE' }).first().click({ force: true, noWaitAfter: true });
  const shown = await page.waitForFunction((was) => [...document.querySelectorAll('button')].map((btn) => btn.textContent).join('|') !== was,
    before, { polling: 16, timeout: 30000 });
  const doneAt = await page.evaluate(() => performance.now());
  await page.waitForTimeout(3000);
  if (profile) {
    const { profile: prof } = await cdp.send('Profiler.stop');
    const self = new Map();
    const byId = new Map(prof.nodes.map((node) => [node.id, node]));
    prof.samples.forEach((id, i) => {
      const node = byId.get(id);
      const key = node.callFrame.functionName + ' ' + node.callFrame.url.split('/').slice(-2).join('/') + ':' + node.callFrame.lineNumber;
      self.set(key, (self.get(key) || 0) + (prof.timeDeltas[i] || 0) / 1000);
    });
    console.log('top self ms:');
    for (const [key, ms] of [...self.entries()].sort((one, two) => two[1] - one[1]).slice(0, 12)) console.log('  ' + Math.round(ms) + ' ' + key);
  }
  const tasks = (await page.evaluate(() => window.__tasks)).filter((task) => task.at >= tapAt - 20)
    .map((task) => ({ after: Math.round(task.at - tapAt), ms: Math.round(task.ms) }));
  console.log(`CPU x${RATE} [${extra}] tap -> next screen ${Math.round(doneAt - tapAt)} ms; long tasks in the 3 s: `
    + `${tasks.length}, worst ${Math.max(0, ...tasks.map((task) => task.ms))} ms, total ${tasks.reduce((sum, task) => sum + task.ms, 0)} ms`);
  console.log('tasks:', JSON.stringify(tasks.slice(0, 10)));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
