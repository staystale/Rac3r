// _stonesolid.mjs - SPIKES PEAK'S SCENERY STONES HIT (scratch; ?stonesolid, owner 11-23 "I can drive
// through the small stones"): the player put 8 m short of N scenery stones (rock props), the
// smallest to the biggest, aimed at each, driven straight on for 2 s: whether it came through
// (past the stone's far side), how close it got and the speed it kept. The movable stones:
// tools/scratch/_stonehit.mjs.
// node tools/scratch/_stonesolid.mjs query   (env N)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [query = ''] = process.argv.slice(2);
const COUNT = +(process.env.N || 6);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } }))
    .newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&level=spikes-peak&${query}`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__game.launch('spikes-peak', window.__game.car.spec.id,
    { ai: 0, laps: 1 }));
  await page.waitForTimeout(3000);
  const stones = await page.evaluate((count) => {
    const rocks = (window.__game.level.props || []).filter((prop) => prop.kind === 'rock');
    rocks.sort((first, second) => first.s - second.s);
    // the smallest, the biggest and between
    const picks = [];
    for (let i = 0; i < count; i++) picks.push(rocks[Math.floor(i * (rocks.length - 1) / (count - 1))]);
    return { total: rocks.length, solids: (window.__game.level.solids || []).length,
      picks: picks.map((rock) => ({ x: rock.x, y: rock.y, s: rock.s })) };
  }, COUNT);
  console.log('rocks', stones.total, 'solids', stones.solids);
  for (const rock of stones.picks) {
    const out = await page.evaluate(async (stone) => {
      const game = window.__game, { reset } = await import('/src/vehicle.ts');
      const heading = Math.atan2(game.car.y - stone.y, game.car.x - stone.x) || 0;
      // 8 m short, aimed at it
      const startX = stone.x + Math.cos(heading) * 8, startY = stone.y + Math.sin(heading) * 8;
      reset(game.car, startX, startY, heading + Math.PI);
      game.input.update = () => ({ throttle: 0.35, brake: 0, steer: 0, handbrake: 0, reverse: 0,
        shiftUp: false, shiftDown: false });
      let worst = 99;
      for (let tick = 0; tick < 20; tick++) {
        await new Promise((done) => setTimeout(done, 100));
        worst = Math.min(worst, Math.hypot(game.car.x - stone.x, game.car.y - stone.y));
      }
      const along = (game.car.x - stone.x) * -Math.cos(heading) + (game.car.y - stone.y)
        * -Math.sin(heading);
      return { size: +stone.s.toFixed(2), closestM: +worst.toFixed(1),
        through: along > stone.s / 2 + 1, kmh: Math.round(Math.hypot(game.car.vx, game.car.vy)
          * 3.6) };
    }, rock);
    console.log('stone', JSON.stringify(out));
  }
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join(' | ') : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
