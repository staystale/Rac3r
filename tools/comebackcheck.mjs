// comebackcheck.mjs - LEAVING THE GAME FOR ANOTHER APP AND COMING BACK (game/comeback.ts): the
// page is hidden (visibilitychange), its canvases are dropped as a phone's browser drops them
// (every live 2D context reset: pixels and state; with 'gl' the WebGL context lost and restored
// too), and it is shown again. The picture must be the one a run that never left shows.
// node tools/comebackcheck.mjs            every part
//   --part race    the same seeded race (fake clock, CPU raster) run twice, one left and come back
//                  to: compared in the first frame after the return and after driving on (0.5, 1.5
//                  and 3.5 s), so anything sliding against the ground shows; upright (day) and
//                  sideways (night and rain). Ways: none (nothing lost: must be the same), 2d, gl,
//                  tile (a few ground tiles only), late (dropped a moment after the return)
//   --part pause   ?awaypause: at the start lights, driving, on the highway, and when not to
//   --part menus   the Story home, its screens and the fly to it (GPU=1: real graphics)
//   --dump         prints each picture as "PNG <name> <base64>" (JPEG bytes)
// The parts exit 1 on a failure.
import { startServer, launchBrowser, extraQuery } from './lib/browser.mjs';
import { installDeterminism } from './lib/determinism.mjs';

const partAt = process.argv.indexOf('--part');
const PART = partAt > 0 ? process.argv[partAt + 1] : '';
const isDump = process.argv.includes('--dump');
// the share of a frame's pixels that may differ by more than CHANNEL_DIFF (a kept picture's
// see-through edge pixels are rounded once), %
const MOST_DIFFERENT = 0.1, CHANNEL_DIFF = 12;
// frames to wait for a canvas read blank at the return to show again (about 1.5 s)
const RECOVER_FRAMES = 90;
// ms: the game looks again up to 1.5 s after a return
const LOOKED_AGAIN_MS = 1900;
const GPU_ARGS = process.env.GPU
  ? ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--mute-audio', '--disable-gpu'];
const CPU_ARGS = ['--mute-audio', '--disable-gpu', '--disable-accelerated-2d-canvas',
  '--disable-gpu-rasterization'];
// s driven before the page is left (the lights take four), and races run at once
const DRIVEN_S = 11, AT_ONCE = 2;
// WAYS=2d,gl: only those ways
const WAYS = process.env.WAYS?.split(',');
// SCENE=sideways: only that scene of the race part (upright or sideways)
const SCENE = process.env.SCENE;
let failed = 0;
const ok = (isGood, text) => {
  if (!isGood) failed++;
  console.log((isGood ? 'ok   ' : 'FAIL ') + text);
};

/** Page side, before the game: every 2D context noted, and the ways to leave and come back. */
function installAway() {
  const real = performance.now.bind(performance), get = HTMLCanvasElement.prototype.getContext;
  const contexts = [], known = new WeakSet();
  let isHidden = false, glLose = null;
  HTMLCanvasElement.prototype.getContext = function getContext(kind, ...rest) {
    const ctx = get.call(this, kind, ...rest);
    if (ctx && kind === '2d' && !known.has(ctx)) {
      known.add(ctx);
      contexts.push(new WeakRef(ctx));
    }
    return ctx;
  };
  Object.defineProperty(document, 'hidden', { get: () => isHidden });
  Object.defineProperty(document, 'visibilityState', { get: () => (isHidden ? 'hidden'
    : 'visible') });
  const show = (hidden) => {
    isHidden = hidden;
    const began = real();
    document.dispatchEvent(new Event('visibilitychange'));
    return real() - began;
  };
  const live = () => contexts.flatMap((ref) => ref.deref() ?? []);
  window.__away = {
    real, show, live,
    wipe: () => { const all = live(); all.forEach((ctx) => ctx.reset()); return all.length; },
    /** The six newest ground tiles that hold road are reset. */
    wipeTile: () => {
      const { car, renderer } = window.__game, tiles = live().filter((ctx) =>
        ctx.canvas.width === ctx.canvas.height && !ctx.canvas.isConnected
        && ctx.getContextAttributes().willReadFrequently && Math.abs(ctx.getTransform().a
          - renderer.dpr) < 1e-6 && renderer.dpr !== 1);
      const full = tiles.filter((ctx) => ctx.getImageData(ctx.canvas.width >> 1,
        ctx.canvas.height >> 1, 1, 1).data[3] === 255);
      full.slice(-6).forEach((ctx) => ctx.reset());
      return `${full.length} of ${tiles.length} tiles hold a road, car at ${Math.round(car.x)}`;
    },
    loseGl: () => {
      const webgl = document.getElementById('glground').getContext('webgl2');
      glLose ??= webgl.getExtension('WEBGL_lose_context');
      glLose.loseContext();
    },
    restoreGl: () => glLose.restoreContext(),
    grab: (type = 'image/png') => {
      const screen = document.getElementById('c'), out = document.createElement('canvas');
      out.width = screen.width;
      out.height = screen.height;
      const gfx = get.call(out, '2d');
      gfx.drawImage(document.getElementById('glground'), 0, 0);
      gfx.drawImage(screen, 0, 0);
      return out.toDataURL(type, 0.8);
    },
  };
}

