// _camslide.mjs - do the highway's signs and rocks (and every loose object) hold still on the road? (scratch)
// The rig on the highway, W / A / Z driven; every ~0.25 s each loose object near the car is read (world x, y, its
// _s road distance) and the camera's frame: an object at rest must keep x,y (and the road moves under it only by
// the window shift). Reports objects whose world place changed while not touched, per phase. LONGCAM=1 adds ?longcam=1
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LONG = process.env.LONGCAM === '1', EXTRA = process.env.EXTRA || '';
const server = await startServer(), browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargoloose=1`
    + `${LONG ? '&longcam=1' : ''}${EXTRA}`);
  await page.waitForTimeout(1200); await page.mouse.click(195, 400); await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, traffic: 1, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    window.__phase = 'start'; window.__seen = new Map(); window.__moved = {};
    const sample = () => {
      const car = game.car;
      for (const obj of game.cones.list) {
        if (Math.hypot(obj.x - car.x, obj.y - car.y) > 70) continue;
        const key = obj._n, before = window.__seen.get(key);
        const speed = Math.hypot(obj.vx || 0, obj.vy || 0);
        if (before && speed < 0.05 && before.speed < 0.05) {
          const drift = Math.hypot(obj.x - before.x, obj.y - before.y);
          if (drift > 0.02) { const m = (window.__moved[window.__phase] ||= {});
            const kind = obj.kind || obj.mode || '?'; (m[kind] ||= []).push(+drift.toFixed(2)); }
        }
        window.__seen.set(key, { x: obj.x, y: obj.y, speed });
      }
    };
    setInterval(sample, 250);
  });
  const phase = async (name, keys, seconds) => {
    await page.evaluate((label) => { window.__phase = label; }, name);
    for (const key of keys) await page.keyboard.down(key);
    await page.waitForTimeout(seconds * 1000);
    for (const key of keys) await page.keyboard.up(key);
  };
  await phase('drive', ['w'], 10); await phase('turn', ['w', 'a'], 3); await phase('brake', ['s'], 4);
  await phase('reverse', ['z'], 6); await phase('drive2', ['w'], 8);
  const moved = await page.evaluate(() => window.__moved);
  console.log(LONG ? 'LONGCAM ON' : 'longcam off', JSON.stringify(Object.fromEntries(Object.entries(moved).map(([ph, kinds]) =>
    [ph, Object.fromEntries(Object.entries(kinds).map(([kind, list]) => [kind, `${list.length} moves, max ${Math.max(...list)}`]))]))));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
