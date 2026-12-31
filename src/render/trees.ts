// TREES (owner D): a tree is a canopy over a trunk. Only the
// TRUNK is solid (the cars clip under the canopy: world/treetrunks.ts); the canopy is drawn ABOVE
// the cars (props.ts's overhead layer) and blocks the light at night - no lamp, sign or headlight
// lights a canopy's top from below (render/light.ts puts the night's dark back over it). Each tree
// is a LEAFY tree or a FIR by its seed, in the level's own share of firs (Level.firShare: Holy
// Jeez's pine forest; FIR_SHARE, the game's mix, on a level without one); desert scrub stays
// scrub. Leafy trees follow the season: fresh green in spring, deep green in summer, orange / red
// / gold in autumn, bare branches in winter (light passes through them); firs and scrub keep
// theirs. Snow settles on them from the weather (it snows, or the weather's snow lies), never
// from level art.
import { FIX } from '../core/fixes.ts';
import { calendarAt, CLOCK, treeSeason } from '../world/clock.ts';
import { FIR_SHARE } from '../world/countryside.ts';
import { FIELD } from '../world/coverfield.ts';
import { LEVEL } from '../world/state.ts';
import { WEATHER, weatherSeason } from '../world/weather.ts';
import { propsNear, screenBox } from './propgrid.ts';
import type { Prop } from '../world/types.ts';
import type { View } from './types.ts';

// snow lies on the trees while it snows this hard, or the weather's snow lies this deep
const SNOWING = 0.05, SNOW_LYING = 0.3;
const LEAFY_SPRING = ['#3f7a34', '#58963f', '#7cb553'];
const LEAFY_SUMMER = ['#2f5a2a', '#3d6e33', '#4f8240'];
const LEAFY_AUTUMN = [['#8a4a1c', '#b0662a', '#d08a3a'], ['#7a2e1e', '#9a3e26', '#b85a34'],
  ['#8a7a26', '#a8962e', '#c8b444']];
const FIR = ['#1f4a32', '#2a5c3e', '#3a704c'];
const SCRUB = [['#5b5a2e', '#6f6d38', '#8a8646'], ['#64552c', '#786a36', '#948548']];
const BARK = '#4a3a2c', SNOW = '#e8eef4';
// the desert's low scrub (pal 'pale'): pale tan, dry
const PALE_SCRUB = ['#a08c5c', '#b8a572', '#d0c192'];

/**
 * A tree's 0..1 share from its seed (stable per tree).
 * @param prop the tree
 * @param salt a different share per use
 * @returns the share
 */
