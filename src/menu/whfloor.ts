// menu/whfloor.ts - THE WAREHOUSE FLOOR (?tyrewarehouse): a box that scrolls by thumb (the
// browser's own scrolling, so a flick carries and a scroll never picks a stack) over a floor drawn
// in tiles - only the tiles on or near the screen exist, each painted once and again only when
// something on it changes. The stacks and the brand names are plain buttons over it (a tap picks);
// the one picked stack is a small canvas of its own that rises and turns, the only thing drawn
// while nothing else moves.
import { TYRE_BRANDS, tyreOf } from '../cars.ts';
import { BAYS, CELL, layoutFloor } from './whdata.ts';
import { isFaceReady, paintScene } from './whscene.ts';
import { STACK_BOX, drawFloorStack, drawPickedStack } from './whstacks.ts';
import type { Layout } from './whdata.ts';
import type { StackLook, StackScale } from './whstacks.ts';

/** A stack picked: a new tyre of the floor, or one of SPUM's used sets in the cage. */
export type Pick = { kind: 'new'; tyre: string } | { kind: 'used'; place: number };

/** One of SPUM's sets in the cage today. */
export interface CageSet { place: number; tyre: string; wear: number; isSold: boolean }

/** What the floor shows now (asked again whenever it repaints). */
export interface FloorModel {
  fitOf: (tyre: string) => 'fits' | 'other' | 'none';
  brand: string;   // 'all' or the brand's id (the others fade)
  picked: Pick | null;
  liftAt: number;   // wall clock ms the picked stack starts to rise
  cage: CageSet[];
  onCar: string;   // the tyre on the chosen car: its stack carries ON YOUR CAR
}

/** What the floor tells the screen. */
export interface FloorCalls {
  onPick: (pick: Pick) => void;
  onScroll: () => void;
}

/** The floor: the box to place and what to ask of it. */
export interface Floor {
  box: HTMLElement;
  /** Lays the floor out again when the box's width changed, else shows the tiles for its height. */
  resize: () => void;
  /** Paints again what is on show (a choice changed). */
  repaint: () => void;
  scrollToBay: (bayId: string) => void;
  scrollToCage: () => void;
  /** Scrolls so that the stack is in view. */
  reveal: (pick: Pick) => void;
  /** @returns the bay at the top of the view */
  bayInView: () => string;
  /** @returns every bay on the row at the top of the view (wide floors set two side by side) */
  baysInView: () => string[];
  /** @returns the stack's middle on the screen, css px (none: no such stack) */
  spotOf: (pick: Pick) => { x: number; y: number } | null;
  /** @returns the stack's radius on the screen, css px */
  radius: () => number;
  /** @returns the layout now */
  layout: () => Layout;
  end: () => void;
}

// css px of floor drawn per art px at one device pixel per css pixel; art px a tile is tall
const ART_CSS = 3, TILE_ART = 120;
// how many art px beyond the view a tile may be and still be kept
const KEEP_ART = 100;
// art px: a stack's radius
const STACK_RADIUS = 8.5;
// the words on a cage place whose set is sold
const SOLD_WORDS = 'SOLD';
// the word on the stack of the tyre already on the chosen car
const ON_CAR_WORDS = 'ON CAR';
// the brands whose names are too long for a stack's width
const SHORT_NAMES: Record<string, string> = { tomson: 'M. TOMSON', goodwrench: 'BF WRENCH' };

/** Everything one floor holds. */
interface FloorState {
  box: HTMLElement;
  content: HTMLElement;
  pickCanvas: HTMLCanvasElement;
  tiles: Map<number, HTMLCanvasElement>;
  taps: HTMLElement[];
  floor: Layout;
  scale: StackScale;
  device: number;   // device px an art px covers
  isOver: boolean;
  frame: number;
  spin: number;
  model: () => FloorModel;
  calls: FloorCalls;
}

/** One place on the floor and what stands there. */
interface Stand { tyre: string; x: number; y: number; wear: number; pick: Pick }

/** @returns the middle of a stack on the floor, or in the cage */
function standingOf(floor: Layout, pick: Pick): { x: number; y: number } | null {
  if (pick.kind === 'used') return floor.cage.spots[pick.place] ?? null;
  return floor.items.find((item) => item.tyre === pick.tyre) ?? null;
}

