// dv-plain.mjs - the PLAIN LINK (no switches) after the 12-16 pass: the drift track and its event, a
// rally stage with projected times and a circuit race each load and run with 0 page errors, at both
// sizes. CHECK_PORT=n node tools/scratch/dv-plain.mjs
const { startServer, launchBrowser } = await import('../lib/browser.mjs');
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const RUNS = [['ebisoo', 'drift-s13', { ai: 5, diff: 2 }], ['croatia', 'delta-integrale', { ai: 8, diff: 2 }],
  ['thruston', 'delta-integrale', { ai: 5, diff: 2 }]];
for (const [W, H] of [[844, 390], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  for (const [id, car, opts] of RUNS) {
    await page.evaluate(([level, carId, options]) => window.__game.launch(level, carId, options), [id, car, opts]);
    await page.waitForTimeout(12000);
    const info = await page.evaluate(async () => ({ level: window.__game.level.id,
      drift: !!window.__game.level.drift, stage: !!window.__game.level.stage,
      qual: (await import('/src/game/driftqual.ts')).driftQualOn() }));
    console.log(`${W}x${H} ${id}: level ${info.level} drift ${info.drift} qualifying ${info.qual} stage ${info.stage} errors so far ${errors.length}`);
  }
  console.log(`${W}x${H} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  bad += errors.length;
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
