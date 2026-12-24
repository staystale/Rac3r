// _refurbshots.mjs - PHOTOS of the refurb's visible fixes: the start gantry's lap board on lap 1 and
// lap 3 of a race; Stockholm's street lamps and a bend's chevrons.
// -> tools/scratch/playtest/rf-lap1.png, rf-lap3.png, rf-lamps.png, rf-bend.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
const page = await browser.newPage({ viewport: { width: 860, height: 860 } });
page.on('pageerror', (err) => console.log('ERROR', err.message));
const snap = (name) => page.screenshot({ path: `tools/scratch/playtest/rf-${name}.png` });
try {
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1`);
  await page.mouse.click(430, 430);   // (the tap that starts the game)
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__game.launch('naffcar', 'hatch-rwd', { ai: 3, laps: 5 }));
  await page.waitForTimeout(6000);
  const aim = () => page.evaluate(async () => {
    const game = window.__game, { shared } = await import('/src/game/state.ts');
    const gantry = game.level.props.find((prop) => prop.kind === 'gantry');
    Object.assign(game.car, { x: gantry.x - 9 * Math.cos(gantry.rot), y: gantry.y - 9 * Math.sin(gantry.rot), vx: 0, vy: 0 });
    (shared.renderer ?? game.renderer).debugZoom(1.3);
    const { GANTRY_LAP } = await import('/src/world/startlights.ts');
    return JSON.stringify({ ...GANTRY_LAP, level: game.level.id, laps: game.flow?.laps });
  });
  console.log(await aim()); await page.waitForTimeout(1500); await snap('lap1');
  await page.evaluate(() => { window.__game.flow.entries.find((entry) => entry.player).lapDone = 2; });
  await page.waitForTimeout(500); console.log(await aim()); await page.waitForTimeout(1500); await snap('lap3');
  for (const kind of ['lamps', 'bend']) {
    await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road: 'twisty', scenery: 'stockholm', traffic: 0 }));
    await page.waitForTimeout(4000);
    console.log(kind, await page.evaluate(async (what) => {
      const game = window.__game, level = game.level, car = game.car, { roadPose, rehome } = await import('/src/highway.ts');
      const { shared } = await import('/src/game/state.ts');
      const put = async (dist, wait) => { const pose = roadPose(level, dist, 2); Object.assign(car, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0, yawRate: 0 }); rehome(level, dist); await new Promise((done) => setTimeout(done, wait)); };
      const find = () => (what === 'lamps' ? level.lamps.find((lamp) => lamp._s > 200) : level.cones.find((cone) => cone.kind === 'chevron' && cone._s > 200));
      for (let hop = 0, dist = 200; hop < 90 && !find(); hop++) await put(dist += 60, 100);
      const got = find(); if (!got) return 'none';
      await put(got._s - 4, 600);
      (shared.renderer ?? game.renderer).debugZoom(0.6);
      return `at ${got._s | 0} m`;
    }, kind));
    await page.waitForTimeout(4000); await snap(kind);
  }
} finally { await browser.close(); server.stop(); }
console.log('DONE');
