// treadsheet.mjs - the five treads (render/treadlook.ts) side by side, one row a kind: the same
// car with that tyre MOUNTED (seen from above, the tread strip of each wheel), a tyre lying flat
// (the wall's real size, 0.70 m, with its brand strip), and the car's own wheel lying loose (orange
// rim). Each row at game zoom 0.6 (shown 2.4x) and close, zoom 1.0 (shown 3x), hard pixels.
// OUT=<file.png> node tools/treadsheet.mjs
import { startServer, launchBrowser } from './lib/browser.mjs';

const out = process.env.OUT || 'treadsheet.png';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 1250 } })).newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(server.url + '/?touch=1&guide=0&menu=0&noaudio=1&realtyres=1&tyrebrand=1');
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  await page.evaluate(async () => {
    const tread = await import('/src/render/treadlook.ts');
    const wheel = await import('/src/render/wheelface.ts');
    const PPM = 17.3, BRAND = '#e0301e', RIM = '#f97316';
    const KINDS = [['slick', 'slick / semi-slick: smooth'], ['road', 'road: fine tread'],
      ['wet', 'wet: clear grooves'], ['mud', 'mud / off-road: big blocks'],
      ['snow', 'snow / studded / ice: blocks and studs']];
    const canvas = (width, height) => {
      const element = document.createElement('canvas');
      element.width = width; element.height = height;
      element.getContext('2d').imageSmoothingEnabled = false;
      return element;
    };
    const hatch = { dia: 0.599, wid: 0.225, rim: 0.43 }, lying = wheel.realWheel(0.7, 0.476, PPM);
    const carWheel = wheel.realWheel(hatch.dia, hatch.rim, PPM);
    const row = (kind) => {
      const base = canvas(210, 70), g = base.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#3d3f48'; g.fillRect(0, 0, 210, 70);
      // the car from above: a body and four wheels (a 4.0 m hatch)
      g.fillStyle = '#c8302c'; g.fillRect(8, 15, Math.round(4 * PPM) - 8, Math.round(1.7 * PPM) - 8 + 8);
      const len = Math.round(hatch.dia * PPM), wid = Math.max(2, Math.round(hatch.wid * PPM));
      for (const [ax, ay] of [[0.9, -0.0], [0.9, 1.55], [3.0, 0.0], [3.0, 1.55]]) {
        g.drawImage(tread.treadStrip(kind, len, wid), 8 + Math.round(ax * PPM) - 3, 12 + Math.round(ay * PPM));
      }
      const face = canvas(wheel.faceSize(lying), wheel.faceSize(lying));
      wheel.drawWheelFace(face.getContext('2d'), face.width, '#6b6f7a', '', lying, BRAND, kind);
      g.drawImage(face, 100, 20);
      const thrown = canvas(wheel.faceSize(carWheel), wheel.faceSize(carWheel));
      wheel.drawWheelFace(thrown.getContext('2d'), thrown.width, RIM, 'five', carWheel, BRAND, kind);
      g.drawImage(thrown, 150, 22);
      return base;
    };
    const sheet = document.createElement('div');
    sheet.id = 'sheet';
    sheet.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;background:#17141b;color:#fff;font:13px sans-serif;padding:10px;width:1480px';
    document.body.appendChild(sheet);
    for (const [kind, label] of KINDS) {
      const line = document.createElement('div');
      line.style.cssText = 'display:flex;align-items:center;gap:18px;margin:4px 0';
      const text = document.createElement('div'); text.style.cssText = 'width:200px'; text.textContent = label; line.appendChild(text);
      const base = row(kind);
      const far = canvas(Math.round(base.width * 0.6), Math.round(base.height * 0.6));
      far.getContext('2d').imageSmoothingEnabled = false;
      far.getContext('2d').drawImage(base, 0, 0, far.width, far.height);
      for (const [element, k] of [[far, 4], [base, 3.2]]) {
        element.style.cssText = `width:${element.width * k}px;height:${element.height * k}px;image-rendering:pixelated`;
        line.appendChild(element);
      }
      sheet.appendChild(line);
    }
  });
  await (await page.$('#sheet')).screenshot({ path: out });
  console.log('saved', out);
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
