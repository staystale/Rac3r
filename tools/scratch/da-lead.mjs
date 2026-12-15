// da-lead.mjs - ?driftevent: the player's finished run joins the field's best (game/driftqual.ts
// record -> game/driftdeal.ts noteFieldBest). One field run (AI 3): after your run 1 the AI's target
// (the leader's best) is read through driftPush at 844x390. CHECK_PORT=n node tools/scratch/da-lead.mjs
const { startServer, launchBrowser } = await import('../lib/browser.mjs');
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&drift=1&driftevent=1`);
await page.waitForFunction('window.__game', null, { timeout: 30000 });
await page.waitForTimeout(1500);
// (a scripted driver often runs off: another seed until your run scores)
let out = null;
// (the run's end rules loosened for your run, so the scripted driver finishes the lap and scores)
await page.evaluate(async () => Object.assign((await import('/src/ai/driftRun.ts')).RULES, { offM: 60, spinS: 99, stopS: 99 }));
for (let seed = 12; seed < 17 && !out; seed++) {
await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3, diff: 2 }));
const info = () => page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftQualInfo());
// the target the AI chases (field.best): the largest running total at which driftPush still pushes
// (1 of 1 bend, no own run) is 0.9 x the target
const target = () => page.evaluate(async () => {
  const push = (await import('/src/game/driftdeal.ts')).driftPush;
  let low = 0, high = 400;
  for (let i = 0; i < 40; i++) { const mid = (low + high) / 2; if (push(mid, 1, 1, 0) > 0) low = mid; else high = mid; }
  return low / 0.9;
});
for (let w = 0; w < 600; w++) { if (await page.$('#menu button.go:not(.is-locked)')) break; await page.waitForTimeout(250); }
const before = await info();
const aiBefore = Math.max(0, ...before.runs.filter((r) => !r.player).flatMap((r) => r.points.filter((p) => p !== null)));
await page.click('#menu button.go');
await page.evaluate(async (SEED) => {
  const game = window.__game, circuit = await import('/src/ai/circuit.ts'), traits = await import('/src/ai/traits.ts');
  const drv = circuit.createAIDriver(game.level, traits.aiTraits(4, 0, 1, SEED));
  game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1, drift: game.level.drift }), reverse: 0, shiftUp: false, shiftDown: false });
}, seed);
let st;
for (let w = 0; w < 480; w++) { st = await info(); if (st && st.phase === 'board' && st.runs.find((r) => r.player).points[0] !== null) break; await page.waitForTimeout(250); }
const mine = st.runs.find((r) => r.player).points[0] ?? 0;
  const t = await target();
  if (mine > aiBefore) out = { seed, ...{ mine, aiBefore, t } };
  else console.log('seed', seed, 'did not lead (' + mine + ' vs ' + aiBefore + ')');
}
if (!out) { console.log('no seed where you led'); process.exit(1); }
const { mine, aiBefore, t } = out;
console.log(JSON.stringify({ aiBestBeforeYourRun: aiBefore, yourRun1: mine, seed: out.seed, fieldBestSeenByAI: Math.round(t * 10) / 10 }));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close(); server.stop?.();
