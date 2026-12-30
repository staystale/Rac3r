// n61-flypics.mjs - THE PICTURES OF A FLIGHT READ (n61-flyrec.mjs SHOTS=1): each picture is laid on
// the one before by the shift and scale that fit best (the camera's motion taken out), then the
// share of the screen whose colour changed is counted; and ten pictures go on one contact sheet.
// node tools/scratch/n61-flypics.mjs dir [part of the name]
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { decodePng, encodePng } from '../lib/png.mjs';

// px of a block, the colour step (of 255) that counts as changed, the share of blocks that is a
// change of the whole screen
const BLOCK = 8, STEP = 14, WHOLE = 0.5, SHEET = 10, SHRINK = 2;
const [dir, part = ''] = process.argv.slice(2);

/** @returns the picture as block means {wide, high, rgb} */
function blocksOf(picture) {
  const { width, height, rgba } = picture, wide = Math.floor(width / BLOCK);
  const high = Math.floor(height / BLOCK), rgb = new Float32Array(wide * high * 3);
  for (let row = 0; row < high * BLOCK; row++) {
    for (let col = 0; col < wide * BLOCK; col++) {
      const from = (row * width + col) * 4;
      const to = (Math.floor(row / BLOCK) * wide + Math.floor(col / BLOCK)) * 3;
      for (let hue = 0; hue < 3; hue++) rgb[to + hue] += rgba[from + hue] / BLOCK / BLOCK;
    }
  }
  return { wide, high, rgb };
}

/** @returns the colour steps of one laid on two: scale about the middle, then a shift in blocks */
function stepsOf(one, two, scale, moveX, moveY) {
  const steps = [], { wide, high } = one;
  for (let row = 0; row < high; row++) {
    const oldY = Math.round((row - high / 2) / scale + high / 2 - moveY);
    if (oldY < 0 || oldY >= high) continue;
    for (let col = 0; col < wide; col++) {
      const oldX = Math.round((col - wide / 2) / scale + wide / 2 - moveX);
      if (oldX < 0 || oldX >= wide) continue;
      const from = (oldY * wide + oldX) * 3, to = (row * wide + col) * 3;
      steps.push((Math.abs(one.rgb[from] - two.rgb[to]) + Math.abs(one.rgb[from + 1]
        - two.rgb[to + 1]) + Math.abs(one.rgb[from + 2] - two.rgb[to + 2])) / 3);
    }
  }
  return steps;
}

/** @returns the best fit of one on two {changed, mean, moveY, scale} */
function fit(one, two, scales) {
  let best = null;
  for (const scale of scales) {
    for (let moveY = -30; moveY <= 30; moveY++) {
      for (let moveX = -2; moveX <= 2; moveX++) {
        const steps = stepsOf(one, two, scale, moveX, moveY);
        if (steps.length < one.wide * one.high * 0.4) continue;
        const mean = steps.reduce((sum, value) => sum + value, 0) / steps.length;
        if (!best || mean < best.mean)
          best = { mean, moveY, scale, changed: steps.filter((value) => value > STEP).length
            / steps.length };
      }
    }
  }
  return best;
}

/** Ten pictures of a flight side by side, two rows. */
function contactSheet(pictures, path) {
  const wide = Math.floor(pictures[0].width / SHRINK), high = Math.floor(pictures[0].height / SHRINK);
  const across = SHEET / 2, rgba = new Uint8Array(wide * across * high * 2 * 4).fill(255);
  pictures.forEach((picture, index) => {
    const atX = (index % across) * wide, atY = Math.floor(index / across) * high;
    for (let row = 0; row < high; row++) {
      for (let col = 0; col < wide; col++) {
        const from = (row * SHRINK * picture.width + col * SHRINK) * 4;
        const to = ((atY + row) * wide * across + atX + col) * 4;
        for (let hue = 0; hue < 3; hue++) rgba[to + hue] = picture.rgba[from + hue];
      }
    }
  });
  writeFileSync(path, encodePng(wide * across, high * 2, rgba));
}

for (const tag of readdirSync(dir)) {
  const list = `${dir}/${tag}/shots.json`;
  if (!tag.includes(part) || !existsSync(list)) continue;
  const shots = JSON.parse(readFileSync(list, 'utf8'));
  const load = (shot) => decodePng(readFileSync(`${dir}/${tag}/${shot.name}.png`));
  const rows = [];
  let before = null;
  for (const shot of shots) {
    const now = blocksOf(load(shot));
    if (before) {
      const zooms = shot.after.zoom / before.shot.after.zoom || 1;
      const found = fit(before.blocks, now, [...new Set([1, zooms, Math.sqrt(zooms)])]);
      if (found) rows.push({ ...found, name: shot.name, phase: shot.after.phase });
    }
    before = { blocks: now, shot };
  }
  const worst = [...rows].sort((one, two) => two.changed - one.changed).slice(0, 5);
  console.log(`${tag}: ${rows.length} pairs, whole-screen changes ${
    rows.filter((row) => row.changed > WHOLE).length}, worst: ${worst.map((row) => `${row.name} ${
    row.phase} ${Math.round(row.changed * 100)}%`).join(', ')}`);
  console.log('  ' + rows.map((row) => Math.round(row.changed * 100)).join(' '));
  contactSheet(Array.from({ length: SHEET }, (_, index) => load(shots[Math.round(index
    * (shots.length - 1) / (SHEET - 1))])), `${dir}/${tag}-sheet.png`);
}
