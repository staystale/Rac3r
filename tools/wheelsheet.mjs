// wheelsheet.mjs - THE SAMPLE SHEET for one size rule of every tyre lying on its side (not wired
// into the game): today's pictures made by the game's own painters, beside the proposal made with
// the same painter (render/wheelface.ts drawWheelFace) at one real size. Rows: a tyre wall beside
// a car's mounted wheels, one stack, a thrown wheel with a loose tyre, the RIMS menu's picture
// with the fitted tyre's brand colour. Each cell shows the game's zoom at speed (0.6) enlarged
// 2x and the close view (1.0) enlarged 3x, both with hard pixels.
// OUT=<file.png> [DIA_M=0.75] node tools/wheelsheet.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const out = process.env.OUT || 'wheelsheet.png';
const diameter = Number(process.env.DIA_M || 0.75);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 1100 } })).newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(server.url + '/?touch=1&guide=0&menu=0&noaudio=1&tyrebrand=1');
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  await page.evaluate(async (dia) => {
    const wheel = await import('/src/render/wheelface.ts');
    const sprites = await import('/src/render/tyresprite.ts');
    const brandTools = await import('/src/render/tyrebrand.ts');
    const PPM = 17.3, RIM_SHARE = 0.68, SPACING = 0.8;
    const BRAND = '#e0301e', RIM = '#f97316';
    const canvas = (width, height) => {
      const element = document.createElement('canvas');
      element.width = width; element.height = height;
      element.getContext('2d').imageSmoothingEnabled = false;
      return element;
    };
    const sprite = (size, paint) => { const element = canvas(size, size); paint(element.getContext('2d'), size); return element; };
    const make = (key, size, paint) => ({ c: sprite(size, paint), size });
    // today
    const todayStack = (brand) => sprites.tyreSprite(make, 'stack', { brand }).c;
    const todayFlat = (brand) => sprites.tyreSprite(make, 'flat', { brand }).c;
    const hatch = { dia: 0.599, rim: 0.43 };
    const todayWheelGeo = wheel.realWheel(hatch.dia, hatch.rim, PPM);
    const todayWheel = () => sprite(wheel.faceSize(todayWheelGeo), (g, s) => wheel.drawWheelFace(g, s, RIM, 'five', todayWheelGeo, BRAND));
    // proposed: one painter, one size
    const geo = wheel.realWheel(dia, dia * RIM_SHARE, PPM);
    const faceSz = wheel.faceSize(geo);
    const newTyre = (rim, spokes, isStack, brand) => sprite(faceSz, (g, s) => {
      wheel.drawWheelFace(g, s, rim, spokes, geo, brand);
      if (isStack) { g.fillStyle = '#4a4e58'; const mid = (s - 1) / 2; for (let x = -3; x <= 3; x++) g.fillRect(Math.round(mid + x), Math.round(mid - geo.outer + 0.6), 1, 1); }
    });
    const mounted = (g, x, y, lenM, widM) => {
      const long = Math.round(lenM * PPM), wide = Math.round(widM * PPM);
      g.fillStyle = '#16171c'; g.fillRect(x, y, long, wide);
      g.fillStyle = '#3a3d47'; for (let i = 1; i < long; i += 3) g.fillRect(x + i, y, 1, wide);
    };
    // a scene at sprite pixels (zoom 1.0): wall + car wheels, stack, thrown wheel, rims picture
    const scene = (variant) => {
      const isNew = variant === 'new';
      const stack = isNew ? newTyre('#6b6f7a', '', true, BRAND) : todayStack(BRAND);
      const flat = isNew ? newTyre('#6b6f7a', '', false, BRAND) : todayFlat(BRAND);
      const thrown = isNew ? newTyre(RIM, 'five', false, BRAND) : todayWheel();
      const step = (isNew ? SPACING : 1.0) * PPM;
      const base = canvas(300, 130), g = base.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#4f5f3a'; g.fillRect(0, 0, 300, 130);
      g.fillStyle = '#3d3f48'; g.fillRect(0, 62, 300, 68);
      // the wall: two rows of 9 stacks along the grass edge
      for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
        g.drawImage(stack, Math.round(6 + i * step + row * step / 2), Math.round(8 + row * step * 0.9));
      }
      // a car's mounted wheels from above (hatch, 0.6 x 0.225 m), to size it against
      mounted(g, 175, 82, 0.599, 0.225); mounted(g, 175, 82 + Math.round(1.5 * PPM), 0.599, 0.225);
      mounted(g, 175 + Math.round(2.5 * PPM), 82, 0.599, 0.225); mounted(g, 175 + Math.round(2.5 * PPM), 82 + Math.round(1.5 * PPM), 0.599, 0.225);
      // beside them, a loose tyre and a thrown wheel
      g.drawImage(flat, 20, 80); g.drawImage(thrown, 60, 80);
      // a lone stack
      g.drawImage(stack, 112, 82);
      return base;
    };
    const rims = (variant) => {
      const isNew = variant === 'new';
      const g2 = isNew ? geo : todayWheelGeo, size = wheel.faceSize(g2);
      const face = sprite(size, (g, s) => wheel.drawWheelFace(g, s, RIM, 'five', g2, isNew ? BRAND : undefined));
      return face;
    };
    const sheet = document.createElement('div');
    sheet.id = 'sheet';
    sheet.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;background:#17141b;color:#fff;font:13px sans-serif;padding:10px;width:1480px';
    document.body.appendChild(sheet);
    const cell = (title, variant) => {
      const box = document.createElement('div'); box.style.cssText = 'display:inline-block;vertical-align:top;margin:6px;width:700px';
      const label = document.createElement('div'); label.textContent = title; label.style.cssText = 'height:34px'; box.appendChild(label);
      const base = scene(variant);
      const far = canvas(base.width * 0.6, base.height * 0.6); far.getContext('2d').imageSmoothingEnabled = false;
      far.getContext('2d').drawImage(base, 0, 0, far.width, far.height);
      for (const [element, k, note] of [[far, 2.4, 'game zoom 0.6 (shown 2.4x)'], [base, 2.2, 'close, zoom 1.0 (shown 2.2x)']]) {
        const wrap = document.createElement('div'); wrap.textContent = note; box.appendChild(wrap);
        element.style.cssText = `width:${element.width * k}px;height:${element.height * k}px;image-rendering:pixelated;display:block`;
        box.appendChild(element);
      }
      const menu = document.createElement('div'); menu.textContent = 'RIMS menu picture (9x, as the menu shows it)'; box.appendChild(menu);
      const face = rims(variant);
      face.style.cssText = `width:${face.width * 9}px;height:${face.height * 9}px;image-rendering:pixelated;background:#17141b`;
      box.appendChild(face);
      sheet.appendChild(box);
    };
    cell('TODAY: wall / stack 0.95 m (spacing 1.0 m), loose tyre 0.83 m, thrown wheel = the car\'s own 0.60 m', 'old');
    cell('PROPOSED: one size ' + dia + ' m everywhere (wall spacing 0.8 m), thrown wheel + RIMS picture the same, brand arc and rim colour on all', 'new');
  }, diameter);
  await (await page.$('#sheet')).screenshot({ path: out });
  console.log('saved', out);
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
