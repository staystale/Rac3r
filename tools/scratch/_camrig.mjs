// _camrig.mjs - WHERE THE PLAYER'S CAR AND ITS HITCHED BODY SIT AGAINST THE HUD AND THE CONTROLS
// (owner 12-24: "HUD / controls covering the player's car / trailer; not centred horizontally").
// As tools/scratch/_hudcover.mjs (the deterministic page, the game's autopilot, the HUD's own
// keep-out rects) but the whole rig is measured: the corners of the car and of its trailer
// (render/longcam.ts longRig; the car's own box alone) on the screen. Per run: the least
// SEPARATION between the rig's box and any HUD piece (negative: they overlap, px), the samples
// that overlap, the horizontal offset of the rig's centre from the free area's centre (render/
// hudclear.ts freeArea; share of the screen's width: mean and worst), and the rig's size.
// node tools/scratch/_camrig.mjs [sizes] [modes]   sizes like 390x844,844x390 (default both);
// modes from hw,circuit; TOW=caravan-single (default none: the car alone, 'both': both)
//   SHOT=<dir> also saves a picture at the worst sample's frame.
import { launchBrowser, startServer, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const SIZES = (process.argv[2] || '390x844,844x390').split(',').map((size) => size.split('x')
  .map(Number));
const MODES = {
  hw: ['highway', { ai: 0, traffic: 0.4, road: 'dual' }],
  circuit: ['thruston', { ai: 0 }],
};
const modeIds = (process.argv[3] || 'hw,circuit').split(',');
const TOWS = process.env.TOW === 'both' ? [null, 'caravan-single'] : [process.env.TOW || null];
const FRAMES = Number(process.env.FRAMES || 3600), SAMPLE = Number(process.env.SAMPLE || 6),
  WARM = 420;

/** Page side: wrap the HUD's draw so a sample can be asked for (window.__rig). */
async function installRig() {
  const { shared } = await import('/src/game/state.ts');
  const longcam = await import('/src/render/longcam.ts');
  const clear = await import('/src/render/hudclear.ts');
  const draw = shared.hud.draw;
  const rig = { want: false, frame: 0, samples: 0, overlaps: 0, minSep: 1e9, minAt: 0,
    sumOff: 0, worstOff: 0, offs: 0, width: 0, bends: 0, bendMinSep: 1e9, bendOff: 0 };
  window.__rig = rig;
  shared.hud.draw = (ctx, game, width, height, wallDt) => {
    draw(ctx, game, width, height, wallDt);
    if (!rig.want || shared.renderer.flying || !game.car) return;
    rig.want = false;
    const car = game.car, renderer = shared.renderer;
    const bodies = longcam.longRig(car);
    let points = bodies;
    if (!points) {
      const cos = Math.cos(car.heading), sin = Math.sin(car.heading), halfL = car.spec.len / 2,
        halfW = car.spec.wid / 2;
      points = [[halfL, halfW], [halfL, -halfW], [-halfL, halfW], [-halfL, -halfW]].map(
        ([along, across]) => [car.x + cos * along - sin * across, car.y + sin * along + cos * across]);
    }
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [x, y] of points) {
      const sx = renderer.toScreenX(x), sy = renderer.toScreenY(y);
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    }
    const rects = shared.hud.keepout(game, width, height), area = clear.freeArea(rects, width, height);
    let sep = 1e9;
    for (const rect of rects) {
      const gapX = Math.max(rect.x - maxX, minX - (rect.x + rect.w));
      const gapY = Math.max(rect.y - maxY, minY - (rect.y + rect.h));
      sep = Math.min(sep, Math.max(gapX, gapY));
    }
    // (the rig also off the screen counts: a gap to the screen's edge)
    sep = Math.min(sep, minX, minY, width - maxX, height - maxY);
    const off = ((minX + maxX) / 2 - (area.x0 + area.x1) / 2) / width;
    rig.samples++;
    if (sep < 0) rig.overlaps++;
    if (sep < rig.minSep) { rig.minSep = sep; rig.minAt = rig.frame; }
    rig.sumOff += Math.abs(off);
    rig.worstOff = Math.max(rig.worstOff, Math.abs(off));
    rig.width = Math.round(maxX - minX);
    rig.area = [Math.round(area.x0), Math.round(area.y0), Math.round(area.x1), Math.round(area.y1)];
    const camDir = game.level && game.level._hw && game.level._hw.camDir;
    if (camDir && Math.abs(camDir.x) > 0.25) {
      rig.bends++;
      rig.bendMinSep = Math.min(rig.bendMinSep, sep);
      rig.bendOff += Math.abs(off);
    }
  };
}

/** One mode, size and body: the statistics (and a picture of the worst sample). */
async function runOne(browser, base, [width, height], modeId, tow) {
  const [level, opts] = MODES[modeId];
  const run = async (stopAt) => {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${base}/?touch=1&guide=0&menu=0&rules=0&level=${level}`
      + `&towing=1&skip=world,ground,car&autopilot=1${extraQuery()}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate(() => window.__rt.seed(7));
    await page.evaluate(launchLevel, [level, tow ? { ...opts, tow } : opts]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(installRig);
    await page.evaluate((count) => window.__rt.step(count), WARM);
    for (let frame = WARM; frame < (stopAt || FRAMES); frame += SAMPLE) {
      await page.evaluate(([count, at]) => {
        window.__rig.want = true;
        window.__rig.frame = at;
        window.__rt.step(count);
      }, [SAMPLE, frame + SAMPLE]);
    }
    return { page, context, errors };
  };
  const first = await run(0);
  const result = await first.page.evaluate(() => window.__rig);
  await first.context.close();
  if (process.env.SHOT && result.samples) {
    // the worst frame drawn again with the world on, for a picture
    const second = await run(result.minAt);
    await second.page.evaluate(async () => {
      const { shared } = await import('/src/game/state.ts');
      shared.settings.skipLayers.clear();
      window.__rt.step(40);
    });
    await second.page.screenshot({ path: `${process.env.SHOT}/camrig-${modeId}-${tow ? 'tow' : 'car'}-`
      + `${width}x${height}${extraQuery() ? '-on' : ''}.png` });
    await second.context.close();
  }
  return { ...result, errors: first.errors };
}

const server = await startServer();
const browser = await launchBrowser();
try {
  for (const size of SIZES) for (const modeId of modeIds) for (const tow of TOWS) {
    const res = await runOne(browser, server.url, size, modeId, tow);
    console.log(`${size.join('x').padEnd(8)} ${modeId.padEnd(7)} ${(tow ? 'caravan' : 'car').padEnd(7)}`
      + ` samples ${res.samples} overlap ${res.overlaps} least separation ${Math.round(res.minSep)} px`
      + ` (frame ${res.minAt}), off the free area's centre: mean ${(100 * res.sumOff / Math.max(1,
        res.samples)).toFixed(1)} % worst ${(100 * res.worstOff).toFixed(1)} % of the width`
      + (res.bends ? `; in bends (${res.bends}): least separation ${Math.round(res.bendMinSep)} px,`
        + ` mean off ${(100 * res.bendOff / res.bends).toFixed(1)} %` : '')
      + `; rig ${res.width} px wide, free area ${JSON.stringify(res.area)}`
      + (res.errors.length ? ` ERRORS ${res.errors[0]}` : ''));
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
