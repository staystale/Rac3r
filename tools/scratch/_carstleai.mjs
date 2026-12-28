// _carstleai.mjs - a lap of the race AI at the EXPERT rank on each Carstle track, in one ordinary
// road car (hatch-rwd), in the real game: the AI's car alone on the driven level; every time it
// crosses the lap line the lap is timed on the game's own clock (CLOCK.globalS runs 24 game
// seconds per sim second while an event clock is on), else on the wall clock when the page runs
// at full speed. node tools/scratch/_carstleai.mjs [a,b,c] [laps 4]
// EXPERT = the climb 1.85 of src/story/ranks.ts on the way from difficulty 3 to 4: skill
// 0.7 + 0.85 x 0.1 over the presets' centres (src/ai/tune.ts).
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEYS = (process.argv[2] || 'a,b,c').split(',');
const LAPS = Number(process.argv[3]) || 4;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) {
  const id = `storyhub-carstle-${key}-track`;
  const context = await browser.newContext({ viewport: { width: 320, height: 200 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(600000);
  page.on('pageerror', (err) => errors.push(`${id}: ${err}`));
  await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
    + `&homebuy=1&carstle=1&flyfields=1&flylive=1&level=${id}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(160, 100);
  await page.waitForTimeout(1500);
  const report = await page.evaluate(([levelId, laps]) => new Promise(async (done) => {
    const game = window.__game;
    const { tuneOf } = await import('/src/ai/tune.ts');
    const { CLOCK, GAME_PER_REAL } = await import('/src/world/clock.ts');
    const tune = { ...tuneOf(4), skill: 0.785 };
    game.launch(levelId, 'hatch-rwd', { ai: 1, diff: 4, aiTune: tune, aiCars: 'same', laps: 0,
      weather: { mode: 'dry', season: 2 }, time: 12 });
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
      shiftUp: false, shiftDown: false });
    const track = game.level.subtrack, total = track.totalDist;
    const progress = (car) => {
      let best = 0, gap = Infinity;
      for (const point of track.pts) {
        const away = Math.hypot(point.x - car.x, point.y - car.y);
        if (away < gap) [best, gap] = [point.dist, away];
      }
      return best;
    };
    const lapsOut = [];
    let last = null, lastClock = null, lastWall = null, startedAt = performance.now();
    const timer = setInterval(() => {
      const entry = game.ai[0];
      if (!entry) return;
      const at = progress(entry.car), clock = CLOCK.globalS, wall = performance.now();
      if (last !== null && last > total * 0.8 && at < total * 0.2) {
        if (lastClock !== null) lapsOut.push({ simS: +((clock - lastClock) / GAME_PER_REAL).toFixed(1),
          wallS: +((wall - lastWall) / 1000).toFixed(1) });
        lastClock = clock;
        lastWall = wall;
      }
      if (lastClock === null && last !== null && at < last) {
        lastClock = clock;
        lastWall = wall;
      }
      last = at;
      if (lapsOut.length >= laps || wall - startedAt > 540000) {
        clearInterval(timer);
        done({ laps: lapsOut, clockOn: CLOCK.isOn });
      }
    }, 100);
  }), [id, LAPS]);
  console.log(id, JSON.stringify(report));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
