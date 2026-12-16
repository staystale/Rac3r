// di-png.mjs - a tiny raster and PNG writer for the roaming traffic's pictures (no browser).
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

/** A canvas of w x h pixels over a world box, white. */
export function makeCanvas(box, scale) {
  const w = Math.ceil((box.x1 - box.x0) * scale), h = Math.ceil((box.y1 - box.y0) * scale);
  const data = new Uint8Array(w * h * 3).fill(255);
  const toPx = (x, y) => [(x - box.x0) * scale, (y - box.y0) * scale];
  const dot = (px, py, rad, rgb, alpha = 1) => {
    for (let yy = Math.floor(py - rad); yy <= Math.ceil(py + rad); yy++) {
      for (let xx = Math.floor(px - rad); xx <= Math.ceil(px + rad); xx++) {
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        if ((xx - px) ** 2 + (yy - py) ** 2 > rad * rad + 0.25) continue;
        const at = (yy * w + xx) * 3;
        for (let c = 0; c < 3; c++) data[at + c] = Math.round(data[at + c] * (1 - alpha) + rgb[c] * alpha);
      }
    }
  };
  return { w, h, data, scale, toPx, dot,
    line(x0, y0, x1, y1, rad, rgb, alpha = 1) {
      const [ax, ay] = toPx(x0, y0), [bx, by] = toPx(x1, y1);
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= steps; i++) dot(ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps, rad, rgb, alpha);
    },
    point(x, y, rad, rgb, alpha = 1) { const [px, py] = toPx(x, y); dot(px, py, rad, rgb, alpha); },
    save(path) { writeFileSync(path, encodePng(w, h, data)); } };
}

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, body) {
  const out = Buffer.alloc(12 + body.length);
  out.writeUInt32BE(body.length, 0); out.write(type, 4); body.copy(out, 8);
  out.writeUInt32BE(crc(out.subarray(4, 8 + body.length)), 8 + body.length);
  return out;
}
function encodePng(w, h, data) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; Buffer.from(data.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
