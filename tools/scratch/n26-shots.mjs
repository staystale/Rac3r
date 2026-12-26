// n26-shots.mjs - a drift track in the real game: the start, the middle of every scored zone, the
// finish at phone size, and the whole-map overview, with the page errors.
// LEVEL=knobhill-drift EXTRA='&hilldrift=1' OUT=<dir> CHECK_PORT=n node tools/scratch/n26-shots.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LEVEL = process.env.LEVEL, EXTRA = (process.env.EXTRA || '').split(',').filter(Boolean).map((part) => '&' + part).join(''), OUT = process.env.OUT;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err.message}`));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1&drift=1&driftevent=1&level=${LEVEL}${EXTRA}`);
    await page.mouse.click(width / 2, height / 2);
    await page.waitForTimeout(1500);
    await page.evaluate((level) => window.__game.launch(level, 'drift-s13', { ai: 0 }), LEVEL);
    await page.waitForTimeout(3000);
    const info = await page.evaluate(() => {
      const game = window.__game, lv = game.level;
      return { lap: lv.subtrack.totalDist, zones: (lv.drift ? lv.drift.zones.map((zone) => zone.at) : []),
        props: lv.props.length, cones: lv.cones.length, barriers: lv.barriers.length };
    });
    console.log(width, height, JSON.stringify(info));
    // SPOTS=name:lapMetres,... (names for a level with no drift zones); PORTRAIT=name,name keeps only those at 390x844
    const named = (process.env.SPOTS || '').split(',').filter(Boolean).map((item) => [item.split(':')[0], Number(item.split(':')[1])]);
    const only = (process.env.PORTRAIT || '').split(',').filter(Boolean);
    const all = named.length ? named : [['start', 0], ...info.zones.map((at, i) => [`zone${i + 1}`, at - 12]),
      ['finish', info.lap - 6]];
    const spots = width < height && only.length ? all.filter(([name]) => only.includes(name)) : all;
    for (const [name, dist] of spots) {
      await page.evaluate((where) => {
        const game = window.__game;
        let best = game.level.subtrack.pts[0];
        for (const point of game.level.subtrack.pts) if (point.dist <= where) best = point;
        Object.assign(game.car, { x: best.x, y: best.y, heading: best.heading, vx: 0, vy: 0 });
        if (new URLSearchParams(location.search).get('night')) game.car.lightsOn = true;
        game.renderer.snap(game.car);
      }, dist);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${LEVEL}-${name}-${width}x${height}.png` });
    }
    const url = await page.evaluate(() => {
      window.__game.selectLevel(window.__game.level.id);
      return window.__game.renderer.thumbnail(1400).toDataURL();
    });
    writeFileSync(`${OUT}/${LEVEL}-overview-${width}x${height}.png`, Buffer.from(url.split(',')[1], 'base64'));
    await context.close();
  }
} finally {
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  server.stop?.();
}
