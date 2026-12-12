// _deckframe.mjs - FRAME TIME OF A TRANSPORTER UNLOADING IN TRAFFIC (scratch; ?cargo ?cargomore, ?cargoloose off|on):
// the endless road with traffic 1, the rig at 25 m/s, from 2 s every strap freed and the brakes held (the load
// slides and the cars leave one by one over the rear), requestAnimationFrame gaps read over 10 s after the
// first car is off (or 10 s from the brake when none leaves). One page per call; call it off, on, off, on...
// node tools/scratch/_deckframe.mjs off|on [trailer]    SIZE=390x844
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const MODE = process.argv[2] || 'on', TRAILER = process.argv[3] || 'transporter-loaded';
const [W, H] = (process.env.SIZE || '844x390').split('x').map(Number);
const server = await startServer();
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?touch=1&pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1`
    + `&longcam=1${MODE === 'on' ? '&cargoloose=1' : ''}`);
  await page.waitForTimeout(1500);
  await page.mouse.click(W / 2, H / 2);
  const result = await page.evaluate(async ([trailerId]) => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: trailerId, traffic: 1,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    const car = game.car, trailer = car.trailer, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    car.vx = 25 * cos; car.vy = 25 * sin; trailer.vx = car.vx; trailer.vy = car.vy;
    const start = performance.now();
    let freed = false;
    game.input.update = () => {
      const t = (performance.now() - start) / 1000;
      if (t >= 2 && !freed) { freed = true; if (trailer.load) for (const piece of trailer.load.pieces) piece.strap = 0; }
      return { steer: 0, throttle: t < 2 ? 0.7 : 0, brake: t < 2 ? 0 : 1, handbrake: false, reverse: 0,
        shiftUp: false, shiftDown: false };
    };
    const gaps = [], sims = [], draws = [];
    let last = performance.now(), running = true;
    const tick = (now) => { gaps.push(now - last); sims.push(game.simMs || 0); draws.push(game.drawMs || 0); last = now; if (running) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    await new Promise((done) => setTimeout(done, 12000));
    running = false;
    const cut = Math.floor(gaps.length * 0.2), usable = gaps.slice(cut).sort((p, q) => p - q);
    const pick = (list, share) => list[Math.min(list.length - 1, Math.floor(list.length * share))];
    const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
    const load = trailer.load;
    return { frames: usable.length, medianMs: +pick(usable, 0.5).toFixed(2), meanMs: +mean(usable).toFixed(2), p95Ms: +pick(usable, 0.95).toFixed(2),
      simMs: +mean(sims.slice(cut)).toFixed(2), drawMs: +mean(draws.slice(cut)).toFixed(2),
      cars: game.traffic.cars.length, aboard: load ? load.pieces.filter((p) => p.aboard).length : null, gone: load ? load.lost : null };
  }, [TRAILER]);
  console.log(MODE, W + 'x' + H, JSON.stringify(result), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
