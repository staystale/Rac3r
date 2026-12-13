// _turinirework_shots.mjs - the real game at phone size: the new stages (and the old Turini for the before/after)
// at given road distances. CHECK_PORT=8177 node tools/scratch/_turinirework_shots.mjs   -> tools/scratch/turini/build/shot-*.png
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
const OUT = 'tools/scratch/turini/build/';
// [file tag, level id, switch query, road m]
const SHOTS = [['new1-start', 'turini-1', '&turinirework=1', 8], ['new1-s1', 'turini-1', '&turinirework=1', 1150],
  ['new1-end', 'turini-1', '&turinirework=1', 2960], ['new2-start', 'turini-2', '&turinirework=1', 8],
  ['new2-s3', 'turini-2', '&turinirework=1', 180], ['new2-s7', 'turini-2', '&turinirework=1', 2330],
  ['old-s1', 'turini', '', 1180], ['old-s3', 'turini', '', 3250]];
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  for (const [W, H] of [[844, 390], [390, 844]]) for (const [tag, id, sw, dist] of SHOTS) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${id}&noaudio=1${sw}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(([lv]) => window.__game.launch(lv, 'wrz-awd', { ai: 0, laps: 1, traffic: 0, weather: { mode: 'snow', season: 0, seed: 1 } }), [id]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(async (d) => { const { onTrack } = await import('/src/world/tyrewall.ts'); const g = window.__game, p = onTrack(g.level.subtrack, d, 0, {});
      g.car.x = p.x; g.car.y = p.y; g.car.heading = p.rot; g.car.vx = 0; g.car.vy = 0; g.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); window.__rt.step(90); }, dist);
    await page.screenshot({ path: `${OUT}shot-${tag}-${W}x${H}.png` });
    console.log(tag, W + 'x' + H, errs.length ? 'ERRS ' + errs.join('|') : 'no page errors'); bad += errs.length;
    await context.close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(bad ? 1 : 0);
