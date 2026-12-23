// ga-calls.mjs - tools/codrivercheck.mjs with the player's car from CARID (default pugoat-206): every call the co-driver makes on a stage, driven by the demo driver. Nothing changed in the game.
// rally-4x4 along the stage on the fake clock (tools/lib/determinism.mjs: 60 frames = 1 s), and every
// call the co-driver makes is listed: when it played, which note, how far the car was from its corner
// and at what speed, how long its clip runs, and every note dropped or silenced. Checks that no two
// calls overlap and that none played under the least useful time before its corner.
//   TIMING=NORMAL|EARLY|LATE STAGE=sweaty-lamb FRAMES=9000 node tools/codrivercheck.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
import { CODRIVER_STAGES } from '../../src/core/codriver.ts';

const STAGE = process.env.STAGE || 'sweaty-lamb', TIMING = process.env.TIMING || 'NORMAL';
const FRAMES = Number(process.env.FRAMES || 9000), CHUNK = 30;
// one list: the stages the game gives a co-driver are the stages that have notes
const onDisk = fs.readdirSync('assets/codriver').filter((dir) => fs.existsSync(`assets/codriver/${dir}/notes.json`)).sort();
if (onDisk.join() !== [...CODRIVER_STAGES].sort().join()) {
  console.log(`CODRIVER_STAGES and assets/codriver differ: ${onDisk.filter((id) => !CODRIVER_STAGES.has(id))} / ${[...CODRIVER_STAGES].filter((id) => !onDisk.includes(id))}`);
  process.exit(1);
}
const notes = JSON.parse(fs.readFileSync(`assets/codriver/${STAGE}/notes.json`, 'utf8')).notes;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  const errors = [];
  const page = await openPage(browser, srv.url, STAGE, errors, '&skip=world,ground,car', 1);   // the calls need the sim, not the picture (as simhash.mjs): much faster
  await page.evaluate(async (timing) => (await import('/src/core/codriver.ts')).setCoDriverTiming(timing), TIMING);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([id, carId, count]) => window.__game.launch(id, carId, { ai: count }), [STAGE, process.env.CARID || 'pugoat-206', Number(process.env.AI || 0)]);
  await page.waitForTimeout(4000);   // the clips come in on real timers
  await page.evaluate(installDriver);
  let state = '';
  const started = Date.now();
  for (let frame = 0; frame < FRAMES && state !== 'done'; frame += CHUNK) {
    const seen = await page.evaluate(async (chunk) => {
      window.__rt.step(chunk);
      const g = window.__game, log = (await import('/src/game/codriver.ts')).CODRIVER_LOG;
      return { state: g.stage.state, n: log.length, on: g.start.on, green: g.start.green, tGreen: g.start.tGreen,
        prog: g.car._prog, v: Math.hypot(g.car.vx, g.car.vy) };
    }, CHUNK);
    state = seen.state;
    if (seen.n !== (globalThis.lastN || 0)) {
      globalThis.lastN = seen.n;
      if (seen.n <= 3) console.log('  [call ' + seen.n + '] frame ' + frame + ' start.on ' + seen.on + ' green ' + seen.green + ' prog ' + (seen.prog ?? 0).toFixed(1) + ' v ' + seen.v.toFixed(1));
    }
    await page.waitForTimeout(2);
    if (frame % 900 === 0) console.error(`  frame ${frame}, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
  const log = await page.evaluate(async () => (await import('/src/game/codriver.ts')).CODRIVER_LOG);
  console.log(`stage ${STAGE}, timing ${TIMING}, state ${state}, ${log.length} entries, errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  console.log('   t s   call  what   ahead m  km/h  to corner s  clip s  text');
  let lastEnd = -Infinity;
  for (const row of log) {
    const note = notes[row.call], left = row.aheadM / Math.max(row.speedMs, 15);
    let flag = '';
    if (row.what === 'play') {
      if (row.atS < lastEnd - 0.01) { flag = ' OVERLAP'; bad++; }
      if (left < 0.8) { flag += ' TOO CLOSE'; bad++; }
      lastEnd = row.atS + note.durS;
    }
    console.log(`${row.atS.toFixed(1).padStart(7)}  n${String(row.call).padStart(2, '0')}  ${row.what.padEnd(5)} ${row.aheadM.toFixed(0).padStart(7)}  ${(row.speedMs * 3.6).toFixed(0).padStart(4)}  ${left.toFixed(1).padStart(10)}  ${note.durS.toFixed(1).padStart(6)}  ${row.text}${row.why ? ' [' + row.why + ']' : ''}${flag}`);
  }
  const played = new Set(log.filter((row) => row.what === 'play').map((row) => row.call));
  console.log(`played ${played.size} of ${notes.length}; dropped ${log.filter((row) => row.what === 'drop').length}; problems ${bad}`);
  if (errors.length) bad += errors.length;
} finally {
  await browser.close();
  srv.stop();
}
process.exit(bad ? 1 : 0);
