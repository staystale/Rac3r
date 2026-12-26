// _homesheet.mjs - one labelled sheet of the homes' pictures from _homeshots.mjs: a portrait sheet
// (the phone upright, menu over the scene, the seven homes side by side) and a landscape sheet.
// node tools/scratch/_homesheet.mjs <pictures dir> <out dir> [night]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { launchBrowser } from '../lib/browser.mjs';

const DIR = resolve(process.argv[2] || 'homeshots'), OUT = resolve(process.argv[3] || DIR);
const SUFFIX = process.argv[4] === 'night' ? '-night' : '';
mkdirSync(OUT, { recursive: true });
// id, name, the rep it opens at, the cars it holds, the tyre sets, the frame the phone fits (m)
const HOMES = [
  ['caravan', 'STATIC CARAVAN', 0, 10, 20, '56 x 40'], ['flat', 'FLAT', 200, 16, 30, '56 x 40'],
  ['terrace', 'TERRACED HOUSE', 400, 24, 40, '64 x 50'], ['semi', 'SEMI WITH A DRIVE', 600, 36, 50,
    '76 x 54'], ['detached', 'DETACHED + GARAGE', 800, 60, 75, '96 x 68'],
  ['mansion', 'MANSION + GATES', 1000, 100, 100, '124 x 88'],
  ['carstle', 'THE CARSTLE', 1500, 100, 150, '160 x 114']];
const label = ([, name, rep, cars, sets, frame]) => `<div class=l><b>${name}</b><br>rep ${rep} - `
  + `${cars} cars - ${sets} tyre sets<br>the phone shows ${frame} m</div>`;
const shot = (id, size) => resolve(DIR, `${id}-${size}${SUFFIX}-menu.png`);
const pick = (size) => HOMES.filter((home) => existsSync(shot(home[0], size)));
const css = 'body{margin:0;padding:16px;background:#14161c;color:#e8e6df;font:14px monospace}'
  + '.g{display:flex;gap:14px;flex-wrap:wrap}.c{background:#1c1f27;padding:8px}'
  + '.l{height:58px;font-size:13px;line-height:1.35}img{display:block}';
const sheet = (size, width, note) => `<html><body><style>${css}</style><p>${note}</p><div class=g>`
  + pick(size).map((home) => `<div class=c>${label(home)}<img width=${width} `
    + `src="file:///${shot(home[0], size).replace(/\\/g, '/')}"></div>`).join('') + '</div>';
const NOTE = 'Each picture is what the phone shows: the view fits the whole plot, so the bigger '
  + 'the home the smaller its cars are drawn (the same cars, 4.5 m long).';
/** One home's sheet: both uprights (menu over it, scene alone) and both wides, labelled. */
const homeSheet = (home) => {
  const [id] = home;
  const src = (size, kind) => 'file:///' + resolve(DIR, `${id}-${size}${SUFFIX}-${kind}.png`)
    .replace(/\\/g, '/');
  return `<html><body><style>${css}.r{display:flex;gap:14px}.s{display:flex;`
    + 'flex-direction:column;gap:14px}</style>'
    + `<div class=c>${label(home)}<div class=r><div class=r><img width=300 `
    + `src="${src('390x844', 'menu')}"><img width=300 src="${src('390x844', 'alone')}"></div>`
    + `<div class=s><img width=640 src="${src('844x390', 'menu')}"><img width=640 `
    + `src="${src('844x390', 'alone')}"></div></div><p>${NOTE}</p></div>`;
};
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const [size, width, name] of [['390x844', 300, 'portrait'], ['844x390', 760, 'landscape']]) {
  const page = await browser.newPage({ viewport: { width: size === '390x844' ? 2400 : 1640,
    height: 900 } });
  const file = resolve(OUT, `sheet-${name}${SUFFIX}.html`);
  writeFileSync(file, sheet(size, width, NOTE));
  await page.goto('file:///' + file.replace(/\\/g, '/'));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: resolve(OUT, `sheet-${name}${SUFFIX}.png`), fullPage: true });
  await page.close();
}
for (const home of pick('390x844')) {
  const page = await browser.newPage({ viewport: { width: 1300, height: 700 } });
  const file = resolve(OUT, `home-${home[0]}${SUFFIX}.html`);
  writeFileSync(file, homeSheet(home));
  await page.goto('file:///' + file.replace(/\\/g, '/'));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: resolve(OUT, `home-${home[0]}${SUFFIX}.png`), fullPage: true });
  await page.close();
}
await browser.close();
process.exit(0);
