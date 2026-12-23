// gf2-standin.mjs - STAND-IN FRAMES in the Story fly (?flylive): home <-> a menu race on one
// track, day and night, CPU x1 and x4. Every animation frame logs renderer.standInFrame (a frame
// that still shows the renderer's coarse stand-in tiles) and the zoom it was drawn at. A frame
// drawn from the flat overview (zoom under 0.28) does not set the flag (it keeps the last one's),
// so the flagged frames under 0.28 are counted apart.
// node tools/scratch/gf2-standin.mjs   env: TRACK=monza  NIGHTS=0,0.9  RATES=1,4  REPEATS=1  SIZE=440x746
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const TRACK = process.env.TRACK || 'monza';
const NIGHTS = (process.env.NIGHTS || '0,0.9').split(',');
const RATES = (process.env.RATES || '1,4').split(',').map(Number);
const REPEATS = Number(process.env.REPEATS) || 1;
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const FLY_MS = 3500, HANDOVER_ZOOM = 0.28;
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
// FLYSLOW=N: the fly N times slower (?flyslow=), its readying cap longer: a test that the landing
// reaches no stand-in frames when it has the time
const base = '&story=1&storyhub=1&flylive=1&menu=1&hubcar=hatch-rwd'
  + (process.env.FLYSLOW ? '&flyslow=' + process.env.FLYSLOW : '');

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
setTimeout(() => { console.log('gf2-standin: timeout'); process.exit(2); }, 14 * 60 * 1000).unref();

/** Opens the game; puts the menu race on the track (a stubbed dice for the menu's own pick). */
async function open(night, rate) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${night} x${rate}: ${err}`));
  const client = await context.newCDPSession(page);
  if (rate > 1) await client.send('Emulation.setCPUThrottlingRate', { rate });
  await gotoGame(page, `http://localhost:${process.env.CHECK_PORT || '8090'}/?touch=1${base}`
    + `&night=${night}`, 'window.__game.menu');
  await page.waitForTimeout(3000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  const found = await page.evaluate(async (track) => {
    const levels = await import('/src/world/levels/index.ts');
    const category = await import('/src/world/levels/category.ts');
    const state = await import('/src/world/state.ts');
    const cats = new Set(['circuits', 'ovals', 'rx']);
    const pool = levels.LEVELS.filter((one) => cats.has(category.catOf(one))
      && one.id !== state.LEVEL.id);
    if (state.LEVEL.id === track) return true;
    const index = pool.findIndex((one) => one.id === track);
    if (index < 0) return false;
    // (the menu's pick reads the dice twice: the highway's chance (it needs 0.2 or more), then the
    // track; one value serves both, and the field size and weather seed the menu draws first)
    const dice = (index + 0.5) / pool.length, real = Math.random;
    if (dice < 0.2) return false;
    Math.random = () => dice;
    const flow = await import('/src/game/menuflow.ts');
    flow.enterMenu(false);
    Math.random = real;
    return true;
  }, TRACK);
  if (!found) throw new Error('track not in the menu pool: ' + TRACK);
  await page.waitForFunction(`window.__game.level.id === '${TRACK}'`, null, { timeout: 120000 });
  await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
    { timeout: 120000 });
  await page.waitForTimeout(3000);
  return { page, context };
}

/** Logs every frame: time, the stand-in flag and the zoom drawn. */
const logFrames = (page) => page.evaluate(() => {
  window.__sf = [];
  let last = performance.now();
  const loop = (now) => {
    const renderer = window.__game.renderer;
    // (the hand-over's picture over the screen, whole: what is drawn under it is not seen)
    const picture = document.querySelector('body > canvas[style*="z-index: 15"]');
    const covered = !!picture && +getComputedStyle(picture).opacity > 0.98;
    window.__sf.push([now, now - last, renderer.standInFrame && !renderer.tileStats.fromOverview ? 1 : 0,
      renderer.drawnZoom ?? -1, covered ? 1 : 0]);
    last = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});

/** The frames between two page times: counts of stand-in frames and of the rest. */
const stats = (page, from, until) => page.evaluate(([t0, t1, handover]) => {
  const slow = window.__sf.filter(([now, gap]) => now >= t0 && now <= t1 && gap > 150)
    .map(([now, gap, , zoom]) => [Math.round(now - t0), Math.round(gap), +zoom.toFixed(2)]);
  const rows = window.__sf.filter(([now]) => now >= t0 && now <= t1);
  const standIn = rows.filter((row) => row[2] && !row[4]);
  const hidden = rows.filter((row) => row[2] && row[4]).length;
  const overview = rows.filter((row) => row[3] >= 0 && row[3] < handover);
  const gaps = rows.map((row) => row[1]).sort((one, two) => two - one);
  return { frames: rows.length, standInFrames: standIn.length, standInHidden: hidden,
    standInAt: standIn.slice(0, 6).map((row) => [Math.round(row[0] - t0), +row[3].toFixed(2)]),
    overviewFrames: overview.length, worst: Math.round(gaps[0] || 0),
    over50: gaps.filter((gap) => gap > 50).length, slowAt: slow.slice(0, 8) };
}, [from, until, HANDOVER_ZOOM]);

for (const night of NIGHTS) for (const rate of RATES) for (let repeat = 1; repeat <= REPEATS; repeat++) {
  const { page, context } = await open(night, rate);
  await logFrames(page);
  const toHome = await page.evaluate(() => performance.now());
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.waitForTimeout(FLY_MS);
  const home = await stats(page, toHome, toHome + FLY_MS * 2);
  const toMenu = await page.evaluate(() => performance.now());
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
  await page.waitForFunction(`window.__game.level.id === '${TRACK}' && document.querySelector('#menu .mainmenu')`,
    null, { timeout: 120000 });
  await page.waitForTimeout(FLY_MS);
  const back = await stats(page, toMenu, toMenu + FLY_MS * 2);
  // (a build without the readying has no stats)
  const prep = await page.evaluate(async () => import('/src/render/landing.ts')
    .then((module) => ({ ...module.FLY_PREP_STATS })).catch(() => null));
  console.log(`night ${night} CPU x${rate} run ${repeat} ${WIDTH}x${HEIGHT} prep ${JSON.stringify(prep)}\n  ${TRACK} -> home ${JSON.stringify(home)}`
    + `\n  home -> ${TRACK} ${JSON.stringify(back)}`);
  await context.close();
}
console.log('page errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.stop();
process.exit(0);
