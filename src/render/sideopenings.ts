// render/sideopenings.ts - WHAT SHOWS WHERE A PART CAME OFF, in the garage's still side view
// (?damagelook; render/carsideview.ts): large and standing still, the rolled car's flat dark
// opening (render/rollbody.ts openings) reads as a hole in the picture. In the same places: a lost
// wing shows its arch round the wheel (or the bare hub), the strut, the inner wing and the engine;
// a lost door the seat, the sill and the far side; a lost bumper its beam. Four dark steps, the
// greys the game's own torn parts are drawn in (render/carparts.ts), inside a torn edge of the
// car's paint. The race never draws this.
import { bitsOf } from '../carbits.ts';
import { hash2d } from '../core/random.ts';
import { SUSP_STRUT, SUSP_WISHBONE } from '../world/debris.ts';
import { tyreBox } from './cars.ts';
import { SPRITE_PPM } from './shared.ts';
import type { ProfilePicture } from './carprofile.ts';
import type { LostSpan } from './rollbody.ts';
import type { RenderCar, RenderCarSpec } from './types.ts';

// the steps, dark to light; a pixel a painter leaves as it is; the bare metal chip of a torn edge
// (render/cardamage.ts carveSidePixel's)
const STEPS = [[22, 24, 29], [42, 45, 52], [58, 61, 69], [74, 79, 88]];
const DEEP = 0, PANEL = 1, METAL = 2, EDGE = 3, LEAVE = -1, CHIP = [150, 150, 158];
// px: the gap round a wheel in its arch, the hub's disc and its middle
const ARCH_GAP = 2, HUB_PX = 3, HUB_MIDDLE_PX = 1.3;

/** The step at a place: px along the car (tail 0) and px up from the road. */
type Painter = (along: number, high: number) => number;

/**
 * A lost wing: the arch, the wheel or its hub, the strut, the engine behind a front one.
 * @param car the car, its damage on it
 * @param spec the car as drawn
 * @param lost the opening
 * @param length the picture's length, px
 * @returns its painter
 */
function wingPainter(car: RenderCar, spec: RenderCarSpec, lost: LostSpan, length: number): Painter {
  const { corner } = lost, isFront = corner < 2, top = Math.round(lost.span[3]);
  const radius = tyreBox(spec, !isFront).len / 2, isBare = !!car.wheelOff?.[corner];
  const axle = length / 2 + (isFront ? spec.lf : -spec.lr) * SPRITE_PPM;
  // (a wheel torn off with its suspension leaves the arch empty: render/carcorners.ts)
  const gone = car.suspOff?.[corner] ?? 0, hasStrut = !(gone & SUSP_STRUT);
  const hasHub = isBare && !(!hasStrut && gone & SUSP_WISHBONE);
  const hasEngine = (bitsOf(spec.id!).engine === 'front') === isFront;
  return (along, high) => {
    const ahead = along + 0.5 - axle, above = high - 0.5 - radius;
    const fromHub = Math.hypot(ahead, above);
    if (hasHub && fromHub <= HUB_PX) return fromHub <= HUB_MIDDLE_PX ? EDGE : METAL;
    if (above < 0) return LEAVE;
    if (hasStrut && Math.abs(ahead) < 1.2) return high % 2 ? EDGE : METAL;
    if (fromHub < radius + ARCH_GAP) return DEEP;
    if (high >= top - 1) return METAL;
    if (hasEngine && ahead < -1.5) return high === top - 2 ? EDGE : METAL;
    return PANEL;
  };
}

/**
 * A lost door: the sill, the seat facing the nose, the far door over the dark floor.
 * @param span the opening: from, upto, low, high, px
 * @returns its painter
 */
function doorPainter(span: number[]): Painter {
  const [from, upto, low, top] = span.map(Math.round), wide = upto - from, tall = top - low;
  return (along, high) => {
    const share = (along - from) / wide, rise = high - low;
    if (rise <= 1) return METAL;
    // the seat: its base, and its back leaning to the tail
    const back = 0.34 - 0.12 * rise / tall;
    if (rise >= 3 && Math.abs(share - back) < 0.09) return share > back + 0.03 ? EDGE : METAL;
    if (rise >= 3 && rise <= 5 && share > back && share < 0.66) return rise === 5 ? EDGE : METAL;
    // the steering wheel's edge
    if (rise > tall * 0.62 && Math.abs(share - 0.84 + 0.1 * rise / tall) < 0.04) return METAL;
    return rise > tall * 0.55 ? PANEL : DEEP;
  };
}

/**
 * A lost bumper: the beam across the end, the slats over and under it.
 * @param span the opening: from, upto, low, high, px
 * @returns its painter
 */
function bumperPainter(span: number[]): Painter {
  const middle = Math.round((span[2] + span[3]) / 2);
  return (along, high) => (high === middle ? EDGE : high === middle - 1 ? METAL
    : high % 2 ? PANEL : DEEP);
}

/**
 * How far inside its torn edge a place is, px: 0 is the edge itself, less is still the panel.
 * @param lost the opening
 * @param along px along the car
 * @param high px up
 * @param roll the car's own dice
 * @returns the px
 */
