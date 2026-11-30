// _optionshots.mjs - ?wallshoulder: photos at the game's zoom, 844x390 and 390x844, of a rival
// passing on the near side's options - the hard shoulder and the verge (ai/wallShoulder.ts:
// state.optionOn) - a highway race VS AI with traffic, your car on ?autopilot, until a racer on
// that option is near enough to be on screen. KINDS=shoulder,verge ROAD=motorway TRAFFIC=2
// WAIT_S=120 (per kind and size).
// node tools/scratch/_optionshots.mjs   (RAC3R_QUERY flowtraffic=1&wallmoves=1&wallshoulder=1)
import { startServer, launchBrowser, extraQuery, gotoGame } from '../lib/browser.mjs';

const OUT = 'tools/scratch/_option-';
const KINDS = (process.env.KINDS || 'shoulder,verge').split(',');
const ROAD = process.env.ROAD || 'motorway', TRAFFIC = Number(process.env.TRAFFIC || 2);
const WAIT_S = Number(process.env.WAIT_S || 120), NEAR_M = Number(process.env.NEAR_M || 14);
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&rules=0&menu=1&autopilot=1${extraQuery()}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null,
      { timeout: 60000 });
    await page.waitForTimeout(1500);
    await page.evaluate(([road, traffic]) => {
      window.__game.menu.hide();
      window.__game.launch('highway', 'hatch-rwd', { ai: 5, traffic, road });
    }, [ROAD, TRAFFIC]);
    for (const kind of KINDS) {
      let shot = null;
      for (let tries = 0; tries < WAIT_S * 10 && !shot; tries++) {
        shot = await page.evaluate(async ([want, nearM]) => {
          const { roadFrame } = await import('/src/highway/road.ts');
          const { LEVEL: level } = await import('/src/world/state.ts');
          const game = window.__game, me = game.car;
          // (near enough to be on screen at the game's zoom: within NEAR_M of your car)
          const one = game.ai.find((entry) => entry.drv.state.optionOn === want
            && Math.hypot(entry.car.x - me.x, entry.car.y - me.y) < nearM);
          if (!one) return null;
          // (the flag checked against the road: its m off the road's centre line, and the lanes'
          // near edge)
          const lvl = level && level._hw ? level : null;
          const frame = lvl && roadFrame(lvl, one.car.x, one.car.y);
          return { idx: game.ai.indexOf(one), kph: Math.round(Math.hypot(one.car.vx, one.car.vy) * 3.6),
            off: frame ? +frame.off.toFixed(2) : null,
            edge: lvl ? +(-lvl._hw.geo.hw + lvl._cfg.shoulder).toFixed(2) : null,
            roadEdge: lvl ? +(-lvl._hw.geo.hw).toFixed(2) : null };
        }, [kind, NEAR_M]);
        if (shot) await page.screenshot({ path: `${OUT}${kind}-${ROAD}-${width}x${height}.png` });
        else await page.waitForTimeout(100);
      }
      console.log(`${width}x${height} ${ROAD}: a rival on the ${kind} `
        + (shot ? `photographed (#${shot.idx}, ${shot.kph} km/h, ${shot.off} m off the centre line;`
          + ` the lanes' near edge ${shot.edge}, the tarmac's ${shot.roadEdge})` : 'not seen'));
    }
    console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join(' | ') : 'errors none');
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