function seedShare(prop: Prop, salt: number): number {
  const value = Math.sin(((prop.seed || 0) + salt) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * The season the trees show: the event's (its weather's), else the game clock's, as the level's
 * climate shows it (clock.ts treeSeason: never bare in the warm).
 * @returns 0 winter .. 3 autumn
 */
function seasonNow(): number {
  return treeSeason(ukSeason());
}

/** @returns the UK season of the event, else the game clock's, 0 winter .. 3 autumn */
const ukSeason = (): number => weatherSeason() ?? calendarAt(CLOCK.globalS).season;

// ?flyworld: snow comes on the countryside's trees one by one as it starts to fall: this hard for
// the first and for the last of them (a flurry is 0.3)
const FIRST_SNOWY = 0.05, LAST_SNOWY = 0.25;

/**
 * The season and snow of one tree: the level's, or a countryside tree's own (?flyworld).
 * @param prop the tree
 * @param look the season and the snow now
 * @returns its season and whether snow lies on it
 */
function lookOf(prop: Prop, look: FarLook): FarLook {
  if (!prop.climate) return look;
  const limit = FIRST_SNOWY + (LAST_SNOWY - FIRST_SNOWY) * seedShare(prop, 5);
  return { season: treeSeason(look.ukSeason, prop.climate), ukSeason: look.ukSeason,
    snowy: WEATHER.snow > limit || FIELD.snow > SNOW_LYING };
}

/**
 * Whether snow lies on the trees now: it is snowing, or the weather's snow lies deep enough.
 * @returns true when snowy
 */
function isSnowy(): boolean {
  return WEATHER.snow > SNOWING || FIELD.snow > SNOW_LYING;
}

/**
 * What a tree is.
 * @param prop the tree
 * @returns scrub (desert), fir or leafy
 */
function kindOf(prop: Prop): 'scrub' | 'fir' | 'leafy' {
  if (prop.pal === 'dry' || prop.pal === 'pale') return 'scrub';
  if (prop.fir) return 'fir';
  return seedShare(prop, 1) < (prop.firShare ?? firShareNow()) ? 'fir' : 'leafy';
}

/**
 * The share of the current level's trees that are firs: its own, else the game's mix.
 * @returns 0..1
 */
function firShareNow(): number {
  return LEVEL?.firShare ?? FIR_SHARE;
}

/**
 * A tree's three canopy shades now, dark to light.
 * @param prop the tree
 * @param season the season now
 * @returns the colours
 */
function canopyColours(prop: Prop, season: number): string[] {
  const kind = treeKind(prop);
  if (kind === 'scrub') {
    return prop.pal === 'pale' ? PALE_SCRUB : SCRUB[seedShare(prop, 2) < 0.5 ? 0 : 1];
  }
  if (kind === 'fir') return FIR;
  if (season === 1) return LEAFY_SPRING;
  if (season === 3) return LEAFY_AUTUMN[Math.floor(seedShare(prop, 3) * LEAFY_AUTUMN.length)];
  return LEAFY_SUMMER;
}

// A BARE TREE: a trunk and four limbs out to the canopy's corners, each a chain of touching squares
// (centre share x, y, side share) that thins to the tip, and forks twice - one twig at the
// middle, two at the end - so it reads as a tree from above
const LIMB_STEP = 0.075, LIMB_REACH = 5, TWIG_STEP = 0.06;

/**
 * The squares of the connected bare tree, as shares of the canopy side.
 * @returns [centre x, centre y, side] of each
 */
function buildBareLimbs(): number[][] {
  const out: number[][] = [[0.5, 0.5, 0.16]];
  for (const [dirX, dirY] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let step = 1; step <= LIMB_REACH; step++) {
      const lenX = 0.5 + dirX * step * LIMB_STEP, lenY = 0.5 + dirY * step * LIMB_STEP;
      out.push([lenX, lenY, step < 3 ? 0.11 : 0.09]);
      if (step === 3 || step === LIMB_REACH) {
        for (const [twigX, twigY] of [[dirX, 0.15 * dirY], [0.15 * dirX, dirY]]) {
          for (let twig = 1; twig <= (step === 3 ? 2 : 3); twig++) {
            out.push([lenX + twigX * twig * TWIG_STEP, lenY + twigY * twig * TWIG_STEP, 0.07]);
          }
        }
      }
    }
  }
  return out;
}
const BARE_LIMBS = buildBareLimbs();

/**
 * A bare tree's shadow: only its trunk and branches cast one - the same squares the
 * tree is drawn with, thrown to the canopy shadow's side (0.25, 0.35 of the canopy side) - not the
 * whole canopy's. It follows the season with the leaves: no leaves, no canopy shadow.
 * @param ctx the canvas (origin at the tree)
 * @param size its canopy's side, px
 */
function drawBareShadow(ctx: CanvasRenderingContext2D, size: number): void {
  const half = size / 2, shiftX = 0.25 * size, shiftY = 0.35 * size;
  ctx.fillStyle = 'rgba(10,12,16,0.32)';
  for (const [limbX, limbY, side] of BARE_LIMBS) {
    ctx.fillRect(-half + size * (limbX - side / 2) + shiftX,
      -half + size * (limbY - side / 2) + shiftY, size * side, size * side);
  }
}

/**
 * Draws a tree from overlapping squares (the pixel rule), centred on the context's origin: its
 * shadow, then its canopy (or, bare, its branches), snow on top when it lies.
 * @param ctx the canvas (origin at the tree)
 * @param prop the tree
 * @param size its canopy's side, px
 */
