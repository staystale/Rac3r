// eu-driftsheet.mjs - THE DRIFT SHEET'S PLACE JINGLE AND FLASHING ROW: opens the drift qualifying
// sheet through the game's own menu (the real showQualifySheet) with the place jingle's callback
// (what game/menuflow.ts gives it), and takes a picture while your row flashes on a note and one
// after. Prints PNG lines (base64) at 844x390 and 390x844, and what the row's class did.
// node tools/scratch/eu-driftsheet.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  for (const [wid, hei] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: wid, height: hei }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const rowOf = (num, pos, best, who) => ({ racer: { car: { spec: {}, driverName: who ? '' : ['A. KOBAYASHI', 'B. TANAKA', 'C. MULLER', 'D. ROSSI'][pos - 1] }, player: who, num, paint: ['#c0392b', '#2e86c1', '#27ae60', '#f1c40f'][pos - 1], pos, penalty: 0, total: 0, est: false, dnf: false, best: null, bill: 0 },
      best: String(best), runs: [{ big: String(best), small: 'L40 A30 S20' }, { big: String(best - 7), small: 'L38 A28 S19' }] });
    const view = { title: 'QUALIFYING', sub: 'EBISOO - 4 DRIVERS - 2 SOLO RUNS - BEST COUNTS - FINAL', line: 'YOUR RUN 2: 88 PTS', wait: null, go: null, youPlace: 3,
      rows: [rowOf(7, 1, 94, false), rowOf(3, 2, 91, false), rowOf(12, 3, 88, true), rowOf(5, 4, 80, false)] };
    const seen = await page.evaluate(async (v) => {
      const { playClear } = { playClear: null };
      const log = [];
      const act = { restart() {}, tracks() {}, menu() {}, start() {},
        tableShown: (place, count) => { log.push('tableShown ' + place + '/' + count); return { event: 'finish-3rd', startedMs: performance.now() }; } };
      window.__game.menu.qualifySheet(v, act);
      window.__eu = { log, beat: 0 };
      new MutationObserver((list) => { for (const m of list) if (m.target.classList && m.target.classList.contains('beat')) window.__eu.beat++; })
        .observe(document.querySelector('#menu'), { subtree: true, attributes: true, attributeFilter: ['class'] });
      return log;
    }, view);
    await page.waitForTimeout(40);
    const flashing = await page.evaluate(() => [...document.querySelectorAll('#menu .res .me.beat')].length);
    const shotOn = await page.screenshot({ type: 'png' });
    console.log('PNG', `drift-sheet-flash-${wid}x${hei}`, shotOn.toString('base64'));
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => ({ stillBeat: document.querySelectorAll('#menu .res .beat').length, beatEvents: window.__eu.beat, me: document.querySelectorAll('#menu .res .me').length }));
    const shotOff = await page.screenshot({ type: 'png' });
    console.log('PNG', `drift-sheet-rest-${wid}x${hei}`, shotOff.toString('base64'));
    console.log(`${wid}x${hei}`, 'callback', JSON.stringify(seen), 'cells flashing at +40ms', flashing, 'after', JSON.stringify(after), 'errors', errors.length);
    await ctx.close();
  }
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
