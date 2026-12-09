// puffvanish.mjs - WHY DO TYRE-SMOKE PUFFS VANISH? In the real game the player slides with tyre
// smoke (hand-brake turns, full throttle) in a loop that crosses a puddle, and the puff counters
// (src/render/puffstat.ts) are read: puffs removed by cause (all / drawn above 0.05), frames the
// puff pass was not reached, guarded stage throws, off-screen skips, and the frame time (rAF dt
// mean / p95 / max, and the draw ms the game's own meter reports when ?report=1 is on).
//   CHECK_PORT=8090 node tools/puffvanish.mjs [extra query, e.g. &smokepop=1] [seconds=60]
//   LEVEL=lab SEEDS=1,2 SIZES=844x390,390x844 CAR=rally-4x4 PUDDLE=120,60 AIN=0
import { startServer, launchBrowser } from './lib/browser.mjs';

const extra = process.argv[2] ?? '', SECONDS = Number(process.argv[3] || 60);
const level = process.env.LEVEL || 'lab', car = process.env.CAR || 'rally-4x4';
const seeds = (process.env.SEEDS || '1,2').split(',');
const sizes = (process.env.SIZES || '844x390,390x844').split(',');
const [puddleX, puddleY] = (process.env.PUDDLE || '120,60').split(',').map(Number);
const ai = Number(process.env.AIN || 0);
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const size of sizes) for (const seed of seeds) {
    const [W, H] = size.split('x').map(Number);
    const ctx = await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    // (tyre smoke puffs made: render/particles.ts SMOKE colour)
    await ctx.addInitScript(() => {
      window.__smokeMade = 0;
      const push0 = Array.prototype.push;
      Array.prototype.push = function (...items) {
        const item = items[0];
        if (item && typeof item === 'object' && item.rgb === '225,225,230' && 'r0' in item) {
          window.__smokeMade++;
        }
        return push0.apply(this, items);
      };
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=${level}&seed=${seed}${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv, id, count]) => window.__game.launch(lv, id,
      count ? { ai: count } : undefined), [level, car, ai]);
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    await page.evaluate(([px, py]) => {
      const game = window.__game, start = performance.now();
      window.__dts = [];
      window.__draws = [];
      setInterval(() => window.__draws.push(game.drawMs || 0), 250);
      let last = start;
      const tick = (now) => { window.__dts.push(now - last); last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      // slide loop: every 5 s start 14 m west of the puddle at 12 m/s, full throttle, steering
      // left / right every 0.7 s with the hand brake held on a cycle: smoke and puddle together
      let cycle = -1;
      game.input.update = () => {
        const t = (performance.now() - start) / 1000, now = Math.floor(t / 5);
        if (now !== cycle) {
          cycle = now;
          Object.assign(game.car, { x: px - 14, y: py, heading: 0, vx: 12, vy: 0 });
        }
        const phase = (t % 5);
        return { steer: Math.floor(phase / 0.7) % 2 ? 1 : -1, throttle: 1, brake: 0,
          handbrake: phase % 1.4 < 0.5, reverse: 0, shiftUp: false, shiftDown: false };
      };
    }, [puddleX, puddleY]);
    const stat = await page.evaluate(() => import('/src/render/puffstat.ts'));
    void stat;
    await page.waitForTimeout(SECONDS * 1000);
    const out = await page.evaluate(async () => {
      const dts = window.__dts.slice(5).sort((a, b) => a - b);
      const mod = await import('/src/render/puffstat.ts');
      return { frames: dts.length, mean: dts.reduce((s, v) => s + v, 0) / dts.length,
        p95: dts[Math.floor(dts.length * 0.95)], max: dts[dts.length - 1],
        smokeMade: window.__smokeMade,
        drawMs: window.__draws.slice(8).reduce((sum, v) => sum + v, 0)
          / Math.max(1, window.__draws.length - 8), stats: mod.peekPuffStats() };
    });
    const { stats } = out, removed = Object.entries(stats.removed)
      .map(([cause, c]) => `${cause} ${c.all}/${c.seen}`).join(', ');
    console.log(`${size} seed ${seed} [${extra}] ${SECONDS} s: tyre smoke puffs made ${out.smokeMade}, frames ${out.frames}, dt mean `
      + `${out.mean.toFixed(2)} (game draw ms ${out.drawMs.toFixed(3)}) p95 ${out.p95.toFixed(1)} max ${out.max.toFixed(1)} ms | `
      + `puff pass frames ${stats.frames}, pass NOT reached ${stats.skippedFrames} (over-cars pool ${stats.overSkipped}; pool>0: `
      + `${stats.skippedWithPuffs}), stage throws ${stats.stageThrows} ${JSON.stringify(stats.throwsByStage)} `
      + `${stats.lastThrow} | NEGATIVE frame dt ${stats.negativeDt} (min ${stats.minDtMs.toFixed(3)} ms) | drawn ${stats.drawn}, offscreen ${stats.offscreen}, fades ${stats.fades}, `
      + `peak pool ${stats.peakPool} | removed (all/seen>0.05): ${removed} | seen kinds ${JSON.stringify(stats.seenKinds)} last: ${JSON.stringify(stats.lastSeen)} | page errors `
      + `${errs.length ? errs.join('; ') : 'none'}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  srv.stop();
}
