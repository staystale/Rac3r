// da-drifthud-shots.mjs - ?driftevent HUD pictures: the drift RULES cards and the score box mid-run, at 844x390 and 390x844. CHECK_PORT=n OUT=dir node tools/scratch/da-drifthud-shots.mjs
import { mkdirSync } from 'node:fs';
const { startServer, launchBrowser } = await import('../lib/browser.mjs');
const OUT = process.env.OUT || 'tools/scratch/da-drifthud-out';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [W, H] of [[844, 390], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=1&loadscreen=0&drift=1&driftevent=1`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => localStorage.removeItem('carsim.rulesSeen'));
  await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3, diff: 2 }));
  await page.evaluate(() => { const m = document.querySelector('#menu'); m.className = 'gone'; m.innerHTML = ''; });
  for (let w = 0; w < 80; w++) { const k = await page.evaluate(() => window.__game.guide.kind); if (k) break; await page.waitForTimeout(250); }
  const info = await page.evaluate(() => ({ kind: window.__game.guide.kind, count: window.__game.guide.count }));
  console.log(W + 'x' + H, JSON.stringify(info));
  for (let i = 0; i < info.count; i++) {
    await page.waitForTimeout(500);
    await page.evaluate(() => { const m = document.querySelector('#menu'); if (m && !m.querySelector('button.go')) m.style.visibility = 'hidden'; }); await page.screenshot({ path: `${OUT}/guide${i + 1}_${W}.png` });
    await page.evaluate(() => window.__game.guide.key('enter'));
  }
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({ active: window.__game.guide.active, seen: localStorage.getItem('carsim.rulesSeen') }));
  console.log('after', JSON.stringify(after));
  await page.evaluate(() => { document.querySelector('#menu').style.visibility = ''; });
  // the board, then a run with the scripted driver
  for (let w = 0; w < 60; w++) { if (await page.$('#menu button.go:not(.is-locked)')) break; await page.waitForTimeout(250); }
  await page.waitForTimeout(500);
  await page.click('#menu button.go');
  await page.evaluate(async () => {
    const game = window.__game, circuit = await import('/src/ai/circuit.ts'), traits = await import('/src/ai/traits.ts');
    const drv = circuit.createAIDriver(game.level, traits.aiTraits(4, 0, 1, 12));
    game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1, drift: game.level.drift }), reverse: 0, shiftUp: false, shiftDown: false });
  });
  let got = null;
  for (let w = 0; w < 400; w++) {
    got = await page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftHud());
    if (got && got.score > 0) break;
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(300);
  console.log('hud', JSON.stringify(got));
  await page.screenshot({ path: `${OUT}/scorebox_${W}.png` });
  await ctx.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close(); server.stop?.();
