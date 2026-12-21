// tools/sponsorart/boardlevels.mjs - ?sponsorboards on the real game: pictures of the adverts on
// several levels at both phone sizes (the car stands 14 m short of a board, facing it), and the frame
// time of the game's own frame callback with the boards on and off, beside the first board.
//   node tools/sponsorart/boardlevels.mjs [--nofps | --fpsonly] [levelId ...]
//   -> tools/scratch/sponsor-levels/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = 'tools/scratch/sponsor-levels/';
mkdirSync(OUT, { recursive: true });
const ARGS = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const SKIP_FPS = process.argv.includes('--nofps'), ONLY_FPS = process.argv.includes('--fpsonly');
const LEVELS = ARGS.length ? ARGS : ['albertpark', 'killder', 'highway', 'ouninpohja'];
const SIZES = [[844, 390], [390, 844]];
const FRAME_SECONDS = 6;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens a level with the car; the game's frame callback time is recorded from the start. */
async function open(width, height, levelId, on) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (callback) => raf((time) => {
      const began = performance.now();
      try { callback(time); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${levelId} ${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&level=${levelId}&car=hatch-rwd`
    + (on ? '&sponsorboards=1' : ''));
  await page.waitForFunction('window.__game && window.__game.car && window.__game.level', null,
    { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.touchscreen.tap(width / 2, height / 2);
  await page.waitForTimeout(1500);
  return { page, context };
}

/** The adverts of the level: the boards the game gives a sponsor picture (sponsorboards.ts). */
const findBoards = (page) => page.evaluate(async () => {
  const { sponsorOfBoard } = await import('/src/sponsorboards.ts');
  const level = window.__game.level;
  return level.props.filter((prop) => prop.kind === 'board' && !prop.blue && (prop.signW ?? 18) >= 10)
    .map((prop) => ({ x: prop.x, y: prop.y, rot: prop.rot, label: prop.label,
      sponsor: (sponsorOfBoard(prop, level.id) || {}).id || null }))
    .filter((board) => board.sponsor);
});

/** Stands the car 14 m short of the board's middle along its length, facing it, at rest (the
 * camera leads ahead, so the board is in view). */
const standBy = (page, board) => page.evaluate((spot) => {
  const car = window.__game.car;
  car.x = spot.x - Math.cos(spot.rot) * 14;
  car.y = spot.y - Math.sin(spot.rot) * 14;
  car.heading = spot.rot;
  car.vx = 0;
  car.vy = 0;
}, board);

for (const levelId of ONLY_FPS ? [] : LEVELS) {
  for (const [width, height] of SIZES) {
    const { page, context } = await open(width, height, levelId, true);
    const boards = await findBoards(page);
    const picks = [boards[0], boards[Math.floor(boards.length / 2)]].filter(Boolean);
    console.log(levelId, width, height, 'adverts:', boards.length,
      JSON.stringify(boards.slice(0, 4).map((board) => board.label + ' > ' + board.sponsor)));
    for (const [index, board] of picks.entries()) {
      await standBy(page, board);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}${levelId}-${index + 1}-${width}x${height}.png` });
    }
    await context.close();
  }
}

// the frame time beside the first board of the busiest level asked for, on and off
const timed = LEVELS[0];
for (const on of SKIP_FPS ? [] : [false, true, false, true]) {
  const { page, context } = await open(844, 390, timed, on);
  const boards = await findBoards(page);
  if (boards[0]) await standBy(page, boards[0]);
  await page.waitForTimeout(2000);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForTimeout(FRAME_SECONDS * 1000);
  const work = await page.evaluate(() => window.__work.slice());
  const mean = work.reduce((sum, ms) => sum + ms, 0) / Math.max(1, work.length);
  const sorted = work.sort((a, b) => a - b);
  console.log(`frame ${timed} sponsorboards=${on ? 'on ' : 'off'}: ${work.length} frames, mean `
    + `${mean.toFixed(2)} ms, median ${sorted[Math.floor(sorted.length / 2)].toFixed(2)} ms`);
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
process.exit(errors.length ? 1 : 0);
