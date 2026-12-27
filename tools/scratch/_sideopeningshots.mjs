// _sideopeningshots.mjs - pictures of the garage's side view of a hurt car (render/carsideview.ts),
// large enough to judge what shows where its parts came off (render/sideopenings.ts): both sides of
// each car, light / middle / heavy, and one with a wheel's hub left and both doors gone.
// node tools/scratch/_sideopeningshots.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'sideopenings') + '/';
mkdirSync(OUT, { recursive: true });
const CARS = ['yawris-xp90', 'saloon-rwd', 'transfit-van'];
const LOOKS = {
  light: '620052005300000000000009999',
  middle: 'l906k6009005101000000009999b0w0',
  heavy: 'zudauq97mhc9c13f000k00009r9b0w0w1p0b2m0',
  hub: 'l996390050000100000k0000999w0p0w1p1w2b2',
};
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 390, height: 660 },
  deviceScaleFactor: 2 });
const page = await context.newPage(), errors = [];
page.setDefaultTimeout(300000);
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&bundle=0`);
await page.waitForFunction('window.__game && window.__game.menu', null, { polling: 500 });
for (const carId of CARS) for (const [name, record] of Object.entries(LOOKS)) {
  const said = await page.evaluate(async ([id, dents, label]) => {
    const [{ createCars }, { createCarSprite }, { createCarDamage }, { makeCar }, { wearLook },
      { unpackLook }] = await Promise.all(['render/cars.ts', 'render/carsprite.ts',
      'render/cardamage.ts', 'vehicle.ts', 'hurtwear.ts', 'story/hurtlook.ts']
      .map((path) => import('/src/' + path)));
    const cars = createCars({ ctx: null, W: 390, H: 660 }, {}, { PPMz: () => 20,
      toScreenX: () => 0, toScreenY: () => 0, ...createCarSprite(), ...createCarDamage() });
    const look = unpackLook(dents), car = makeCar(id);
    if (!look) return 'NOT A RECORD ' + dents.length;
    wearLook(car, look);
    document.querySelector('#proof')?.remove();
    const board = document.body.appendChild(document.createElement('canvas'));
    Object.assign(board, { id: 'proof', width: 780, height: 1320 });
    board.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:660px;z-index:99999';
    const ctx = board.getContext('2d');
    ctx.fillStyle = '#1b181f'; ctx.fillRect(0, 0, 780, 1320);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#fff'; ctx.font = '26px monospace';
    ['left', 'right'].forEach((flank, i) => {
      const { c } = cars.sideView(car.spec, flank, car);
      const zoom = Math.floor(Math.min(760 / c.width, 560 / c.height));
      ctx.fillText(id + ' ' + label + ' ' + flank, 14, 40 + i * 650);
      ctx.drawImage(c, (780 - c.width * zoom) / 2, 60 + i * 650, c.width * zoom, c.height * zoom);
    });
    return id + ' ' + label + ' parts ' + car.partLost;
  }, [carId, record, name]);
  console.log(said);
  await page.screenshot({ path: `${OUT}${carId}-${name}-390x660.png` });
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
