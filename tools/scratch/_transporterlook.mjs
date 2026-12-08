// _transporterlook.mjs - THE CAR TRANSPORTER AS DRAWN (scratch; ?cargo ?cargomore ?cargoroll ?cargoloose): the Lab, the rig
// stopped nose up, the camera pulled in, 390x844: loaded, partly unloaded (two cars off), empty, and loaded lying on its
// side. OUT=<dir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/transporterlook';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [name, choice, off, side] of [['loaded', 'transporter-loaded', [], false],
    ['partly', 'transporter-loaded', [1, 4], false], ['empty', 'transporter-empty', [], false],
    ['side', 'transporter-loaded', [], true]]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
      + '&cargo=1&cargomore=1&cargoroll=1&cargoloose=1');
    await page.waitForTimeout(1200);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate(async ([which, gone, lying]) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which, weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 6000));
      const car = game.car, trailer = car.trailer;
      car.x += 80; car.y += 20;
      await new Promise((done) => setTimeout(done, 2500));
      // (nose up the screen, the trailer straight behind it, both still)
      const heading = -Math.PI / 2;
      Object.assign(car, { heading, vx: 0, vy: 0, yawRate: 0 });
      const back = Math.hypot(car.x - trailer.x, car.y - trailer.y);
      Object.assign(trailer, { heading, x: car.x - Math.cos(heading) * back, y: car.y - Math.sin(heading) * back, vx: 0, vy: 0, yawRate: 0 });
      for (const index of gone) if (trailer.load) trailer.load.pieces[index].aboard = false;
      game.renderer.debugZoom(0.9);
      // (held there: the lying one is set again every 50 ms)
      if (lying) setInterval(() => Object.assign(trailer, { pinFree: true, vx: 0, vy: 0,
        roll: { phase: 'side', phi: Math.PI / 2, w: 0, still: 0 } }), 50);
    }, [choice, off, side]);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
