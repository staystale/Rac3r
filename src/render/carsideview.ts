// render/carsideview.ts - A CAR SEEN FROM ITS SIDE for the garage's preview (the sticker editor and
// the paint shop): the side picture the rolled car uses (render/carprofile.ts paintSideProfile:
// roof line, glass, wheels, paint, rims, the colours of the car's own top sprite on that side),
// the right flank with the nose to the right, the left flank turned round, and the DOORS sticker on
// the door panel. The top view is the car's own sprite (render/cars.ts pixelCarWithWheels).
import { SPRITE_PPM } from './shared.ts';
import { tyreBox } from './cars.ts';
import { heightsPx, paintSideProfile, profileOf } from './carprofile.ts';
import type { ProfilePicture } from './carprofile.ts';
import { accentsOf, lostSpans } from './rollbody.ts';
import type { LostSpan } from './rollbody.ts';
import { paintOpenings } from './sideopenings.ts';
import { carveSide } from './cardamage.ts';
import { sponsorImage } from '../sponsors.ts';
import { shrunkSticker } from './stickershrink.ts';
import { stickersInLooks } from '../stickers.ts';
import type { CarSprite, RenderCar, RenderCarSpec } from './types.ts';

/** The flank a side view shows. */
export type Flank = 'left' | 'right';

// px of the side picture's margin (carprofile.ts pictureOf), and the door's inset
const MARGIN_PX = 2;
/** A side picture's size without its margin, and whether it is turned round (the left flank). */
interface PictureSize { length: number; height: number; turned?: boolean }

/**
 * The panel a side picture's door (an open car's sidepod) sticker lies on: its left and width
 * along, its top and height down, px (without the margin); a car's door is between the glass's
 * ends from the waist to the sill, a pod between the wheels from the sill to the pod's top.
 * @param spec the car as drawn
 * @param size the picture: its length and height
 * @returns the panel
 */
function doorPanel(spec: RenderCarSpec, size: { length: number; height: number }):
  { left: number; wide: number; top: number; high: number } {
  const profile = profileOf(spec), scale = (spec.len * SPRITE_PPM) / profile.len;
  const sill = Math.max(1, (spec.rideH ?? 0.13) * scale);
  if (profile.open) {
    const rear = size.length / 2 - spec.lr * SPRITE_PPM + tyreBox(spec, true).len / 2 + 1;
    const front = size.length / 2 + spec.lf * SPRITE_PPM - tyreBox(spec, false).len / 2 - 1;
    const lowest = Math.min(...Array.from(heightsPx(spec)).slice(Math.round(rear),
      Math.round(front)));
    return { left: rear, wide: front - rear, top: size.height - lowest + 1,
      high: lowest - sill - 2 };
  }
  const glass = profile.glass ?? [0.3, 0.6], waist = (profile.waist ?? 0.9) * scale;
  return { left: glass[0] * size.length, wide: (glass[1] - glass[0]) * size.length,
    top: size.height - waist + 1, high: waist - sill - 2 };
}

/**
 * The DOORS sticker on a side picture's door panel: between the glass's ends along, and from the
 * waist down to the sill, shrunk to fit, never enlarged.
 * @param ctx the picture's canvas
 * @param spec the car as drawn (its looks hold the stickers)
 * @param size the picture: its length and height without the margin
 * @param flank the flank (its own door's sticker)
 */
function paintDoor(ctx: CanvasRenderingContext2D, spec: RenderCarSpec,
  size: PictureSize, flank: Flank): void {
  const brandId = stickersInLooks(spec.looks)[flank === 'left' ? 'doorL' : 'doorR'], image = brandId
    ? sponsorImage(brandId, 'sticker') : null;
  if (!image) return;
  const { left, wide, top, high } = doorPanel(spec, size);
  const fit = Math.min(1, wide / image.naturalWidth, high / image.naturalHeight);
  const drawW = Math.round(image.naturalWidth * fit), drawH = Math.round(image.naturalHeight * fit);
  if (drawW < 2 || drawH < 2) return;
  const x = left + (wide - drawW) / 2;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // (a picture turned round has its place mirrored, the sticker itself never is)
  const atX = size.turned ? size.length + 2 * MARGIN_PX - (MARGIN_PX + x + drawW) : MARGIN_PX + x;
  ctx.drawImage(shrunkSticker(image, drawW, drawH), Math.round(atX),
    Math.round(MARGIN_PX + top + (high - drawH) / 2), drawW, drawH);
  ctx.restore();
}

/**
 * Puts the wheels back over the picture: a sticker partly behind a wheel is hidden by it (the
 * wheels stand out past the body, a tractor's most).
 * @param ctx the picture's canvas, with the stickers on
 * @param original the picture as the profile painted it, wheels included
 * @param spec the car as drawn
 * @param size the picture: its length and height without the margin
 */