export function drawSeasonTree(ctx: CanvasRenderingContext2D, prop: Prop, size: number): void {
  const half = size / 2, { season, snowy } = lookOf(prop, farLook());
  const square = (offX: number, offY: number, side: number, colour: string) => {
    ctx.fillStyle = colour;
    ctx.fillRect(-half + size * offX, -half + size * offY, size * side, size * side);
  };
  const bare = treeKind(prop) === 'leafy' && season === 0;
  if (bare) drawBareShadow(ctx, size);
  else {
    ctx.fillStyle = 'rgba(10,12,16,0.32)';
    ctx.fillRect(-half + 0.25 * size, -half + 0.35 * size, size, size);
  }
  if (bare) {
    for (const [limbX, limbY, side] of BARE_LIMBS) {
      square(limbX - side / 2, limbY - side / 2, side, snowy && side < 0.1 ? SNOW : BARK);
    }
    return;
  }
  const colours = canopyColours(prop, season);
  square(0, 0, 1, colours[0]);
  square(0.12, 0.1, 0.62, snowy ? SNOW : colours[1]);
  if (snowy) square(0.42, 0.42, 0.32, colours[1]);
  square(0.2, 0.18, 0.3, snowy ? '#ffffff' : colours[2]);
}

/** What a far view draws every tree with: the season and the snow, looked up once a frame. */
export interface FarLook { season: number; snowy: boolean;
  /** the UK's season, for a tree with a climate of its own */
  ukSeason: number }

/** @returns the season and the snow now, for drawFarTree */
export const farLook = (): FarLook => ({ season: seasonNow(), snowy: isSnowy(),
  ukSeason: ukSeason() });

// ?flylook: the far trees are the game's own whole tree (crown and shadow, or bare branches),
// painted once a kind, season, colour and size into a small picture that is drawn a tree
const FLIGHT_TREES = new Map<string, HTMLCanvasElement>();
// the most pictures kept; the share of the side added each way for the shadow and branches
const FLIGHT_TREES_MOST = 160, FLIGHT_TREE_PAD = 0.45;

/** Draws a far tree as the game's own tree from its small picture (?flylook). */
function drawFlightTree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number,
  prop: Prop, levelLook: FarLook): void {
  const look = lookOf(prop, levelLook), side = Math.max(4, Math.round(size / 2) * 2);
  const key = [treeKind(prop), look.season, look.snowy, (prop.seed || 0) % 6, side].join('|');
  let picture = FLIGHT_TREES.get(key);
  if (!picture) {
    const total = Math.ceil(side * (1 + 2 * FLIGHT_TREE_PAD));
    picture = document.createElement('canvas');
    picture.width = picture.height = total;
    const gfx = picture.getContext('2d')!;
    gfx.translate(total / 2, total / 2);
    drawSeasonTree(gfx, prop, side);
    if (FLIGHT_TREES.size >= FLIGHT_TREES_MOST) {
      FLIGHT_TREES.delete(FLIGHT_TREES.keys().next().value!);
    }
    FLIGHT_TREES.set(key, picture);
  }
  const scale = size / side, shown = picture.width * scale;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(picture, x - shown / 2, y - shown / 2, shown, shown);
  ctx.imageSmoothingEnabled = smooth;
}

/**
 * Draws a tree for a view far out (the Story fly's peak, where a tree is a few px and hundreds
 * are on the screen): its shadow, its canopy and a small lit square, three fills, no branches or
 * snow caps. In autumn the canopy takes the palette's darker two shades, so a wood does not
 * speckle red over the fields from high up.
 * MEASURED (PC, the thickest wood at the peak, a frame's draw calls): the whole trees 25 ms at
 * CPU x1 and 87 at x4, the two-square ones 2 and 3.
 * @param ctx the canvas (screen px)
 * @param x the tree's screen x
 * @param y the tree's screen y
 * @param size its canopy's side, px
 * @param prop the tree
 * @param levelLook the season and the snow
 */
export function drawFarTree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number,
  prop: Prop, levelLook: FarLook): void {
  if (FIX.flylook) {
    drawFlightTree(ctx, x, y, size, prop, levelLook);
    return;
  }
  const look = lookOf(prop, levelLook);
  const left = x - size / 2, top = y - size / 2;
  ctx.fillStyle = 'rgba(10,12,16,0.32)';
  ctx.fillRect(left + 0.25 * size, top + 0.35 * size, size, size);
  const isBareNow = treeKind(prop) === 'leafy' && look.season === 0;
  const colours = canopyColours(prop, look.season);
  const isAutumn = look.season === 3 && treeKind(prop) === 'leafy';
  ctx.fillStyle = isBareNow ? BARK : look.snowy ? SNOW : colours[isAutumn ? 0 : 1];
  ctx.fillRect(left, top, size, size);
  if (isBareNow) return;
  ctx.fillStyle = look.snowy ? '#ffffff' : colours[isAutumn ? 1 : 2];
  ctx.fillRect(left + 0.2 * size, top + 0.18 * size, 0.3 * size, 0.3 * size);
}

