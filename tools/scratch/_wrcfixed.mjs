// _wrcfixed.mjs - the ground of each WRC stage / Shelsley / Spikes Peak with the car parked at 35 %
// along the road, the page furniture hidden, so two builds can be compared pixel for pixel.
//   CHECK_PORT=<port> node tools/scratch/_wrcfixed.mjs <outdir> <tag> [levels,comma] [extra &query]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [out = 'tools/scratch/out/wrcfixed', tag = 'a', list, extra = ''] = process.argv.slice(2);
const LEVELS = (list || 'sardinia,shelsley-squalls,spikes-peak').split(',');
const switches = '&sardinia=1&ouninpohja=1&safari=1&acropolis=1&turini=1&spikespeak=1&shelsley=1'
  + extra;
mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
try {
  for (const [W, H] of [[844, 390], [390, 844]]) for (const id of LEVELS) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (error) => console.log('ERR', id, error.message));
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&level=${id}${switches}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv]) => window.__game.launch(lv, 'hatch-rwd', { ai: 0, laps: 1 }), [id]);
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const game = window.__game, sub = game.level.subtrack;
      const spot = sub.pts[Math.floor(sub.pts.length * 0.35)];
      Object.assign(game.car, { x: spot.x, y: spot.y, heading: spot.heading, vx: 0, vy: 0,
        yawRate: 0 });
    });
    await page.addStyleTag({ content: 'body *{visibility:hidden} canvas{visibility:visible}' });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: `${out}/${id}-${W}x${H}-${tag}.png` });
    console.log(id, W, H, tag);
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
