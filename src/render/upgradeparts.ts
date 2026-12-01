// render/upgradeparts.ts - THE VISIBLE UPGRADES ON THE SPRITE (?upgradelooks; upgradelooks.ts
// holds the ladder): painted over any car's own body after it is drawn, placed from what the body
// already shows - its outline column by column and its glass - so one painter fits every shape.
// The cage is seen through the glass (the hoops and the side nets), the flares and the wide body
// push the arches out past the body's edge, the wing, splitter, straps and pipes reach into the
// sprite's 2 px margin. The worn looks (rust, a dent) and the shine sit on the paint.
import { SPRITE_PPM } from './shared.ts';
import { GLASS, CHR, HEAD, type SpriteCtx } from './carsprite.ts';
import { hasLook } from '../upgradelooks.ts';
import { FIX } from '../core/fixes.ts';
import type { RenderCarSpec } from './types.ts';
import { ownRaceLooks } from '../roadversions.ts';

const INK = '#16181d', MESH = '#3a3d45', GLASS_HI = '#3d4658';
// a cage's tubes (pale grey steel), a tow strap (red webbing), rust (two browns)
const TUBE = '#aeb4be', STRAP = '#d8262a', RUST = '#8a4b22', RUST_DARK = '#5e3417';
const SHINE = 'rgba(255,255,255,0.45)';
// ?rustgrade: rust's three browns and a hole's near black; the share of the paint rusted at QUALITY
// 2 (heavy patches) and 1 (almost all), and of the rust eaten through to holes at 1
const RUST_ORANGE = '#a65a2a', HOLE = '#1c140e';
const RUST_HEAVY_SHARE = 0.4, RUST_ALL_SHARE = 0.8, HOLE_SHARE = 0.08;
// px: a rust patch's grain (patches, not single dots)
const RUST_CELL_PX = 3;
// the colours rust leaves alone: the lamps (carsprite.ts HEAD, TAIL), the chrome (CHR), the black
// trim and mesh - literals: carsprite.ts imports this file, so its constants are not set yet here
const NOT_PAINT = ['#fff3c4', '#c8342a', '#c9ccd4', INK, MESH, '#14161b']
  .map((hex) => parseInt(hex.slice(1), 16));
// m: a wheel's radius when the spec has none (an arch's half length)
const WHEEL_R_M = 0.3;

/** The body as painted: each column's top and bottom painted row (-1: none) and its glass. */
interface BodyMap {
  top: Int16Array; bottom: Int16Array; isGlass: (x: number, y: number) => boolean;
  // a pixel's colour as painted, 0xrrggbb (-1: clear)
  colourAt: (x: number, y: number) => number;
}

/**
 * Reads the painted body: each column's outer rows and which pixels are glass.
 * @param spr the painting context, its body painted
 * @returns the map
 */