function wheelsOver(ctx: CanvasRenderingContext2D, original: HTMLCanvasElement,
  spec: RenderCarSpec, size: PictureSize): void {
  for (const [axle, rear] of [[spec.lf, false], [-spec.lr, true]] as [number, boolean][]) {
    const dia = tyreBox(spec, rear).len;
    ctx.save();
    ctx.beginPath();
    const centre = size.length / 2 + axle * SPRITE_PPM;
    ctx.arc(size.turned ? size.length + MARGIN_PX - centre : MARGIN_PX + centre,
      MARGIN_PX + size.height - dia / 2, dia / 2 + 0.6, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(original, 0, 0);
    ctx.restore();
  }
}

/**
 * Puts the openings back over the picture: a sticker went with the door it was on.
 * @param ctx the picture's canvas, with the stickers on
 * @param original the picture as it was without them
 * @param size the picture: its length and height without the margin
 * @param spans the openings (render/rollbody.ts lostSpans)
 */
function openingsOver(ctx: CanvasRenderingContext2D, original: HTMLCanvasElement,
  size: PictureSize, spans: LostSpan[]): void {
  for (const { span } of spans) {
    const [from, upto, , high] = span.map(Math.round), wide = upto - from;
    const left = MARGIN_PX + (size.turned ? size.length - upto : from);
    const top = MARGIN_PX + size.height - high;
    ctx.clearRect(left, top, wide, high);
    ctx.drawImage(original, left, top, wide, high, left, top, wide, high);
  }
}

/**
 * A picture turned round left to right.
 * @param canvas the picture
 * @returns the turned picture
 */
function turnedRound(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d')!;
  ctx.translate(out.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(canvas, 0, 0);
  return out;
}

/**
 * A side picture with the flank's door sticker on it and the wheels over the sticker.
 * @param spec the car as drawn
 * @param picture the side picture as the profile painted it
 * @param flank which flank it is
 * @param turned whether the picture is turned round
 * @param spans the openings its lost parts left (none: whole)
 * @returns the canvas
 */
function dressedCanvas(spec: RenderCarSpec, picture: ProfilePicture, flank: Flank,
  turned = false, spans: LostSpan[] = []): HTMLCanvasElement {
  const plain = document.createElement('canvas');
  plain.width = picture.img.width;
  plain.height = picture.img.height;
  plain.getContext('2d')!.putImageData(picture.img, 0, 0);
  // (a turned picture is the body turned round FIRST, the sticker laid on it the right way round)
  const flat = turned ? turnedRound(plain) : plain;
  const size: PictureSize = { length: picture.Lp, height: picture.Hp, turned };
  const dressed = document.createElement('canvas');
  dressed.width = flat.width;
  dressed.height = flat.height;
  const dress = dressed.getContext('2d', { willReadFrequently: true })!;
  dress.drawImage(flat, 0, 0);
  paintDoor(dress, spec, size, flank);
  openingsOver(dress, flat, size, spans);
  wheelsOver(dress, flat, spec, size);
  return dressed;
}

/**
 * A side picture for the ROLLED car (render/rollbody.ts): the same flank picture, door sticker and
 * wheels over it, as pixels, the nose to the right.
 * @param spec the car as drawn
 * @param picture the side picture as the profile painted it
 * @param flank which flank it is
 * @returns the picture with its stickers
 */
export function dressedSide(spec: RenderCarSpec, picture: ProfilePicture, flank: Flank):
  ProfilePicture {
  if (!stickersInLooks(spec.looks).doorL && !stickersInLooks(spec.looks).doorR) return picture;
  const dressed = dressedCanvas(spec, picture, flank);
  return { ...picture, img: dressed.getContext('2d')!.getImageData(0, 0, dressed.width,
    dressed.height) };
}

/**
 * The car from the side, nose to the right (the right flank) or to the left (the left).
 * @param spec the car as drawn (render/cars.ts drawnSpec)
 * @param top its top sprite (its colours along the flank)
 * @param flank which side
 * @param hurt the car wearing the damage to show (?damagelook; none: whole)
 * @returns the picture, wrapped as the lift draws a sprite
 */
export function sideView(spec: RenderCarSpec, top: CarSprite,
  flank: Flank, hurt?: RenderCar): { c: HTMLCanvasElement } {
  const canvasTop = top.c as HTMLCanvasElement;
  const pixels = canvasTop.getContext('2d')!.getImageData(0, 0, canvasTop.width, canvasTop.height);
  const picture = paintSideProfile(spec, accentsOf(pixels, top.Lp, flank === 'right'));
  // (the flank shows its damage as a rolled car's does: render/rollbody.ts; still and this large,
  // an opening shows what is behind the lost part)
  const spans = hurt?.partLost && !profileOf(spec).open
    ? lostSpans(hurt, spec, picture, flank === 'right') : [];
  if (hurt) {
    carveSide(hurt, picture.img, picture.Lp, picture.Hp, flank === 'right');
    paintOpenings(hurt, spec, picture, spans, flank === 'right' ? 1 : 0);
  }
  // (the left flank is the body picture turned round, its sticker laid on afterwards)
  return { c: dressedCanvas(spec, picture, flank, flank === 'left', spans) };
}
