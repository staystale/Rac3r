// _garageslipshot.mjs - PHOTOS of a dual carriageway garage and its slip road out (?garageslip),
// phone size: the switch off and on, the car at the forecourt, halfway along the slip, at its end.
// [SCENERY=countryside] node tools/scratch/_garageslipshot.mjs -> tools/scratch/playtest/gslip-*.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const scenery = process.env.SCENERY || 'countryside', server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
const errors = [];
try {
  for (const on of [0, 1]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&hwstations=1&stationfix=1${on ? '&garageslip=1' : ''}`);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate((view) => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road: 'dual', scenery: view, traffic: 0.4 }), scenery);
    await page.waitForTimeout(2500);
    for (const [name, past, out] of [['forecourt', 15, 2.5], ['slip', 85, 2.1], ['end', 160, 1.4]]) {
      const got = await page.evaluate(async ({ past, out }) => {
        const game = window.__game, level = game.level, car = game.car;
        const { roadPose, rehome } = await import('/src/highway.ts');
        let prop = null;
        // (along the road until the first garage is laid)
        for (let hop = 0; hop < 60; hop++) {
          prop = level.props.find((item) => item.kind === 'gasstation' && item.brand);
          if (prop) break;
          const pose = roadPose(level, (level._hw.q?.s ?? 300) + 60, -3);
          Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0 });
          await new Promise((done) => setTimeout(done, 120));
        }
        if (!prop) return 'no garage';
        // (the road past it dressed too before it is looked at)
        for (const back of [20, 60]) { const near = roadPose(level, prop._s - back, -3); Object.assign(car, { x: near.x, y: near.y, heading: near.h, vx: 0, vy: 0 }); await new Promise((done) => setTimeout(done, 300)); }
        const pose = roadPose(level, prop._s + past, -(level._hw.geo.hw + out));
        Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0, yawRate: 0 });
        rehome(level, prop._s + past);
        return `garage at ${prop._s | 0} m`;
      }, { past, out });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `tools/scratch/playtest/gslip-${scenery}-${on ? 'on' : 'off'}-${name}.png` });
      console.log(on ? 'on ' : 'off', name, got);
    }
    await page.close();
  }
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'errors none');
} finally { await browser.close(); server.stop(); }
