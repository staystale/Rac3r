// n50-rivalshots.mjs - ?rivallooks: grids at race zoom (390x844), each field enlarged, one car of
// each type large, and the cost on against off. node tools/scratch/n50-rivalshots.mjs shots|cost
// Pictures go to stdout as "PIC name base64" (JPEG), read by n28-pics.mjs.
import { extraQuery, gotoGame, launchBrowser, startServer } from '../lib/browser.mjs';
const mode = process.argv[2] ?? 'shots';
const NAMES = ('story storyhub storyevents careerramp frontrunners rivalmix2 moreevents repladder '
  + 'tyreladder morecircuits stickers trackdressing repgrid cars26 cars27 streetraces stationfix').split(' ');
const query = (on) => '/?touch=1&guide=0&' + NAMES.map((name) => name + '=1').join('&')
  + (on ? '&rivallooks=1' : '') + extraQuery();
const GRIDS = [
  { name: 'banger', event: 'banger-bash', car: 'hatch-fwd', slot: 8 },
  { name: 'mixed', event: 'hot-hatch-trophy', car: 'cleo-cup', slot: 8 },
  // (no event deals pros alone: the top event's cars with every driver a pro)
  { name: 'pro', event: 'third-mortgage-world-tour', car: 'porch-gt3r', all: 'pro' }];
const server = await startServer(), browser = await launchBrowser();
const errors = [];

/** Launches an event's grid as eventcard.ts startRound does. */
const launchGrid = (page, grid) => page.evaluate(async (row) => {
  const load = (path) => import('/src/' + path);
  const [E, K, F, D, L] = await Promise.all(['story/events.ts', 'story/rivalmix2.ts',
    'story/frontrunners.ts', 'story/eventrun.ts', 'rivallooks.ts'].map(load));
  const event = E.EVENTS.find((each) => each.id === row.event), rep = event.rep + 30;
  const seed = D.dealSeedOf(event.id, 0, 0), front = F.frontOf(event, 0, row.slot ?? 4, rep);
  const count = row.count ?? event.rivals;
  const kinds = K.kindsByRep(event, rep, seed);
  const types = L.typesOfField(kinds, front?.slots ?? []);
  const aiTypes = Array.from({ length: count }, (unused, i) => row.all ?? types[i % types.length]);
  const t0 = performance.now();
  window.__game.launch(row.level ?? event.venues[0], row.car, { ai: count, diff: 2,
    aiCars: 'class', gridSlot: row.slot ?? 4, laps: 3, aiPool: E.poolOf(event), dealSeed: seed, aiTypes,
    livery: { paint: '#c8302c', trim: '#16181d', num: 14 }, ...(front ? { aiFront: front } : {}) });
  while (window.__game.ai.length !== count || window.__game.level.id !== event.venues[0]) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  window.__game.car.spec.num = 14;
  return { ms: performance.now() - t0, types: aiTypes, cars: window.__game.ai.map((each) =>
    each.car.spec.id + ' / ' + each.car.driverName) };
}, grid);

/** Draws cars large on one canvas. */
const enlarge = (page, picks, scale, columns) => page.evaluate(([wanted, zoom, across]) => {
  const g = window.__game, list = wanted ?? [{ i: -1, label: 'YOU' }, ...g.ai.map((each, i) =>
    ({ i, label: '' }))];
  const cars = list.map(({ i, label }) => ({ label,
    pic: g.renderer.pixelCarWithWheels((i < 0 ? g.car : g.ai[i].car).spec).c }));
  const wide = Math.max(...cars.map(({ pic }) => pic.width)) * zoom + 24;
  const high = Math.max(...cars.map(({ pic }) => pic.height)) * zoom + 44;
  const out = document.createElement('canvas'), rows = Math.ceil(cars.length / across);
  out.width = wide * across; out.height = high * rows;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#50545c'; ctx.fillRect(0, 0, out.width, out.height);
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
  cars.forEach(({ pic, label }, i) => {
    const x = (i % across) * wide + 12, y = Math.floor(i / across) * high + 30;
    ctx.fillText(label, x, y - 8);
    ctx.drawImage(pic, x, y, pic.width * zoom, pic.height * zoom);
  });
  return out.toDataURL('image/jpeg', 0.93).split(',')[1];
}, [picks, scale, columns]);

