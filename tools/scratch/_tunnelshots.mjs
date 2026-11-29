// _tunnelshots.mjs - DIAGNOSTIC: every kind of tunnel in the game at the game's zoom, your car
// parked at each (still): a venue's portals (kind 'tunnel' props: a race road's own underpass -
// prop.track - and a road or path diving under the track), a tunnel's slatted cover (kind 'slat':
// Moanaco's, GETAWAY STOCKHOLM's over the endless road). Per run: the first portal of each sort
// (its mouth and 12 m back up its ramp) and the cover's middle. SIZE=844x390 / 390x844.
// RUNS=crossover,suzuka,brands,moanaco,wobbly,stockholm [SIZE] [CHECK_PORT] [RAC3R_QUERY]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ALL_RUNS = {
  crossover: { level: 'crossovercross', opts: { ai: 0 } },
  suzuka: { level: 'suzuka', opts: { ai: 0 } },
  brands: { level: 'brands-snatch', opts: { ai: 0 } },
  moanaco: { level: 'moanaco', opts: { ai: 0 } },
  wobbly: { level: 'wobbly', opts: { ai: 0 } },
  stadeprance: { level: 'stadeprance', opts: { ai: 0 } },
  birdsmess: { level: 'birdsmess', opts: { ai: 0 } },
  xgayms: { level: 'xgayms', opts: { ai: 0 } },
  yas: { level: 'yasmarina', opts: { ai: 0 } },
  stockholm: { level: 'highway', opts: { ai: 0, traffic: 0, road: 'dual', scenery: 'stockholm' } },
};
const RUN_IDS = (process.env.RUNS || Object.keys(ALL_RUNS).join(',')).split(',');
const SIZE = process.env.SIZE || '844x390';
const [width, height] = SIZE.split('x').map(Number);
const OUT = process.env.OUT || 'tools/scratch/_tunnelshots';
mkdirSync(OUT, { recursive: true });

/** Page side: the spots - each sort of tunnel's first portal (mouth, ramp) and a cover's middle. */
async function tunnelSpots() {
  const level = window.__game.level, props = level.props || [], spots = [];
  // (a race road's own underpass: along the road - 20 m before its cut, in the cut, under the road
  // over it; world/trackunder.ts sub.under)
  const sub = level.subtrack, tyre = await import('/src/world/tyrewall.ts');
  const span = sub && (sub.under || [])[0];
  if (span) {
    for (const [name, dist] of [['road-before', span.d0 - 20], ['road-in-cut', span.d0 + (span.cut || 6) / 2],
      ['road-under', (span.d0 + span.d1) / 2]]) {
      const pose = tyre.onTrack(sub, dist, 0, {});
      spots.push({ name, x: pose.x, y: pose.y, rot: pose.rot });
    }
  }
  const portals = props.filter((prop) => prop.kind === 'tunnel');
  for (const sort of ['track', 'path']) {
    const portal = portals.find((prop) => (sort === 'track') === !!prop.track);
    if (!portal) continue;
    // (its rot points down the ramp into the mouth)
    const cos = Math.cos(portal.rot || 0), sin = Math.sin(portal.rot || 0), half = (portal.w || 9) / 2;
    spots.push({ name: `${sort}-portal-mouth`, x: portal.x + cos * half, y: portal.y + sin * half, rot: portal.rot });
    spots.push({ name: `${sort}-portal-ramp`, x: portal.x - cos * (half + 8), y: portal.y - sin * (half + 8), rot: portal.rot });
    // (the race road's: its pair's too - a crossover's S end)
    const other = sort === 'track' ? portals[portals.indexOf(portal) + 1] : null;
    if (other && other.track) {
      const cos2 = Math.cos(other.rot || 0), sin2 = Math.sin(other.rot || 0), half2 = (other.w || 9) / 2;
      spots.push({ name: 'track-portal2-mouth', x: other.x + cos2 * half2, y: other.y + sin2 * half2, rot: other.rot });
      spots.push({ name: 'track-portal2-ramp', x: other.x - cos2 * (half2 + 8), y: other.y - sin2 * (half2 + 8), rot: other.rot });
    }
  }
  const slats = props.filter((prop) => prop.kind === 'slat');
  if (slats.length) {
    const mid = slats[Math.floor(slats.length / 2)], first = slats[0];
    spots.push({ name: 'cover-middle', x: mid.x, y: mid.y, rot: (mid.rot || 0) + Math.PI / 2 });
    spots.push({ name: 'cover-first', x: first.x, y: first.y, rot: (first.rot || 0) + Math.PI / 2 });
  }
  return { spots, portals: portals.length, track: portals.filter((prop) => prop.track).length,
    slats: slats.length, crossings: (level.crossings || []).map((way) => way.kind + (way.track ? '(track)' : '')).join(',') };
}

const server = await startServer();
const browser = await launchBrowser();
try {
  for (const id of RUN_IDS) {
    const run = ALL_RUNS[id], errors = [];
    const page = await openPage(browser, server.url, run.level, errors, extraQuery());
    await page.setViewportSize({ width, height });
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, [run.level, { car: 'hatch-rwd', ...run.opts }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => window.__rt.step(120));
    // (the endless road lays its stretches as you go: drive the car to the first tunnel first)
    if (run.level === 'highway') {
      await page.evaluate(() => {
        const game = window.__game;
        game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
        for (let i = 0; i < 60 * 40 && !(game.level.props || []).some((prop) => prop.kind === 'slat'); i++) window.__rt.step(1);
      });
    }
    const found = await page.evaluate(tunnelSpots);
    console.log(`${id} (${run.level}): portals ${found.portals} (race road's own ${found.track}), slats ${found.slats}, crossings ${found.crossings || '-'}`);
    for (const spot of found.spots) {
      await page.evaluate((one) => {
        const game = window.__game, car = game.car;
        Object.assign(car, { x: one.x, y: one.y, heading: one.rot || 0, vx: 0, vy: 0, yawRate: 0 });
        car._p = null;
        game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
        game.renderer.snap(car);
        window.__rt.step(20);
      }, spot);
      await page.screenshot({ path: `${OUT}/${id}-${spot.name}-${SIZE}.png` });
    }
    console.log(`  shots: ${found.spots.map((one) => one.name).join(', ') || 'none'}; errors: ${errors.slice(0, 2).join(' | ') || 'none'}`);
    await page.context().close();
  }
} finally {
  await browser.close();
  server.stop();
}
