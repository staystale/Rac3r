// codriverfirstcheck.mjs - DIRECTIONS FIRST ON A STAGE (?codriverfirst=1): the real game, the demo
// driver on the fake clock, nothing drawn. Two scenes (each on a fresh page), the co-driver's own
// logs (CODRIVER_LOG, CODRIVERREACT_LOG) listed in time order:
//   crash        a big hit the moment a pace call starts to play: with the switch on the call must
//                play to its end and the reaction comes after it (or is dropped as stale); with
//                SWITCH=0 the reaction cuts the call
//   reset        RESET RESET_FRAMES frames after a call starts: with the switch on the reset line
//                is said once the call has ended (the corner being far enough) and then the call
//                again; with SWITCH=0 there is no second call (the car went back under 20 m)
//   cutcall:N    CALL TIMING LATE; a big hit (random seed N) while the next call is 2.0 s from its
//                corner: when the reaction would leave under 0.8 s the call cuts it off
//   STAGE=sweaty-lamb SCENES=crash,reset RESET_FRAMES=30 SWITCH=1 node tools/codriverfirstcheck.mjs
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage } from './lib/determinism.mjs';

const STAGE = process.env.STAGE || 'sweaty-lamb';
const SCENES = (process.env.SCENES || 'crash,reset').split(',');
const RESET_FRAMES = Number(process.env.RESET_FRAMES || 30), SWITCH = process.env.SWITCH !== '0';
const EXTRA = '&codriverreact=1' + (SWITCH ? '&codriverfirst=1' : '') + '&skip=world,ground,car';

/**
 * Page side: one scene.
 * @param {{scene: string, stage: string, resetFrames: number}} args
 * @returns {Promise<object>} the time-ordered lines
 */
async function playScene({ scene, seed, stage, resetFrames }) {
  if (scene === 'cutcall') {
    await (await import('/src/core/codriver.ts')).setCoDriverTiming('LATE');
  }
  // (the demo driver takes the car over the line and on until a call, not the first, plays)
  const driveToCall = async () => {
    const game = window.__game, rt = window.__rt;
    const pace = (await import('/src/game/codriver.ts')).CODRIVER_LOG;
    const react = (await import('/src/game/codriverreact.ts')).CODRIVERREACT_LOG;
    const notes = (await (await fetch(`/assets/codriver/${stage}/notes.json`)).json()).notes;
    rt.step(1);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
    const first = pace.length;
    for (let guard = 0; guard < 12000; guard++) {
      rt.step(1);
      if (pace.slice(first).some((row) => row.what === 'play' && row.call >= 1)) break;
    }
    const row = pace.slice(first).find((each) => each.what === 'play' && each.call >= 1);
    return { game, rt, pace, react, notes, row, first };
  };
  const { game, rt, pace, react, notes, row, first } = await driveToCall();
  if (!row) return { lines: ['no call played'] };
  const note = notes[row.call], reactFrom = react.length;
  let resetNote = '';
  if (scene === 'cutcall') {
    const next = notes[row.call + 1], dmg = await import('/src/damage.ts');
    const left = () => (next.s - game.car._prog) / Math.max(Math.hypot(game.car.vx, game.car.vy), 15);
    while (left() > 2.02 && game.stage.state === 'running') rt.step(1);
    rt.seed(seed);
    resetNote = `hit at ${(performance.now() / 1000).toFixed(2)}s, call ${row.call + 1} corner `
      + `${left().toFixed(2)} s ahead`;
    dmg.hit(game.car, Math.cos(game.car.heading) * 30, Math.sin(game.car.heading) * 30);
    rt.step(300);
  } else if (scene === 'crash') {
    const dmg = await import('/src/damage.ts');
    dmg.hit(game.car, Math.cos(game.car.heading) * 30, Math.sin(game.car.heading) * 30);
    rt.step(480);
  } else {
    rt.step(resetFrames);
    const before = game.car._prog;
    resetNote = `RESET at ${(performance.now() / 1000).toFixed(2)}s, corner ${(note.s - before).toFixed(0)}`
      + ` m ahead`;
    game.reset();
    resetNote += `, ${(note.s - game.car._prog).toFixed(0)} m after`;
    rt.step(900);
  }
  const lines = [`call ${row.call} "${note.text}" played at ${row.atS}s, clip ${note.durS}s,`
    + ` ends ${(row.atS + note.durS).toFixed(2)}s`, ...(resetNote ? [resetNote] : [])];
  const stamp = (at, text) => ({ at, text });
  const rows = [...pace.slice(first).map((each) => stamp(each.atS, `pace n${each.call} ${each.what}`
    + ` "${each.text}" ahead ${each.aheadM} m${each.why ? ' [' + each.why + ']' : ''}`)),
  ...react.slice(reactFrom).map((each) => stamp(each.atS, `react ${each.idea}:${each.what}`
    + ` "${each.text}" [${each.why}]`))];
  rows.sort((one, two) => one.at - two.at);
  return { lines: lines.concat(rows.map((each) => `${each.at}s  ${each.text}`)) };
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu',
  '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  for (const scene of SCENES) {
    const [name, seed] = scene.split(':');
    const errors = [];
    const page = await openPage(browser, srv.url, STAGE, errors, EXTRA, 1);
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate(([id]) => window.__game.launch(id, 'rally-4x4', { ai: 0 }), [STAGE]);
    await page.waitForTimeout(4000);
    const result = await page.evaluate(playScene, { scene: name, seed: Number(seed || 1), stage: STAGE, resetFrames: RESET_FRAMES });
    console.log(`== ${scene} on ${STAGE}, ?codriverfirst ${SWITCH ? 'on' : 'off'}, errors: `
      + `${errors.length ? errors.join(' | ') : 'none'}`);
    for (const line of result.lines) console.log('  ', line);
    bad += errors.length;
    await page.context().close();
  }
} finally {
  await browser.close();
  srv.stop();
}
process.exit(bad ? 1 : 0);