/** Opens the game. */
async function openPage(on, cpu = 1) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  if (cpu > 1) {
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  await page.addInitScript(() => {
    const real = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (callback) => real((time) => {
      const t0 = performance.now();
      try { callback(time); } finally { window.__work.push(performance.now() - t0); }
    });
  });
  await gotoGame(page, server.url + query(on));
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(4000);
  return { page, context };
}

async function takeShots() {
  const { page } = await openPage(true);
  for (const grid of GRIDS) {
    const dealt = await launchGrid(page, grid);
    console.log(grid.name + ' ' + dealt.cars.map((car, i) => car + ' ' + dealt.types[i]).join(', '));
    await page.waitForFunction(() => !document.body.innerText.includes('LOADING'), null,
      { polling: 200, timeout: 60000 });
    await page.waitForTimeout(1500);
    const shot = await page.screenshot({ type: 'jpeg', quality: 90 });
    console.log('PIC ' + grid.name + '-race ' + shot.toString('base64'));
    const picks = [{ i: -1, label: 'YOU' }, ...dealt.types.map((type, i) => ({ i,
      label: type.toUpperCase() }))];
    console.log('PIC ' + grid.name + '-large ' + await enlarge(page, picks, 5, 3));
    // the cars as they stand on the grid, against what the shops offer
    console.log(grid.name + ' not in the shop: ' + JSON.stringify(await page.evaluate(async () => {
      const P = await import('/src/liverypicks.ts'), S = await import('/src/stickers.ts');
      const brands = S.wearableBrands().map((brand) => brand.id);
      return window.__game.ai.map(({ car: { spec } }) => spec).filter((spec) =>
        [spec.paint, spec.trim, spec.third].some((colour) => !P.PAINT_PICKS.includes(colour))
        || !P.SPOKE_PICKS.includes(spec.spokes)
        || Object.entries(S.stickersInLooks(spec.stickers)).some(([spot, brand]) =>
          !brands.includes(brand) || !P.spotsOnCar(spec.id.split('#')[0]).some(({ id }) =>
            id === spot))).map((spec) => spec.id);
    })));
    if (grid.name !== 'mixed') continue;
    for (const type of ['rookie', 'amateur', 'pro']) {
      console.log('PIC one-' + type + ' ' + await enlarge(page,
        [{ i: dealt.types.indexOf(type), label: type.toUpperCase() }], 12, 1));
    }
  }
}

/** One cost run: 20 rivals at the mixed event's track, CPU x4. */
async function measureCost(on) {
  const { page, context } = await openPage(on, 4);
  const from = await page.evaluate(() => window.__work.length);
  const dealt = await launchGrid(page, { ...GRIDS[1], count: 20 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(15000);
  const row = await page.evaluate(async (start) => {
    const g = window.__game, { drawnSpec } = await import('/src/render/cars.ts');
    const work = window.__work.slice(start), race = work.slice(60).sort((one, two) => one - two);
    const pics = new Set(g.ai.map((each) => g.renderer.pixelCar(drawnSpec(each.car.spec)).c));
    const bytes = [...pics].reduce((sum, pic) => sum + pic.width * pic.height * 4, 0);
    // (the same cars painted afresh: a new id is a new picture)
    const paint = g.ai.map((each) => {
      const times = Array.from({ length: 7 }, (unused, i) => {
        const t0 = performance.now();
        g.renderer.pixelCar(drawnSpec({ ...each.car.spec, id: each.car.spec.id + '99' + i }));
        return performance.now() - t0;
      });
      return times.sort((one, two) => one - two)[3];
    });
    return { ai: g.ai.length, pictures: pics.size, kB: Math.round(bytes / 1024),
      paintAll: paint.reduce((sum, ms) => sum + ms, 0), paintWorst: Math.max(...paint),
      startWorst: Math.max(...work.slice(0, 60)), frames: race.length,
      median: race[race.length >> 1], p95: race[Math.floor(race.length * 0.95)],
      worst: race[race.length - 1] };
  }, from);
  console.log((on ? 'ON  ' : 'OFF ') + 'launch ms ' + dealt.ms.toFixed(0) + ' '
    + JSON.stringify(row, (key, value) => (typeof value === 'number' ? +value.toFixed(1) : value)));
  await context.close();
}

try {
  if (mode === 'shots') await takeShots();
  else {
    for (const on of [false, true, true, false, false, true, true, false]) {
      // (a load starved by another job is left out, not the whole measure)
      await measureCost(on).catch((error) => console.log('LOST ' + error.message.split('\n')[0]));
    }
  }
  console.log('page errors ' + errors.length + ' ' + errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  server.stop();
}
