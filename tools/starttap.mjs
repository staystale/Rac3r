// starttap.mjs - THE TAP TO START SCREEN (owner's design 12-07) AS A REAL VISITOR SEES IT (the
// automation flag hidden, so the page's own boot bar and the gate are up): shots of the start screen
// and of the main menu at both sizes (tools/scratch/out/starttap/), then at CPU x4 the START tap's
// cost (long tasks, ms until the main menu) and the TEST MODE tap's cost after it. TAPGATE=0 runs
// the same without the gate (the menu comes up by itself) for the before.
//   CHECK_PORT=8095 [TAPGATE=0] [RATE=4] node tools/starttap.mjs
import { startServer, launchBrowser } from './lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const RATE = Number(process.env.RATE || 4), GATE = process.env.TAPGATE !== '0';
const OUT = new URL('./scratch/out/starttap/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser();
const tasksAfter = (page, from) => page.evaluate((at) => window.__tasks.filter((task) => task.at >= at)
  .map((task) => Math.round(task.duration || task.ms)), from);
try {
  for (const [name, W, H] of [['wide', 844, 390], ['tall', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await context.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      window.__tasks = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__tasks.push({ at: entry.startTime, ms: entry.duration });
      }).observe({ entryTypes: ['longtask'] });
    });
    await page.goto(`http://localhost:${process.env.CHECK_PORT || 8090}/?touch=1&guide=0${GATE ? '' : '&tapgate=0'}`);
    await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
    const startButton = page.locator('button', { hasText: 'TAP TO START' });
    if (GATE) {
      await startButton.waitFor({ timeout: 30000 });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}start-${name}.png` });
    } else {
      await page.waitForTimeout(6000);
    }
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    await page.waitForTimeout(600);
    const tapAt = await page.evaluate(() => performance.now());
    const profile = process.env.PROFILE === '1' && GATE;
    if (profile) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
    if (GATE) {
      await startButton.click({ force: true, noWaitAfter: true });
      await page.locator('button', { hasText: 'TEST MODE' }).waitFor({ timeout: 30000 });
      const shown = await page.evaluate(() => performance.now());
      await page.waitForTimeout(1200);
      if (profile) {
        const { profile: prof } = await cdp.send('Profiler.stop');
        const self = new Map();
        const byId = new Map(prof.nodes.map((node) => [node.id, node]));
        prof.samples.forEach((id, i) => {
          const node = byId.get(id);
          const key = node.callFrame.functionName + ' ' + node.callFrame.url.split('/').slice(-2).join('/') + ':' + node.callFrame.lineNumber;
          self.set(key, (self.get(key) || 0) + (prof.timeDeltas[i] || 0) / 1000);
        });
        console.log('START tap profile, top self ms:');
        for (const [key, ms] of [...self.entries()].sort((one, two) => two[1] - one[1]).slice(0, 14)) console.log('  ' + Math.round(ms) + ' ' + key);
      }
      const tasks = await page.evaluate((at) => window.__tasks.filter((task) => task.at >= at - 20).map((task) => Math.round(task.ms)), tapAt);
      console.log(`${name} START tap (CPU x${RATE}): main menu up after ${Math.round(shown - tapAt)} ms; long tasks in the next 1.2 s: ${tasks.length}, worst ${Math.max(0, ...tasks)} ms, total ${tasks.reduce((sum, ms) => sum + ms, 0)} ms`);
    }
    await page.waitForTimeout(8000);
    await page.screenshot({ path: `${OUT}menu-${name}.png` });
    const before = await page.evaluate(() => [...document.querySelectorAll('button')].map((btn) => btn.textContent).join('|'));
    const testAt = await page.evaluate(() => performance.now());
    await page.locator('button', { hasText: 'TEST MODE' }).first().click({ force: true, noWaitAfter: true });
    await page.waitForFunction((was) => [...document.querySelectorAll('button')].map((btn) => btn.textContent).join('|') !== was, before,
      { polling: 16, timeout: 30000 });
    const doneAt = await page.evaluate(() => performance.now());
    await page.waitForTimeout(2500);
    const tasks = await page.evaluate((at) => window.__tasks.filter((task) => task.at >= at - 20).map((task) => Math.round(task.ms)), testAt);
    console.log(`${name} TEST MODE tap (CPU x${RATE}, gate ${GATE ? 'on' : 'off'}): next screen after ${Math.round(doneAt - testAt)} ms; long tasks in 2.5 s: ${tasks.length}, worst ${Math.max(0, ...tasks)} ms, total ${tasks.reduce((sum, ms) => sum + ms, 0)} ms`);
    if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
    await context.close();
  }
} finally { await browser.close(); srv.stop(); }
