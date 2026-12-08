// _truckdebrisshot.mjs - A RIG ROLLED, THE MESS AND THE FRAME TIME (scratch; ?cargo ?cargospill, TD=1 adds
// ?truckdebris): the Lab with 4 AI cars, the Scanyah and its tanker both thrown into a roll, 390x844 shots
// at 3 and 9 s, the loose parts on the ground, and the frame time (median, p95) over the 9 s from the
// page's own requestAnimationFrame. OUT=<dir> TD=1 node tools/scratch/_truckdebrisshot.mjs [choice]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/truckdebris', TD = process.env.TD === '1';
const CHOICE = process.argv[2] || 'tanker-fuel';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + `&cargo=1&cargomore=1&cargospill=1&watersplash=1${TD ? '&truckdebris=1' : ''}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  await page.evaluate(async ([which, speedArg]) => {
    const game = window.__game;
    game.launch('lab', 'scanyah-r450', { ai: 4, diff: 2, trailer: which,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    const car = game.car, trailer = car.trailer, roll = await import('/src/roll.ts');
    car.x += 80; car.y += 20;
    await new Promise((done) => setTimeout(done, 2500));
    window.__frames = [];
    let last = performance.now();
    const tick = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const speed = speedArg;
    car.vx = speed; car.vy = 0; trailer.vx = speed; trailer.vy = 0;
    trailer.pinFree = true;
    roll.startRoll(trailer, 1, 8);
    roll.startRoll(car, -1, 9);
  }, [CHOICE, Number(process.env.SPEED || 14)]);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT}/${TD ? 'on' : 'off'}-3s.png` });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/${TD ? 'on' : 'off'}-9s.png` });
  const stats = await page.evaluate(() => {
    const frames = window.__frames.slice().sort((one, two) => one - two);
    const parts = window.__game.cones.list.filter((obj) => obj.part).length;
    const car = window.__game.car;
    const near = window.__game.cones.list.filter((obj) => obj.part).map((obj) => `${obj.kind}:${Math.round(obj.x - car.x)},${Math.round(obj.y - car.y)}`);
    return { near, frames: frames.length, medianMs: +frames[Math.floor(frames.length / 2)].toFixed(1),
      p95Ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1), partsOnGround: parts };
  });
  console.log(TD ? 'truckdebris ON' : 'truckdebris off', JSON.stringify(stats),
    errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
