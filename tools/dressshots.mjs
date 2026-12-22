// dressshots.mjs - a level's sponsor dressing before (&sponsorboards=1&stagesigns=1) and after
// (&trackdressing=1 too), side by side, at both phone sizes, day (dry) and night (dry). The car
// stands where each spot says, at its road distance's heading. Spots: <name>=<roadDistM> (the
// car on the road there, facing along it) or <name>=x,y,headingRad. Boards of the level to look
// at are the ones near the car. OUT=<folder> node tools/dressshots.mjs <levelId> <tag> <spot ...>
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const [levelId, tag, ...spots] = process.argv.slice(2);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const SETS = [['day', 13], ['night', 23]];
const BASE = '&sponsorboards=1&stagesigns=1&loadscreen=0';
const VARIANTS = process.env.AFTER_ONLY ? [BASE + '&trackdressing=1']
  : [BASE, BASE + '&trackdressing=1'];
// ms: the level build, the loading card and the fly-in, all done behind this wait
const LOAD_WAIT_MS = 4000;

/** One picture of one variant at one spot: the PNG buffer. */
async function shoot(size, variantQuery, hour, spot) {
  const [width, height] = size;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1${variantQuery}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(([level, time]) => window.__game.launch(level, 'rally-4x4',
    { ai: 0, laps: 1, weather: { mode: 'dry', season: 2 }, time }), [levelId, hour]);
  await page.waitForTimeout(LOAD_WAIT_MS + 1000);
  await page.mouse.click(width / 2, height / 2);
  await page.evaluate(async (where) => {
    const game = window.__game, tw = await import('/src/world/tyrewall.ts');
    let pose = null;
    if (where.includes(',')) {
      const [x, y, rot] = where.split(',').map(Number);
      pose = { x, y, rot };
    } else pose = tw.onTrack(game.level.subtrack, +where, 0, {});
    Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
  }, spot.split('=')[1]);
  await page.waitForTimeout(1500);
  const shot = await page.screenshot();
  await context.close();
  return shot;
}

try {
  for (const size of [[844, 390], [390, 844]]) for (const [dayName, hour] of SETS) {
    for (const spot of spots) {
      const pair = [];
      for (const query of VARIANTS) pair.push(await shoot(size, query, hour, spot));
      const page = await (await browser.newContext({ viewport: { width: size[0] * pair.length
        + 10 * (pair.length - 1), height: size[1] } })).newPage();
      const html = pair.map((shot) => `<img src="data:image/png;base64,${shot.toString('base64')}"`
        + ` style="width:${size[0]}px;height:${size[1]}px;margin-right:10px">`).join('');
      await page.setContent(`<body style="margin:0;background:#c00;display:flex">${html}</body>`);
      const name = `${tag}-${spot.split('=')[0]}-${dayName}-${size.join('x')}.png`;
      fs.writeFileSync(`${out}/${name}`, await page.screenshot());
      console.log(`saved ${name}`);
    }
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
