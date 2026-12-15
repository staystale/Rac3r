// de-driftrec-run.mjs - one scripted player run of the drift qualifying on Ebisoo (the AI's driver
// holds the pedals), for the ?driftrec proof. Usage: CHECK_PORT=n RAC3R_REPORT_LOG=file node
// tools/scratch/de-driftrec-run.mjs "&driftrec=1&report=1"   (the log is the serve.mjs one: use a scratch file)
const { startServer, launchBrowser } = await import('../lib/browser.mjs');
const extra = process.argv[2] || '';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=1&loadscreen=0&drift=1&driftevent=1${extra}`);
await page.waitForFunction('window.__game', null, { timeout: 30000 });
await page.waitForTimeout(1500);
await page.evaluate(() => localStorage.removeItem('carsim.rulesSeen'));
await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3, diff: 2 }));
await page.evaluate(() => { const m = document.querySelector('#menu'); m.className = 'gone'; m.innerHTML = ''; });
for (let w = 0; w < 80; w++) { if (await page.evaluate(() => window.__game.guide.kind)) break; await page.waitForTimeout(250); }
const count = await page.evaluate(() => window.__game.guide.count);
for (let i = 0; i < count; i++) { await page.waitForTimeout(400); await page.evaluate(() => window.__game.guide.key('enter')); }
for (let w = 0; w < 120; w++) { if (await page.$('#menu button.go:not(.is-locked)')) break; await page.waitForTimeout(250); }
await page.waitForTimeout(500);
await page.click('#menu button.go');
await page.evaluate(async () => {
  const game = window.__game, circuit = await import('/src/ai/circuit.ts'), traits = await import('/src/ai/traits.ts');
  const drv = circuit.createAIDriver(game.level, traits.aiTraits(2, 0, 1, 7));
  drv.relocate();
  // the driver is asked ONCE PER PHYSICS STEP (a slow headless frame runs many steps on one input): getters keyed by the step's car._p
  let key = null, cur = null;
  const ask = () => { if (game.car._p !== key) { key = game.car._p; cur = drv.drive(game.car, 1 / 120, { cars: [], lap: 1, laps: 1, drift: { ...game.level.drift, push: 0 } }); } return cur; };
  game.input.update = () => ({ get steer() { return ask().steer; }, get throttle() { return ask().throttle; }, get brake() { return ask().brake; }, get handbrake() { return ask().handbrake; }, reverse: 0, shiftUp: false, shiftDown: false });
});
let info = null;
for (let w = 0; w < 1200; w++) {
  info = await page.evaluate(async () => { const q = (await import('/src/game/driftqual.ts')).driftQualInfo(); return q && q.runs[q.you] && { points: q.runs[q.you].points, ends: q.runs[q.you].ends, splits: q.runs[q.you].splits }; });
  if (info && info.points[0] !== null) break;
  await page.waitForTimeout(500);
}
await page.waitForTimeout(3000);
console.log('run', JSON.stringify(info), 'page errors:', errors.length ? errors.join(' | ') : 'none');
if (extra.includes('driftrec')) {
  // the recorder's own cost: driftRecStep over 12000 steps (100 s of sim), with a real judge
  const bench = await page.evaluate(async () => {
    const rec = await import('/src/game/driftrec.ts'), judge = await import('/src/ai/driftJudge.ts'), game = window.__game;
    const ev = game.level.drift;
    const run = { t: 0, end: null, event: ev, score: { judge: judge.newJudge() } };
    const hit = { dist: 3, side: 'left', trackDist: 10, seg: null }, read = { along: 10, speedMs: 20, angle: 0.3 };
    const inp = { steer: 0.2, throttle: 1, brake: 0, handbrake: 0 };
    rec.driftRecStart();
    const t0 = performance.now();
    for (let i = 0; i < 12000; i++) { run.t = i / 120; rec.driftRecStep(run, game.car, inp, hit, read); }
    return { ms: performance.now() - t0, on: rec.driftRecOn() };
  });
  console.log('bench 12000 steps: ' + bench.ms.toFixed(2) + ' ms (' + (bench.ms / 12000 * 1000).toFixed(2) + ' us a step), recorder on:', bench.on);
}
await ctx.close(); await browser.close(); server.stop?.();
