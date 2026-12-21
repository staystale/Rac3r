// gt-shots.mjs - the grown test grounds: a whole-map overview and play-zoom pictures at both
// phone sizes. node tools/scratch/gt-shots.mjs <levelId> [extra query]
// Prints each picture as "PNG <name> <base64 jpeg>" (the second PC returns stdout only).
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [levelId, extra = ''] = process.argv.slice(2);
// spots (x, y, heading rad) at which the car is parked for a play-zoom picture
const SPOTS = {
  'bowling-alley': [
    ['kerb-end', 190, 366, 0], ['shortgrass-end', 190, 450, 0], ['gravel-end', 190, 422, 0],
    ['yard-small-a', -215, 628, 0], ['yard-small-b', -75, 628, 0], ['yard-small-c', 60, 628, 0],
    ['yard-lamps', -200, 640, 0], ['yard-big-a', -190, 700, 0], ['yard-big-b', -60, 700, 0],
    ['yard-big-c', 70, 700, 0], ['yard-walls-a', -190, 752, 0], ['yard-walls-b', 0, 752, 0],
  ],
  'rough-patch': [
    ['spawn', -340, 560, 0], ['crests', 100, 585, 0], ['bigcrest', 130, 580, 0],
    ['pit', -120, 735, 0], ['hill', 110, 700, 0], ['sand', 270, 665, 0],
    ['snow', 290, 745, 0], ['washboard', -190, 575, 0], ['salt', -215, 770, 0],
  ],
};
// a hung page must fail fast, not hold a PC slot: the whole run ends after 11 minutes
setTimeout(() => { console.log('WATCHDOG: run took over 11 minutes'); process.exit(2); }, 11 * 60 * 1000);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
try {
  // SIZE=844 or 390 runs one phone size only (a PC run stays under 15 minutes)
  for (const [W, H] of [[844, 390], [390, 844]].filter(([wide]) => !process.env.SIZE || +process.env.SIZE === wide)) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (error) => { errors.push(error.message); console.log('ERR', error.message); });
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1${extra}`);
    await page.waitForFunction(() => window.__game, null, { timeout: 170000 });
    console.log('game keys', await page.evaluate(() => Object.keys(window.__game).join(',')));
    await page.evaluate(([lv]) => window.__game.launch(lv, 'rally-4x4', { ai: 0, laps: 1 }), [levelId]);
    await page.waitForTimeout(2000);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(500);
    if (W === 844 && !process.env.NO_OVERVIEW) {
      const url = await page.evaluate(() => window.__game.renderer.thumbnail(1400).toDataURL('image/jpeg', 0.85));
      emit(`${levelId}-overview.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 0,
      handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); });
    for (const [name, x, y, heading] of SPOTS[levelId]) {
      await page.evaluate(([px, py, hd]) => Object.assign(window.__game.car, { x: px, y: py, heading: hd,
        vx: 0, vy: 0, yawRate: 0 }), [x, y, heading]);
      await page.waitForTimeout(2500);
      emit(`${levelId}-${name}-${W}x${H}.jpg`, await page.screenshot({ type: 'jpeg', quality: 85 }));
    }
    console.log(`${W}x${H} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
    await ctx.close();
  }
} finally { await browser.close(); await server.close?.(); }
