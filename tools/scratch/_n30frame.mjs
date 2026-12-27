// _n30frame.mjs - frame work of a 12-car race (scratch), phone upright, CPU x4 as tools/framecheck.mjs:
// node tools/scratch/_n30frame.mjs <level> [hour]   (env VIEW 390x844, CPU 4, FRAMES 600, RAMP=1 off)
// The race is launched as the game does (launch, 11 AI + you), the car driven by the autodriver.
import { startServer, launchBrowser } from '../lib/browser.mjs';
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
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = raf;
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((time) => {
      const start = performance.now();
      try { cb(time); } finally { window.__work.push(performance.now() - start); }
    });
  });
  await page.goto(`${server.url}/?touch=1&guide=0&noaudio=1&grassovals=1&level=${level}`);
  await page.touchscreen.tap(200, 300);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  const result = await page.evaluate(async ([lv, hour, frames]) => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    game.launch(lv, 'hatch-rwd', { ai: 11, laps: 5, ...(hour === null ? {} : { time: hour }) });
    await new Promise((wait) => setTimeout(wait, 2500));
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
    await new Promise((wait) => setTimeout(wait, 7000));
    const first = window.__work.length, times = [];
    let last = performance.now(), count = 0;
    return new Promise((done) => {
      const tick = (now) => {
        times.push(now - last);
        last = now;
        count++;
        if (count < frames) window.__raf(tick);
        else done({ work: window.__work.slice(first), times, ai: game.ai.length });
      };
      window.__raf(tick);
    });
  }, [level, hourArg === undefined ? null : +hourArg, +(process.env.FRAMES || 600)]);
  const sorted = (list) => list.slice(30).sort((first, second) => first - second);
  const pick = (list, share) => list[Math.floor(share * (list.length - 1))].toFixed(1);
  const work = sorted(result.work), gap = sorted(result.times);
  console.log(`FRAME ${level} hour ${hourArg ?? 'level'} ${viewW}x${viewH} x${rate} ai ${result.ai}: ` +
    `work ms median ${pick(work, 0.5)} p95 ${pick(work, 0.95)} worst ${pick(work, 1)} | ` +
    `frame gap median ${pick(gap, 0.5)} p95 ${pick(gap, 0.95)}`);
} finally {
  await browser?.close();
  server.stop();
}
