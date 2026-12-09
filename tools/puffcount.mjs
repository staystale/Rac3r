// puffcount.mjs - HOW MANY PUFFS POP: in the real game (a busy race on gravel: Knobhill RX with
// many AI, the player on the demo driver) every puff that leaves its pool is counted by its drawn
// alpha at that moment (alpha = fade step x 0.5 x its own alpha, as render/fxroom.ts puffAlpha
// draws it) and by cause: ENDED (its life ran out) or CUT (removed while still alive: the pool's
// cap). The alpha is the LAST DRAWN one (an ended puff: a frame before it went). A puff gone while
// drawn at an alpha over 0.05 is a POP, either way (the stepped fade used to end at 0.125 x its
// opacity and then cut); the goal is 0. ?puffmax=N makes the pool small, to force the cap.
//   CHECK_PORT=8095 node tools/puffcount.mjs [extra query, e.g. &puffmax=200] [seconds=60]
//   AIN=19 (AI cars) LEVEL=knobhill SEEDS=1,2
import { startServer, launchBrowser } from './lib/browser.mjs';

const extra = process.argv[2] ?? '', SECONDS = Number(process.argv[3] || 60);
const level = process.env.LEVEL || 'knobhill', ai = Number(process.env.AIN || 19);
const seeds = (process.env.SEEDS || '1,2').split(',');
const FADE_STEPS = 4, POP_ALPHA = 0.05, FRAME_S = 1 / 60, TAIL_S = 0.25, OUT_S = 0.2;
const fade2 = true;   // (the fade is the default since 12-08)
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const seed of seeds) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.addInitScript(([steps, frameS, tailS, outS, isFade2]) => {
      const log = window.__puffLog = { ended: 0, endedPops: [], cut: [], pools: new Set(), made: 0 };
      const alphaOf = (puff, age) => {
        const fade = Math.min(age / puff.life, 0.999);
        let alpha = Math.ceil((1 - fade) * steps) / steps * 0.5 * (puff.alpha ?? 1);
        if (isFade2) {
          const left = Math.max(0, puff.life - age);
          alpha *= puff.out ? left / outS : Math.min(1, left / tailS);
        }
        return alpha;
      };
      const isPuff = (item) => item && typeof item === 'object' && 'r0' in item && 'grow' in item
        && 'age' in item && 'life' in item;
      const push0 = Array.prototype.push, splice0 = Array.prototype.splice;
      Array.prototype.push = function (...items) {
        if (isPuff(items[0])) { log.pools.add(this); log.made++; }
        return push0.apply(this, items);
      };
      Array.prototype.splice = function (...args) {
        const out = splice0.apply(this, args);
        const puff = out[0];
        if (isPuff(puff) && log.pools.has(this)) {
          const game = window.__game;
          const near = game ? Math.abs(puff.x - game.car.x) < 30
            && Math.abs(puff.y - game.car.y) < 55 : false;
          if (puff.age >= puff.life) {
            log.ended++;
            const alpha = alphaOf(puff, Math.max(0, puff.age - frameS));
            if (alpha > 0.05) log.endedPops.push({ alpha: +alpha.toFixed(3), ai: !!puff.ai, near });
          } else {
            log.cut.push({ alpha: +alphaOf(puff, puff.age).toFixed(3), ai: !!puff.ai,
              rgb: puff.rgb, near });
          }
        }
        return out;
      };
    }, [FADE_STEPS, FRAME_S, TAIL_S, OUT_S, fade2]);
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=${level}&seed=${seed}${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv, count]) => window.__game.launch(lv, 'rally-4x4',
      { ai: count, rx: true }), [level, ai]);
    await page.waitForTimeout(1500);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate(async () => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
        shiftDown: false });
    });
    await page.waitForTimeout(SECONDS * 1000);
    const log = await page.evaluate(() => ({ ended: window.__puffLog.ended,
      endedPops: window.__puffLog.endedPops, cut: window.__puffLog.cut,
      made: window.__puffLog.made }));
    const pops = log.cut.filter((cut) => cut.alpha > POP_ALPHA);
    console.log(`seed ${seed} [${extra}] ${SECONDS} s, ${ai} AI: puffs made ${log.made}, `
      + `ended ${log.ended}, cut ${log.cut.length}, CUT POPS (alpha > ${POP_ALPHA}) `
      + `${pops.length} (near you ${pops.filter((cut) => cut.near).length}), END POPS `
      + `${log.endedPops.length} (near you ${log.endedPops.filter((end) => end.near).length}) `
      + errs.join('; '));
    // (the game's own counters, src/render/puffstat.ts: removed by cause, all / drawn above 0.05)
    const own = await page.evaluate(async () => (await import('/src/render/puffstat.ts'))
      .peekPuffStats());
    const removed = Object.entries(own.removed).map(([cause, count]) =>
      `${cause} ${count.all}/${count.seen}`).join(', ');
    console.log(`  game counters: removed (all/seen) ${removed}; puff pass not reached (over-cars pool ${own.overSkipped}) `
      + `${own.skippedFrames} of ${own.frames} frames; stage throws ${own.stageThrows} `
      + `${own.lastThrow}; negative frame dt ${own.negativeDt} (min ${own.minDtMs.toFixed(3)} ms); off-screen skips ${own.offscreen}; peak pool ${own.peakPool}; `
      + `seen going by kind ${JSON.stringify(own.seenKinds)} ${JSON.stringify(own.lastSeen)}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  srv.stop();
}
