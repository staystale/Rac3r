// signshots.mjs - a rally stage's signs before (&sponsorboards=1) and after (&stagesigns=1 too),
// side by side, at both phone sizes, day (dry) and night (rain). The car stands 12 m before each
// spot. OUT=<folder> node tools/signshots.mjs <levelId> <tag> <label|ADVERT|SIGN ...> (SIGN: the yellow crest sign)
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const [levelId, tag, ...spots] = process.argv.slice(2);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const SETS = [['day', { mode: 'dry', season: 2 }, 13], ['night', { mode: 'rain', season: 2 }, 23]];
const VARIANTS = [['before', '&sponsorboards=1'], ['after', '&sponsorboards=1&stagesigns=1']];
const ADVERT = /SPUM|KUM|DUNFLOP|PIRRELLY|SLIPPY|MUDDY|RAC3R/;

/** One picture of one variant at one spot: returns the PNG buffer. */
async function shoot(size, variantQuery, set, spot) {
  const [width, height] = size;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1${variantQuery}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(([level, weather, hour]) => window.__game.launch(level, 'rally-4x4',
    { ai: 0, laps: 1, weather, time: hour }), [levelId, set[1], set[2]]);
  // (the loading card is gone and the fly-in over when the level is shown)
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => {
    const card = document.getElementById('loadscreen');
    return !!card && card.className === 'gone' && !window.__game.renderer.flying;
  }, null, { timeout: 120000, polling: 500 });
  await page.waitForTimeout(1000);
  await page.mouse.click(width / 2, height / 2);
  const found = await page.evaluate(async ([label, advert]) => {
    const game = window.__game, tw = await import('/src/world/tyrewall.ts');
    const level = game.level, pattern = new RegExp(advert);
    const boards = level.props.filter((prop) => prop.kind === 'board');
    const cones = (level.cones || []).filter((cone) => cone.face === 'crest');
    const pick = label === 'ADVERT' ? boards.find((prop) => pattern.test(prop.label))
      : label === 'SIGN' ? cones[0] : boards.find((prop) => prop.label === label);
    if (!pick) return null;
    const dist = tw.querySubtrack(level.subtrack, pick.x, pick.y).trackDist;
    const pose = tw.onTrack(level.subtrack, dist - 12, 0, {});
    Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
    return { dist, label: pick.label || label, rot: pick.rot };
  }, [spot, ADVERT.source]);
  await page.waitForTimeout(1500);
  const shot = found ? await page.screenshot() : null;
  await context.close();
  return { shot, found };
}

try {
  for (const size of [[844, 390], [390, 844]]) for (const set of SETS) for (const spot of spots) {
    const pair = [];
    for (const [, query] of VARIANTS) pair.push(await shoot(size, query, set, spot));
    if (!pair[0].shot) { console.log(`no ${spot} on ${levelId}`); continue; }
    const page = await (await browser.newContext({ viewport: { width: size[0] * 2 + 10,
      height: size[1] } })).newPage();
    const html = pair.map((one) => `<img src="data:image/png;base64,${one.shot.toString('base64')}"`
      + ` style="width:${size[0]}px;height:${size[1]}px;margin-right:10px">`).join('');
    await page.setContent(`<body style="margin:0;background:#c00;display:flex">${html}</body>`);
    const name = `${tag}-${spot}-${set[0]}-${size.join('x')}.png`;
    fs.writeFileSync(`${out}/${name}`, await page.screenshot());
    console.log(`saved ${name} (left = before, right = after) rot ${pair[0].found.rot}`);
  }
} finally {
  await browser.close();
  await server.close?.();
}
process.exit(0);
