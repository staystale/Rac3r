// tapfadecheck.mjs - THE START TAP, WITH AND WITHOUT THE FADE (?tapfade=1), AS A REAL VISITOR SEES IT
// (the automation flag hidden, so the page's own boot bar, the tap gate and TAP TO START are up).
// Per size (844x390, 390x844) and CPU throttle (x1, x4), once without and once with the switch:
//   longest   the longest task (ms) from the START tap to 2.5 s after it
//   clear     ms from the tap to the first frame with no cover over the screen (0 % cover: the cover
//             removed, or with the switch off the first frame of the menu)
//   answers   ms from the tap to the first moment a tap on the TEST MODE button would reach it
// and, with SHOTS=1 at x4 on 390x844, a strip of the compositor's own frames (a screencast, so the
// stall under the cover is caught): the tap, one inside the stall, and 100 / 250 / 500 / 800 ms
// after the fade starts, saved as tools/scratch/out/tapfade/strip-*.jpg.
//   CHECK_PORT=8095 [RATES=1,4] [SHOTS=1] node tools/tapfadecheck.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const RATES = (process.env.RATES || '1,4').split(',').map(Number);
const OUT = new URL('./scratch/out/tapfade/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser();

/** One START tap: its numbers (and the screencast when asked). */
async function oneRun(width, height, rate, withFade, wantStrip) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.__tasks = [];
    window.__marks = {};
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__tasks.push({ at: entry.startTime, ms: entry.duration });
    }).observe({ entryTypes: ['longtask'] });
    // what the page sees after the tap: the cover (its removal, the fade starting), and the first
    // moment the TEST MODE button is the element under its own centre
    const stamp = (name) => { if (window.__marks[name] === undefined) window.__marks[name] = performance.now(); };
    const watch = () => {
      const cover = document.getElementById('tapcover');
      if (cover && cover.style.opacity === '0') stamp('fadeStart');
      if (window.__marks.tapped !== undefined) {
        const button = [...document.querySelectorAll('button')].find((btn) => btn.textContent === 'TEST MODE');
        if (button) {
          const box = button.getBoundingClientRect();
          const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          if (top && (top === button || button.contains(top))) stamp('answers');
          if (!document.getElementById('tapcover')) stamp('clear');
        }
      }
      requestAnimationFrame(watch);
    };
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(watch));
  });
  await page.goto(`http://localhost:${process.env.CHECK_PORT || 8090}/?touch=1&guide=0${withFade ? '&tapfade=1' : ''}`);
  await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
  const startButton = page.locator('button', { hasText: 'TAP TO START' });
  await startButton.waitFor({ timeout: 40000 });
  await page.waitForTimeout(1500);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const frames = [];
  if (wantStrip) {
    cdp.on('Page.screencastFrame', (event) => {
      frames.push({ at: event.metadata.timestamp * 1000, data: event.data });
      cdp.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });
  }
  await page.waitForTimeout(600);
  const tapAt = await page.evaluate(() => { window.__marks.tapped = performance.now(); return performance.now(); });
  const tapEpoch = Date.now();
  await startButton.click({ force: true, noWaitAfter: true });
  await page.waitForFunction(() => window.__marks.answers !== undefined && window.__marks.clear !== undefined,
    null, { timeout: 60000, polling: 50 });
  await page.waitForTimeout(2500);
  const marks = await page.evaluate(() => window.__marks);
  const tasks = (await page.evaluate(() => window.__tasks)).filter((task) => task.at >= tapAt - 20).map((task) => task.ms);
  if (wantStrip) await cdp.send('Page.stopScreencast');
  const result = { longest: Math.round(Math.max(0, ...tasks)), clear: Math.round(marks.clear - tapAt),
    answers: Math.round(marks.answers - tapAt), fadeStart: marks.fadeStart === undefined ? null : Math.round(marks.fadeStart - tapAt),
    errors: errs.join('; ') };
  if (wantStrip) result.strip = pickStrip(frames, tapEpoch, result);
  await context.close();
  return result;
}

/** Writes the strip: the tap, one inside the stall and 100 / 250 / 500 / 800 ms after the fade starts. */
function pickStrip(frames, tapEpoch, result) {
  const nearest = (epoch) => frames.reduce((best, frame) =>
    (Math.abs(frame.at - epoch) < Math.abs(best.at - epoch) ? frame : best), frames[0]);
  const base = result.fadeStart ?? result.clear;
  const wants = [['tap', 0], ['stall', Math.round(base / 2)], ['fade+100', base + 100], ['fade+250', base + 250],
    ['fade+500', base + 500], ['fade+800', base + 800]];
  const files = [];
  for (const [name, offset] of wants) {
    const frame = nearest(tapEpoch + offset);
    const file = `${OUT}strip-${name.replace('+', 'plus')}.jpg`;
    writeFileSync(file, Buffer.from(frame.data, 'base64'));
    files.push(`${name} (asked +${offset} ms from the tap, got +${Math.round(frame.at - tapEpoch)}): ${file}`);
  }
  return files;
}

try {
  console.log('size      rate fade  longest  clear  answers  fadeStart (ms; from the tap)');
  for (const [name, width, height] of [['844x390', 844, 390], ['390x844', 390, 844]]) {
    for (const rate of RATES) {
      for (const withFade of [false, true]) {
        const strip = process.env.SHOTS === '1' && withFade && rate === 4 && height === 844;
        const row = await oneRun(width, height, rate, withFade, strip);
        console.log(`${name}  x${rate}   ${withFade ? 'on ' : 'off'}  ${String(row.longest).padStart(6)}  ${String(row.clear).padStart(6)}  `
          + `${String(row.answers).padStart(6)}  ${String(row.fadeStart ?? '-').padStart(8)} ${row.errors}`);
        if (row.strip) console.log(row.strip.join('\n'));
      }
    }
  }
} finally {
  await browser.close();
  srv.stop();
}