/** Page side: the seeded race's driver, with a slide now and then (marks to lose). */
async function installSlider() {
  const game = window.__game, auto = await import('/src/ai/autodrive.ts');
  const driver = auto.createAutoDriver(game.level.subtrack);
  let count = 0;
  game.input.update = () => {
    count++;
    const isSliding = count % 240 > 200 && game.car.speed > 8;
    return { ...driver.drive(game.car), handbrake: isSliding, reverse: 0, shiftUp: false,
      shiftDown: false };
  };
}

/** Page side: how two pictures differ: the share of pixels, and the box they lie in. */
async function diffPictures([one, other, channel]) {
  const read = async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const gfx = canvas.getContext('2d', { willReadFrequently: true });
    gfx.drawImage(image, 0, 0);
    return gfx.getImageData(0, 0, canvas.width, canvas.height);
  };
  const [first, second] = [await read(one), await read(other)];
  if (first.width !== second.width || first.height !== second.height) return { share: 100 };
  let count = 0, most = 0;
  const box = [Infinity, Infinity, -1, -1];
  for (let at = 0; at < first.data.length; at += 4) {
    const apart = Math.max(...[0, 1, 2].map((part) =>
      Math.abs(first.data[at + part] - second.data[at + part])));
    most = Math.max(most, apart);
    if (apart <= channel) continue;
    count++;
    const col = (at / 4) % first.width, row = Math.floor(at / 4 / first.width);
    box[0] = Math.min(box[0], col); box[1] = Math.min(box[1], row);
    box[2] = Math.max(box[2], col); box[3] = Math.max(box[3], row);
  }
  return { share: 100 * count / (first.width * first.height), most, box };
}

const dump = (name, url) => {
  if (isDump) console.log('PNG ' + name + '.jpg ' + url.split(',')[1]);
};

const server = await startServer();

// (pages are opened one after another, and one that does not come up is opened again: several
// loading at once on a busy machine now and then never finished)
let opening = Promise.resolve();
const OPEN_TRIES = 3;
function openAway(...args) {
  const opened = opening.then(async () => {
    for (let tries = 1; ; tries++) {
      try {
        return await openOnce(...args);
      } catch (error) {
        console.log(`     (a page did not load, try ${tries}: ${String(error).slice(0, 80)})`);
        if (tries >= OPEN_TRIES) throw error;
      }
    }
  });
  opening = opened.catch(() => {});
  return opened;
}