/** @returns whether two picks are the same stack */
function samePick(one: Pick | null, other: Pick | null): boolean {
  if (!one || !other || one.kind !== other.kind) return false;
  return one.kind === 'new' ? one.tyre === (other as { tyre: string }).tyre
    : one.place === (other as { place: number }).place;
}

/** @returns the stacks that stand on the floor now, the cage's sold sets not among them */
function standsOf(state: FloorState): Stand[] {
  const stands: Stand[] = state.floor.items.map((item) => ({ tyre: item.tyre, x: item.x,
    y: item.y, wear: 0, pick: { kind: 'new', tyre: item.tyre } }));
  for (const set of state.model().cage) {
    const spot = state.floor.cage.spots[set.place];
    if (!set.isSold) {
      stands.push({ tyre: set.tyre, x: spot.x, y: spot.y, wear: set.wear,
        pick: { kind: 'used', place: set.place } });
    }
  }
  return stands;
}

/** @returns how a stack looks: grey when it fits none of your cars, faded by a brand picked */
function lookOf(state: FloorState, stand: Stand): StackLook {
  const model = state.model(), fit = model.fitOf(stand.tyre);
  const isOther = model.brand !== 'all' && tyreOf(stand.tyre).brand !== model.brand;
  return { tyre: stand.tyre, wear: stand.wear, isGrey: fit === 'none', mark: fit === 'other',
    fade: stand.pick.kind === 'new' && isOther ? 0.4 : 1 };
}

/** Paints one tile: the scenery, then every stack that reaches into it. */
function paintTile(state: FloorState, index: number, canvas: HTMLCanvasElement): void {
  const { floor, device } = state, top = index * TILE_ART;
  const bottom = Math.min(floor.height, top + TILE_ART), picked = state.model().picked;
  canvas.width = floor.width * device;
  canvas.height = (bottom - top) * device;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.setTransform(device, 0, 0, device, 0, -top * device);
  paintScene(ctx, floor, { top, bottom });
  ctx.restore();
  for (const stand of standsOf(state)) {
    const isOut = stand.y + STACK_BOX / 2 < top || stand.y - STACK_BOX / 2 > bottom;
    if (isOut || samePick(stand.pick, picked)) continue;
    drawFloorStack(ctx, { x: stand.x * device, y: (stand.y - top) * device }, state.scale,
      lookOf(state, stand));
  }
}

/** Makes the tiles near the view and drops the ones far from it. */
function showTiles(state: FloorState): void {
  const { floor, scale, box, tiles } = state, view = box.scrollTop / scale.cssPerArt;
  const first = Math.max(0, Math.floor((view - KEEP_ART) / TILE_ART));
  const last = Math.floor((view + box.clientHeight / scale.cssPerArt + KEEP_ART) / TILE_ART);
  for (const [index, canvas] of tiles) {
    if (index < first || index > last) {
      canvas.remove();
      tiles.delete(index);
    }
  }
  for (let index = first; index <= last && index * TILE_ART < floor.height; index++) {
    if (tiles.has(index)) continue;
    const canvas = document.createElement('canvas'), rows = Math.min(floor.height,
      (index + 1) * TILE_ART) - index * TILE_ART;
    canvas.className = 'whtile';
    canvas.style.cssText = `top:${index * TILE_ART * scale.cssPerArt}px;`
      + `width:${floor.width * scale.cssPerArt}px;height:${rows * scale.cssPerArt}px`;
    state.content.insertBefore(canvas, state.pickCanvas);
    tiles.set(index, canvas);
    paintTile(state, index, canvas);
  }
}

/** Puts the picked stack's own canvas over its place and keeps it turning. */
function placePick(state: FloorState): void {
  const { scale, device, pickCanvas } = state, picked = state.model().picked;
  const isSold = !!picked && picked.kind === 'used' && state.model().cage[picked.place].isSold;
  const spot = picked && !isSold ? standingOf(state.floor, picked) : null;
  pickCanvas.hidden = !spot;
  cancelAnimationFrame(state.spin);
  if (!spot || !picked) return;
  pickCanvas.width = pickCanvas.height = STACK_BOX * device;
  const size = STACK_BOX * scale.cssPerArt;
  pickCanvas.style.cssText = `left:${(spot.x - STACK_BOX / 2) * scale.cssPerArt}px;`
    + `top:${(spot.y - STACK_BOX / 2) * scale.cssPerArt}px;width:${size}px;height:${size}px`;
  const turn = (): void => {
    if (state.isOver || !state.box.isConnected) return;
    const model = state.model(), now = model.picked;
    if (!now) return;
    const set = now.kind === 'used' ? model.cage[now.place] : null;
    const stand: Stand = { tyre: set ? set.tyre : (now as { tyre: string }).tyre, x: 0, y: 0,
      wear: set ? set.wear : 0, pick: now };
    drawPickedStack(pickCanvas, scale, { ...lookOf(state, stand), fade: 1, liftAt: model.liftAt });
    state.spin = requestAnimationFrame(turn);
  };
  turn();
}

