// _edgeshots.mjs - ?openedge pictures: the car parked at a spot of a level (default: on the floor's
// east edge) with the switch on, at one size. OUT=<dir> SHOTS="lab;storyhub;blightyrx@-244,524"
// SWITCH=0 for the box as it was. node tools/scratch/_edgeshots.mjs 844x390
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const out = process.env.OUT || 'tools/scratch/edgeshots';
const shots = (process.env.SHOTS || 'lab').split(';');
const query = process.env.SWITCH === '0' ? '' : '&openedge=1';
fs.mkdirSync(out, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const shot of shots) {
  const [level, at] = shot.split('@');
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', level, error.message));
  const home = level === 'storyhub' ? '&story=1&storyhub=1' : '';
  try {
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
      + `${home}${query}`, { timeout: 120000 });
    await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
    await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 1 }), level);
    await page.waitForTimeout(8000);
    await page.mouse.click(WIDTH / 2, HEIGHT / 2);
    await page.evaluate(async (spot) => {
      const bounds = await import('/src/world/bounds.ts');
      const game = window.__game;
      const [x, y] = spot ? spot.split(',').map(Number) : [bounds.FX1 - 6, (bounds.FY0 + bounds.FY1) / 2];
      Object.assign(game.car, { x, y, heading: 0, vx: 0, vy: 0, yawRate: 0 });
      game.renderer.snap?.(game.car);
    }, at || '');
    await page.waitForTimeout(4000);
    const name = `${level}-${at ? at.replace(',', '_') : 'edge'}-${query ? 'on' : 'off'}-${WIDTH}x${HEIGHT}.png`;
    fs.writeFileSync(`${out}/${name}`, await page.screenshot());
    console.log('saved', name);
  } catch (error) {
    console.log('SHOT FAILED', level, String(error).slice(0, 200));
  }
  await context.close();
}
await browser.close();
process.exit(0);
