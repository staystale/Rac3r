// fj-pic.mjs - draws an FJTRAIL line (fj-gates.mjs, TRAIL=g0,g1) as an overhead picture: the gates as
// orange bars, each car's trail a line, the route running left to right, 844x390 by default. Node only.
//   node tools/scratch/fj-pic.mjs trails.txt out.png [width height] [lineIndex]
import fs from 'node:fs';
import zlib from 'node:zlib';
const [file, out, width = 844, height = 390, which = 0] = process.argv.slice(2);
const lines = fs.readFileSync(file, 'utf8').split('\n').filter((text) => text.startsWith('FJTRAIL '));
const data = JSON.parse(lines[+which].slice(8));
const W = +width, H = +height, pix = Buffer.alloc(W * H * 3, 236);
const frame = process.env.FRAME_FROM ? JSON.parse(fs.readFileSync(process.env.FRAME_FROM, "utf8").split("\n").filter((text) => text.startsWith("FJTRAIL "))[+(process.env.FRAME_INDEX || 0)].slice(8)) : data;
const pts = frame.trails.flatMap((trail) => { const list = []; for (let i = 0; i < trail.length; i += 2) list.push([trail[i], trail[i + 1]]); return list; });
// rotate by the mean direction of the first gate heading so the route runs along x
const mx = pts.reduce((sum, p) => sum + p[0], 0) / pts.length, my = pts.reduce((sum, p) => sum + p[1], 0) / pts.length;
let sxx = 0, syy = 0, sxy = 0;
for (const p of pts) { sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; sxy += (p[0] - mx) * (p[1] - my); }
const head = 0.5 * Math.atan2(2 * sxy, sxx - syy), cos = Math.cos(-head), sin = Math.sin(-head);
const rot = ([x, y]) => [x * cos - y * sin, x * sin + y * cos];
const all = pts.map(rot);
const minX = Math.min(...all.map((p) => p[0])), maxX = Math.max(...all.map((p) => p[0]));
const minY = Math.min(...all.map((p) => p[1])), maxY = Math.max(...all.map((p) => p[1]));
const scale = Math.min((W - 20) / (maxX - minX || 1), (H - 20) / (maxY - minY || 1));
const mapPt = (point) => { const [x, y] = rot(point); return [10 + (x - minX) * scale, 10 + (y - minY) * scale]; };
const put = (x, y, rgb) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const at = (y * W + x) * 3; pix[at] = rgb[0]; pix[at + 1] = rgb[1]; pix[at + 2] = rgb[2]; };
const line = (a, b, rgb) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1; for (let i = 0; i <= n; i++) put(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, rgb); };
const tint = { s: [238, 214, 150], m: [150, 120, 90], g: [200, 196, 190], w: [250, 250, 250], r: [190, 215, 170], b: [170, 190, 140], d: [226, 220, 210] };
if (data.ground) {
  const { x0, y0, step, rows } = data.ground;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const rx = (px - 10) / scale + minX, ry = (py - 10) / scale + minY;
    const wx = rx * cos + ry * sin, wy = -rx * sin + ry * cos;
    const row = rows[Math.floor((wy - y0) / step)], code = row && row[Math.floor((wx - x0) / step)];
    if (tint[code]) put(px, py, tint[code]);
  }
  for (const [sx, sy, sr] of data.solids || []) { const [cx, cy] = mapPt([sx, sy]); for (let a = 0; a < 16; a++) put(cx + Math.cos(a / 16 * 6.283) * Math.max(1, sr * scale), cy + Math.sin(a / 16 * 6.283) * Math.max(1, sr * scale), [90, 90, 90]); }
}
for (const [x, y, heading, half] of data.gateXY) {
  const nx = -Math.sin(heading) * half, ny = Math.cos(heading) * half;
  const a = mapPt([x - nx, y - ny]), b = mapPt([x + nx, y + ny]);
  if (Math.min(a[0], b[0]) < -5 || Math.max(a[0], b[0]) > W + 5) continue;
  line(a, b, [224, 112, 28]);
}
for (const [bx, by, br, bk, bh] of data.bumps || []) { const [cx, cy] = mapPt([bx, by]); const col = bk === 1 ? [40, 40, 200] : bk === 2 ? [200, 40, 40] : [200, 0, 200]; if (bh < 0.6) continue; for (let a = 0; a < 40; a++) put(cx + Math.cos(a / 40 * 6.283) * br * scale, cy + Math.sin(a / 40 * 6.283) * br * scale, col); }
for (const [mx, my] of data.marks || []) { const [cx, cy] = mapPt([mx, my]); for (let d = -3; d <= 3; d++) { put(cx + d, cy + d, [0, 0, 0]); put(cx + d, cy - d, [0, 0, 0]); } }
const palette = [[200, 30, 30], [30, 90, 200], [20, 140, 60], [150, 40, 170], [0, 150, 160], [200, 120, 0], [90, 90, 90], [220, 40, 120], [60, 60, 200], [120, 160, 0], [0, 0, 0], [160, 80, 40], [0, 110, 110], [200, 60, 200], [100, 100, 255]];
data.trails.forEach((trail, car) => { for (let i = 2; i < trail.length; i += 2) if (Math.hypot(trail[i] - trail[i - 2], trail[i + 1] - trail[i - 1]) < 25) line(mapPt([trail[i - 2], trail[i - 1]]), mapPt([trail[i], trail[i + 1]]), palette[car % palette.length]); });
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; pix.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const byte of buf) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, body) => { const len = Buffer.alloc(4); len.writeUInt32BE(body.length); const typed = Buffer.concat([Buffer.from(type), body]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(typed)); return Buffer.concat([len, typed, sum]); };
const head2 = Buffer.alloc(13); head2.writeUInt32BE(W, 0); head2.writeUInt32BE(H, 4); head2[8] = 8; head2[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head2), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
