// _carstlenear.mjs - WHAT STANDS NEAR A PLACE (?carstle): props, barriers, cones and covers within
// a radius of each given place, and a car's 3 s full-throttle pull-away from there.
// node tools/scratch/_carstlenear.mjs b "20,4.7,3.14;10,4.7,3.14;30,4.7,3.14"
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b';
const PLACES = (process.argv[3] || '20,4.7,3.14').split(';').map((one) => one.split(',').map(Number));
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
const id = `storyhub-carstle-${KEY}-track`;
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(2000);
for (const [x, y, heading] of PLACES) {
  const out = await page.evaluate(async ([px, py, head]) => {
    const game = window.__game, level = game.level, car = game.car;
    const near = (ox, oy, reach = 9) => Math.hypot(ox - px, oy - py) < reach;
    const terrain = await import('/src/world/terrain.ts');
    const info = { heights: [-6, -3, -1, 0, 1, 3, 6].map((dx) => +terrain.heightAt(px + dx, py).toFixed(2)),
      levelKeys: Object.keys(level).join(' '),
      props: (level.props || []).filter((prop) => near(prop.x, prop.y)).map((prop) =>
        `${prop.kind}@${Math.round(prop.x * 10) / 10},${Math.round(prop.y * 10) / 10}`),
      barriers: (level.barriers || []).filter((bar) => (bar.pts || []).some(([bx, by]) =>
        near(bx, by))).map((bar) => bar.kind),
      covers: (level.covers || []).filter((cover) => near(cover.x, cover.y, 20)).map((cover) =>
        `${cover.cover}${cover.water ? ' water' : ''} ${cover.shape} ${cover.w}x${cover.h}@${
          Math.round(cover.x)},${Math.round(cover.y)}`),
      conesNear: (level.cones || []).filter((cone) => near(cone.x, cone.y, 4)).map((cone) =>
        `${cone.kind}@${Math.round(cone.x * 10) / 10},${Math.round(cone.y * 10) / 10}`),
      boardsNear: (level.boards || []).filter((board) => near(board.x, board.y, 5)).map((board) =>
        board.label), zonesNear: (level.zones || []).filter((zone) => Math.abs(zone.x - px)
        < zone.w / 2 + 2 && Math.abs(zone.y - py) < zone.h / 2 + 2).map((zone) => zone.surface.id),
      lampsNear: (level.lamps || []).filter((lamp) => near(lamp.x, lamp.y, 8)).length };
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
    game.renderer.snap(car);
    await new Promise((done) => setTimeout(done, 3000));
    info.afterThreeS = [+car.x.toFixed(1), +car.y.toFixed(1), +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1)];
    return info;
  }, [x, y, heading]);
  console.log(x, y, JSON.stringify(out));
}
await browser.close();
server.stop?.();
process.exit(0);
