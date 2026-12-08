// tapstart2check.mjs - THE LOADING PAGE'S TAP TO START (the plain link; it passed 12-08, the old START pane
// it was measured against is deleted: its "off" rows are gone), AS A
// REAL VISITOR SEES IT (the automation flag hidden, so the page's own boot bar and tap gate are up).
// Per size (844x390, 390x844; SIZE=390x844 for one) and CPU throttle (x1, x4):
//   longest   the longest task (ms; 0 = none over 50 ms) from the tap to 2.5 s after it
//   clear     ms from the tap to the page's cover at 0 % (with the switch off there is no cover over
//             the menu: the first frame its TEST MODE button is the top element, the same as answers)
//   answers   ms from the tap to the first moment a tap on the TEST MODE button would reach it
//   stalls    tasks over 50 ms while the cover is under 100 % (with it off: after the tap's press) -
//             a stalled frame a visitor can see; hidden = the tasks over 50 ms while the cover was whole
// the button's place on the page is checked too (the logo and the bar's slot must not move), a still
// of each size with the button is saved, and with SHOTS=1 at x4 on 390x844 a strip of the
// compositor's own frames (a screencast, so the stall is caught).
//   CHECK_PORT=8099 [RATES=1,4] [SHOTS=1] node tools/tapstart2check.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const RATES = (process.env.RATES || '1,4').split(',').map(Number);
const OUT = new URL('./scratch/out/tapstart2/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser();

/** One tap: its numbers (and the screencast when asked). */
async function oneRun(width, height, rate, on, wantStrip) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript((isOn) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.__tasks = [];
    window.__marks = {};
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__tasks.push({ at: entry.startTime, ms: entry.duration });
    }).observe({ entryTypes: ['longtask'] });
    const stamp = (name) => { if (window.__marks[name] === undefined) window.__marks[name] = performance.now(); };
    addEventListener('click', (event) => {
      const button = event.target.closest && event.target.closest('button');
      if (button && button.textContent.startsWith('TAP TO START')) stamp('tapped');
    }, true);
    const watch = () => {
      const cover = document.getElementById('bootbar');
      const logoEl = cover && cover.querySelector('.logo');
      if (logoEl && logoEl.naturalWidth && cover.querySelector('.well')) {
        const rect = (el) => { const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
        window.__before = { logo: rect(logoEl), pane: rect(cover.querySelector('.pane')), well: rect(cover.querySelector('.well')) };
      }
      if (cover && cover.style.opacity === '0') stamp('fadeStart');
      if (window.__marks.tapped !== undefined) {
        const button = [...document.querySelectorAll('#menu button')].find((btn) => btn.textContent === 'TEST MODE');
        if (button) {
          const box = button.getBoundingClientRect();
          const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          if (top && (top === button || button.contains(top))) { stamp('answers'); if (!cover || cover.className === 'gone') stamp('clear'); }
        }
        if (isOn && cover && (cover.className === 'gone' || Number(getComputedStyle(cover).opacity) <= 0.01)) stamp('clear');
      }
      requestAnimationFrame(watch);
    };
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(watch));
  }, on);
  await page.goto(`http://localhost:${process.env.CHECK_PORT || 8099}/?touch=1&guide=0`);
  await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
  const startButton = page.locator('button', { hasText: 'TAP TO START' });
  await startButton.waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => window.__before);
  const place = await page.evaluate(() => {
    const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
    return { logo: r('#bootbar .logo'), pane: r('#bootbar .pane'), slot: r('#bootbar .tapslot'), button: r('button.tapbtn'), logoOld: r('#menu .logo') };
  });
  if (on) await page.screenshot({ path: `${OUT}still-${width}x${height}.png` });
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
  const tapEpoch = Date.now();
  await startButton.click({ force: true, noWaitAfter: true });
  await page.waitForFunction(() => window.__marks.answers !== undefined && window.__marks.clear !== undefined,
    null, { timeout: 90000, polling: 50 });
  await page.waitForTimeout(2500);
  const marks = await page.evaluate(() => window.__marks);
  const tapAt = marks.tapped;
  const tasks = (await page.evaluate(() => window.__tasks)).filter((task) => task.at + task.ms >= tapAt - 20);
  if (wantStrip) await cdp.send('Page.stopScreencast');
  const rel = (value) => (value === undefined ? null : Math.round(value - tapAt));
  const lo = on ? marks.fadeStart ?? marks.clear : tapAt + 160;   // (off: after the press blink)
  const hi = on ? marks.clear : tapAt + 2500;
  const visible = tasks.filter((task) => task.ms > 50 && task.at + task.ms > lo && task.at < hi);
  const hidden = tasks.filter((task) => task.ms > 50 && task.at < lo);
  const result = { longest: Math.round(Math.max(0, ...tasks.map((task) => task.ms))), clear: rel(marks.clear),
    answers: rel(marks.answers), fadeStart: rel(marks.fadeStart), visible: visible.length, hidden: hidden.length,
    visibleMs: visible.map((task) => Math.round(task.ms)), place, before, errors: errs.join('; ') };
  if (wantStrip) result.strip = pickStrip(frames, tapEpoch, result);
  await context.close();
  return result;
}

/** Writes the strip: the page with the button, the tap, one inside the stall, +100 / +250 / +500 ms of the fade. */
function pickStrip(frames, tapEpoch, result) {
  const nearest = (epoch) => frames.reduce((best, frame) =>
    (Math.abs(frame.at - epoch) < Math.abs(best.at - epoch) ? frame : best), frames[0]);
  const fade = result.fadeStart ?? result.clear;
  const wants = [['0-page', -300], ['1-tap', 0], ['2-stall', Math.round(fade / 2)], ['3-fade+100', fade + 100],
    ['4-fade+250', fade + 250], ['5-fade+500', fade + 500]];
  const files = [];
  for (const [name, offset] of wants) {
    const frame = nearest(tapEpoch + offset);
    const file = `${OUT}strip-${name}.jpg`;
    writeFileSync(file, Buffer.from(frame.data, 'base64'));
    files.push(`${name} (asked ${offset >= 0 ? '+' : ''}${offset} ms from the tap, got +${Math.round(frame.at - tapEpoch)}): ${file}`);
  }
  return files;
}

try {
  console.log('size      rate sw   longest  clear  answers fadeStart  visible-stalls(ms)  whole-cover-stalls');
  for (const [name, width, height] of [['844x390', 844, 390], ['390x844', 390, 844]]
    .filter(([label]) => !process.env.SIZE || label === process.env.SIZE)) {
    for (const rate of RATES) {
      for (const on of [true]) {   // (the old START pane is gone: the plain link is the one path)
        const strip = process.env.SHOTS === '1' && on && rate === 4 && height === 844;
        const row = await oneRun(width, height, rate, on, strip);
        console.log(`${name}  x${rate}   ${on ? 'on ' : 'off'}  ${String(row.longest).padStart(6)}  ${String(row.clear).padStart(6)}  `
          + `${String(row.answers).padStart(6)}  ${String(row.fadeStart ?? '-').padStart(8)}  ${row.visible} [${row.visibleMs.join(',')}]  ${row.hidden}  ${row.errors}`);
        if (on && rate === RATES[0]) console.log('  place', JSON.stringify(row.place), 'before', JSON.stringify(row.before));
        if (row.strip) console.log(row.strip.join('\n'));
      }
    }
  }
} finally {
  await browser.close();
  srv.stop();
}
