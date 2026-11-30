// _upgradeicons.mjs - the UPGRADES panels' stat icons, cut from the owner's upgrades mockup
// (Desktop/G/owner-art/upgrades/mockup-upgrades.png, 1536x2730, not in the repo): each region
// keyed on its panel's dark ground (the corners' mean), the glow kept as a fade, cropped to what
// is left and sized to SIZE px like the pit icons (_piticons.mjs). Writes assets/upgrades/<stat>.png.
// node tools/scratch/_upgradeicons.mjs [mockup png]
import fs from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';
const from = process.argv[2] || 'C:/Users/Admin/Desktop/G/owner-art/upgrades/mockup-upgrades.png';
const SIZE = 96;
// each icon's box in the mockup's own pixels [x, y, w, h]
const BOXES = {
  engine: [140, 690, 335, 290], drivetrain: [165, 1090, 290, 290],
  suspension: [165, 1490, 295, 300], body: [145, 1955, 335, 165],
};
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  const data = 'data:image/png;base64,' + fs.readFileSync(from).toString('base64');
  for (const [name, box] of Object.entries(BOXES)) {
    const png = await page.evaluate(async ([src, size, rect]) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const work = document.createElement('canvas');
      work.width = rect[2]; work.height = rect[3];
      const ctx = work.getContext('2d');
      ctx.drawImage(img, rect[0], rect[1], rect[2], rect[3], 0, 0, rect[2], rect[3]);
      const pix = ctx.getImageData(0, 0, work.width, work.height), d = pix.data;
      const at = (x, y) => (y * work.width + x) * 4;
      const corners = [at(2, 2), at(work.width - 3, 2), at(2, work.height - 3),
        at(work.width - 3, work.height - 3)];
      const ground = [0, 1, 2].map((c) => corners.reduce((all, i) => all + d[i + c], 0) / 4);
      let x0 = work.width, y0 = work.height, x1 = 0, y1 = 0;
      for (let y = 0; y < work.height; y++) for (let x = 0; x < work.width; x++) {
        const i = at(x, y);
        const far = Math.hypot(d[i] - ground[0], d[i + 1] - ground[1], d[i + 2] - ground[2]);
        const alpha = Math.max(0, Math.min(1, (far - 14) / 60));
        d[i + 3] = Math.round(alpha * 255);
        if (alpha > 0.05) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      }
      ctx.putImageData(pix, 0, 0);
      const side = Math.max(x1 - x0, y1 - y0) + 1;
      const out = document.createElement('canvas');
      out.width = out.height = size;
      const octx = out.getContext('2d');
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(work, x0 - (side - (x1 - x0 + 1)) / 2, y0 - (side - (y1 - y0 + 1)) / 2,
        side, side, 0, 0, size, size);
      return out.toDataURL('image/png');
    }, [data, SIZE, box]);
    fs.mkdirSync('assets/upgrades', { recursive: true });
    fs.writeFileSync(`assets/upgrades/${name}.png`, Buffer.from(png.split(',')[1], 'base64'));
    console.log(`assets/upgrades/${name}.png`);
  }
} finally { await browser.close(); }
