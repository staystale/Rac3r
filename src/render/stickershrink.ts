// render/stickershrink.ts - A STICKER SHRUNK WITHOUT GOING SOFT: each target pixel takes the colour
// most of its source block has (clear if most of the block is clear), so a sticker drawn small on
// a pod, a door or a bonnet keeps hard pixels like the rest of the art. Kept per size.

import { trackCanvas } from '../core/memorybudget.ts';

const SHRUNK = new Map<string, HTMLCanvasElement>();

/**
 * The most common colour among the opaque pixels of a block, or null when most are clear.
 * @param data the source pixels
 * @param block its left, top, right and bottom px and the source width
 * @returns the colour as 0xAARRGGBB-less RGB packed, or -1 for clear
 */
function dominant(data: Uint8ClampedArray, block: { left: number; top: number; right: number;
  bottom: number; width: number }): number {
  const counts = new Map<number, number>();
  let clear = 0, total = 0;
  for (let row = block.top; row < block.bottom; row++) {
    for (let col = block.left; col < block.right; col++) {
      const pixel = (row * block.width + col) * 4;
      total++;
      if (data[pixel + 3] < 128) {
        clear++;
        continue;
      }
      const rgb = (data[pixel] << 16) | (data[pixel + 1] << 8) | data[pixel + 2];
      counts.set(rgb, (counts.get(rgb) ?? 0) + 1);
    }
  }
  if (clear * 2 > total || !counts.size) return -1;
  return [...counts.entries()].sort((first, second) => second[1] - first[1])[0][0];
}

/**
 * A sticker's picture at a smaller size, hard-edged.
 * @param image the sticker
 * @param wide the size to draw it at, px
 * @param high the size to draw it at, px
 * @returns the picture (the sticker itself when it is not being made smaller)
 */
export function shrunkSticker(image: HTMLImageElement, wide: number, high: number):
  HTMLImageElement | HTMLCanvasElement {
  if (wide >= image.naturalWidth && high >= image.naturalHeight) return image;
  const key = image.src + '|' + wide + 'x' + high;
  const kept = SHRUNK.get(key);
  if (kept) return kept;
  const source = document.createElement('canvas');
  source.width = image.naturalWidth;
  source.height = image.naturalHeight;
  const sourceCtx = source.getContext('2d', { willReadFrequently: true })!;
  sourceCtx.drawImage(image, 0, 0);
  const data = sourceCtx.getImageData(0, 0, source.width, source.height).data;
  const out = trackCanvas(document.createElement('canvas'));
  out.width = wide;
  out.height = high;
  const outCtx = out.getContext('2d')!;
  for (let row = 0; row < high; row++) {
    for (let col = 0; col < wide; col++) {
      const rgb = dominant(data, { left: Math.floor(col * source.width / wide),
        top: Math.floor(row * source.height / high),
        right: Math.max(Math.floor(col * source.width / wide) + 1,
          Math.floor((col + 1) * source.width / wide)),
        bottom: Math.max(Math.floor(row * source.height / high) + 1,
          Math.floor((row + 1) * source.height / high)), width: source.width });
      if (rgb < 0) continue;
      outCtx.fillStyle = '#' + rgb.toString(16).padStart(6, '0');
      outCtx.fillRect(col, row, 1, 1);
    }
  }
  SHRUNK.set(key, out);
  return out;
}
