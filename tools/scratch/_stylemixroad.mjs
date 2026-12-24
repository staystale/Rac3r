// _stylemixroad.mjs - THE TRAFFIC'S STYLE AS THE PLAYER MEETS IT (?stylemix): the autopilot at
// 100 km/h down ROAD for SECONDS with each style preset, with ?stylemix off and on; every half
// second the vehicles of YOUR way within VIEW m (parked and wrecks left out; a rig counts once) by
// class, and the shares over the run. [SHOT=dir] saves the picture with the most buses.
// [ROAD=motorway] [TRAFFIC=0.6] [SECONDS=70] [PRESETS=,Mvan,Mrig,Mbus,Mquick] [MODES=0,1] [SHOT=dir]
// node tools/scratch/_stylemixroad.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const TRAFFIC = +(process.env.TRAFFIC || 0.6), ROAD = process.env.ROAD || 'motorway', SECONDS = +(process.env.SECONDS || 70), VIEW = 150;
const PRESETS = (process.env.PRESETS ?? ',Mvan,Mrig,Mbus,Mquick').split(','),
  MODES = (process.env.MODES || '0,1').split(',');
const CLASSES = {
  van: ['transfit-van', 'transfit-lwb', 'transfit-swb', 'transfit-custom', 'sprintah-w906'],
  bus: ['routemonster', 'skool-bus', 'adl-enviro400'],
  quick: ['lambo-awd', 'muscle-rwd', 'focust-st', 'em3-e46', 'lanced-evo6', 'civvic-fk8'],
};
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const mode of MODES) for (const preset of PRESETS) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } }))
      .newPage();
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&autopilot=100`
      + `&stylemix=${mode}`);
    await page.mouse.click(422, 195);
    await page.waitForTimeout(800);
    await page.evaluate(([road, style, traffic]) => window.__game.launch('highway', 'hatch-rwd',
      { ai: 0, road, scenery: 'countryside', traffic, trafficStyle: style }), [ROAD, preset, TRAFFIC]);
    await page.waitForTimeout(2000);
    const sum = { van: 0, rig: 0, bus: 0, quick: 0, other: 0 };
    let samples = 0, best = 0;
    for (let t = 0; t < SECONDS; t += 0.5) {
      const got = await page.evaluate(([view, classes]) => {
        const game = window.__game, car = game.car, out = { shown: 0, van: 0, rig: 0, bus: 0, quick: 0,
          other: 0 };
        for (const slot of game.traffic.list || game.traffic._ctx?.list || []) {
          if (slot.parked || slot.wreck || (slot.dir ?? 1) < 0 || slot.tow) continue;
          if (Math.hypot(slot.car.x - car.x, slot.car.y - car.y) > view) continue;
          const id = String(slot.car.spec.id).split('#')[0];
          const name = slot.rig ? 'rig' : Object.keys(classes).find((key) =>
            classes[key].includes(id)) || 'other';
          out[name]++;
          if (name === 'bus' && Math.hypot(slot.car.x - car.x, slot.car.y - car.y) < 70) out.shown++;
        }
        return out;
      }, [VIEW, CLASSES]);
      for (const key of Object.keys(sum)) sum[key] += got[key];
      samples++;
      if (process.env.SHOT && mode === '1' && preset === 'Mbus' && t > 10 && got.shown > best) {
        best = got.shown;
        await page.screenshot({ path: `${process.env.SHOT}/stylemix-${ROAD}-buses.png` });
      }
      await page.waitForTimeout(500);
    }
    const all = Object.values(sum).reduce((acc, num) => acc + num, 0) || 1;
    console.log(`${ROAD} stylemix=${mode} ${(preset || 'none').padEnd(7)}`
      + Object.entries(sum).map(([key, num]) => ` ${key} ${(100 * num / all).toFixed(1)}%`).join('')
      + ` | in view ${(all / samples).toFixed(1)} vehicles, buses ${(sum.bus / samples).toFixed(2)}`
      + `, most buses at once ${best}`);
    await page.context().close();
  }
} finally {
  console.log('page errors:', errors.length ? errors.join(' || ') : 'none');
  await browser.close();
  server.stop();
}