function insideTear(lost: LostSpan, along: number, high: number,
  roll: (x: number, y: number) => number): number {
  const [from, upto, low, top] = lost.span.map(Math.round), pair = high >> 1, column = along >> 1;
  const sides = Math.min(along - from - Math.floor(roll(pair, 11) * 2.7),
    upto - 1 - along - Math.floor(roll(pair, 12) * 2.7));
  const over = top - high - Math.floor(roll(column, 13) * 1.8);
  // (a wing's lower edge is its arch, which no wing leaves behind)
  const under = lost.kind === 'wing' ? over : high - low - Math.floor(roll(column, 14) * 1.6);
  return Math.min(sides, over, under);
}

/**
 * Whether a place is on one of the side's wheels: they stand in front of any opening.
 * @param car the car, its damage on it
 * @param spec the car as drawn
 * @param length the picture's length, px
 * @param side the side's front corner (0 the -y side, 1 the +y)
 * @returns the test: px along the car and px up
 */
function wheelTest(car: RenderCar, spec: RenderCarSpec, length: number, side: number) {
  const wheels = [side, side + 2].filter((corner) => !car.wheelOff?.[corner]).map((corner) => ({
    radius: tyreBox(spec, corner > 1).len / 2,
    axle: length / 2 + (corner < 2 ? spec.lf : -spec.lr) * SPRITE_PPM }));
  return (along: number, high: number) => wheels.some(({ radius, axle }) =>
    Math.hypot(along + 0.5 - axle, high - 0.5 - radius) <= radius + 0.3);
}

/**
 * The painter of what shows behind a lost part.
 * @param car the car, its damage on it
 * @param spec the car as drawn
 * @param lost the opening
 * @param length the picture's length, px
 * @returns its painter
 */
function painterOf(car: RenderCar, spec: RenderCarSpec, lost: LostSpan, length: number): Painter {
  if (lost.kind === 'wing') return wingPainter(car, spec, lost, length);
  return lost.kind === 'panel' ? doorPainter(lost.span) : bumperPainter(lost.span);
}

/**
 * One pixel of a torn edge: the paint folded dark, or chipped to the metal.
 * @param data the picture's pixels, changed in place
 * @param idx the pixel's place in them
 * @param chance its dice: the chip's and the fold's, 0..1
 */
function tearPixel(data: Uint8ClampedArray, idx: number, chance: [number, number]) {
  for (let part = 0; part < 3; part++) {
    data[idx + part] = chance[0] < 0.16 ? CHIP[part] : data[idx + part] * (0.45 + 0.2 * chance[1]);
  }
}

/**
 * Paints what shows through one opening.
 * @param car the car, its damage on it
 * @param spec the car as drawn
 * @param picture the side picture, carved, changed in place
 * @param lost the opening
 * @param side the side's front corner (0 the -y side, 1 the +y)
 */
function paintOpening(car: RenderCar, spec: RenderCarSpec, picture: ProfilePicture,
  lost: LostSpan, side: number) {
  const { img, Lp: length, Hp: height } = picture, { data, width } = img;
  const [from, upto, low, top] = lost.span.map(Math.round), isWing = lost.kind === 'wing';
  const painter = painterOf(car, spec, lost, length), lowest = isWing ? 1 : low;
  const isWheel = wheelTest(car, spec, length, side);
  const roll = hash2d((car.num || 1) * 7919 + lost.corner * 31);
  // (a hub hangs in the hole its lost wheel left, no higher than that wheel was)
  const hubTop = isWing ? tyreBox(spec, lost.corner > 1).len : 0;
  const isClear = (col: number, row: number) => !data[(row * width + col) * 4 + 3];
  const topRow = height + 2 - Math.max(low, top - 2);
  const paintPixel = (col: number, high: number, isFold: boolean) => {
    const row = height + 2 - high, idx = (row * width + col) * 4, step = painter(col - 2, high);
    if (step === LEAVE || isWheel(col - 2, high)) return;
    const isHole = isClear(col, row);
    if (isHole ? step < METAL || high >= hubTop : isFold) return;
    const inside = isHole ? 1 : insideTear(lost, col - 2, high, roll);
    if (inside === 0) tearPixel(data, idx, [roll(col, row), roll(row, col)]);
    if (inside > 0) data.set([...STEPS[step], 255], idx);
  };
  for (let col = Math.max(1, from + 2); col < Math.min(width - 1, upto + 2); col++) {
    // (a column the crush has eaten has nothing left to hang a hub on; the crushed end's own fold
    // stays: cardamage.ts)
    if (isClear(col, topRow)) continue;
    const isFold = isClear(col - 1, topRow) || isClear(col + 1, topRow);
    for (let high = lowest; high <= top; high++) paintPixel(col, high, isFold);
  }
}

/**
 * Paints what shows where a closed car's parts came off one side.
 * @param car the car, its damage on it
 * @param spec the car as drawn
 * @param picture the side picture, carved, changed in place
 * @param spans the openings (render/rollbody.ts lostSpans)
 * @param side the side's front corner (0 the -y side, 1 the +y)
 */
export function paintOpenings(car: RenderCar, spec: RenderCarSpec, picture: ProfilePicture,
  spans: LostSpan[], side: number) {
  for (const lost of spans) paintOpening(car, spec, picture, lost, side);
}
