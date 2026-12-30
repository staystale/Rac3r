// render/parkedbake.ts - YOUR PARKED CARS IN ONE PICTURE (?homegarage): the cars standing outside a
// Story home, asleep and not moving, are painted once onto one screen-sized layer and put on the
// screen with one blit a frame, in place of a picture painted afresh for every car every frame
// (250 cars cost 3 x a plain hub). Each car is painted with the very same call the live car uses
// (render/screen.ts drawSharpCar), only onto the layer, so a baked car is the live car's pixels.
// The layer is made in small steps (BAKE_BUDGET_MS a frame) once the camera has stood still, and
// the cars not yet in it are drawn live. A car that moves, changes or is replaced leaves the layer
// in the same frame: its tiles are painted again from the cars still in them, and it is drawn live.
// A change of view (zoom, camera, screen size, light) drops the whole layer to live drawing until
// the view is still again. The cars' own pictures are freed as they are baked.
import type { RenderCar } from './types.ts';
import type { CarPicture } from './cars.ts';

/** A parked car as the traffic keeps it (ai/trafficParked.ts ParkedCar), what the bake reads. */
export interface HomeParked { car: RenderCar; asleep: boolean; isHome?: boolean }

/** What the bake needs of the screen passes (render/screen.ts ScreenCtx). */
export interface BakeScreen {
  canvas: HTMLCanvasElement;
  mainCtx: CanvasRenderingContext2D;
  toScreenX: (worldX: number) => number;
  toScreenY: (worldY: number) => number;
  paintCarPicture: (car: RenderCar, enlarge: number) => CarPicture;
  releaseCarPicture: (car: RenderCar) => void;
}

/** The frame's sharp-car scale (render/screen.ts SharpScale). */
export interface BakeScale { devPerCss: number; enlarge: number; scale: number; subX: number;
  subY: number }

/** Draws one car as the live frame does, on the screen it is given (render/screen.ts). */
export type DrawCar<Screen> = (screen: Screen, car: RenderCar, sharp: BakeScale) => void;

// device px: a tile of the layer (a car leaving paints the tiles it touched again)
const TILE_PX = 128;
// ms of baking a frame, and the frames the view must have stood still before baking starts
const BAKE_BUDGET_MS = 2, SETTLE_FRAMES = 8;
// the baked cars read in full each frame (a round: the baked cars in turn)
const LOOK_PER_FRAME = 16;
// device px past the screen's edge beyond which a car is not baked
const FAR_PX = 400;

/** The numbers objects are known by, and how many have one. */
type Ids = WeakMap<object, number> & { count: number };

/** One car in the layer: where it was baked, what it looked like, the tiles it touches. */
interface Baked { car: RenderCar; x: number; y: number; heading: number; sign: string;
  tiles: number[] }

/**
 * A short text of a car's own state, to see that it is as it was baked: every number, word and
 * flag it holds, and which object each reference is.
 * @param car the car
 * @param ids the numbers the objects are known by
 * @returns the text
 */
function signOf(car: RenderCar, ids: Ids): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(car as unknown as Record<string, unknown>)) {
    if (value === null || value === undefined || typeof value === 'function') continue;
    if (typeof value !== 'object') {
      parts.push(key + '=' + String(value));
      continue;
    }
    let known = ids.get(value);
    if (known === undefined) ids.set(value, known = ++ids.count);
    parts.push(key + '#' + known + (Array.isArray(value) ? ':' + value.length : ''));
  }
  return parts.join(',');
}

/** The parked-cars layer: one per renderer. */
export class ParkedBake<Screen extends BakeScreen = BakeScreen> {
  // (the tools read these off window.__game.bakeStats: cars in the layer, ever baked, ever removed)
  readonly stats = { inLayer: 0, baked: 0, removed: 0 };
  private layer: HTMLCanvasElement | null = null;
  private layerCtx: CanvasRenderingContext2D | null = null;
  // the screen passes' context with the layer's canvas in place of the screen's
  private onLayer: Screen | null = null;
  private viewKey = '';
  private stillFor = 0;
  private round = 0;
  private columns = 0;
  private baked: Baked[] = [];
  private readonly members = new Set<RenderCar>();
  private readonly tiles = new Map<number, Baked[]>();
  private readonly ids: Ids = Object.assign(new WeakMap<object, number>(), { count: 0 });

