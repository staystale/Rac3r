// dc-projproof.mjs - ?projtime proof on a staggered stage: the player (demo driver, teleported near the
// finish at TELEPORT s so he finishes mid-field) with the AI around him.
// node tools/scratch/dc-projproof.mjs <level> <diff> <ai> [TELEPORT=s] [&extra]
// Prints the live place every 10 s, the results table (est, time, pen, total, gap), the live place
// at the end against the final place, and a FORCED TIE test (player and two AI on one time).
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver, installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
import { gotoGame } from '../lib/browser.mjs';
const [level = 'croatia', diff = '4', ai = '16', extra = '&aiwide=1&projtime=1&resultspen=1'] = process.argv.slice(2);
const TELEPORT = Number(process.env.TELEPORT || 0), GAP = Number(process.env.GAP || 25);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  // (PICS: the page keeps its menu, so the results screen can open; else the menu is off)
  const page = process.env.PICS ? await (async () => {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    pg.on('pageerror', (err) => errors.push(String(err)));
    await pg.addInitScript(installDeterminism);
    await gotoGame(pg, `${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&level=${level}&skip=world,ground,car${extra}`, 'window.__rt');
    await pg.waitForTimeout(SETTLE_MS);
    return pg;
  })() : await openPage(browser, srv.url, level, errors, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  // (SEED: the game's random seed before the launch, to draw another start slot; PROBE=1 prints the
  // number of cars that start behind you and stops)
  if (process.env.SEED) await page.evaluate((seed) => window.__rt.seed(seed), Number(process.env.SEED));
  await page.evaluate(launchLevel, [level, { ai: Number(ai), diff: Number(diff), car: 'delta-integrale' }]);
  const behind = await page.evaluate(() => window.__game.flow.entries.filter((e) => !e.player && (e.car._slot || 0) > 0).length);
  console.log('cars starting behind you:', behind, 'of', ai);
  if (process.env.PROBE) { await page.context().close(); process.exit(0); }
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  let frames = 0;
  const live = []; let lastLive = null;
  while (frames < 60 * 900) {
    await page.evaluate((n) => window.__rt.step(n), 60);
    frames += 60;
    if (TELEPORT && frames === TELEPORT * 60) {
      await page.evaluate(async (gap) => {
        const g = window.__game, { lineRun } = await import('/src/ai/line.ts');
        const r = lineRun(g.level, g.car.spec, 1, 1e9, g.level.stage.finish - gap);
        g.car.x = r.x; g.car.y = r.y; g.car.heading = r.h; g.car.vx = Math.cos(r.h) * 25; g.car.vy = Math.sin(r.h) * 25;
      }, GAP);
    }
    if (frames % 600 === 0) live.push(await page.evaluate(() => `${window.__game.flow.t.toFixed(0)}s:P${window.__game.position}`));
    if (await page.evaluate(() => window.__game.flow.state === 'done')) break;
    // (through the finish: one frame at a time, so the last place before the end is read)
    if (await page.evaluate(() => window.__game.flow.entries.some((e) => e.player && e.finish != null))) {
      const last = await page.evaluate(() => {
        const g = window.__game; let pos = g.position;
        for (let i = 0; i < 59 && g.flow.state !== 'done'; i++) { window.__rt.step(1); if (g.flow.state !== 'done') pos = g.position; }
        return pos;
      });
      lastLive = last;
    }
  }
  const before = lastLive;
  await page.evaluate(() => window.__rt.step(30));
  const out = await page.evaluate(() => {
    const g = window.__game, f = g.flow;
    return { endT: +f.t.toFixed(1), myPlace: f.myPlace, live: g.position, rows: f.results.map((r) => ({ pos: r.pos, num: r.num, player: r.player,
      est: r.est, dnf: !!r.dnf, time: +r.time.toFixed(1), pen: +(r.penalty || 0).toFixed(1), total: +r.total.toFixed(1), gap: +(r.gap || 0).toFixed(1) })) };
  });
  const tie = await page.evaluate(async () => {
    const rf = await import('/src/raceflow.ts');
    const mk = (n, p) => ({ car: { num: n, spec: {}, _stageStart: 0, _prog: 0 }, player: p });
    const order = [];
    for (let trial = 0; trial < 3; trial++) {
      const list = [mk(4, false), mk(7, true), mk(2, false), mk(9, false)];
      const flow = rf.createRaceFlow({ cars: list, total: 1000, laps: 1, stage: { finish: 1000 } });
      flow.step(1);
      for (const e of list) e.car._prog = 1000;
      flow.step(1);
      order.push(flow.results.map((r) => `${r.num}${r.player ? 'P' : ''}@${r.total.toFixed(1)}`).join(' '));
    }
    return order;
  });
  if (process.env.PICS) {
    // (the results screen at both phone sizes, printed as base64 lines: PNG <name> <data>)
    for (const [wid, hei] of [[844, 390], [390, 844]]) {
      await page.setViewportSize({ width: wid, height: hei });
      await page.evaluate(() => window.__rt.step(900));
      console.log('flowShown', await page.evaluate(() => window.__game.flowShown), 'state', await page.evaluate(() => window.__game.flow.state));
      await page.waitForTimeout(400);
      const buf = await page.screenshot({ type: 'png' });
      console.log('PNG', level + '-d' + diff + '-' + wid + 'x' + hei, buf.toString('base64'));
    }
  }
  console.log(level, 'diff', diff, 'ai', ai, extra, 'errors', errors.length, errors[0] || '');
  console.log('live place every 10 s:', live.join(' '));
  console.log('end', out.endT, 'live place in the last frames before the end', before, 'live after', out.live, 'final myPlace', out.myPlace);
  for (const r of out.rows) console.log(JSON.stringify(r));
  console.log('FORCED TIE (player no.7, AI 4 2 9, same time) three runs:'); tie.forEach((t) => console.log('  ' + t));
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