function readBody(spr: SpriteCtx): BodyMap {
  const { lengthPx: len, widthPx: wid } = spr;
  const rgba = spr.ctx.getImageData(2, 2, len, wid).data;
  const top = new Int16Array(len).fill(-1), bottom = new Int16Array(len).fill(-1);
  const glass = new Uint8Array(len * wid);
  const glassCols = [GLASS, GLASS_HI].map((hex) => parseInt(hex.slice(1), 16));
  for (let y = 0; y < wid; y++) {
    for (let x = 0; x < len; x++) {
      const i = (y * len + x) * 4;
      if (rgba[i + 3] < 200) continue;
      if (top[x] < 0) top[x] = y;
      bottom[x] = y;
      const packed = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
      if (glassCols.includes(packed)) glass[y * len + x] = 1;
    }
  }
  const isGlass = (x: number, y: number) => x >= 0 && x < len && y >= 0 && y < wid
    && glass[y * len + x] === 1;
  const colourAt = (x: number, y: number) => {
    const i = (y * len + x) * 4;
    return rgba[i + 3] < 200 ? -1 : (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
  };
  return { top, bottom, isGlass, colourAt };
}

/**
 * The axles' x and a wheel's radius on the sprite, px.
 * @param spr the painting context
 * @returns rear x, front x, radius
 */
function axles(spr: SpriteCtx): { rear: number; front: number; radius: number } {
  const { lengthPx: len, spec } = spr;
  return { rear: Math.round(len / 2 - (spec.lr ?? spec.len * 0.3) * SPRITE_PPM),
    front: Math.round(len / 2 + (spec.lf ?? spec.len * 0.3) * SPRITE_PPM),
    radius: Math.round((spec.wheelR || WHEEL_R_M) * SPRITE_PPM) };
}

/**
 * The glass runs along the middle row: [from, to] columns, rear first.
 * @param spr the painting context
 * @param body the body map
 * @returns the runs
 */
function midGlassRuns(spr: SpriteCtx, body: BodyMap): [number, number][] {
  const runs: [number, number][] = [], row = Math.round(spr.mid);
  for (let x = 0; x < spr.lengthPx; x++) {
    if (!body.isGlass(x, row)) continue;
    const last = runs[runs.length - 1];
    if (last && last[1] === x - 1) last[1] = x;
    else runs.push([x, x]);
  }
  return runs;
}

/**
 * The cage's X braces across a run of glass (the rear window): two diagonals over its glass.
 * @param spr the painting context
 * @param body the body map
 * @param run the glass run's columns along the middle row
 */
function paintCross(spr: SpriteCtx, body: BodyMap, run: [number, number]): void {
  const [from, until] = run;
  let low = spr.widthPx, high = -1;
  for (let y = 0; y < spr.widthPx; y++) {
    if (body.isGlass(from, y) || body.isGlass(until, y)) {
      low = Math.min(low, y);
      high = Math.max(high, y);
    }
  }
  if (high <= low) return;
  for (let y = low; y <= high; y++) {
    const share = (y - low) / (high - low);
    const span = until - from;
    for (const x of [Math.round(from + span * share), Math.round(until - span * share)]) {
      if (body.isGlass(x, y)) spr.block(x, y, 1, 1, TUBE);
    }
  }
}

/**
 * The CAGE seen through the glass: a hoop and an X across the rear glass, a hoop behind the
 * windscreen, and the side windows netted (dotted).
 * @param spr the painting context
 * @param body the body map
 */
function paintCage(spr: SpriteCtx, body: BodyMap): void {
  const { lengthPx: len, widthPx: wid, block } = spr;
  const runs = midGlassRuns(spr, body);
  if (runs.length > 1) paintCross(spr, body, runs[0]);
  const hoops = runs.length > 1 ? [runs[0][1], runs[runs.length - 1][0]]
    : runs.map((run) => run[0]);
  for (const x of hoops) {
    for (let y = 0; y < wid; y++) if (body.isGlass(x, y)) block(x, y, 1, 1, TUBE);
  }
  for (let x = 0; x < len; x++) {
    if (body.top[x] < 0) continue;
    for (let y = 0; y < wid; y++) {
      const nearSide = y <= body.top[x] + 3 || y >= body.bottom[x] - 3;
      if (nearSide && (x + y) % 2 === 0 && body.isGlass(x, y)) block(x, y, 1, 1, INK);
    }
  }
}

/**
 * The arches pushed out past the body's edge over each wheel: the body's colour to the new edge,
 * its outline there.
 * @param spr the painting context
 * @param body the body map
 * @param outPx how far out, px
 * @param spanPx how far either side of the wheel's centre, px
 */
function paintArches(spr: SpriteCtx, body: BodyMap, outPx: number, spanPx: number): void {
  const { paint, outline, block } = spr, { rear, front } = axles(spr);
  for (const axle of [rear, front]) {
    for (let x = axle - spanPx; x <= axle + spanPx; x++) {
      if (x < 0 || x >= spr.lengthPx || body.top[x] < 0) continue;
      const top = body.top[x], bottom = body.bottom[x];
      block(x, top - outPx, 1, outPx + 1, paint);
      block(x, top - outPx, 1, 1, outline);
      block(x, bottom, 1, outPx + 1, paint);
      block(x, bottom + outPx, 1, 1, outline);
    }
  }
}

/**
 * BODY's looks: side skirts, the cage, flares and the lip spoiler, the lamp pod, the splitter,
 * the big wing, the wide body, full aero.
 * @param spr the painting context
 * @param body the body map
 */
function paintBodyLooks(spr: SpriteCtx, body: BodyMap): void {
  const { lengthPx: len, mid, outline, block, spec } = spr, { rear, front, radius } = axles(spr);
  const edgeAt = (x: number) => [body.top[Math.max(0, Math.min(len - 1, x))],
    body.bottom[Math.max(0, Math.min(len - 1, x))]];
  if (hasLook(spec, ',skirts,')) {
    for (let x = rear + radius + 1; x < front - radius; x++) {
      const [top, bottom] = edgeAt(x);
      if (top >= 0) {
        block(x, top + 1, 1, 1, outline);
        block(x, bottom - 1, 1, 1, outline);
      }
    }
  }
  if (hasLook(spec, ',cage,')) paintCage(spr, body);
  if (hasLook(spec, ',widebody,')) paintArches(spr, body, 2, radius + 3);
  else if (hasLook(spec, ',flares,')) paintArches(spr, body, 1, radius + 1);
  const [tailTop, tailBottom] = edgeAt(2), [noseTop, noseBottom] = edgeAt(len - 1);
  if (hasLook(spec, ',lip,')) block(2, tailTop + 2, 1, tailBottom - tailTop - 3, INK);
  if (hasLook(spec, ',pod,')) {
    block(len - 8, mid - 5, 2, 11, INK);
    for (const y of [mid - 4, mid - 2, mid + 2, mid + 4]) block(len - 7, y, 1, 1, HEAD);
  }
  if (hasLook(spec, ',splitter,')) block(len, noseTop + 1, 1, noseBottom - noseTop - 1, INK);
  if (hasLook(spec, ',wing,') && !spec.noWing) {
    // (the blade past the tail and its end plates past the sides: it changes the outline)
    block(-1, tailTop - 2, 4, tailBottom - tailTop + 5, INK);
    block(2, tailTop - 1, 1, tailBottom - tailTop + 3, SHINE);
  }
  if (hasLook(spec, ',aero,')) {
    const [top, bottom] = edgeAt(len - 4);
    block(len - 4, top - 1, 2, 1, INK);
    block(len - 4, bottom + 1, 2, 1, INK);
    for (const y of [mid - 4, mid, mid + 4]) block(-1, y, 1, 1, INK);
  }
}

/**
 * ENGINE's looks: the bigger exhaust, bonnet pins, vents or a roof scoop, twin pipes and the
 * intercooler, the swap's bulge, the side pipe.
 * @param spr the painting context
 * @param body the body map
 */
function paintEngineLooks(spr: SpriteCtx, body: BodyMap): void {
  const { lengthPx: len, mid, block, along, spec } = spr, { rear, radius } = axles(spr);
  const tailTop = body.top[1], tailBottom = body.bottom[1];
  if (hasLook(spec, ',exhaust,')) block(-1, tailBottom - 6, 2, 2, CHR);
  if (hasLook(spec, ',twin,')) {
    block(-1, tailTop + 4, 2, 2, CHR);
    block(len - 1, mid - 4, 1, 9, MESH);
  }
  if (hasLook(spec, ',pins,')) {
    const top = body.top[len - 5], bottom = body.bottom[len - 5];
    block(len - 5, top + 3, 1, 1, CHR);
    block(len - 5, bottom - 3, 1, 1, CHR);
  }
  if (hasLook(spec, ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.8), y, 3, 2, INK);
  }
  if (hasLook(spec, ',scoop,')) {
    const runs = midGlassRuns(spr, body), screen = runs.length > 1 ? runs[runs.length - 1][0] : 0;
    block(screen > 4 ? screen - 4 : along(0.8), mid - 2, 3, 5, INK);
  }
  if (hasLook(spec, ',bulge,')) {
    // (a raised panel: its ridge lit, its edges in shade)
    block(along(0.7), mid - 3, along(0.22), 1, spr.dark);
    block(along(0.7), mid + 3, along(0.22), 1, spr.dark);
    block(along(0.7), mid, along(0.22), 1, spr.light);
  }
  if (hasLook(spec, ',sidepipe,')) {
    const x = rear + radius + 2;
    block(x, body.bottom[Math.min(len - 1, x)] + 1, 3, 1, CHR);
  }
}

