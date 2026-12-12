// _cargostrapgame.mjs - STRAP WEAR ON THE HIGHWAY (scratch; the real game): ?autopilot=<kmh> drives the Scanyah
// and its loaded trailer along the endless highway (traffic on), the game's own stepWorld for SECS s; the strap
// health, wear by signal and pieces lost at the end. node tools/scratch/_cargostrapgame.mjs <cargo> [kmh] [secs]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [CHOICE = 'curtain', KMH = '80', SECS = '180'] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1`
    + `&cargomore=1&cargoloose=1&autopilot=${KMH}${process.env.QX || ""}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  await page.evaluate(async ([which]) => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: which === 'curtain' ? undefined : which,
      traffic: 1, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 8000));
  }, [CHOICE]);
  let last = null;
  for (let chunk = 0; chunk < Number(SECS) / 10; chunk++) {
    last = await page.evaluate(async () => {
      const game = window.__game, loop = await import('/src/game/loop.ts');
      window.__ev = window.__ev || [];
      for (let n = 0; n < 1200; n++) {
        loop.stepWorld(game.in || { steer: 0, throttle: 0, brake: 0, handbrake: 0 });
        const tr = game.car.trailer;
        if (tr && Math.max(Math.abs(tr.groundVF || 0), Math.abs(tr.groundVR || 0)) > 2.5 && Math.hypot(tr.vx, tr.vy) > 8 && window.__ev.length < 12) {
          window.__ev.push({ gVF: +(tr.groundVF || 0).toFixed(1), gVR: +(tr.groundVR || 0).toFixed(1), v: +Math.hypot(tr.vx, tr.vy).toFixed(1), surf: tr.surface && tr.surface.id, x: Math.round(tr.x), y: Math.round(tr.y) });
        }
      }
      const load = game.car.trailer && game.car.trailer.load;
      return { v: Math.round(Math.hypot(game.car.vx, game.car.vy)), dist: Math.round(game.car.x), disty: Math.round(game.car.y), rolled: !!(game.car.trailer?.roll || game.car.roll),
        strap: load && +load.strap.toFixed(3), minPiece: load && +Math.min(...load.pieces.map((p) => p.strap)).toFixed(3), ev: window.__ev, wear: load && load.wear, lost: load && load.lost };
    });
  }
  console.log('highway', CHOICE, KMH, 'km/h', SECS, 's', JSON.stringify(last),
    errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
