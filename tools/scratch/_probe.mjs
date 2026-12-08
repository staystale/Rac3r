// _probe.mjs - WHAT IS THAT SQUARE (scratch): the Lab with a milk tanker rolled; the cover kinds within 14 m
// of the trailer, and what the page has at the bottom-left (elementsFromPoint) and at 390x844.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargospill=1`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  const res = await page.evaluate(async () => {
    const game = window.__game, roll = await import('/src/roll.ts'), wear = await import('/src/world/wear.ts');
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: 'tanker-milk', weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const car = game.car, trailer = car.trailer;
    car.x += 80; car.y += 20;
    await new Promise((done) => setTimeout(done, 2500));
    trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9; roll.startRoll(trailer, 1, 8);
    await new Promise((done) => setTimeout(done, 6000));
    const kinds = {};
    for (let gx = -10; gx <= 10; gx++) for (let gy = -10; gy <= 10; gy++) {
      const cell = wear.getCell(Math.floor(trailer.x / wear.WEAR_CELL) + gx, Math.floor(trailer.y / wear.WEAR_CELL) + gy, false);
      if (cell && cell.cover) kinds[cell.cover] = (kinds[cell.cover] || 0) + 1;
    }
    const at = document.elementsFromPoint(50, 790).map((el) => `${el.tagName}#${el.id}.${String(el.className).slice(0, 30)} ${el.getBoundingClientRect().width | 0}x${el.getBoundingClientRect().height | 0}`);
    return { kinds, at };
  });
  console.log(JSON.stringify(res));
  await page.screenshot({ path: 'shots/probe.png' });
} finally {
  await browser.close();
  server.stop();
}
