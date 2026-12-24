// _garageslipwide.mjs - ONE WIDE PHOTO of a dual carriageway garage with its slip road out, the
// switch off and on (?garageslip), the camera zoomed out so the forecourt, the slip and where it
// joins are all in it. ZOOM=0.16 -> tools/scratch/playtest/gwide-off.png, gwide-on.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser(), ZOOM = +(process.env.ZOOM || 0.16);
mkdirSync('tools/scratch/playtest', { recursive: true });
try {
  for (const on of [0, 1]) {
    const page = await browser.newPage({ viewport: { width: 860, height: 1000 } });
    page.on('pageerror', (err) => console.log('ERROR', err.message));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&hwstations=1&stationfix=1${on ? '&garageslip=1' : ''}`);
    await page.mouse.click(300, 422);
    await page.waitForTimeout(800);
    await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road: 'dual', scenery: 'countryside', traffic: 0.6 }));
    await page.waitForTimeout(2500);
    const got = await page.evaluate(async (zoom) => {
      const game = window.__game, level = game.level, car = game.car;
      const { roadPose, rehome } = await import('/src/highway.ts'), { shared } = await import('/src/game/state.ts');
      const put = async (dist, off, wait) => { const pose = roadPose(level, dist, off);
        Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0, yawRate: 0 }); rehome(level, dist);
        await new Promise((done) => setTimeout(done, wait)); };
      const find = () => level.props.find((item) => item.kind === 'gasstation' && item.brand);
      for (let hop = 0, dist = 300; hop < 60 && !find(); hop++) await put(dist += 60, -3, 120);
      const garage = find(); if (!garage) return 'no garage';
      await put(garage._s - 40, -3, 400);
      await put(garage._s + 62, -(level._hw.geo.hw + 2.1), 400);
      (shared.renderer ?? game.renderer).debugZoom(zoom);
      // (the ground pictures kept from before the road ahead was laid: painted again)
      level.subtrack.layoutId = 1e6;
      return `garage at ${garage._s | 0} m`;
    }, ZOOM);
    await page.waitForTimeout(6000);
    await page.screenshot({ path: `tools/scratch/playtest/gwide-${on ? 'on' : 'off'}.png` });
    console.log(on ? 'on ' : 'off', got);
    await page.close();
  }
} finally { await browser.close(); server.stop(); }
