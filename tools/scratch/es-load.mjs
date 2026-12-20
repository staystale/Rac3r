// es-load.mjs - THE LOADING SCREEN's TIME and the end of the fly-in (?tracks, ?linevary; worker ES): a stage launched in the
// real page (real clock) with the loading screen on: ms from the launch to the screen going (loadingNow false), to the fly-in's end
// (holdRace false); a screenshot at the fly-in's end (the laid marks should be there) at each size. Prints 'ESLOAD <json>'.
//   LEVEL=dakar-1 AI=19 RUNS=3 OUT=dir QUERY="&tracks=1&linevary=1" node tools/scratch/es-load.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 19), RUNS = +(process.env.RUNS || 3);
const QUERY = process.env.QUERY ?? '&tracks=1&linevary=1', OUT = process.env.OUT, NAME = process.env.NAME || '';
const SIZES = (process.env.SIZES || '844x390,390x844').split(',').map((text) => text.split('x').map(Number));
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of SIZES) for (let run = 1; run <= RUNS; run++) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (let tryN = 0; tryN < 4; tryN++) {
      // (the PC is shared: a page that did not load in time is loaded again)
      try { await gotoGame(page, `${server.url}/?pc=1&guide=0&rules=0&noaudio=1${LEVEL.startsWith('dakar') ? '&dakar=1' : ''}${QUERY}`); break; } catch { if (tryN === 3) throw new Error('page did not load'); }
    }
    await page.waitForTimeout(1500);
    // (the boot tap: the page starts, so a launch goes behind the loading screen)
    await page.mouse.click(Math.round(width / 2), Math.round(height / 2));
    await page.waitForTimeout(2500);
    // (BACK=1: the player drawn into the last grid slot - drawGridSlot's own Math.random returns ~1 - so every AI car is ahead and its pass is laid)
    if (process.env.BACK) await page.evaluate(() => {
      const draw = Math.random;
      Math.random = () => ((new Error().stack || '').includes('drawGridSlot') ? 0.9999 : draw());
    });
    if (process.env.NOLAID) await page.evaluate(() => { window.__NOLAID = 1; });
    const timing = await page.evaluate(async ([id, ai]) => {
      const { loadingNow, holdRace } = await import('/src/game/loading.ts');
      const { laidReadyStats } = await import('/src/game/laidready.ts');
      const began = performance.now();
      window.__game.launch(id, 'rally-4x4', { ai, diff: 2, weather: { mode: 'dry', season: 2, seed: 4 } });
      return await new Promise((resolve) => {
        let screenMs = null;
        const tick = () => {
          const now = performance.now() - began;
          if (screenMs == null && !loadingNow()) screenMs = now;
          if (screenMs != null && !holdRace()) { resolve({ screenMs: Math.round(screenMs), flyEndMs: Math.round(now), laid: { ms: Math.round(laidReadyStats.ms), slices: laidReadyStats.slices, tiles: laidReadyStats.tiles }, behind: window.__game.aiDone.length + window.__game.ai.filter((entry) => (entry.car._slot ?? 0) < 0).length }); return; }
          if (now > 120000) { resolve({ screenMs, flyEndMs: null }); return; }
          setTimeout(tick, 20);
        };
        tick();
      });
    }, [LEVEL, AI]);
    if (OUT && run === 1) await page.screenshot({ path: `${OUT}/es-load${NAME}-${LEVEL}-${width}x${height}-flyend.png`, timeout: 120000 });
    console.log('ESLOAD ' + JSON.stringify({ name: NAME, level: LEVEL, query: QUERY, size: `${width}x${height}`, run, ...timing, errors: errors.slice(0, 2) }));
    await context.close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(0);
