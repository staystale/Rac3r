// hudtextcheck.mjs - do the top-right HUD boxes' texts ever touch each other, the temperature bar or
// the box's edge? Draws each box with the longest text it can hold, in the HUD's own font and in a
// wide one (a phone's font can be wider than this machine's), and measures every text drawn.
// CHECK_PORT=8191 node tools/hudtextcheck.mjs [url of another copy of the game]
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

/**
 * Page side: draws every case and collects the texts and bars of each.
 * @param {string} family the font family to draw with ('' = the HUD's own)
 * @returns {Promise<string[]>} the problems, one line each
 */
async function measureBoxes(family) {
  const laps = await import('/src/hud/laps.ts'), aids = await import('/src/hud/controls.ts');
  const temps = await import('/src/hud/tracktemp.ts');
  const { WEATHER } = await import('/src/world/weather.ts');
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  const proto = CanvasRenderingContext2D.prototype;
  const setFont = Object.getOwnPropertyDescriptor(proto, 'font').set;
  if (family) Object.defineProperty(ctx, 'font', { get: () => '', set: (font) =>
    setFont.call(ctx, font.replace(/ui-sans-serif.*/, family)) });
  let texts = [], bars = [];
  ctx.fillText = (text, x, y) => {
    const wide = proto.measureText.call(ctx, text).width;
    const left = ctx.textAlign === 'right' ? x - wide : x;
    if (text) texts.push({ text, left, right: left + wide, y });
  };
  ctx.fillRect = (x, y, w, h) => { if (h === 4) bars.push({ left: x, y: y + 2 }); };
  const problems = [], box = { x: 0, y: 0, w: 120, h: 50 };
  const run = (name, rect, draw) => {
    texts = [];
    bars = [];
    draw();
    for (const one of texts) {
      if (one.left < rect.x + 2 || one.right > rect.x + rect.w - 2) {
        problems.push(`${name}: "${one.text}" leaves its box`);
      }
      for (const other of texts) {
        if (other !== one && other.y === one.y && other.left >= one.left
          && other.left < one.right + 2) problems.push(`${name}: "${one.text}" on "${other.text}"`);
      }
      for (const bar of bars.slice(0, 1)) {
        if (bar.left < one.right + 2) problems.push(`${name}: "${one.text}" on its bar`);
      }
    }
  };
  const rivals = Array.from({ length: 19 }, () => ({ car: { _hwf: { s: 12345 } } }));
  const lap = { lap: 10, lapTime: 639.25, bestTime: 639.25 };
  const race = { on: true, laps: 10, t: 639.25, total: 639.25, jokers: 3, penalty: 60,
    started: true, joker: true };
  const you = { player: true, lapDone: 11 };
  const flowOf = (more) => ({ entries: [you, ...rivals], laps: 12, t: 639.25, ...more });
  const field = { ai: rivals, position: 20, lap };
  const timer = (game) => () => laps.drawHudLapTimer(ctx, game, { lap: box });
  const level = (await import('/src/world/state.ts')).LEVEL.id;
  if (level !== 'highway') {
    run('race', box, timer({ ...field, flow: flowOf({}) }));
    run('race finished', box, timer({ ...field, flow: flowOf({ entries:
      [{ ...you, finish: 639.25 }, ...rivals] }) }));
    run('joker', box, () => laps.drawHudLapJoker(ctx, field, race, box, 10));
    run('joker finished', box, () => laps.drawHudLapJoker(ctx, field, { ...race, done: true }, box,
      10));
  } else {
    const far = { highway: true, runM: 0 }, car = { _hwf: { s: 0 } };
    run('endless', box, timer({ car, flow: null, hwDist: 123456, hwBest: 123456, lap }));
    run('time left', box, timer({ car, lap, flow: flowOf({ ...far, runM: 23456, t: 0,
      finish: { t: 1800 } }) }));
    run('to go', box, timer({ car, lap, flow: flowOf({ ...far, finish: { m: 20000 } }) }));
    run('highway race', box, timer({ ...field, car, flow: flowOf({ ...far, finish: { m: 20000 } }) }));
  }
  const strip = { x: 0, y: 0, w: 120, h: 18 };
  run('fps', strip, () => aids.drawHudFps(ctx, { fps: 144, fpsLow: 120, testMode: true },
    { fps: strip }));
  for (const [celsius, tempF] of [[-12, false], [58, false], [58, true]]) {
    WEATHER.trackC = celsius;
    for (const rect of [strip, { ...strip, w: 46 }]) {
      run(`track ${celsius} ${tempF ? 'F' : 'C'} ${rect.w} px`, rect,
        () => temps.drawHudTrackTemp(ctx, { tempF }, { trackTemp: rect }));
    }
  }
  return problems;
}

const other = process.argv[2], server = other ? null : await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let count = 0;
for (const level of ['brands-snatch-indy', 'highway']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await gotoGame(page, `${other ?? server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0`
    + `&bundle=0&level=${level}`, 'window.__game');
  for (const family of ['', 'Verdana, sans-serif']) {
    const problems = await page.evaluate(measureBoxes, family);
    count += problems.length;
    for (const each of problems) console.log(`${level}, ${family || 'own font'}: ${each}`);
  }
  await page.close();
}
console.log(count ? `hudtextcheck: ${count} problems` : 'hudtextcheck: ALL OK');
await browser.close();
server?.stop();
process.exit(count ? 1 : 0);
