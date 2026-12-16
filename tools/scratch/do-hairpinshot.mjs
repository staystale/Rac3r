// do-hairpinshot.mjs (worker DO): an AI HANDBRAKE TURN on a stage hairpin, 3 frames (pull starts, +0.25 s, +0.75 s). From _aislideshot.mjs.
// VIEW=844x390 LEVEL=turini-2 CAR=rally-4x4 SEED=1 PER=60 FROM=6 RAC3R_QUERY="aihandbrake=1" CHECK_PORT=... node tools/scratch/do-hairpinshot.mjs  (pictures echoed as IMG lines)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const [VIEW_W, VIEW_H] = (process.env.VIEW || '844x390').split('x').map(Number);
const LEVEL = process.env.LEVEL || 'turini-2', CAR = process.env.CAR || 'rally-4x4';
const SEED = Number(process.env.SEED || 1), PER = Number(process.env.PER || 60);
const FROM = Number(process.env.FROM || 6);
// frames between looks (0.05 s)
const LOOK_FRAMES = 3;

/** Page side: the renderer follows window.__shotCar when set (the race is untouched). */
function installCameraSwap() {
  const game = window.__game, renderer = game.renderer, frame = renderer.frame;
  renderer.frame = (raceGame, wallDt, wallT) => {
    const target = window.__shotCar;
    if (!target || target === raceGame.car) return frame(raceGame, wallDt, wallT);
    // the racer as "the car" and you in its place among the AI, so every car is drawn once
    const view = new Proxy(raceGame, { get(obj, key) {
      if (key === 'car') return target;
      if (key === 'ai') return obj.ai.map((entry) => (entry.car === target
        ? { ...entry, car: obj.car } : entry));
      return Reflect.get(obj, key);
    } });
    return frame(view, wallDt, wallT);
  };
}

/** Page side: follow racer `index`; its pull now (the handbrake turn's first step), else null. */
function followAndLook([index]) {
  const game = window.__game, entry = game.ai[index % game.ai.length];
  if (window.__shotCar !== entry.car) {
    window.__shotCar = entry.car;
    game.renderer.snap(entry.car);
  }
  const state = entry.drv.state, pulling = !!(state.hp && state.hp.pulling);
  const first = pulling && window.__lastPull !== state.hp;
  if (pulling) window.__lastPull = state.hp;
  return first ? { num: entry.car.num, speed: +Math.hypot(entry.car.vx, entry.car.vy).toFixed(1),
    d: entry.d ?? null, at: +state.t.toFixed(1) } : null;
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: VIEW_W, height: VIEW_H },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
    + `&level=${LEVEL}&autopilot=1${extraQuery()}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  await page.evaluate(launchLevel, [LEVEL, { car: CAR, ai: 5 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installCameraSwap);
  await page.evaluate(`window.__look = ${followAndLook.toString()};`);
  await page.evaluate((count) => window.__rt.step(count), FROM * 60);
  let found = null, frames = 0;
  for (let racer = 0; racer < 5 && !found; racer++) {
    for (frames = 0; frames < PER * 60 && !found; frames += LOOK_FRAMES) {
      found = await page.evaluate(([look, index]) => {
        window.__rt.step(look);
        return window.__look([index]);
      }, [LOOK_FRAMES, racer]);
    }
  }
  if (found) {
    // (the pictures go back on stdout as base64 for pc-run: IMG <name> <data>)
    const shoot = async (tag) => console.log('IMG ' + LEVEL + '-' + tag + '.png '
      + (await page.screenshot()).toString('base64'));
    // (two frames on: the renderer draws the followed racer from the next frame)
    await page.evaluate(() => window.__rt.step(2));
    await shoot('a');
    await page.evaluate(() => window.__rt.step(14));
    await shoot('b');
    await page.evaluate(() => window.__rt.step(30));
    await shoot('c');
    console.log(JSON.stringify(found));
  } else console.log('no handbrake turn in ' + 5 * PER + ' s');
  if (errors.length) console.log('PAGE ERRORS: ' + errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  server.stop();
}
