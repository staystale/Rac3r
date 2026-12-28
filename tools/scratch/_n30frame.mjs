// _n30frame.mjs - frame work of a 12-car race (scratch), phone upright, CPU x4 as tools/framecheck.mjs:
// node tools/scratch/_n30frame.mjs <level> [hour]   (env VIEW 390x844, CPU 4, FRAMES 600)
// The race is launched as the game does (launch, 11 AI + you) with no throttle (a venue builds
// slowly under it), the car driven by the autodriver; the throttle goes on for the measuring.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const [level, hourArg] = process.argv.slice(2);
const [viewW, viewH] = (process.env.VIEW || '390x844').split('x').map(Number);
const server = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: viewW, height: viewH },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page), rate = Number(process.env.CPU || 4);
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = raf;
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((time) => {
      const start = performance.now();
      try { cb(time); } finally { window.__work.push(performance.now() - start); }
    });
  });
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&grassovals=1&level=${level}${process.env.QUERY || ''}`);
  await page.mouse.click(viewW / 2, viewH / 2);
  await page.waitForTimeout(1000);
  await page.evaluate(async ([lv, hour]) => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    game.launch(lv, 'hatch-rwd', { ai: 11, laps: 5, ...(hour === null ? {} : { time: hour }) });
    await new Promise((wait) => setTimeout(wait, 5000));
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
  }, [level, hourArg === undefined ? null : +hourArg]);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.waitForTimeout(8000);
  const lampCount = await page.evaluate(async () => (await import('/src/world/lamps.ts')).activeLamps().length);
  if (process.env.PROF) {
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.start');
  }
  const result = await page.evaluate((frames) => {
    const first = window.__work.length, times = [];
    let last = performance.now(), count = 0;
    return new Promise((done) => {
      const tick = (now) => {
        times.push(now - last);
        last = now;
        count++;
        if (count < frames) window.__raf(tick);
        else done({ work: window.__work.slice(first), times, ai: window.__game.ai.length });
      };
      window.__raf(tick);
    });
  }, +(process.env.FRAMES || 600));
  if (process.env.PROF) {
    const { profile } = await cdp.send('Profiler.stop');
    const self = new Map(), gaps = profile.timeDeltas, byId = new Map(profile.nodes.map((node) => [node.id, node]));
    profile.samples.forEach((id, i) => {
      const frame = byId.get(id).callFrame, key = `${frame.functionName || '(anon)'} ${frame.url.split('/').slice(-2).join('/')}:${frame.lineNumber}`;
      self.set(key, (self.get(key) || 0) + (gaps[i] || 0));
    });
    const total = [...self.values()].reduce((sum, value) => sum + value, 0);
    for (const [key, micro] of [...self.entries()].sort((first, second) => second[1] - first[1]).slice(0, 16))
      console.log(`PROF ${(100 * micro / total).toFixed(1)}% ${key}`);
  }
  const sorted = (list) => list.slice(30).sort((first, second) => first - second);
  const pick = (list, share) => list[Math.floor(share * (list.length - 1))].toFixed(1);
  const work = sorted(result.work), gap = sorted(result.times);
  console.log(`FRAME ${level} hour ${hourArg ?? 'level'} ${viewW}x${viewH} x${rate} ai ${result.ai} lamps ${lampCount} ${process.env.QUERY || ''}: ` +
    `work ms p25 ${pick(work, 0.25)} median ${pick(work, 0.5)} p95 ${pick(work, 0.95)} worst ${pick(work, 1)} | ` +
    `frame gap median ${pick(gap, 0.5)} p95 ${pick(gap, 0.95)}`);
} finally {
  await browser?.close();
  server.stop();
}