/**
 * SUSPENSION's mud flaps (behind each wheel, at the body's edges) and DRIVETRAIN's tow straps.
 * @param spr the painting context
 * @param body the body map
 */
function paintChassisLooks(spr: SpriteCtx, body: BodyMap): void {
  const { lengthPx: len, mid, block, spec } = spr, { rear, front, radius } = axles(spr);
  if (hasLook(spec, ',flaps,')) {
    for (const axle of [rear, front]) {
      const x = Math.max(0, axle - radius - 1);
      if (body.top[x] < 0) continue;
      block(x, body.top[x], 1, 2, INK);
      block(x, body.bottom[x] - 1, 1, 2, INK);
    }
  }
  if (hasLook(spec, ',strapfront,')) block(len, mid + 3, 2, 2, STRAP);
  if (hasLook(spec, ',strapback,')) block(-2, mid - 5, 2, 2, STRAP);
}

/**
 * A cell's value for a car, 0..1, the same each time (rust patches placed by the car's id).
 * @param seed the car's seed
 * @param cellX the cell along
 * @param cellY the cell across
 * @returns the value
 */
function cellNoise(seed: number, cellX: number, cellY: number): number {
  let hash = (seed * 374761393 + cellX * 668265263 + cellY * 2147483647) | 0;
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

/**
 * A car's seed from its id (the base id: an AI's "id#n" rusts as its car).
 * @param carId the id
 * @returns the seed
 */
function carSeed(carId: string): number {
  let seed = 7;
  for (const char of String(carId).split('#')[0]) seed = (seed * 31 + char.charCodeAt(0)) % 997;
  return seed;
}

/**
 * ?rustgrade: QUALITY 2's heavy patches and 1's almost-all rust - the paint (never the glass, the
 * lamps or the outline) rusted in patches over a share, a few eaten through to holes at 1.
 * @param spr the painting context
 * @param body the body map
 * @param share the share of the paint rusted
 * @param holes the share of the rust eaten through
 */
function paintRustCover(spr: SpriteCtx, body: BodyMap, share: number, holes: number): void {
  const seed = carSeed(spr.spec.id), browns = [RUST, RUST_DARK, RUST_ORANGE];
  for (let x = 1; x < spr.lengthPx - 1; x++) {
    if (body.top[x] < 0) continue;
    for (let y = body.top[x] + 1; y < body.bottom[x]; y++) {
      if (body.isGlass(x, y) || NOT_PAINT.includes(body.colourAt(x, y))) continue;
      const patch = cellNoise(seed, Math.floor(x / RUST_CELL_PX), Math.floor(y / RUST_CELL_PX));
      if (patch >= share) continue;
      const grain = cellNoise(seed + 1, x, y);
      spr.block(x, y, 1, 1, grain < holes ? HOLE : browns[Math.floor(grain * browns.length)]);
    }
  }
}

/**
 * QUALITY's looks: rust spots along the sills and arches and a dent's crease (worn), a fresh
 * shine (the top levels). The spots are placed by the car's id, the same each time.
 * @param spr the painting context
 * @param body the body map
 */
function paintQualityLooks(spr: SpriteCtx, body: BodyMap): void {
  const { lengthPx: len, block, along, spec } = spr;
  if (hasLook(spec, ',rustall,')) paintRustCover(spr, body, RUST_ALL_SHARE, HOLE_SHARE);
  else if (hasLook(spec, ',rustheavy,')) paintRustCover(spr, body, RUST_HEAVY_SHARE, 0);
  if (hasLook(spec, ',rust,')) {
    const seed = carSeed(spec.id);
    for (let i = 0; i < 6; i++) {
      const x = Math.round(len * (0.1 + 0.8 * (((seed * (i + 3)) % 89) / 89)));
      if (body.top[x] < 0) continue;
      const y = i % 2 ? body.bottom[x] - 1 : body.top[x] + 1;
      block(x, y, 2, 1, i % 3 ? RUST : RUST_DARK);
    }
  }
  if (hasLook(spec, ',dent,')) {
    const x = Math.round(along(0.42));
    for (let i = 0; i < 4; i++) block(x + i, body.top[x + i] + 1 + (i % 2), 1, 1, spr.outline);
  }
  if (hasLook(spec, ',shine,')) {
    const x = Math.round(along(0.12));
    block(x, body.top[x] + 2, Math.round(along(0.76)), 1, SHINE);
  }
}

/**
 * Paints a car's visible upgrades over its painted body (none listed: nothing).
 * @param spr the painting context, its body painted
 */
export function paintUpgradeParts(spr: SpriteCtx): void {
  if (!spr.spec.looks) return;
  // (?roadversions: the race parts a road version's own painter draws are left to it)
  const own = ownRaceLooks(spr.spec.id);
  if (own) {
    const looks = spr.spec.looks.split(',')
      .filter((look) => look && !own.includes(',' + look + ','));
    spr.spec = { ...spr.spec, looks: looks.length ? ',' + looks.join(',') + ',' : '' };
  }
  const body = readBody(spr);
  paintQualityLooks(spr, body);
  paintBodyLooks(spr, body);
  paintEngineLooks(spr, body);
  paintChassisLooks(spr, body);
}

/**
 * The car's shadow under it: offset down-right by its ride height (px on the sprite) and how dark;
 * SUSPENSION's lowered look sits it a pixel tighter and darker.
 * @param spec the car's spec
 * @returns the offset, px, and the shadow's alpha
 */
export function shadowLook(spec: RenderCarSpec): { offsetPx: number; alpha: number } {
  const isLow = hasLook(spec, ',lowered,');
  return { offsetPx: 2 + Math.round((spec.rideH || 0.13) * 10) - (isLow ? 1 : 0),
    alpha: isLow ? 0.42 : 0.3 };
}

/**
 * A car spec with its paint faded (QUALITY's worn look): the body; with ?rustgrade the second and
 * third colours too (the roof and details), so the car fades as one.
 * @param spec the spec
 * @returns the faded copy
 */
export const fadedSpec = (spec: RenderCarSpec): RenderCarSpec => (FIX.rustgrade ? { ...spec,
  paint: fadedPaint(spec.paint), trim: spec.trim && fadedPaint(spec.trim),
  third: spec.third && fadedPaint(spec.third) } : { ...spec, paint: fadedPaint(spec.paint) });

/**
 * A faded paint (QUALITY's worn look): the colour mixed a share toward a dull grey.
 * @param hex the paint, '#rrggbb'
 * @returns the faded paint, '#rrggbb'
 */
export function fadedPaint(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const packed = parseInt(hex.slice(1), 16), grey = [0xb8, 0xb4, 0xac], share = 0.4;
  const channels = [(packed >> 16) & 255, (packed >> 8) & 255, packed & 255]
    .map((value, i) => Math.round(value + (grey[i] - value) * share));
  return '#' + channels.map((value) => value.toString(16).padStart(2, '0')).join('');
}
