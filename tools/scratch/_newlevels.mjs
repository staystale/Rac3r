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
await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=${process.env.MENU ? 1 : 0}&rules=0&loadscreen=0&noaudio=1${extraQuery()}`);
// (the loading page asks for its tap; then the player's car is driven as a rival's)
if (!process.env.MENU) await page.mouse.click(420, 200);
await page.waitForTimeout(3000);
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99));
  game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: game.ai.map((each) => each.car),
      hold: false }), reverse: 0, shiftUp: false, shiftDown: false });
});
const rows = () => page.evaluate(() => {
  const game = window.__game;
  return { level: game.level.id, mode: game.mode, held: game.startHeld ?? null, qual: !!game.driftQual, own: { x: Math.round(game.car.x), y: Math.round(game.car.y),
      kmh: Math.round(Math.hypot(game.car.vx, game.car.vy) * 3.6) },
    ai: game.ai.map((entry) => ({ car: entry.car.rosterId || entry.car.name, x: Math.round(entry.car.x),
      y: Math.round(entry.car.y), kmh: Math.round(Math.hypot(entry.car.vx, entry.car.vy) * 3.6),
      damage: entry.car.damage?.total ?? null, finished: !!entry.finished })) };
});
for (const item of process.env.LIST.split(',')) {
  const [level, car, ai] = item.split(':');
  try {
    await page.evaluate(([lv, own, count]) => window.__game.launch(lv, own,
      count ? { ai: Number(count) } : {}), [level, car, ai]);
    await page.waitForTimeout(process.env.MENU ? 15000 : 3000);
    // (MENU=1: the event's own cards and board, pressed through to the run)
    for (let i = 0; process.env.MENU && i < 6; i++) {
      const shown = await page.evaluate(() => {
        const all = [...document.querySelectorAll('button')].filter((el) => el.offsetParent);
        const hit = all.find((el) => /START|YOUR RUN|GO|NEXT|OK|CONTINUE/.test(el.innerText)
          && !/RESTART/.test(el.innerText));
        hit?.click();
        return (hit ? 'pressed ' + hit.innerText : 'none') + ' of ' + all.map((el) => el.innerText).join(' | ');
      });
      console.log('  ', shown.replace(/\s+/g, ' ').slice(0, 200));
      if (shown.startsWith('none')) break;
      await page.waitForTimeout(2500);
    }
    // (KEYS=1: the real gas key held, for a run no driver can start)
    if (process.env.KEYS) await page.keyboard.down('ArrowUp'); else await drive();
    for (let i = 1; i <= 3; i++) {
      await page.waitForTimeout(SECONDS * 1000 / 3);
      console.log(item, i, JSON.stringify(await rows()));
      await page.screenshot({ path: `${OUT}${level}-${car}-${i}.png` });
    }
    if (process.env.KEYS) await page.keyboard.up('ArrowUp');
  } catch (err) { errors.push(String(err)); console.log('FAILED', item, String(err).slice(0, 300)); }
}
console.log('page errors:', errors.length || 'none');
await browser.close(); server.stop?.(); process.exit(0);
