// puffcount.mjs - HOW MANY PUFFS POP: in the real game (a busy race on gravel: Knobhill RX with
// many AI, the player on the demo driver) every puff that leaves its pool is counted by its drawn
// alpha at that moment (alpha = fade step x 0.5 x its own alpha, as render/fxroom.ts draws it) and
// by cause: ENDED (its life ran out: the last fade step is the normal end) or CUT (removed while
// still alive: the pool's cap). A cut puff with alpha over 0.05 is a POP; the goal is 0.
//   CHECK_PORT=8095 node tools/puffcount.mjs [extra query, e.g. &smokefade2=1] [seconds=60]
//   AIN=19 (AI cars) LEVEL=knobhill SEEDS=1,2
import { startServer, launchBrowser } from './lib/browser.mjs';
const extra = process.argv[2] ?? '', SECONDS = Number(process.argv[3] || 60);
const level = process.env.LEVEL || 'knobhill', ai = Number(process.env.AIN || 19);
const seeds = (process.env.SEEDS || '1,2').split(',');
const FADE_STEPS = 4, POP_ALPHA = 0.05;
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const seed of seeds) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    await ctx.addInitScript(([steps]) => {
      const log = window.__puffLog = { ended: 0, cut: [], pools: new Set(), made: 0 };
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
          if (puff.age >= puff.life) log.ended++;
          else {
            const fade = puff.age / puff.life;
            const alpha = Math.ceil((1 - fade) * steps) / steps * 0.5 * (puff.alpha ?? 1);
            const game = window.__game;
            log.cut.push({ alpha: +alpha.toFixed(3), ai: !!puff.ai, rgb: puff.rgb,
              near: game ? Math.abs(puff.x - game.car.x) < 30 && Math.abs(puff.y - game.car.y) < 55 : false });
          }
        }
        return out;
      };
    }, [FADE_STEPS]);
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=${level}&seed=${seed}${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv, count]) => window.__game.launch(lv, 'rally-4x4', { ai: count, rx: true }), [level, ai]);
    await page.waitForTimeout(1500);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate(async () => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
    });
    await page.waitForTimeout(SECONDS * 1000);
    const log = await page.evaluate(() => ({ ended: window.__puffLog.ended, cut: window.__puffLog.cut,
      made: window.__puffLog.made }));
    const pops = log.cut.filter((cut) => cut.alpha > POP_ALPHA);
    console.log(`seed ${seed} [${extra}] ${SECONDS} s, ${ai} AI: puffs made ${log.made}, ended ${log.ended}, `
      + `cut ${log.cut.length}, POPS (cut at alpha > ${POP_ALPHA}) ${pops.length} `
      + `(yours / near you ${pops.filter((cut) => cut.near).length}, AI's ${pops.filter((cut) => cut.ai).length}) ${errs.join('; ')}`);
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
