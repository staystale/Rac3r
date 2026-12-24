// _refurbshots.mjs - PHOTOS of the refurb's visible fixes: the start gantry's lap board on lap 1 and
// lap 3; Stockholm's street lamps and a bend's chevrons (the car held still, the sim paused).
// -> tools/scratch/playtest/rf-lap1.png, rf-lap3.png, rf-lamps.png, rf-bend.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
const page = await browser.newPage({ viewport: { width: 860, height: 860 } });
page.on('pageerror', (err) => console.log('ERROR', err.message));
const snap = (name) => page.screenshot({ path: `tools/scratch/playtest/rf-${name}.png` });
// holds the car at a place for the photo
const hold = (pose, zoom) => page.evaluate(async ([at, scale]) => {
  const game = window.__game, { shared } = await import('/src/game/state.ts');
  clearInterval(window.__hold);
  window.__hold = setInterval(() => Object.assign(game.car, { x: at.x, y: at.y, heading: at.h, vx: 0, vy: 0, yawRate: 0 }), 4);
  (shared.renderer ?? game.renderer).debugZoom(scale);
}, [pose, zoom]);
try {
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1`);
  await page.waitForTimeout(800);
  await page.mouse.click(430, 430);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__game.launch('brands-snatch-indy', 'hatch-rwd', { ai: 3, laps: 5 }));
  await page.waitForTimeout(9000);
  const gantry = await page.evaluate(() => { const prop = window.__game.level.props.find((item) => item.kind === 'gantry'); return prop && { x: prop.x, y: prop.y, h: window.__game.car.heading }; });
  console.log('gantry', JSON.stringify(gantry));
  for (const lap of gantry ? [1, 3] : []) {
    await page.evaluate((num) => { window.__game.flow.entries.find((entry) => entry.player).lapDone = num - 1; }, lap);
    await hold({ x: gantry.x - 7 * Math.cos(gantry.h), y: gantry.y - 7 * Math.sin(gantry.h), h: gantry.h }, 1);
    await page.waitForTimeout(2500); await snap(`lap${lap}`);
  }
  await page.evaluate(() => clearInterval(window.__hold));
  for (const kind of ['lamps', 'bend']) {
    await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road: 'twisty', scenery: 'stockholm', traffic: 0 }));
    await page.waitForTimeout(4000);
    const got = await page.evaluate(async (what) => {
      const game = window.__game, level = game.level, car = game.car, { roadPose, roadFrame, rehome } = await import('/src/highway.ts');
      const put = async (dist, wait) => { const pose = roadPose(level, dist, level._hw.geo.centres[0]); Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0, yawRate: 0 }); rehome(level, dist); await new Promise((done) => setTimeout(done, wait)); };
      const find = () => (what === 'lamps' ? (level.lamps ?? []).find((lamp) => lamp._s > 250) : level.cones.find((cone) => cone.kind === 'chevron' && cone._s > 250));
      for (let hop = 0, dist = 200; hop < 200 && !find(); hop++) await put(dist += 50, 60);
      const item = find(); if (!item) return { none: true, right: level._hw.geo.right, scenery: level.scenery };
      await put(item._s, 500);
      const near = find() ?? item, post = roadFrame(level, near.x, near.y, near._s), tip = roadFrame(level, near.x + 2.4 * Math.cos(near.rot), near.y + 2.4 * Math.sin(near.rot), near._s);
      return { x: car.x, y: car.y, h: car.heading, s: near._s, post: post.off, tip: tip.off, ownLane: level._hw.geo.centres[0], halfRoad: level._hw.geo.hw, scenery: level.scenery };
    }, kind);
    console.log(kind, JSON.stringify(got));
    if (!got.none) await hold(got, 0.9);
    await page.waitForTimeout(4000); await snap(kind);
    await page.evaluate(() => clearInterval(window.__hold));
  }
} finally { await browser.close(); server.stop(); }
console.log('DONE');