/** Opens a page with the leaving kit in a browser of its own, its errors counted. */
async function openOnce(args, view, query, options = {}) {
  const browser = await launchBrowser({ args });
  const context = await browser.newContext({ viewport: view, deviceScaleFactor: 3, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => ok(false, 'page error: ' + (err.stack ?? err)));
  await page.addInitScript(installAway);
  if (options.isSeeded) await page.addInitScript(installDeterminism);
  if (options.save) await page.addInitScript((save) => localStorage.setItem('carsim.story.v1',
    JSON.stringify({ v: 1, backedOut: true, save })), options.save);
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&noaudio=1${query}${extraQuery()}`);
  try {
    await page.waitForFunction(() => !!window.__game, null, { polling: 50, timeout: 90000 });
  } catch (error) {
    await browser.close();
    throw error;
  }
  await page.waitForTimeout(300);
  return page;
}

/** One seeded race: driven, left and come back to in a way (null: never left), driven on. */
async function runRace(scene, way) {
  const page = await openAway(CPU_ARGS, scene.view, '&menu=0&loadscreen=0' + scene.query,
    { isSeeded: true });
  // (a key starts the game: without it the cars stand on the grid for good)
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
    window.__rt.seed(0x5eed);
  });
  await page.evaluate(([level]) => window.__game.launch(level, 'hatch-rwd', { ai: 5 }),
    [scene.level]);
  await page.waitForTimeout(300);
  await page.evaluate(installSlider);
  const step = (count) => page.evaluate((frames) => window.__rt.step(frames), count);
  const shots = {}, spots = [], grab = async (name) => {
    spots.push(await page.evaluate(() => [window.__game.car.x, window.__game.car.y]));
    shots[name] = await page.evaluate(() => window.__away.grab());
    if (isDump && (way === null || way === '2d' || way === 'late')) {
      dump(`${scene.name}-${way ?? 'stayed'}-${name}`,
        await page.evaluate(() => window.__away.grab('image/jpeg')));
    }
  };
  for (let part = 0; part < DRIVEN_S; part++) await step(60);
  await grab('before');
  let note = '';
  if (way !== null) {
    const keepMs = await page.evaluate(() => window.__away.show(true));
    if (way === 'gl') await page.evaluate(() => window.__away.loseGl());
    await page.waitForTimeout(50);
    if (way === '2d' || way === 'gl') await page.evaluate(() => window.__away.wipe());
    if (way === 'tile') note = await page.evaluate(() => window.__away.wipeTile());
    if (way === 'gl') await page.evaluate(() => window.__away.restoreGl());
    await page.waitForTimeout(50);
    const backMs = await page.evaluate((isLate) => {
      const tookMs = window.__away.show(false);
      if (isLate) window.__away.wipe();
      return tookMs;
    }, way === 'late');
    // (dropped before the game looks again; a race's page can be slow to answer)
    if (way === 'late') await page.waitForTimeout(LOOKED_AGAIN_MS);
    const frameMs = await page.evaluate(() => {
      const began = window.__away.real();
      window.__rt.step(1);
      return window.__away.real() - began;
    });
    note += ` kept in ${keepMs.toFixed(0)} ms, put back in ${backMs.toFixed(0)} ms, the first `
      + `frame ${frameMs.toFixed(0)} ms (CPU raster)`;
  } else await step(1);
  await grab('back');
  if (way !== null) await page.waitForTimeout(LOOKED_AGAIN_MS);
  for (const [name, frames] of [['on 0.5 s', 30], ['on 1.5 s', 60], ['on 3.5 s', 120]]) {
    for (let left = frames; left > 0; left -= 60) await step(Math.min(60, left));
    await grab(name);
  }
  const stats = await page.evaluate(() => window.__game.comeback ?? null);
  const [spot, stamps] = await page.evaluate(() => [[window.__game.car.x, window.__game.car.y]
    .map((value) => value.toFixed(3)).join(','), window.__game.marks.stamps]);
  await page.context().browser().close();
  return { shots, note, stats, spot, stamps, spots };
}

async function racePart() {
  const scenes = [
    { name: 'upright', view: { width: 390, height: 660 }, level: 'thruston', query: '',
      ways: ['none', '2d', 'gl', 'tile', 'late'] },
    { name: 'sideways', view: { width: 844, height: 390 }, level: 'brands-snatch',
      query: '&night=0.8&rain=0.6', ways: ['2d', 'gl'] },
  ];
  const browser = await launchBrowser({ args: CPU_ARGS });
  const judge = await (await browser.newContext()).newPage();
  for (const scene of scenes.filter((one) => !SCENE || one.name === SCENE)) {
    const ways = [null, ...scene.ways.filter((way) => !WAYS || WAYS.includes(way))], runs = [];
    for (let at = 0; at < ways.length; at += AT_ONCE) {
      runs.push(...await Promise.all(ways.slice(at, at + AT_ONCE)
        .map((way) => runRace(scene, way))));
    }
    const [stayed, ...left] = runs;
    // (a race that stands still proves nothing about sliding)
    const legs = stayed.spots.slice(1).map((spot, at) => Math.hypot(spot[0] - stayed.spots[at][0],
      spot[1] - stayed.spots[at][1]));
    ok(Math.min(...legs.slice(1)) > 1 && stayed.stamps > 0, `${scene.name}: the race moves (${
      legs.map((leg) => leg.toFixed(1)).join(', ')} m between the pictures; ${
      stayed.stamps} marks laid)`);
    for (const [index, run] of left.entries()) {
      const way = ways[index + 1];
      console.log(`--- ${scene.name}, ${way}:${run.note}`);
      if (run.stats) console.log('     ' + JSON.stringify(run.stats));
      ok(run.spot === stayed.spot, 'the car drove the same way');
      for (const name of Object.keys(stayed.shots)) {
        const { share, most, box } = await judge.evaluate(diffPictures,
          [stayed.shots[name], run.shots[name], CHANNEL_DIFF]);
        const limit = way === 'none' || name === 'before' ? 0 : MOST_DIFFERENT;
        ok(share <= limit, `${name}: ${share.toFixed(3)} % of the picture differs`
          + (share ? ` (by up to ${most}, in ${box})` : ''));
      }
    }
  }
  await browser.close();
}

/** Page side: the clocks a pause must hold. */
function readClocks() {
  const game = window.__game, traffic = game.traffic.cars;
  return { paused: game.paused, start: game.start.t, green: game.start.green, race: game.race.t,
    lap: game.lap.lapTime, stage: game.stage.t, cones: game.cones.clock ?? 0,
    car: [game.car.x, game.car.y, game.car.heading, game.car.vx].join(),
    others: [...game.ai.map((entry) => entry.car), ...traffic].slice(0, 40)
      .map((car) => car.x.toFixed(3) + (car.drunk ? 'd' + JSON.stringify(car.drunk) : '')).join(),
    heat: JSON.stringify(game.heat ?? null), throttle: game.in?.throttle ?? 0,
    menu: [...document.querySelectorAll('#menu button')].some((each) =>
      each.innerText.includes('RESUME') && each.checkVisibility({ visibilityProperty: true })) };
}

async function pausePart() {
  const page = await openAway(GPU_ARGS, { width: 390, height: 660 }, '&menu=1&awaypause=1');
  const clocks = () => page.evaluate(readClocks);
  const show = (isHidden) => page.evaluate((hidden) => window.__away.show(hidden), isHidden);
  const wait = (ms) => page.waitForTimeout(ms);
  const launch = async (level, opts) => {
    await page.evaluate(([id, more]) => {
      window.__game.menu.hide();
      window.__game.launch(id, 'hatch-rwd', more);
    }, [level, opts]);
  };
  const until = (test) => page.waitForFunction(test, null, { timeout: 240000, polling: 50 });
  const resume = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .find((each) => each.innerText.includes('RESUME')
      && each.checkVisibility({ visibilityProperty: true })).click());
  /** Leaves, waits, comes back; the clocks as the page was left and a while after the return. */
  const awayAndBack = async (name) => {
    await show(true);
    const left = await clocks();
    await wait(2500);
    await show(false);
    await wait(700);
    const back = await clocks();
    ok(back.paused && back.menu, `${name}: paused, the pause menu is up`);
    const moved = Object.keys(left).filter((key) => key !== 'throttle' && key !== 'menu'
      && String(left[key]) !== String(back[key]));
    ok(!moved.length, `${name}: nothing moved while away${moved.length ? ': ' + moved : ''}`);
    dump('pause-' + name.replaceAll(' ', '-'), 'x,' + (await page.screenshot({ type: 'jpeg',
      quality: 70, scale: 'css' })).toString('base64'));
    return back;
  };

  await until(() => window.__game.menu && window.__game.mode === 'menu');
  await wait(1500);
  await show(true);
  await wait(300);
  await show(false);
  ok(!(await clocks()).paused, 'the main menu: not paused');
  const cost = await page.evaluate(() => {
    const { ctx, dpr } = window.__game.renderer, art = document.createElement('canvas')
      .getContext('2d'), began = performance.now(), times = 200000;
    for (let at = 0; at < times; at++) {
      art.setTransform(dpr, 0, 0, dpr, 0, 0);
      art.imageSmoothingEnabled = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return (performance.now() - began) / times;
  });
  console.log(`     the base state set every frame costs ${cost.toFixed(6)} ms`);

  await launch('thruston', { ai: 5 });
  await wait(30);
  await show(true);
  await wait(200);
  await show(false);
  ok(!(await clocks()).paused, 'the loading screen: not paused');
  await until(() => window.__game.start.on && window.__game.start.t > 1.2);
  const lights = await awayAndBack('start lights');
  ok(!lights.green && lights.start > 1 && lights.start < 4, `the lights wait at ${
    lights.start.toFixed(2)} s of 4`);
  await resume();
  await wait(400);
  const lit = await clocks();
  ok(!lit.paused && lit.start > lights.start && lit.start < lights.start + 1.5,
    `RESUME: the lights go on from there (${lit.start.toFixed(2)} s)`);
  await until(() => window.__game.start.green);
  await page.keyboard.down('w');
  await wait(3500);
  ok((await clocks()).throttle > 0, 'the gas is held');
  const drive = await awayAndBack('driving');
  ok(drive.throttle === 0, 'the held gas was let go');
  await show(true);
  await show(false);
  ok((await clocks()).paused, 'left again while paused: still one pause');
  await resume();
  await wait(300);
  ok(!(await clocks()).paused, 'one RESUME drives on');
  await page.keyboard.up('w');
  // (as finished for the moment of leaving only: no frame runs with a result that is not there)
  const isHeld = await page.evaluate(() => {
    const { flow } = window.__game, was = flow.state;
    flow.state = 'done';
    window.__away.show(true);
    window.__away.show(false);
    const { paused } = window.__game;
    flow.state = was;
    return paused;
  });
  ok(!isHeld, 'after the finish: not paused');

  await launch('highway', { ai: 3, traffic: 1.5 });
  await until(() => window.__game.level.id === 'highway' && window.__game.start.green
    && window.__game.traffic.cars.length > 3);
  await wait(3000);
  await awayAndBack('highway with traffic');
  await page.context().browser().close();
}

const LEVELS = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const SAVE = { v: 1, diff: 'game', money: 3845, rep: 259, licences: ['driving'], pick: 'coarsa-c',
  owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: LEVELS }],
  done: ['tc5', 'hw-first'], tried: true, started: true, opened: [],
  told: { rep: 2000, licences: ['driving'] }, market: { seed: 4242, bought: [], saved: [] } };
const STORY = '&menu=1&' + ['story', 'storyhub', 'flylive', 'flyfields', 'flysharp', 'storyevents',
  'storycosts', 'storybank', 'storymoney', 'storypaint', 'streetraces', 'trophyset', 'trophyhome']
  .map((name) => name + '=1').join('&');

/** Page side: each canvas on the page (not the game's own two), and whether it shows anything. */
function readCanvases() {
  return [...document.querySelectorAll('canvas')].filter((each) => each.width && each.height
    && each.id !== 'c' && each.id !== 'glground').map((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    const isOpaque = canvas.getContext('2d').getContextAttributes().alpha === false;
    let shown = 0, sum = 0;
    for (let at = 0; at < data.length; at += 4) {
      if (isOpaque ? data[at] + data[at + 1] + data[at + 2] > 0 : data[at + 3] > 0) shown++;
      sum = (sum * 31 + (data[at] >> 3) + (data[at + 1] >> 3) * 7 + (data[at + 2] >> 3) * 49) | 0;
    }
    const owner = canvas.parentElement;
    // (the same canvas is told by its mark, not by its place in the list: a screen that is left
    // between two reads is not a wiped picture)
    canvas.dataset.seen ??= String((window.__seen = (window.__seen ?? 0) + 1));
    return { shown, sum, id: canvas.dataset.seen, what: `${canvas.width}x${canvas.height} in ${owner?.className || owner?.id
      || owner?.tagName} ${canvas.className}`.trim() };
  });
}

async function menusPart() {
  for (const view of [{ width: 390, height: 660 }, { width: 844, height: 390 }]) {
    const name = view.width < view.height ? 'upright' : 'sideways';
    const page = await openAway(GPU_ARGS, view, STORY, { save: SAVE });
    const picture = async (what) => dump(`${name}-${what}`, 'x,' + (await page.screenshot({
      type: 'jpeg', quality: 70, scale: 'css' })).toString('base64'));
    const press = (words) => page.evaluate((text) => {
      const button = [...document.querySelectorAll('#menu button, .hub button')].find((each) =>
        each.innerText.includes(text) && each.checkVisibility({ visibilityProperty: true }));
      if (button) button.click();
      return !!button;
    }, words);
    const dropAndBack = async (what) => {
      const before = await page.evaluate(readCanvases);
      await picture(what + '-1before');
      const keepMs = await page.evaluate(() => window.__away.show(true));
      const count = await page.evaluate(() => window.__away.wipe());
      const backMs = await page.evaluate(() => window.__away.show(false));
      const after = await page.evaluate(readCanvases);
      const twin = (list, one) => list.find((each) => each.id === one.id);
      const blankOf = (list) => before.filter((one) => one.shown && twin(list, one)
        && !twin(list, one).shown);
      const gone = before.filter((one) => !twin(after, one)).length;
      let blank = blankOf(after).length;
      // (read at the very moment of the return, a canvas the game paints on the next frame reads
      // blank: what the player sees is the time until each shows again, frame by frame)
      const atOnce = blank, began = Date.now();
      let frames = 0;
      for (; blank && frames < RECOVER_FRAMES; frames += 2) {
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() =>
          requestAnimationFrame(done))));
        const now = await page.evaluate(readCanvases);
        blank = blankOf(now).length;
      }
      if (blank) {
        console.log('     blank: ' + blankOf(after).map((one) => one.what).join(' ; '));
      }
      if (atOnce) {
        console.log(`     ${name} ${what}: ${atOnce} blank at the return, drawn again after ${frames
        } frames (${Date.now() - began} ms)${blank ? ', STILL BLANK' : ''}`);
      }
      const changed = before.filter((one) => twin(after, one) && (one.shown
        !== twin(after, one).shown || one.sum !== twin(after, one).sum)).length;
      if (gone) console.log(`     ${gone} of ${before.length} canvases left the page meanwhile`);
      ok(!blank, `${name} ${what}: ${blank} of ${before.length} canvases blank, ${changed} not the `
        + `same (${count} contexts dropped; kept in ${keepMs.toFixed(0)} ms, back in ${
          backMs.toFixed(0)} ms)`);
      console.log('     ' + JSON.stringify(await page.evaluate(() => window.__game.comeback
        ?? null)));
      await page.waitForTimeout(LOOKED_AGAIN_MS);
      await picture(what + '-2after');
    };
    await page.waitForFunction(() => window.__game?.menu && [...document.querySelectorAll(
      '#menu button')].some((each) => each.innerText.includes('STORY')
      && each.checkVisibility({ visibilityProperty: true })), null, { timeout: 240000 });
    await page.waitForTimeout(6000);
    await dropAndBack('main menu');
    await press('STORY');
    await page.waitForFunction(() => ['cruise', 'leaving', 'look', 'joining', 'landing']
      .includes(window.__game.renderer.flyView.stats.phase), null, { timeout: 120000,
      polling: 30 }).catch(() => console.log('     (the fly was not seen)'));
    console.log('     fly phase ' + await page.evaluate(() =>
      window.__game.renderer.flyView.stats.phase));
    // (in the cruise the fields' strips are on the page: only there is a wiped one to be seen)
    await page.waitForFunction(() => window.__game.renderer.flyView.stats.isCovered, null,
      { timeout: 60000, polling: 30 }).catch(() => ok(false, `${name}: the fields came`));
    await dropAndBack('fly');
    const isHome = await page.waitForFunction(() => document.querySelector('.hmenu')
      ?.checkVisibility({ visibilityProperty: true })
      && !window.__game.renderer.flyView.stats.phase, null, { timeout: 60000 })
      .then(() => true, () => false);
    ok(isHome, `${name}: the fly still arrives home`);
    await page.waitForTimeout(3000);
    await dropAndBack('home');
    for (const screen of ['EVENTS', 'GARAGE']) {
      ok(await press(screen), `${name}: ${screen} opens`);
      await page.waitForTimeout(2500);
      await dropAndBack(screen.toLowerCase());
      if (!await press('BACK')) await press('HOME');
      await page.waitForTimeout(1500);
    }
    await page.context().browser().close();
  }
}

for (const [name, run] of [['race', racePart], ['pause', pausePart], ['menus', menusPart]]) {
  if (PART && PART !== name) continue;
  console.log('=== ' + name);
  try {
    await run();
  } catch (error) {
    ok(false, name + ' stopped: ' + error);
  }
}
server.stop();
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