/** Puts a brand's name on its run of tape. */
function addTapeWords(place: (cls: string, tag: string, area: { x: number; y: number; w: number;
  h: number }) => HTMLElement, tape: Layout['tapes'][number],
look: { unit: number; isFaded: boolean }): void {
  const label = place('whtape', 'div', { x: tape.x, y: tape.top + 0.4, w: tape.width - 1, h: 5 });
  const words = SHORT_NAMES[tape.brand] ?? TYRE_BRANDS.find((each) => each.id === tape.brand)!.name;
  label.textContent = words;
  label.classList.toggle('fade', look.isFaded);
  label.style.fontSize = Math.max(10, Math.min(14, Math.floor((tape.width * look.unit - 5)
    / (words.length * 0.44)))) + 'px';
}

/** Lays a button over every stack, and the names on the brand tape. */
function addTaps(state: FloorState): void {
  state.taps.forEach((tap) => tap.remove());
  state.taps.length = 0;
  const { floor, scale } = state, model = state.model();
  const place = (cls: string, tag: string, area: { x: number; y: number; w: number;
    h: number }): HTMLElement => {
    const element = document.createElement(tag);
    element.className = cls;
    element.style.cssText = `left:${area.x * scale.cssPerArt}px;top:${area.y * scale.cssPerArt}`
      + `px;width:${area.w * scale.cssPerArt}px;height:${area.h * scale.cssPerArt}px`;
    state.content.appendChild(element);
    state.taps.push(element);
    return element;
  };
  for (const item of floor.items) {
    const tap = place('whstk', 'button', { x: item.x - CELL / 2, y: item.y - CELL / 2 - 1,
      w: CELL, h: CELL + 2 });
    tap.setAttribute('aria-label', tyreOf(item.tyre).name);
    tap.addEventListener('click', () => state.calls.onPick({ kind: 'new', tyre: item.tyre }));
    if (item.tyre === model.onCar) {
      place('whoncar', 'div', { x: item.x - CELL / 2, y: item.y + 1, w: CELL, h: 6 }).textContent =
        ON_CAR_WORDS;
    }
  }
  for (const set of model.cage) {
    const spot = floor.cage.spots[set.place];
    if (set.isSold) {
      place('whsold', 'div', { x: spot.x - 9, y: spot.y - 4, w: 18, h: 8 }).textContent =
        SOLD_WORDS;
      continue;
    }
    const tap = place('whstk', 'button', { x: spot.x - 9, y: spot.y - 9, w: 18, h: 18 });
    tap.setAttribute('aria-label', 'used ' + tyreOf(set.tyre).name);
    tap.addEventListener('click', () => state.calls.onPick({ kind: 'used', place: set.place }));
  }
  for (const tape of floor.tapes) {
    addTapeWords(place, tape, { unit: scale.cssPerArt,
      isFaded: model.brand !== 'all' && model.brand !== tape.brand });
  }
}

/** Lays the floor out for the box's width and makes everything on it. */
function build(state: FloorState): void {
  const dpr = window.devicePixelRatio || 1;
  state.device = Math.max(2, Math.round(ART_CSS * dpr));
  const cssPerArt = state.device / dpr;
  state.scale = { dpr, cssPerArt };
  state.floor = layoutFloor(Math.floor(state.box.clientWidth / cssPerArt));
  state.content.style.width = state.floor.width * cssPerArt + 'px';
  state.content.style.height = state.floor.height * cssPerArt + 'px';
  state.tiles.forEach((canvas) => canvas.remove());
  state.tiles.clear();
  addTaps(state);
  showTiles(state);
  placePick(state);
}

