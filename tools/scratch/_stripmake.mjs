// _stripmake.mjs - joins f0..f7.png of a dir into one strip (4 columns wide for 390x844, else 2).
// node tools/scratch/_stripmake.mjs <dir> <out.png> <width> <height>
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [dir, out, width, height] = [process.argv[2], process.argv[3], Number(process.argv[4]), Number(process.argv[5])];
const cols = width > height ? 2 : 4, rows = 8 / cols;
const shots = Array.from({ length: 8 }, (_, i) => readFileSync(`${dir}/f${i}.png`).toString('base64'));
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: width * cols, height: height * rows } });
  await page.setContent(`<body style="margin:0"><canvas id="c" width="${width * cols}" height="${height * rows}"></canvas></body>`);
  await page.evaluate(async ([list, w, h, c]) => {
    const g = document.getElementById('c').getContext('2d');
    for (const [i, data] of list.entries()) {
      const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
      g.drawImage(img, (i % c) * w, Math.floor(i / c) * h);
    }
  }, [shots, width, height, cols]);
  await page.screenshot({ path: out });
} finally { await browser.close(); }
