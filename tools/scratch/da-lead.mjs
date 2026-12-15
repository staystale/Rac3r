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
for (let seed = 12; seed < 24 && !out; seed++) {
await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3, diff: 2 }));
const info = () => page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftQualInfo());
// the target the AI would chase: field.best from driftPush(1.5 x probe, 1 of 1 bend): -(1.5 probe / best - 1)
const target = (probe) => page.evaluate(async (p) => {
  const v = (await import('/src/game/driftdeal.ts')).driftPush(1.5 * p, 1, 1, 0);
  return v === 0 ? 0 : (1.5 * p) / (1 - v);
}, probe);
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
for (let w = 0; w < 1500; w++) { st = await info(); if (st && st.phase === 'board' && st.runs.find((r) => r.player).points[0] !== null) break; await page.waitForTimeout(250); }
const mine = st.runs.find((r) => r.player).points[0];
  const t = await target(Math.max(1, mine));
  if (mine > 0) out = { seed, ...{ mine, aiBefore, t } };
  else console.log('seed', seed, 'scored 0');
}
const { mine, aiBefore, t } = out;
console.log(JSON.stringify({ aiBestBeforeYourRun: aiBefore, yourRun1: mine, seed: out.seed, fieldBestSeenByAI: Math.round(t * 10) / 10 }));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close(); server.stop?.();