/** Scrolls the box so this art row is at its top. */
function scrollToArt(state: FloorState, art: number): void {
  state.box.scrollTo({ top: Math.max(0, art * state.scale.cssPerArt), behavior: 'smooth' });
}

/** @returns the layout's bay at this art row of the view's top */
function bayAt(state: FloorState): string {
  const probe = (state.box.scrollTop + state.box.clientHeight * 0.3) / state.scale.cssPerArt;
  let found = BAYS[0].id, best = -1;
  for (const bay of state.floor.bays) {
    if (bay.y - 4 <= probe && bay.y > best) {
      found = bay.def.id;
      best = bay.y;
    }
  }
  return found;
}

/**
 * The floor's lettering is the menu's pixel face: tiles painted before it arrived are painted
 * again when it has.
 */
function repaintWhenFaceArrives(state: FloorState): void {
  if (isFaceReady()) return;
  document.fonts.load('700 16px R3Head').then(() => {
    if (!state.isOver) state.tiles.forEach((canvas, index) => paintTile(state, index, canvas));
  }, () => undefined);
}

/**
 * Makes the floor.
 * @param host where the box goes
 * @param model what it shows now
 * @param calls what it tells the screen
 * @returns the floor (the caller places the box, then calls resize)
 */
export function createFloor(host: HTMLElement, model: () => FloorModel,
  calls: FloorCalls): Floor {
  const box = document.createElement('div'), content = document.createElement('div');
  const pickCanvas = document.createElement('canvas');
  box.className = 'whbox';
  content.className = 'whcontent';
  pickCanvas.className = 'whpick';
  pickCanvas.setAttribute('aria-hidden', 'true');
  content.appendChild(pickCanvas);
  box.appendChild(content);
  host.appendChild(box);
  const state: FloorState = { box, content, pickCanvas, tiles: new Map(), taps: [],
    floor: layoutFloor(1), scale: { dpr: 1, cssPerArt: ART_CSS }, device: ART_CSS, isOver: false,
    frame: 0, spin: 0, model, calls };
  repaintWhenFaceArrives(state);
  box.addEventListener('scroll', () => {
    if (state.frame) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = 0;
      showTiles(state);
      calls.onScroll();
    });
  }, { passive: true });
  return {
    box,
    resize() {
      const dpr = window.devicePixelRatio || 1, device = Math.max(2, Math.round(ART_CSS * dpr));
      if (state.tiles.size && device === state.device
        && Math.floor(box.clientWidth / (device / dpr)) === state.floor.width) {
        showTiles(state);
        return;
      }
      const art = box.scrollTop / state.scale.cssPerArt;
      build(state);
      box.scrollTop = art * state.scale.cssPerArt;
    },
    repaint() {
      state.tiles.forEach((canvas, index) => paintTile(state, index, canvas));
      addTaps(state);
      placePick(state);
    },
    scrollToBay(bayId) {
      const bay = state.floor.bays.find((each) => each.def.id === bayId);
      if (bay) scrollToArt(state, bay.y - 6);
    },
    scrollToCage: () => scrollToArt(state, 0),
    reveal(pick) {
      const spot = standingOf(state.floor, pick);
      if (!spot) return;
      const unit = state.scale.cssPerArt, down = spot.y * unit;
      if (down - 40 < box.scrollTop || down + 60 > box.scrollTop + box.clientHeight) {
        scrollToArt(state, spot.y - box.clientHeight / unit / 2);
      }
    },
    bayInView: () => bayAt(state),
    baysInView() {
      const rows = [state.floor.bays.find((bay) => bay.def.id === bayAt(state))!.y];
      // (at the very bottom the last bays cannot reach the top: they count as in view)
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) {
        rows.push(state.floor.bays[state.floor.bays.length - 1].y);
      }
      return state.floor.bays.filter((bay) => rows.includes(bay.y)).map((bay) => bay.def.id);
    },
    spotOf(pick) {
      const spot = standingOf(state.floor, pick);
      if (!spot) return null;
      const rect = box.getBoundingClientRect(), unit = state.scale.cssPerArt;
      return { x: rect.left + spot.x * unit, y: rect.top + spot.y * unit - box.scrollTop };
    },
    radius: () => STACK_RADIUS * state.scale.cssPerArt,
    layout: () => state.floor,
    end() {
      state.isOver = true;
      cancelAnimationFrame(state.spin);
      cancelAnimationFrame(state.frame);
      box.remove();
    },
  };
}