// THE CANOPY WALK BY THE PROP GRID: every leafy (not bare) or fir canopy near the light map added
// to the path as a square each (render/light.ts puts the night's dark back over them), from the
// trees the prop grid (render/propgrid.ts) holds round the light map; the season is looked up once
// a call and each tree's kind (a fixed thing of its seed, its palette and the level's share of
// firs) is kept - for the share it was found in (a new share starts a new list).
const KINDS = { share: FIR_SHARE, byTree: new WeakMap<Prop, 'scrub' | 'fir' | 'leafy'>() };
// the props list the largest canopy side was found for, its length then, and the side, m
const LARGEST = { props: null as Prop[] | null, count: 0, sideM: 0 };

/**
 * A tree's kind, kept.
 * @param prop the tree
 * @returns scrub, fir or leafy
 */
function treeKind(prop: Prop): 'scrub' | 'fir' | 'leafy' {
  const share = firShareNow();
  if (share !== KINDS.share) {
    KINDS.share = share;
    KINDS.byTree = new WeakMap();
  }
  let kind = KINDS.byTree.get(prop);
  if (!kind) {
    kind = kindOf(prop);
    KINDS.byTree.set(prop, kind);
  }
  return kind;
}

/**
 * The largest canopy side of a props list, m (found again when the list changes).
 * @param props the props
 * @returns the side
 */
function largestSideM(props: Prop[]): number {
  if (LARGEST.props !== props || LARGEST.count !== props.length) {
    let sideM = 0;
    for (const prop of props) if (prop.kind === 'tree') sideM = Math.max(sideM, prop.s || 4);
    LARGEST.props = props; LARGEST.count = props.length; LARGEST.sideM = sideM;
  }
  return LARGEST.sideM;
}

/**
 * Adds the canopies near the light map to the context's path: the trees whose centre lies within
 * the largest canopy side of the map (useGrid false: the whole list).
 * @param ctx the light map's context (identity transform)
 * @param props the level's props
 * @param map the world-to-art-px mapping
 * @param map.artX world x to art px
 * @param map.artY world y to art px
 * @param map.artPerMetre art px a metre
 * @param map.isNear whether a point is on the map, with a reach
 * @param useGrid false on a level whose props stream (the whole list is walked)
 * @param cut (render/canopycut.ts) only the trees whose index passes isLit are added,
 *   and onMap counts those on the map; null adds every one
 * @param cut.isLit whether a tree's canopy may hold light
 * @param cut.onMap set to the canopies on the map
 * @returns how many canopies were added
 */
export function traceCanopiesNear(ctx: CanvasRenderingContext2D, props: Prop[], map: {
  artX: (x: number) => number; artY: (y: number) => number; artPerMetre: () => number;
  isNear: (x: number, y: number, reach: number) => boolean; }, useGrid: boolean,
  cut: { isLit: (index: number) => boolean; onMap: number } | null = null): number {
  const scale = map.artPerMetre(), isBareSeason = seasonNow() === 0;
  const box = useGrid ? screenBox({ W: ctx.canvas.width, H: ctx.canvas.height } as View,
    map.artX, map.artY, (largestSideM(props) + 1) * scale) : null;
  const near = box ? propsNear(props, box) : null, total = near ? near.length : props.length;
  let count = 0, onMap = 0;
  for (let i = 0; i < total; i++) {
    const index = near ? near[i] : i, prop = props[index];
    if (prop.kind !== 'tree' || (treeKind(prop) === 'leafy' && isBareSeason)) continue;
    const side = (prop.s || 4) * scale, x = map.artX(prop.x), y = map.artY(prop.y);
    if (!map.isNear(x, y, side)) continue;
    onMap++;
    if (cut && !cut.isLit(index)) continue;
    // WHOLE light-map px: the dark goes back in two fills (light.ts darkenCanopies: rub out, then
    // fill); a part-covered edge px came out LESS dark than either, a pale rim
    const left = Math.round(x - side / 2), top = Math.round(y - side / 2);
    ctx.rect(left, top, Math.round(x + side / 2) - left, Math.round(y + side / 2) - top);
    count++;
  }
  if (cut) cut.onMap = onMap;
  return count;
}
