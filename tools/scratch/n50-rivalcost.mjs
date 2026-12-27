// n50-rivalcost.mjs - ?rivallooks off against on, alternating: 20 rivals, 390x844, CPU x4, GPU on.
// Frames of the first 20 s after the green, and the painting of the grid's cars: how long, in
// which frames. node tools/scratch/n50-rivalcost.mjs [pairs]
import { extraQuery, gotoGame, launchBrowser, startServer } from '../lib/browser.mjs';
const PAIRS = Number(process.argv[2] ?? 4), RACE_MS = 20000;
const NAMES = ('story storyhub storyevents careerramp frontrunners rivalmix2 moreevents repladder '
  + 'tyreladder morecircuits stickers trackdressing repgrid cars26 cars27').split(' ');
const linkOf = (isOn) => '/?touch=1&guide=0&bundle=0&' + NAMES.map((name) => name + '=1').join('&')
  + (isOn ? '&rivallooks=1' : '') + extraQuery();
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio', '--ignore-gpu-blocklist'] });
const pct = (list, share) => {
  const sorted = [...list].sort((one, two) => one - two);
  return sorted.length ? sorted[Math.floor(share * (sorted.length - 1))] : NaN;
};
const three = (list) => [0.5, 0.95, 1].map((share) => pct(list, share).toFixed(1)).join(' / ');

/** Runs in the page before the game: a row a frame, and the car paints of each. */
function watchFrames() {
  const real = window.requestAnimationFrame.bind(window);
  const rows = window.__frames = [];
  window.__paints = [];
  let last = 0;
  window.requestAnimationFrame = (callback) => real((time) => {
    const from = performance.now(), paintsBefore = window.__paints.length;
    try { callback(time); } finally {
      const now = performance.now();
      rows.push({ at: from, work: now - from, gap: from - last,
        paints: window.__paints.length - paintsBefore });
      last = from;
    }
  });
}

/** Launches 20 rivals of the mixed event's pool with the game's own driver at the wheel. */
async function launchTwenty() {
  const load = (path) => import('/src/' + path), g = window.__game;
  const [events, mix, run, looks, circuit, traits] = await Promise.all(['story/events.ts',
    'story/rivalmix2.ts', 'story/eventrun.ts', 'rivallooks.ts', 'ai/circuit.ts', 'ai/traits.ts']
    .map(load));
  const event = events.EVENTS.find((each) => each.id === 'hot-hatch-trophy');
  const seed = run.dealSeedOf(event.id, 0, 0);
  const types = looks.typesOfField(mix.kindsByRep(event, event.rep + 30, seed), []);
  window.__launchAt = performance.now();
  g.launch(event.venues[0], 'cleo-cup', { ai: 20, diff: 2, aiCars: 'class', gridSlot: 10, laps: 5,
    aiPool: events.poolOf(event), dealSeed: seed,
    aiTypes: Array.from({ length: 20 }, (unused, i) => types[i % types.length]),
    livery: { paint: '#c8302c', trim: '#16181d' } });
  while (g.ai.length !== 20 || g.level.id !== event.venues[0]) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const driver = circuit.createAIDriver(g.level, traits.aiTraits(2, 0, 6, 99));
  g.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    ...driver.drive(g.car, Math.max(dt, 1 / 120), { cars: g.ai.map((each) => each.car),
      hold: false }), reverse: 0, shiftUp: false, shiftDown: false });
}

/** One run. */
async function measureRun(isOn) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const errors = [];
  try {
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(watchFrames);
    // (the painter timed where the picture cache calls it)
    await page.route('**/src/render/carsprite.ts*', async (route) => {
      const response = await route.fetch(), body = await response.text();
      const timed = body.replace(/const out = paintCarSprite\(spec\);/,
        'const t0 = performance.now(), out = paintCarSprite(spec); window.__paints.push('
        + '{ id: spec.id, at: t0, ms: performance.now() - t0 });');
      if (timed === body) throw new Error('the painter was not found');
      await route.fulfill({ response, body: timed });
    });
    await gotoGame(page, server.url + linkOf(isOn));
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.waitForTimeout(4000);
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.evaluate(launchTwenty);
    await page.waitForFunction(() => window.__game.ai.some((each) =>
      Math.hypot(each.car.vx, each.car.vy) > 1), null, { polling: 50, timeout: 120000 });
    const green = await page.evaluate(() => performance.now());
    await page.waitForTimeout(RACE_MS);
    const seen = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      return { frames: window.__frames, paints: window.__paints, launchAt: window.__launchAt,
        gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'none' };
    });
    report(isOn, seen, green, errors);
  } finally { await context.close(); }
}

function report(isOn, { frames, paints, launchAt, gpu }, green, errors) {
  const race = frames.filter((row) => row.at >= green && row.at < green + RACE_MS);
  const cars = paints.filter((each) => each.at >= launchAt && each.id.includes('#'));
  const early = frames.filter((row) => row.at >= launchAt && row.at < green);
  // (the paints a frame, by the frame they fell in; the rest ran in a task of the loading screen)
  const holding = frames.map((row) => ({ row, inside: cars.filter((each) => each.at >= row.at
    && each.at < row.at + row.work) })).filter((each) => each.inside.length);
  const inFrame = holding.reduce((sum, each) => sum + each.inside.length, 0);
  const sum = (list) => list.reduce((total, each) => total + each.ms, 0);
  console.log(`${isOn ? 'ON ' : 'OFF'} race work ms med/p95/max ${three(race.map((row) => row.work))}`
    + ` | gap ${three(race.map((row) => row.gap))} | frames ${race.length}`);
  console.log(`    grid cars painted ${cars.length}, ${sum(cars).toFixed(1)} ms in all, worst car `
    + `${Math.max(...cars.map((each) => each.ms)).toFixed(1)}; in frames ${inFrame}, after green `
    + `${cars.filter((each) => each.at >= green).length}; longest frame before green `
    + `${pct(early.map((row) => row.work), 1).toFixed(1)}`);
  console.log('    frames that painted (s from green, cars, paint ms, frame ms): '
    + holding.map(({ row, inside }) => `${((row.at - green) / 1000).toFixed(1)}:${inside.length}:`
      + `${sum(inside).toFixed(1)}:${row.work.toFixed(1)}`).join(' '));
  console.log('    ' + gpu + ' | page errors ' + errors.length + ' ' + errors.slice(0, 2).join());
}

try {
  for (let i = 0; i < PAIRS * 2; i++) {
    await measureRun(i % 2 === 1).catch((error) =>
      console.log('LOST ' + error.message.split('\n')[0]));
  }
} finally {
  await browser.close();
  server.stop();
}
