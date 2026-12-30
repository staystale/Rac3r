// _n60shots.mjs - pictures of a Story home with 0, half and all of its cars outside and a passing car
// in view (?homepass): node tools/scratch/_n60shots.mjs <out dir> [ids terrace,semi] [sizes 440x746,844x390]
// env: STREETS=1 (adds ?homestreets=1), EXTRA=&x=1 more switches, FULL=n the cars of "all" (default the home's limit),
// WAIT=s the longest wait for a passer, REST=1 (default) ends a passer's rest out of view at once
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';
import { HOMES } from '../../src/story/homes.ts';

const OUT = (process.argv[2] || 'n60') + '/';
const IDS = (process.argv[3] || 'terrace,semi').split(',');
const SIZES = (process.argv[4] || '440x746,844x390').split(',');
// COUNTS=0,0.5,1 the shares of the home's cars to show
const FRACTIONS = (process.env.COUNTS || '0,0.5,1').split(',').map(Number);
const STREETS_ON = !!process.env.STREETS;
const WAIT_MS = (Number(process.env.WAIT) || 70) * 1000;
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 7 === 3).map((row) => row.id);
const TYRES = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];
const storeOf = (count, sets) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000,
  rep: 4, licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: count }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair',
    levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i * 3 })),
  rack: Array.from({ length: sets }, (unused, i) => ({ tyre: TYRES[i % TYRES.length],
    wear: [0, 0.3, 0.7, 0.95].map((w) => Math.min(0.98, (w + i * 0.13) % 1)) })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const id of IDS) {
  const limit = Number(process.env.FULL) || HOMES.find((home) => home.id === id).cars;
  const rackLimit = HOMES.find((home) => home.id === id).rack;
  for (const size of SIZES) for (const count of FRACTIONS.map((share) => Math.round(limit * share))) {
    const [width, height] = size.split('x').map(Number);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
      JSON.stringify(store)), storeOf(count, Math.round(count * rackLimit / limit)));
    if (process.env.PATCH) {
      // PATCH="old=>new": the page is given terrace.ts with that text replaced (to find a cause)
      const [from, to] = process.env.PATCH.split('=>');
      await context.route('**/homes/terrace.ts*', async (route) => {
        const res = await route.fetch();
        await route.fulfill({ response: res, body: (await res.text()).replace(from, to) });
      });
    }
    const page = await context.newPage();
    page.setDefaultTimeout(120000);
    page.on('pageerror', (err) => console.log('PAGE ERROR', id, err));
    await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
      + `&storyhub=1&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=${process.env.NIGHT ? 1 : 0}${process.env.RAIN ? '&rain=' + process.env.RAIN : ''}`
      + `&realtyres=1&tyrebrand=1&homeshow=${id}&homepass=1${process.env.STREETS ? '&homestreets=1' : ''}${process.env.EXTRA || ''}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
    await page.waitForTimeout(2000);
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await page.waitForFunction(`window.__game.level && window.__game.level.id === 'storyhub-${id}'`
      + " && document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
    if (process.env.CARLOG) {
      // the car at home: its place and where it is, every half second, from the hub's opening
      const log = [];
      for (let look = 0; look < 24; look++) {
        log.push(await page.evaluate(() => { const car = window.__game.car;
          return [+car.x.toFixed(2), +car.y.toFixed(2), +car.vx.toFixed(2), +car.vy.toFixed(2),
            +car.heading.toFixed(2), car.engineOff ? 'off' : 'on'].join(' '); }));
        await page.waitForTimeout(500);
      }
      console.log('car at home', id, count, STREETS_ON ? 'on' : 'off', JSON.stringify(log));
    }
    // (the game runs slow in this browser: the passer is put on the road in view, in front of the
    // middle of the screen, rolling)
    await page.evaluate(async (maxY) => {
      const game = window.__game, view = game.renderer, world = game.traffic.roamWorld();
      const { reset } = await import('/src/vehicle.ts');
      const roam = world && world.cars.find((one) => !one.isCop);
      if (!roam) return;
      let best = null, bestGap = Infinity;
      world.graph.nodes.forEach((node, i) => {
        const x = view.toScreenX(node.x) / view.W, y = view.toScreenY(node.y) / view.H;
        const gap = Math.abs(x - 0.25) + (y > 0.2 && y < maxY ? 0 : 5);
        if (gap < bestGap) { bestGap = gap; best = i; }
      });
      const node = world.graph.nodes[best], next = world.graph.nodes[node.out.find((out) => !out.link).to];
      const heading = Math.atan2(next.y - node.y, next.x - node.x);
      reset(roam.car, node.x + Math.sin(heading) * node.off, node.y - Math.cos(heading) * node.off,
        heading);
      roam.car.vx = 8 * Math.cos(heading);
      roam.car.vy = 8 * Math.sin(heading);
      roam.route = null;
      roam.restUntil = 0;
    }, width > height ? 0.85 : 0.6);
    const began = Date.now();
    let seen = false;
    while (Date.now() - began < WAIT_MS && !seen) {
      seen = await page.evaluate((landscape) => {
        const game = window.__game, world = game.traffic.roamWorld && game.traffic.roamWorld();
        const view = game.renderer;
        if (!world) return false;
        return world.cars.some((roam) => {
          if (roam.restUntil > world.clock) roam.restUntil = 0;
          const x = view.toScreenX(roam.car.x), y = view.toScreenY(roam.car.y);
          return x > 0.2 * view.W && x < 0.8 * view.W && y > 0.15 * view.H && y < (landscape ? 0.85 : 0.6) * view.H;
        });
      }, width > height);
      if (!seen) await page.waitForTimeout(120);
    }
    const landed = await page.evaluate(() => { const game = window.__game, view = game.renderer;
      return [game.car.x, game.car.y].map((one, i) => +((i ? view.toScreenY(one) / view.H
        : view.toScreenX(one) / view.W)).toFixed(2)); });
    console.log('your car on screen (fraction of width, height):', landed.join(', '));
    if (process.env.DUMP) {
      console.log('kerb cars', JSON.stringify(await page.evaluate(() => {
        const game = window.__game, world = game.traffic.roamWorld();
        const near = (car) => car.y > -9 && car.y < -3;
        return { roam: world.cars.map((roam) => [roam.car.spec.id, +roam.car.x.toFixed(1),
          +roam.car.y.toFixed(1), roam.isCop ? 'cop' : '', roam.fromBay ? 'bay' : '']),
        parkedNear: game.traffic.parked.filter((entry) => near(entry.car)).map((entry) => [
          entry.car.spec.id, +entry.car.x.toFixed(1), +entry.car.y.toFixed(1), entry.isHome ? 'home'
            : 'level']), carsNear: game.traffic.cars.filter(near).map((car) => [car.spec.id,
          +car.x.toFixed(1), +car.y.toFixed(1)]) };
      })));
    }
    if (!seen) console.log('cars', JSON.stringify(await page.evaluate(() => { const game = window.__game;
      const world = game.traffic.roamWorld && game.traffic.roamWorld();
      return world ? { clock: +world.clock.toFixed(1), cars: world.cars.map((roam) => [roam.car.spec.id,
        +roam.car.x.toFixed(1), +roam.car.y.toFixed(1), +Math.hypot(roam.car.vx, roam.car.vy).toFixed(1),
        +(roam.restUntil - world.clock).toFixed(1), roam.holding ? 'hold' : '']) } : 'no world'; }))); 
    const tag = process.env.NIGHT ? '-night' : process.env.RAIN ? '-rain' : '';
    const name = `${OUT}${id}-${size}-${count}${tag}${seen ? '' : '-nopasser'}.png`;
    await page.screenshot({ path: name });
    console.log(name, 'passer in view', seen);
    await context.close();
  }
}
await browser.close();
server.stop?.();
process.exit(0);
