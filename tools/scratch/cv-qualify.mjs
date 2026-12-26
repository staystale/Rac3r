// cv-qualify.mjs - the drift event's solo qualifying in the real game (?drift=1&driftevent=1): the
// board, your runs by a scripted driver (the one AI with the drift ask on your car), the field
// simulated, the sheet; pictures and timings.
// CHECK_PORT=8194 OUT=<dir> AI=8 DIFF=2 PSKILL=4 CPU=1 REPS=1 SIZE=844x390 RULES='{"offM":3.5}'
//   node tools/scratch/cv-qualify.mjs   (RULES: driftRun.ts RULES overrides; REPS > 1: restarts, heap + DOM)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = process.env.OUT, AI = Number(process.env.AI ?? 8), DIFF = Number(process.env.DIFF ?? 2);
const REPS = Number(process.env.REPS ?? 1), CPU = Number(process.env.CPU ?? 1);
const PSKILL = Number(process.env.PSKILL ?? 0);
const PSEEDS = (process.env.PSEEDS ?? '12,14').split(',').map(Number);
const SIZES = process.env.SIZE ? [process.env.SIZE.split('x').map(Number)] : [[844, 390], [390, 844]];
if (OUT) mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const info = (page) => page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftQualInfo());
const buttonState = (page) => page.evaluate(() => { const btn = document.querySelector('#menu button.go');
  return btn ? (btn.classList.contains('is-locked') ? 'locked' : 'ready') : 'none'; });
const overlaps = [];
let seedAt = 0;
// the screen's text: every text element inside the sides, none over another (as cn-tcm34shots.mjs)
async function shot(page, name, W) {
  if (OUT) await page.screenshot({ path: `${OUT}/${name}_${W}.png` });
  const bad = await page.evaluate(() => {
    const out = [], rects = [], pane = document.querySelector('#menu .pane');
    if (!pane) return out;
    for (const el of pane.querySelectorAll('*')) {
      if (el.children.length) continue;
      const box = el.getBoundingClientRect();
      if (!box.width || !(el.innerText || '').trim()) continue;
      if (box.left < -0.5 || box.right > innerWidth + 0.5) out.push('side: ' + el.innerText.slice(0, 30));
      for (const other of rects) {
        const gapX = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const gapY = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (gapX > 1 && gapY > 1) out.push('overlap: ' + el.innerText.slice(0, 20) + ' / ' + other.text.slice(0, 20));
      }
      rects.push({ box, text: el.innerText });
    }
    const box = pane.getBoundingClientRect();
    if (box.bottom > innerHeight + 1) out.push('pane bottom ' + Math.round(box.bottom) + ' of ' + innerHeight);
    return out;
  });
  if (bad.length) overlaps.push(`${name}_${W}: ${bad.join('; ')}`);
}
for (const [W, H] of SIZES) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  const cdp = await context.newCDPSession(page);
  if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&drift=1&driftevent=1${(process.env.EXTRA ?? "").split(",").filter(Boolean).map((part) => "&" + part).join("")}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  for (let rep = 0; rep < REPS; rep++) {
    const t0 = Date.now();
    await page.evaluate(async (rules) => Object.assign((await import('/src/ai/driftRun.ts')).RULES,
      JSON.parse(rules)), process.env.RULES || '{}');
    await page.evaluate(([ai, diff, level]) => window.__game.launch(level || 'ebisoo', 'drift-s13', { ai, diff }), [AI, DIFF, process.env.LEVEL || "ebisoo"]);
    await page.waitForTimeout(1500);
    let lastSeen = '';
    let runs = 0, waitStart = null, waitedMs = 0, lockedShot = false;
    for (let guard = 0; guard < 6000; guard++) {
      const state = await info(page);
      if (!state) { await page.waitForTimeout(100); continue; }
      if (process.env.PROGRESS && `${state.phase}${state.cursor}` !== lastSeen) {
        lastSeen = `${state.phase}${state.cursor}`;
        console.log('phase', state.phase, 'cursor', state.cursor, Math.round((Date.now() - t0) / 1000), 's');
      }
      if (state.phase === 'sheet') break;
      if (state.phase === 'board') {
        const btn = await buttonState(page);
        if (btn === 'locked') {
          waitStart ??= Date.now();
          if (!lockedShot && rep === 0 && state.cursor > 0) { await shot(page, 'board_wait', W); lockedShot = true; }
          await page.waitForTimeout(100);
          continue;
        }
        if (waitStart) { waitedMs += Date.now() - waitStart; waitStart = null; }
        if (btn !== 'ready') { await page.waitForTimeout(100); continue; }
        if (rep === 0) await shot(page, `board${runs}`, W);
        runs++;
        await page.waitForTimeout(900);
        await page.click('#menu button.go');
        if (process.env.DEBUG) { await page.waitForTimeout(1200); console.log('clicked', runs, JSON.stringify((await info(page))?.phase), await buttonState(page)); }
        if (!process.env.NODRIVER) await page.evaluate(async ([skill, seed, drift]) => {
          const game = window.__game, circuit = await import('/src/ai/circuit.ts');
          const traits = await import('/src/ai/traits.ts');
          const drv = circuit.createAIDriver(game.level, traits.aiTraits(skill, 0, 1, seed));
          game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1,
            ...(drift ? { drift: game.level.drift } : {}) }), reverse: 0, shiftUp: false, shiftDown: false });
        }, [PSKILL, PSEEDS[seedAt++ % PSEEDS.length], !process.env.NODRIFTASK]);
        await page.waitForTimeout(600);
        if (rep === 0) await shot(page, `start${runs}`, W);
        await page.waitForTimeout(8000);
        if (rep === 0) await shot(page, `run${runs}`, W);
      } else await page.waitForTimeout(150);
    }
    if (waitStart) waitedMs += Date.now() - waitStart;
    const final = await info(page);
    await page.waitForTimeout(600);
    if (rep === 0) await shot(page, 'sheet', W);
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize;
    const dom = await page.evaluate(() => document.querySelectorAll('*').length);
    const sheetRows = await page.evaluate(() => [...document.querySelectorAll('#menu .res > div')]
      .map((el) => el.textContent));
    const sheetCars = sheetRows.filter((_t, i) => i >= 5 && i % 5 === 1);
    const sheetBest = sheetRows.filter((_t, i) => i >= 5 && i % 5 === 2).map(Number);
    const sorted = sheetBest.every((value, i) => i === 0 || sheetBest[i - 1] >= value);
    const expect = final.runs.map((r) => Math.max(...r.points)).sort((a, b) => b - a);
    const rankOk = sorted && JSON.stringify(expect) === JSON.stringify(sheetBest);
    console.log(JSON.stringify({ size: `${W}x${H}`, rep, totalMs: Date.now() - t0, playerRuns: runs,
      waitedOnBoardMs: waitedMs, heapKB: Math.round(heap / 1024), domNodes: dom, sheetBest, rankOk,
      sheetCars, final }));
    if (rep === 0) console.log((await page.evaluate(() => document.querySelector('#menu')?.innerText ?? ''))
      .replace(/\n+/g, ' | '));
    if (rep + 1 < REPS) {
      await page.click('#menu button.go');
      await page.waitForTimeout(2000);
    }
  }
  await context.close();
}
console.log('text overlap check:', overlaps.length ? overlaps.join(' | ') : 'none (board, wait board, sheet; inside the sides)');
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop?.();
