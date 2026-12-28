// _n32rain.mjs - why the ground repaints more in rain: what puts a wear cell or a ground area on the
// dirty lists (by caller), tiles painted a frame, and the stale repaints, dry against rain, on the
// same drive. Measure only.
// env: LEVEL (highway) AI (7) SECONDS (20) CPU (1)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const env = process.env, LEVEL = env.LEVEL || 'highway', AI = +(env.AI ?? 7), SEC = +(env.SECONDS || 20);
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const weather of ['dry', 'heavy', 'rain']) {
    const ctx = await browser.newContext({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 3,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${LEVEL}&traffic=1&noaudio=1${extraQuery()}`);
    await page.waitForTimeout(1500);
    await page.touchscreen.tap(220, 373);
    await page.waitForTimeout(800);
    await page.evaluate(([level, ai, mode]) => window.__game.launch(level, 'pugoat-406est',
      { ai, diff: 2, traffic: 1, weather: { mode, season: 0 }, time: 12 }), [LEVEL, AI, weather]);
    await page.waitForTimeout(4000);
    const out = await page.evaluate(async ([isHw, seconds]) => {
      const game = window.__game, wear = await import('/src/world/wear.ts');
      const puddles = await import('/src/world/puddles.ts');
      const A = { ...await import('/src/ai/circuit.ts'), ...await import('/src/ai/traits.ts') };
      if (isHw) {
        const H = await import('/src/highwayrace.ts');
        const drv = A.createAIDriver(game.level, A.aiTraits(4, 0, 1));
        game.input.update = () => {
          const others = [...game.ai.map((one) => one.car), ...(game.traffic ? game.traffic.cars : [])];
          H.hwFrames(game.level, [game.car, ...others]);
          return { ...drv.drive(game.car, 1 / 60, { cars: others }), reverse: 0, shiftUp: false, shiftDown: false };
        };
      }
      const sources = {}, areaSources = {};
      const watch = (list, into) => {
        const real = list.push.bind(list);
        list.push = (...items) => {
          const frame = (new Error().stack.split('\n')[2] || '').replace(/^.*at (\S+).*$/, '$1');
          into[frame] = (into[frame] || 0) + items.length;
          return real(...items);
        };
      };
      watch(wear.wearDirty, sources); watch(puddles.groundDirtyAreas, areaSources);
      const r = game.renderer, g0 = r.groundRenders, s0 = r.staleRepaints, up0 = r.gpuCounts.uploads;
      const began = performance.now();
      let frames = 0;
      await new Promise((resolve) => {
        const tick = () => { frames++; if (performance.now() - began < seconds * 1000) requestAnimationFrame(tick); else resolve(); };
        requestAnimationFrame(tick);
      });
      return { frames, tiles: r.groundRenders - g0, stale: r.staleRepaints - s0, uploads: r.gpuCounts.uploads - up0,
        sources, areaSources, wetness: window.__game.weather ? window.__game.weather.wetness : null,
        wearCells: wear.wearMap.size };
    }, [LEVEL === 'highway', SEC]);
    const top = (map) => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', ');
    console.log(`${LEVEL} ${weather}: ${out.frames} frames, tiles painted ${out.tiles} (${(out.tiles / out.frames).toFixed(2)} a frame), stale repaints ${out.stale}, uploads ${out.uploads}, wear cells ${out.wearCells}, wetness ${out.wetness}`);
    console.log('   wear cells dirtied by: ' + top(out.sources));
    console.log('   ground areas dirtied by: ' + top(out.areaSources));
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
