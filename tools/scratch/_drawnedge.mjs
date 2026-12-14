// _drawnedge.mjs - A ROLLED CAR'S DRAWN WIDTH (the real game, level lab): each car held at each roll
// step, the picture render/rollbody.ts draws read back (every drawImage of a body-sized canvas at
// the car's middle, its rows with a pixel in them), as the across-the-car span in m of its own frame
// (low = -y side, high = +y). Writes JSON: { carId: { degrees: [low, high] } } to OUT.
// OUT=drawn.json CARS=hatch-rwd,saloon-rwd node tools/scratch/_drawnedge.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const CARS = (process.env.CARS || 'hatch-fwd,hatch-rwd,saloon-rwd,muscle-rwd,rally-4x4,track-rwd,mini-fwd,'
  + 'transfit-van,defunder-110,seven-420r,scanyah-r450').split(',');
const ANGLES = [30, 60, 90, 120, 150, 180, 270];
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&menu=0&guide=0&rules=0&noaudio=1`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__grabs = [];
    const real = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (src, dx, dy, ...rest) {
      if (src instanceof HTMLCanvasElement && rest.length === 0 && this.globalAlpha === 1
        && Math.abs(dx + src.width / 2) < 0.01 && Math.abs(dy + src.height / 2) < 0.01 && src.height > 8
        && src !== this.canvas) window.__grabs.push(src);
      return real.call(this, src, dx, dy, ...rest);
    };
  });
  const result = {};
  for (const carId of CARS) {
    await page.evaluate(async (id) => {
      const st = await import('/src/game/state.ts');
      st.shared.started = true;
      window.__game.launch('lab', id, { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
    }, carId);
    await page.waitForTimeout(1500);
    result[carId] = {};
    for (const deg of ANGLES) {
      await page.evaluate(([phiDeg]) => {
        const car = window.__game.car;
        window.__grabs.length = 0;
        const hold = () => { car.vx = car.vy = 0; car.yawRate = 0;
          car.roll = { phase: 'side', phi: phiDeg * Math.PI / 180, w: 0, still: 0 }; };
        window.__hold = setInterval(hold, 4); hold();
      }, [deg]);
      await page.waitForTimeout(700);
      const span = await page.evaluate(() => {
        clearInterval(window.__hold);
        const grabs = window.__grabs, src = grabs[grabs.length - 1];
        if (!src) return null;
        const ctx = src.getContext('2d'), data = ctx.getImageData(0, 0, src.width, src.height).data;
        let first = -1, last = -1;
        for (let row = 0; row < src.height; row++) for (let x = 0; x < src.width; x++) if (data[(row * src.width + x) * 4 + 3] > 0) {
          if (first < 0) first = row; last = row; break; }
        return { first, last, half: src.height / 2, calls: grabs.length };
      });
      const ppm = await page.evaluate(async () => (await import('/src/render/shared.ts')).SPRITE_PPM);
      result[carId][deg] = span ? [(span.first - span.half) / ppm, (span.last + 1 - span.half) / ppm] : null;
    }
    console.log(carId, JSON.stringify(result[carId]));
  }
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(result));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
