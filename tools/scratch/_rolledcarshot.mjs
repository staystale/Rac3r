// _rolledcarshot.mjs - ?rolledcar IN THE REAL GAME (level thruston): the player's car rolled onto its side
// (ROLL degrees, held still, made 1000x heavier so the contact pushes the other one), a rival hatch
// (an AI car turned into a hatch) walked into its +y side at 0.9 m/s by the game's own contact pass
// until it stops against it. 844x390 shot after 5 s; prints the rival's nose distance from the rolled
// car's centre line (m): the number to set against the drawn edge (tools/scratch/_drawnedge.mjs).
// CHECK_PORT=8192 ROLL=90 PIC=a.png node tools/scratch/_rolledcarshot.mjs "&rolledcar=1" tag
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const query = process.argv[2] || '', tag = process.argv[3] || 'off';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&menu=0&guide=0&rules=0&noaudio=1${query}`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(async ([phiDeg, zoom, level]) => {
    const st = await import('/src/game/state.ts'), cars = await import('/src/cars.ts');
    st.shared.started = true;
    window.__game.launch(level, 'hatch-rwd', { ai: 1, aiCars: 'class', weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 12000));
    const game = st.game, car = game.car, rival = game.ai[0].car;
    rival.spec = cars.spec('hatch-rwd');
    car.spec.mass *= 1000;
    if (zoom) game.renderer.debugZoom(zoom);
    const held = { x: car.x, y: car.y, heading: 0 };
    rival.x = held.x; rival.y = held.y + 6; rival.heading = -Math.PI / 2;
    const half = rival.spec.len * 0.48, t0 = performance.now();
    window.__nose = () => +(rival.y - held.y - half).toFixed(3);
    const hold = () => {
      car.x = held.x; car.y = held.y; car.heading = 0; car.vx = car.vy = car.yawRate = 0;
      car.roll = { phase: 'side', phi: phiDeg * Math.PI / 180, w: 0, still: 0 };
      rival.vx = rival.vy = rival.yawRate = 0; rival.heading = -Math.PI / 2;
      if (performance.now() - t0 < 4000) rival.y -= 0.9 / 60;
      requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  }, [Number(process.env.ROLL || 90), Number(process.env.ZOOM || 0), process.env.LEVEL || 'thruston']);
  await page.waitForTimeout(5500);
  const nose = await page.evaluate(() => window.__nose());
  console.log(tag, 'rival nose distance from the rolled car centre line (m):', nose, errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
  if (process.env.PIC) await page.screenshot({ path: process.env.PIC });
} finally {
  await browser.close();
  server.stop();
}
