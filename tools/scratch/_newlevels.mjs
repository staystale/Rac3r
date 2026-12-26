// _newlevels.mjs - levels on the exact link's switches, launched as the game does with rivals: page
// errors, the cars in the field, how far they get and what they hit, a picture.
// RAC3R_QUERY=... LIST=level:car:ai,... CHECK_PORT=n node tools/scratch/_newlevels.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./newlevels/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const SECONDS = Number(process.env.SECONDS || 60);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
  isMobile: true, hasTouch: true })).newPage();
const errors = [];
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1${extraQuery()}`);
const rows = () => page.evaluate(() => {
  const game = window.__game;
  return { level: game.level.id, mode: game.mode, own: game.car.rosterId || game.car.name,
    ai: game.ai.map((entry) => ({ car: entry.car.rosterId || entry.car.name, x: Math.round(entry.car.x),
      y: Math.round(entry.car.y), kmh: Math.round(Math.hypot(entry.car.vx, entry.car.vy) * 3.6),
      damage: entry.car.damage?.total ?? null, finished: !!entry.finished })) };
});
for (const item of process.env.LIST.split(',')) {
  const [level, car, ai] = item.split(':');
  try {
    await page.evaluate(([lv, own, count]) => window.__game.launch(lv, own,
      count ? { ai: Number(count) } : {}), [level, car, ai]);
    for (let i = 1; i <= 3; i++) {
      await page.waitForTimeout(SECONDS * 1000 / 3);
      console.log(item, i, JSON.stringify(await rows()));
      await page.screenshot({ path: `${OUT}${level}-${car}-${i}.png` });
    }
  } catch (err) { errors.push(String(err)); console.log('FAILED', item, String(err).slice(0, 300)); }
}
console.log('page errors:', errors.length || 'none');
await browser.close(); server.stop?.(); process.exit(0);
