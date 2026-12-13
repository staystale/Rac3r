// _turinipropsshot.mjs - the 9 places on Col de Turini where a solid prop stood on the road
// (_turiniprops.mjs), photographed top-down in the real game: the car on the road at each place,
// still (OUT=dir to write them elsewhere). TAG=before|after Q=&turiniprops=1 [VIEW=844x390] node tools/scratch/_turinipropsshot.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const [width, height] = (process.env.VIEW || '844x390').split('x').map(Number);
const tag = process.env.TAG || 'before';
const PLACES = [[-16.8, -1126.4, 'b2247'], [-104.8, -1668.3, 'b3308'], [-343.4, -1909.2, 'b3847'],
  [-304.2, -1649.8, 'b4345'], [-484.1, -1832.9, 'b4835'], [-355.7, -1770.4, 'b5037'],
  [-471.3, -1755.6, 'b5466'], [-342.9, -1922.2, 'board3803'], [-373.3, -1786.6, 'marshal4966']];
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1${process.env.Q || ''}`);
  await page.mouse.click(width / 2, height / 2);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__game.launch('turini', 'hatch-rwd', { ai: 0 }));
  await page.waitForTimeout(1500);
  for (const [x, y, name] of PLACES) {
    await page.evaluate(([px, py]) => {
      const game = window.__game, car = game.car, pts = game.level.subtrack.pts;
      let best = pts[0], bd = Infinity;
      for (const pt of pts) { const d = Math.hypot(pt.x - px, pt.y - py); if (d < bd) { bd = d; best = pt; } }
      car.x = best.x; car.y = best.y; car.heading = best.heading; car.vx = 0; car.vy = 0;
    }, [x, y]);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${process.env.OUT || "tools/scratch"}/_tp-${tag}-${name}-${width}x${height}.png` });
  }
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
} finally { await browser.close(); await server.close?.(); }
process.exit(0);
