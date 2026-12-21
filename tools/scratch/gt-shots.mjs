// gt-shots.mjs - the grown test grounds: a whole-map overview and play-zoom pictures at both
// phone sizes. node tools/scratch/gt-shots.mjs <levelId> [extra query]
// Prints each picture as "PNG <name> <base64 jpeg>" (the second PC returns stdout only).
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [levelId, extra = ''] = process.argv.slice(2);
// spots (x, y, heading rad) at which the car is parked for a play-zoom picture
const SPOTS = {
  'bowling-alley': [
    ['yard-small-a', -222, 620, 0], ['yard-small-b', -120, 620, 0], ['yard-small-c', -20, 620, 0],
    ['yard-small-d', 80, 620, 0], ['yard-small-e', 180, 620, 0], ['yard-lamps', -225, 642, 0],
    ['yard-big-a', -209, 666, 0], ['yard-big-b', -85, 666, 0], ['yard-big-c', 39, 666, 0],
    ['yard-big-d', 163, 666, 0], ['yard-big-e', 250, 666, 0],
    ['big-plane', -240, 672, 0], ['big-hangar', -178, 672, 0], ['big-stand', -116, 672, 0],
    ['big-wreck', -54, 672, 0], ['big-shack', 8, 672, 0], ['big-gas', 70, 672, 0],
    ['big-butte', 132, 672, 0], ['big-hoodoo', 194, 672, 0], ['big-arch', 256, 672, 0],
    ['yard-walls-a', -200, 740, 0], ['yard-walls-b', -100, 740, 0], ['yard-walls-c', 0, 740, 0],
    ['yard-walls-d', 100, 740, 0], ['yard-walls-e', 200, 740, 0],
  ],
  'rough-patch': [
    ['road-crest', 60, 600, 0], ['ramp', 200, 600, 0], ['dip', -150, 682, 0],
    ['steep', -200, 636, 0], ['ice', 300, 790, 0], ['washboard', -190, 558, 0],
    ['pit-rim', -120, 725, 0], ['sand-kicker', 270, 690, 0],
  ],
};
// a hung page must fail fast, not hold a PC slot: the whole run ends after 11 minutes
setTimeout(() => { console.log('WATCHDOG: run took over 11 minutes'); process.exit(2); }, 11 * 60 * 1000);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
// every page call fails fast with its name instead of waiting for ever
const within = (promise, what, ms = 60000) => Promise.race([promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error('timed out: ' + what)), ms))]);
const progress = (text) => console.log('PROGRESS ' + new Date().toISOString().slice(11, 19) + ' ' + text);
try {
  // SIZE=844 or 390 runs one phone size only (a PC run stays under 15 minutes)
  for (const [W, H] of [[844, 390], [390, 844]].filter(([wide]) => !process.env.SIZE || +process.env.SIZE === wide)) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (error) => { errors.push(error.message); console.log('ERR', error.message); });
    progress(`${levelId} ${W}x${H}: loading`);
    await within(page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1${extra}`), 'goto');
    await page.waitForFunction(() => window.__game, null, { timeout: 170000 });
    console.log('game keys', await page.evaluate(() => Object.keys(window.__game).join(',')));
    await within(page.evaluate(([lv]) => window.__game.launch(lv, 'rally-4x4', { ai: 0, laps: 1 }), [levelId]), 'launch');
    progress('launched');
    await page.waitForTimeout(2000);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(500);
    if (W === 844 && !process.env.NO_OVERVIEW) {
      const url = await page.evaluate(() => window.__game.renderer.thumbnail(1400).toDataURL('image/jpeg', 0.85));
      emit(`${levelId}-overview.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 0,
      handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); });
    // ONLY=name,name keeps just those spots
    const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
    for (const [name, x, y, heading] of SPOTS[levelId].filter(([spot]) => !only || only.includes(spot))) {
      await within(page.evaluate(([px, py, hd]) => Object.assign(window.__game.car, { x: px, y: py,
        heading: hd, vx: 0, vy: 0, yawRate: 0 }), [x, y, heading]), 'teleport ' + name);
      await page.waitForTimeout(6000);
      emit(`${levelId}-${name}-${W}x${H}.jpg`,
        await within(page.screenshot({ type: 'jpeg', quality: 85 }), 'screenshot ' + name));
      progress('shot ' + name);
    }
    console.log(`${W}x${H} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
    await ctx.close();
  }
} catch (error) {
  console.log('FAILED ' + error.message);
  process.exitCode = 1;
} finally { await within(browser.close(), 'browser close', 15000).catch(() => {}); }
// the server keeps the process alive: leave explicitly so the PC slot is freed at once
process.exit(0);
