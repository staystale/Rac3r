// tools/sponsorart/rotatecheck.mjs - MEASURES how a board picture should be drawn when the board
// is turned (a board beside a bend): the picture rotated onto a pixel grid is compared with an ideal
// anti-aliased rotation (16 samples a pixel). Three ways: NEAREST (today's: crisp, but pixels drop
// and double along the turn), SMOOTH (bilinear from the 1x picture), SMOOTH2X (bilinear from a 2x
// picture, then the same). Reports the RMS error, and the share of pixels more than 48 levels off.
//   node tools/sponsorart/rotatecheck.mjs [brand ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng } from '../lib/png.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ANGLES = [0.15, 0.4, 0.78, 1.01, 1.4];
const SCALES = [0.9, 1, 1.15];
const SAMPLES = 4;

/** Reads a brand's board picture as { width, height, rgba }. */
function loadBoard(brand) {
  return decodePng(fs.readFileSync(path.join(ROOT, 'assets', 'sponsors', brand + '-board.png')));
}

/** The 2x picture: every pixel as a 2 x 2 block (the stand-in for art drawn at 2x). */
function doubled(image) {
  const out = { width: image.width * 2, height: image.height * 2,
    rgba: Buffer.alloc(image.width * image.height * 16) };
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      image.rgba.copy(out.rgba, (y * out.width + x) * 4,
        ((y >> 1) * image.width + (x >> 1)) * 4, ((y >> 1) * image.width + (x >> 1)) * 4 + 4);
    }
  }
  return out;
}

/** The pixel at a source point, nearest; transparent off the picture. */
function nearest(image, u, v) {
  const x = Math.floor(u), y = Math.floor(v);
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return [0, 0, 0, 0];
  const at = (y * image.width + x) * 4;
  return [image.rgba[at], image.rgba[at + 1], image.rgba[at + 2], image.rgba[at + 3]];
}

/** The pixel at a source point, bilinear. */
function bilinear(image, u, v) {
  const x0 = Math.floor(u - 0.5), y0 = Math.floor(v - 0.5), fx = u - 0.5 - x0, fy = v - 0.5 - y0;
  const out = [0, 0, 0, 0];
  for (const [dx, dy, weight] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)],
    [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const sample = nearest(image, x0 + dx + 0.5, y0 + dy + 0.5);
    for (let c = 0; c < 4; c++) out[c] += sample[c] * weight;
  }
  return out;
}

/** Where output pixel (x, y) lands in the picture: rotated by angle about its middle, scaled. */
function sourcePoint(image, x, y, angle, scale, outSize) {
  const dx = (x - outSize.width / 2) / scale, dy = (y - outSize.height / 2) / scale;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return [image.width / 2 + dx * cos + dy * sin, image.height / 2 - dx * sin + dy * cos];
}

/** Renders the picture with a sampler; `inner` samples a pixel from sub-sample offsets. */
function render(image, angle, scale, outSize, sampler, perPixel) {
  const out = new Float32Array(outSize.width * outSize.height * 4);
  for (let y = 0; y < outSize.height; y++) {
    for (let x = 0; x < outSize.width; x++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < perPixel; sy++) {
        for (let sx = 0; sx < perPixel; sx++) {
          const [u, v] = sourcePoint(image, x + (sx + 0.5) / perPixel, y + (sy + 0.5) / perPixel,
            angle, scale, outSize);
          const sample = sampler(image, u, v);
          for (let c = 0; c < 4; c++) sum[c] += sample[c];
        }
      }
      for (let c = 0; c < 4; c++) out[(y * outSize.width + x) * 4 + c] = sum[c] / (perPixel * perPixel);
    }
  }
  return out;
}

/** RMS error over RGB (alpha-weighted against a mid grey ground) and the share over 48 off. */
function compare(test, ideal) {
  let squares = 0, off = 0;
  const count = test.length / 4;
  for (let i = 0; i < count; i++) {
    let error = 0;
    for (let c = 0; c < 3; c++) {
      const a = test[i * 4 + c] * test[i * 4 + 3] / 255 + 60 * (1 - test[i * 4 + 3] / 255);
      const b = ideal[i * 4 + c] * ideal[i * 4 + 3] / 255 + 60 * (1 - ideal[i * 4 + 3] / 255);
      error += (a - b) ** 2;
    }
    squares += error / 3;
    if (Math.sqrt(error / 3) > 48) off++;
  }
  return { rms: Math.sqrt(squares / count), off: off / count };
}

const brands = process.argv.slice(2).length ? process.argv.slice(2) : ['ron', 'fjord'];
const totals = { nearest: [], smooth: [], smooth2x: [] };
for (const brand of brands) {
  const image = loadBoard(brand), twice = doubled(image);
  for (const scale of SCALES) {
    for (const angle of ANGLES) {
      const size = { width: Math.ceil(image.width * scale * 0.55), height: Math.ceil(image.width * scale * 0.55) };
      const ideal = render(image, angle, scale, size, nearest, SAMPLES);
      const rows = {
        nearest: compare(render(image, angle, scale, size, nearest, 1), ideal),
        smooth: compare(render(image, angle, scale, size, bilinear, 1), ideal),
        smooth2x: compare(render({ ...twice }, angle, scale / 2, size,
          (img, u, v) => bilinear(img, u, v), 1), ideal),
      };
      for (const key of Object.keys(rows)) totals[key].push(rows[key]);
    }
  }
}
for (const key of Object.keys(totals)) {
  const rms = totals[key].reduce((sum, row) => sum + row.rms, 0) / totals[key].length;
  const off = totals[key].reduce((sum, row) => sum + row.off, 0) / totals[key].length;
  console.log(`${key.padEnd(9)} rms ${rms.toFixed(1)}  pixels >48 off: ${(off * 100).toFixed(2)} %`);
}