  private readonly drawCar: DrawCar<Screen>;

  /** @param drawCar draws one car on the screen it is given, as the live frame does */
  constructor(drawCar: DrawCar<Screen>) {
    this.drawCar = drawCar;
  }

  /** Frees the layer and forgets every baked car. */
  reset(): void {
    this.baked = [];
    this.members.clear();
    this.tiles.clear();
    if (this.layer) this.layer.width = this.layer.height = 0;
    this.layer = this.layerCtx = this.onLayer = null;
  }

  /**
   * The parked cars' step of one frame: drops cars that changed, bakes a few more when the view
   * has stood still, and blits the layer.
   * @param screen the screen passes' context
   * @param sharp the frame's sharp-car scale
   * @param rows the traffic's parked cars (those of your home are baked)
   * @param key the view's make-up in a text: when it changes the layer is dropped
   * @returns the cars the layer holds (not to be drawn again)
   */
  frame(screen: Screen, sharp: BakeScale, rows: HomeParked[] | undefined, key: string):
    Set<RenderCar> {
    const home = (rows ?? []).filter((row) => row.isHome);
    if (!home.length || key !== this.viewKey) {
      this.viewKey = key;
      this.stillFor = 0;
      if (this.layer) this.reset();
      return this.members;
    }
    this.stillFor++;
    if (this.layer) this.dropChanged(screen, sharp, new Map(home.map((row) => [row.car, row])));
    if (this.stillFor >= SETTLE_FRAMES) this.bakeMore(screen, sharp, home);
    if (this.layer && this.baked.length) {
      const { mainCtx } = screen;
      mainCtx.save();
      mainCtx.setTransform(1, 0, 0, 1, 0, 0);
      mainCtx.imageSmoothingEnabled = false;
      mainCtx.drawImage(this.layer, 0, 0);
      mainCtx.restore();
    }
    this.stats.inLayer = this.members.size;
    return this.members;
  }

  /** Makes the layer at the screen's size when there is none. */
  private ensureLayer(screen: Screen): void {
    if (this.layer && this.layerCtx) return;
    this.layer = document.createElement('canvas');
    this.layer.width = screen.canvas.width;
    this.layer.height = screen.canvas.height;
    this.columns = Math.ceil(screen.canvas.width / TILE_PX);
    this.layerCtx = this.layer.getContext('2d')!;
    this.onLayer = { ...screen, mainCtx: this.layerCtx };
  }

  /** Paints a car onto the layer as the live frame would, and frees its own picture. */
  private paintOnto(screen: Screen, car: RenderCar, sharp: BakeScale): void {
    const target = this.layerCtx!;
    target.imageSmoothingEnabled = true;
    target.imageSmoothingQuality = screen.mainCtx.imageSmoothingQuality;
    this.drawCar(this.onLayer!, car, sharp);
    screen.releaseCarPicture(car);
  }

  /** The tiles a car touches, from its picture's reach round its middle (device px). */
  private tilesOf(screen: Screen, car: RenderCar, sharp: BakeScale, reachPx: number): number[] {
    const middleX = screen.toScreenX(car.x) * sharp.devPerCss + sharp.subX;
    const middleY = screen.toScreenY(car.y) * sharp.devPerCss + sharp.subY;
    const rows = Math.ceil(screen.canvas.height / TILE_PX), out: number[] = [];
    const firstX = Math.max(0, Math.floor((middleX - reachPx) / TILE_PX));
    const lastX = Math.min(this.columns - 1, Math.floor((middleX + reachPx) / TILE_PX));
    const firstY = Math.max(0, Math.floor((middleY - reachPx) / TILE_PX));
    const lastY = Math.min(rows - 1, Math.floor((middleY + reachPx) / TILE_PX));
    for (let row = firstY; row <= lastY; row++) {
      for (let col = firstX; col <= lastX; col++) out.push(row * this.columns + col);
    }
    return out;
  }

