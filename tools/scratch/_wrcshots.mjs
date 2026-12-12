// _wrcshots.mjs - the ground of each WRC stage / Shelsley / Spikes Peak while DRIVING (the demo
// driver, 35 % along the road, 3 s in, the play zoom), 844x390 and 390x844.
//   CHECK_PORT=<port> node tools/scratch/_wrcshots.mjs <outdir> <off|on> [levels,comma] [frac]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [out = 'tools/scratch/out/wrcshots', tag = 'off', list, fracArg] = process.argv.slice(2);
const LEVELS = (list || 'sardinia,ouninpohja,safari,acropolis,turini,shelsley-squalls,spikes-peak').split(',');
const frac = Number(fracArg || 0.35);
const switches = '&sardinia=1&ouninpohja=1&safari=1&acropolis=1&turini=1&spikespeak=1&shelsley=1'
  + (tag === 'on' ? '&wrcshade=1' : '');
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
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    await page.evaluate(async ([share]) => {
      const game = window.__game;
      const auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
        shiftDown: false });
      const sub = game.level.subtrack, spot = sub.pts[Math.floor(sub.pts.length * share)];
      const speed = 18;
      Object.assign(game.car, { x: spot.x, y: spot.y, heading: spot.heading,
        vx: speed * Math.cos(spot.heading), vy: speed * Math.sin(spot.heading), yawRate: 0 });
    }, [frac]);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${out}/${id}-${W}x${H}-${tag}.png` });
    console.log(id, W, H, tag);
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
