// df-tandem.mjs - a full drift event in the real game (?drift=1&driftevent=1): qualifying, the
// bracket, the battles, the final sheet. The player is scripted (the one AI driver with the drift ask
// on your car) through the first MAXBATTLES battles, then idle (a run ends by the stop rule).
// CHECK_PORT=8194 OUT=<dir> AI=8 DIFF=2 PSKILL=4 REPS=1 MAXBATTLES=1 SIZE=844x390 RULESON=1
//   node tools/scratch/df-tandem.mjs   (REPS > 1: restarts, the later ones idle; heap + DOM)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = process.env.OUT, AI = Number(process.env.AI ?? 8), DIFF = Number(process.env.DIFF ?? 2);
const REPS = Number(process.env.REPS ?? 1), PSKILL = Number(process.env.PSKILL ?? 4);
const MAXB = Number(process.env.MAXBATTLES ?? 1);
const SIZES = process.env.SIZE ? [process.env.SIZE.split('x').map(Number)] : [[844, 390], [390, 844]];
if (OUT) mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [], overlaps = [];
const info = (page) => page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftQualInfo());
const buttonState = (page) => page.evaluate(() => { const btn = document.querySelector('#menu button.go');
  return btn ? (btn.classList.contains('is-locked') ? 'locked' : 'ready') : 'none'; });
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
const driveScripted = (page, skill, seed) => page.evaluate(async ([sk, sd]) => {
  const game = window.__game, circuit = await import('/src/ai/circuit.ts');
  const traits = await import('/src/ai/traits.ts');
  const drv = circuit.createAIDriver(game.level, traits.aiTraits(sk, 0, 1, sd));
  game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1,
    drift: game.level.drift }), reverse: 0, shiftUp: false, shiftDown: false });
}, [skill, seed]);
const driveIdle = (page) => page.evaluate(() => {
  window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
});
for (const [W, H] of SIZES) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  const cdp = await context.newCDPSession(page);
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=${process.env.RULESON ? 1 : 0}&loadscreen=0&drift=1&driftevent=1${process.env.EXTRA ?? ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  for (let rep = 0; rep < REPS; rep++) {
    const t0 = Date.now(), log = [];
    await page.evaluate(([ai, diff]) => window.__game.launch('ebisoo', 'drift-s13', { ai, diff }), [AI, DIFF]);
    await page.waitForTimeout(1500);
    let qualRuns = 0, tandemRuns = 0, battlesDone = 0, liveShot = -1, boardShot = false, cardShot = false;
    let cardN = 0, waitShot = false, lastBattleKey = '';
    for (let guard = 0; guard < 20000; guard++) {
      const state = await info(page);
      if (!state) { await page.waitForTimeout(100); continue; }
      const tan = state.tandem;
      // (a cards walkthrough is open: one picture of it, then close it as a tap would)
      if (await page.evaluate(() => window.__game.guide.active)) {
        await page.waitForTimeout(400);
        if (rep === 0) await shot(page, 'cards_' + (tan ? 'tandem' : 'drift') + (cardN++), W);
        await page.evaluate(() => window.__game.guide.close());
        continue;
      }
      if (state.phase === 'tandem' && tan && tan.phase === 'sheet') break;
      if (state.phase === 'sheet') { console.log('NO BRACKET: qualifying sheet'); break; }
      const scripted = rep === 0 && battlesDone < MAXB;
      if (state.phase === 'board' || (tan && tan.phase === 'board')) {
        const btn = await buttonState(page);
        if (btn === 'locked') {
          if (tan && !waitShot && rep === 0) { await shot(page, 'tandem_wait', W); waitShot = true; }
          await page.waitForTimeout(100); continue;
        }
        if (btn !== 'ready') { await page.waitForTimeout(100); continue; }
        if (tan && rep === 0) await shot(page, `tandem_board${tandemRuns}`, W);
        else if (!tan && rep === 0 && qualRuns === 0) await shot(page, 'qual_board0', W);
        if (tan) tandemRuns++; else qualRuns++;
        await page.waitForTimeout(700);
        await page.click('#menu button.go');
        if (tan) {
          // (the first battle run is scripted; later ones idle once MAXBATTLES battles are done)
          await page.waitForTimeout(300);
          if (scripted) await driveScripted(page, PSKILL, 12 + tandemRuns); else await driveIdle(page);
        } else if (rep === 0) await driveScripted(page, PSKILL, 12 + qualRuns); else await driveIdle(page);
        liveShot = -1;
        continue;
      }
      if (tan && tan.phase === 'cards' && !cardShot && rep === 0) {
        await page.waitForTimeout(500); await shot(page, 'tandem_cards', W); cardShot = true;
      }
      if (tan && tan.phase === 'run' && tan.pair && tan.pair.t > 10 && liveShot !== tandemRuns && rep === 0) {
        liveShot = tandemRuns; await shot(page, `tandem_live${tandemRuns}`, W);
        log.push({ run: tandemRuns, pair: tan.pair });
      }
      if (tan && tan.phase === 'ending') {
        const done = tan.battles.filter((battle) => battle.winner >= 0 && (battle.a === tan.you || battle.b === tan.you)).length;
        battlesDone = done;
      }
      await page.waitForTimeout(150);
    }
    const final = await info(page);
    await page.waitForTimeout(600);
    if (rep === 0) await shot(page, 'tandem_sheet', W);
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize;
    const dom = await page.evaluate(() => document.querySelectorAll('*').length);
    const text = await page.evaluate(() => document.querySelector('#menu')?.innerText ?? '');
    console.log(JSON.stringify({ size: `${W}x${H}`, rep, totalMs: Date.now() - t0, qualRuns, tandemRuns,
      heapKB: Math.round(heap / 1024), domNodes: dom, winner: final.tandem?.battles?.at(-1)?.winner,
      battles: final.tandem?.battles?.map((battle) => ({ r: battle.round, a: battle.a, b: battle.b, w: battle.winner,
        runs: battle.runs.map((run) => `${run.lead ? 'b' : 'a'}L${run.leadPts}${run.leadEnd === 'finished' ? '' : '(' + run.leadEnd + ')'}/C${run.chasePts}${run.chaseEnd === 'finished' ? '' : '(' + run.chaseEnd + ')'}`) })) }));
    if (rep === 0) console.log(text.replace(/\n+/g, ' | '));
    if (rep === 0 && log.length) console.log('LIVE', JSON.stringify(log));
    if (rep + 1 < REPS) {
      await page.click('#menu button.go');
      await page.waitForTimeout(2000);
    }
  }
  await context.close();
}
console.log('ERRORS', JSON.stringify(errors));
console.log('OVERLAPS', JSON.stringify(overlaps));
await browser.close();
server.stop?.();
