// tyrelittersheet.mjs - every single tyre and tyre-on-rim the game lays about, as it is drawn
// without ?realtyres and with it (two pages): a wall tyre and a stack, a loose tyre on its rim, a
// bare tyre and a bare stack (the highway's and Dakar's litter), a tyre rolling, and a wheel
// thrown off a hatch (orange rim). Each at close zoom (shown 4x) beside a 1 m ruler. Contact radii
// are printed under it: node tools/tyresizes.mjs lists what the sim uses.
// OUT=<file.png> node tools/tyrelittersheet.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const out = process.env.OUT || 'tyrelittersheet.png';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });

/** One page's row of sprites, as a PNG data URL. */
async function row(query) {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(server.url + '/?touch=1&guide=0&menu=0&noaudio=1&tyrebrand=1' + query);
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  return page.evaluate(async () => {
    const sprites = await import('/src/render/tyresprite.ts');
    const wheel = await import('/src/render/wheelface.ts');
    const PPM = 17.3, BRAND = '#e0301e';
    const make = (key, size, paint) => {
      const element = document.createElement('canvas');
      element.width = element.height = size;
      paint(element.getContext('2d'), size);
      return { c: element, size };
    };
    const hatch = wheel.realWheel(0.599, 0.43, PPM);
    const thrown = document.createElement('canvas');
    thrown.width = thrown.height = wheel.faceSize(hatch);
    wheel.drawWheelFace(thrown.getContext('2d'), thrown.width, '#f97316', 'five', hatch, BRAND);
    const things = [
      ['wall stack', sprites.tyreSprite(make, 'stack', { brand: BRAND }).c],
      ['tyre on rim', sprites.tyreSprite(make, 'flat', { brand: BRAND }).c],
      ['bare tyre', sprites.tyreSprite(make, 'flat', { bare: true }).c],
      ['bare stack', sprites.tyreSprite(make, 'stack', { bare: true }).c],
      ['rolling', sprites.tyreSprite(make, 'roll', {}).c],
      ['thrown wheel', thrown]];
    const sheet = document.createElement('canvas');
    sheet.width = 6 * 24 + 4; sheet.height = 40;
    const g = sheet.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#3d3f48'; g.fillRect(0, 0, sheet.width, sheet.height);
    things.forEach(([, canvas], index) => {
      g.drawImage(canvas, 4 + index * 24 + Math.round((20 - canvas.width) / 2), 6 + Math.round((20 - canvas.height) / 2));
    });
    // a 1 m ruler
    g.fillStyle = '#fff'; g.fillRect(4, 34, Math.round(PPM), 1);
    return { url: sheet.toDataURL(), names: things.map(([name]) => name) };
  });
}

try {
  const off = await row(''), on = await row('&realtyres=1');
  const page = await (await browser.newContext({ viewport: { width: 1250, height: 330 } })).newPage();
  const html = [['TODAY', off], ['?realtyres', on]].map(([title, one]) => `<div style="margin:6px">`
    + `<div>${title}: ${one.names.join(' | ')}</div>`
    + `<img src="${one.url}" style="width:${148 * 4.2}px;image-rendering:pixelated"></div>`).join('');
  await page.setContent(`<body style="margin:0;background:#17141b;color:#fff;font:13px sans-serif">${html}</body>`);
  fs.writeFileSync(out, await page.screenshot());
  console.log('saved', out);
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