  /** Bakes one car: paints it onto the layer and notes its tiles. */
  private bakeOne(screen: Screen, car: RenderCar, sharp: BakeScale): void {
    const picture = screen.paintCarPicture(car, sharp.enlarge);
    const reach = Math.hypot(Math.max(picture.originX, picture.canvas.width - picture.originX),
      Math.max(picture.originY, picture.canvas.height - picture.originY)) * sharp.scale;
    const touched = this.tilesOf(screen, car, sharp, reach);
    this.paintOnto(screen, car, sharp);
    const entry: Baked = { car, x: car.x, y: car.y, heading: car.heading,
      sign: signOf(car, this.ids), tiles: touched };
    this.baked.push(entry);
    this.members.add(car);
    for (const tile of touched) {
      const list = this.tiles.get(tile) ?? [];
      list.push(entry);
      this.tiles.set(tile, list);
    }
    this.stats.baked++;
  }

  /** Takes a car out of the layer at once: its tiles are painted again from the cars left. */
  private remove(screen: Screen, entry: Baked, sharp: BakeScale): void {
    this.baked = this.baked.filter((each) => each !== entry);
    this.members.delete(entry.car);
    this.stats.removed++;
    const target = this.layerCtx!;
    for (const tile of entry.tiles) {
      const list = (this.tiles.get(tile) ?? []).filter((each) => each !== entry);
      this.tiles.set(tile, list);
      const left = (tile % this.columns) * TILE_PX, top = Math.floor(tile / this.columns) * TILE_PX;
      target.save();
      target.beginPath();
      target.rect(left, top, TILE_PX, TILE_PX);
      target.clip();
      target.clearRect(left, top, TILE_PX, TILE_PX);
      for (const each of list) this.paintOnto(screen, each.car, sharp);
      target.restore();
    }
  }

  /** Whether a baked car is still as it was baked (not stepped, moved or changed). */
  private isSame(entry: Baked, parked: Map<RenderCar, HomeParked>, isFull: boolean): boolean {
    const row = parked.get(entry.car), car = entry.car;
    if (!row || !row.asleep) return false;
    if (car.x !== entry.x || car.y !== entry.y || car.heading !== entry.heading) return false;
    return !isFull || signOf(car, this.ids) === entry.sign;
  }

  /** Takes the baked cars that moved or changed out of the layer (some are read in full). */
  private dropChanged(screen: Screen, sharp: BakeScale, parked: Map<RenderCar, HomeParked>): void {
    const total = this.baked.length, from = total ? this.round % total : 0;
    [...this.baked].forEach((entry, index) => {
      const isFull = (index - from + total) % total < LOOK_PER_FRAME;
      if (!this.isSame(entry, parked, isFull)) this.remove(screen, entry, sharp);
    });
    this.round = total ? (from + LOOK_PER_FRAME) % total : 0;
  }

  /** Whether a car is far past the screen's edge (it is not drawn, so it is not baked). */
  private isFarOff(screen: Screen, car: RenderCar, sharp: BakeScale): boolean {
    const middleX = screen.toScreenX(car.x) * sharp.devPerCss + sharp.subX;
    const middleY = screen.toScreenY(car.y) * sharp.devPerCss + sharp.subY;
    return middleX < -FAR_PX || middleY < -FAR_PX || middleX > screen.canvas.width + FAR_PX
      || middleY > screen.canvas.height + FAR_PX;
  }

  /** Bakes the cars not yet in the layer, in the traffic's order, for BAKE_BUDGET_MS. */
  private bakeMore(screen: Screen, sharp: BakeScale, home: HomeParked[]): void {
    const began = performance.now();
    for (const row of home) {
      if (this.members.has(row.car) || !row.asleep) continue;
      if (this.isFarOff(screen, row.car, sharp)) continue;
      if (performance.now() - began > BAKE_BUDGET_MS) break;
      this.ensureLayer(screen);
      this.bakeOne(screen, row.car, sharp);
    }
  }
}
