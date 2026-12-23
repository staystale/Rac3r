// render/stickerparts.ts - A STICKER ON A PART THAT HAS COME OFF (render/carparts.ts): the DOORS
// sticker on a door lying flat. (The bonnet and boot are cut from the stickered sprite, so their
// stickers come with them.) Pure picture work, no spots to find.
import { sponsorImage } from '../sponsors.ts';
import { shrunkSticker } from './stickershrink.ts';
import { stickersInLooks } from '../stickers.ts';

/**
 * Lays the car's door sticker on a flat door's panel, shrunk to fit, never enlarged.
 * @param ctx the door's canvas
 * @param looks the car's looks (they hold its stickers)
 * @param panel the door's panel: its left and top px, width and height
 * @param side 0 the left door, 1 the right (its own side's sticker)
 */
export function paintDoorPart(ctx: CanvasRenderingContext2D, looks: string | undefined,
  panel: [number, number, number, number], side: number): void {
  const [left, top, panelWide, panelHigh] = panel;
  const brandId = stickersInLooks(looks)[side ? 'doorR' : 'doorL'], image = brandId
    ? sponsorImage(brandId, 'sticker') : null;
  if (!image) return;
  const fit = Math.min(1, panelWide / image.naturalWidth, panelHigh / image.naturalHeight);
  const wide = Math.round(image.naturalWidth * fit), high = Math.round(image.naturalHeight * fit);
  if (wide < 2 || high < 2) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(shrunkSticker(image, wide, high), Math.round(left + (panelWide - wide) / 2),
    Math.round(top + (panelHigh - high) / 2), wide, high);
  ctx.restore();
}
