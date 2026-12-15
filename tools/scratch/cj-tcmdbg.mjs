import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (err) => console.log('ERR', String(err).slice(0, 200)));
await page.goto(`${srv.url}/?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tclicence=1&level=testcentre`);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const game = window.__game;
  game.input.update = () => ({ steer: 0, throttle: 0.5, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  game.launch('testcentre', 'kiya-pickanto', { mission: 'tc1' });
});
for (let i = 0; i < 10; i++) {
  await page.waitForTimeout(1000);
  console.log(JSON.stringify(await page.evaluate(() => { const g = window.__game; return { x: +g.car.x.toFixed(1), y: +g.car.y.toFixed(1), v: +Math.hypot(g.car.vx, g.car.vy).toFixed(2), t: +g.car.simTime.toFixed(2),
    menu: document.querySelector('#menu').className + '|' + document.querySelector('#menu').innerText.slice(0, 60), paused: !!g.guide.active }; })));
}
await browser.close(); srv.stop();
