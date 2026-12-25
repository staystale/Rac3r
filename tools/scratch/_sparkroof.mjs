// _sparkroof.mjs - NIGHT SPARKS BESIDE A ROOF: the car held facing a petrol station's canopy, lights on, with and without sparks flying; again with
// render/light.ts's second trace taken out (the fault put back). -> playtest/roof-*.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
try {
  for (const fault of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 700, height: 700 } });
    page.on('pageerror', (err) => console.log('ERROR', err.message));
    if (fault) await page.route('**/render/light.ts*', async (route) => {
      const answer = await route.fetch(), text = await answer.text();
      const cut = text.replace(/(rubCoverLamps\(pools\);[\s\S]{0,140}?)lightCtx\.beginPath\(\);\s*traceOverheads\(lightCtx, pools\);/, '$1');
      console.log('fault put back:', cut !== text);
      await route.fulfill({ response: answer, body: cut });
    });
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&night=0.9&hwstations=1&stationfix=1`);
    await page.waitForTimeout(800); await page.mouse.click(350, 350); await page.waitForTimeout(800);
    await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road: 'dual', scenery: 'countryside', traffic: 0 }));
    await page.waitForTimeout(5000);
    console.log(await page.evaluate(async () => {
      const game = window.__game, level = game.level, car = game.car;
      const { roadPose, rehome } = await import('/src/highway.ts');
      const { shared } = await import('/src/game/state.ts');
      let roof = null;
      for (let hop = 0; hop < 90 && !roof; hop++) {
        roof = level.props.find((item) => item.kind === 'canopy');
        if (roof) break;
        const pose = roadPose(level, (level._hw.q?.s ?? 300) + 60, -3);
        Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0 });
        await new Promise((done) => setTimeout(done, 120));
      }
      if (!roof) return 'NO CANOPY';
      const road = roadPose(level, roof._s, 0), away = Math.atan2(roof.y - road.y, roof.x - road.x);
      const wide = Math.max(roof.wid || 0, roof.len || 0, 10), off = wide / 2 + 7;
      // (beside the canopy along the road, looking at it)
      const at = { x: roof.x - Math.cos(road.h) * off, y: roof.y - Math.sin(road.h) * off, heading: road.h };
      rehome(level, roof._s - off);
      window.__spark = false;
      window.__hold = setInterval(() => Object.assign(car, at, { vx: 0, vy: 0, yawRate: 0, lightsOn: true, sparks: window.__spark }), 4);
      (shared.renderer ?? game.renderer).debugZoom?.(0.7);
      return 'canopy ' + JSON.stringify({ s: roof._s | 0, wid: roof.wid, len: roof.len, away: +away.toFixed(2), h: +road.h.toFixed(2) });
    }));
    await page.waitForTimeout(3000);
    for (const sparks of [false, true]) {
      await page.evaluate((on) => { window.__spark = on; }, sparks);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `tools/scratch/playtest/roof-petrol-${fault ? 'before' : 'after'}-${sparks ? 'sparks' : 'none'}.png` });
    }
    await page.evaluate(() => clearInterval(window.__hold));
    await page.close();
  }
} finally { await browser.close(); server.stop(); }
console.log('DONE');
