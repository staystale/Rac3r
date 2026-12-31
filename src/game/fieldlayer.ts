// game/fieldlayer.ts - THE LAYER OF FIELDS over the game while the level changes under it
// (?flyfields; game/flyfields.ts): strips of the land (render/flyview.ts), one screen each, in one
// long scenery that moves by a CSS transform animation, which the browser's compositor keeps
// running however busy the page is (as game/transit.ts). Its place is a distance along the trip,
// m; strips are added ahead and used again once they have left the screen, so it has no end and a
// fixed amount of memory. Its way is laid only as far as there are strips: past the last one it
// would slow to a stop, never show a gap; each new strip moves that end on before it is met.
import type { FlyView, StripSize } from '../render/flyview.ts';

// the layer's place among the page's (over the game's canvases, under the menu)
const LAYER_Z = '15';
// s: the slowing at the end of the strips in hand; of the rain's change to the new level's
const BRAKE_S = 1.2, RAIN_EASE_S = 0.5;
// screens behind the screen's edge a strip is used again
const SPARE_SCREENS = 0.5;
// how much of the falling rain's light the night takes
const RAIN_NIGHT_SHARE = 0.6;

/** What the layer needs to know of the trip. */
export interface LayerPlan {
  size: StripSize;
  /** +1 the land moves down the screen (flying north), -1 up */
  way: number;
  /** m / s on the wall clock */
  speed: number;
  /** ?flysharp: the rain follows the weather as it is, without an easing of its own */
  isSharp?: boolean;
  /** ?flywarm: strips behind are taken off as they pass, the rest freed one a frame at the end */
  isSpread?: boolean;
}
/** One look of the land (the level left, the level flown to): its strips by index. */
interface LookGroup { box: HTMLElement; strips: Map<number, HTMLCanvasElement> }
/** The way laid: from a place at a time of the animation, at the speed, to the end. */
interface LaidWay { from: number; until: number }

/** @returns a full-size box that takes no taps */
function makeBox(style: Partial<CSSStyleDeclaration>): HTMLElement {
  const box = document.createElement('div');
  Object.assign(box.style, { position: 'absolute', inset: '0', pointerEvents: 'none' }, style);
  return box;
}

/** @returns the CSS that puts the scenery at a place, m along the trip */
const shiftTo = ({ way, size }: LayerPlan, place: number): string =>
  `translate3d(0, ${(way * place * size.cssPerM).toFixed(3)}px, 0)`;

/**
 * The scenery's motion: at the speed to a brake, then to a stop at the end of the way laid, which
 * is moved on before the brake is met.
 * @param scenery the moving box
 * @param plan the way and the speed
 * @param stats what the fly used (the tools)
 * @returns its calls
 */
function createMotion(scenery: HTMLElement, plan: LayerPlan, stats: FlyView['stats']) {
  const { speed } = plan, brakeM = speed * BRAKE_S / 2;
  let motion: Animation | null = null, laid: LaidWay = { from: 0, until: 0 };
  // ?flyhand: the place the game's own frame step has set (null: the animation moves it)
  let scripted: number | null = null;
  const steadyMs = () => Math.max(0, laid.until - brakeM - laid.from) / speed * 1000;
  const frames = () => [
    { transform: shiftTo(plan, laid.from), offset: 0, easing: 'linear' },
    { transform: shiftTo(plan, laid.until - brakeM),
      offset: steadyMs() / (steadyMs() + BRAKE_S * 1000),
      // (speed falling evenly to nothing: a parabola)
      easing: 'cubic-bezier(0.3333, 0.6667, 0.6667, 1)' },
    { transform: shiftTo(plan, laid.until), offset: 1 }];
  const placeNow = (): number => {
    if (scripted !== null) return scripted;
    const time = Number(motion?.currentTime ?? 0), steady = steadyMs();
    if (time <= steady) return laid.from + speed * time / 1000;
    const share = Math.min(1, (time - steady) / (BRAKE_S * 1000));
    return laid.until - brakeM * (1 - share) * (1 - share);
  };
  // ?flyhand: the scenery is put at a place by script (the frame step), not by the animation
  const setPlace = (place: number): void => {
    scripted = place;
    scenery.style.transform = shiftTo(plan, place);
  };
  const run = (from: number, until: number) => {
    laid = { from, until: Math.max(until, from + brakeM) };
    motion?.cancel();
    motion = scenery.animate(frames(), { duration: steadyMs() + BRAKE_S * 1000,
      fill: 'forwards' });
    motion.startTime = document.timeline.currentTime;
  };
  return {
    /** Sets it moving from a place in this frame, to stop at another. */
    run,
    /** @returns the place now, m along the trip */
    placeNow,
    isOn: () => !!motion || scripted !== null,
    setPlace,
    /** ?flyhand: the animation ends and the script takes the scenery on from a place. */
    handOver(place: number): void {
      motion?.cancel();
      motion = null;
      setPlace(place);
    },
    /** Moves the way's end on (from the brake it gathers speed again from where it is). */
    extend(until: number): void {
      if (!motion || until <= laid.until) return;
      if (Number(motion.currentTime) >= steadyMs()) {
        stats.slowed++;
        run(placeNow(), until);
        return;
      }
      laid.until = until;
      const effect = motion.effect as KeyframeEffect;
      effect.updateTiming({ duration: steadyMs() + BRAKE_S * 1000 });
      effect.setKeyframes(frames());
    },
    setPaused(isPaused: boolean): void {
      if (isPaused) motion?.pause();
      else motion?.play();
    },
    stop: () => motion?.cancel(),
  };
}

/**
 * The rain and snow falling over the fields: the game's own drops on a canvas over the layer.
 * @param root the layer
 * @param view the renderer's fly calls
 * @param easeS s the rain takes to follow a change of the weather (0: it follows at once)
 * @returns draws a frame of it: the wall-clock step (s), the rain and snow (0..1), the darkness
 */
function createFieldRain(root: HTMLElement, view: FlyView, easeS: number) {
  let canvas: HTMLCanvasElement | null = null, rainNow = -1, snowNow = 0;
  return (wallDt: number, sky: { rain: number; snow: number; darkness: number }): void => {
    // (the new level's weather comes on over a moment, not in one frame)
    const ease = rainNow < 0 || !easeS ? 1 : 1 - Math.exp(-wallDt / easeS);
    rainNow = Math.max(0, rainNow) + (sky.rain - Math.max(0, rainNow)) * ease;
    snowNow += (sky.snow - snowNow) * ease;
    if (!canvas) {
      if (rainNow <= 0 && snowNow <= 0) return;
      canvas = view.newRain();
      Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%',
        height: '100%', imageRendering: 'pixelated' });
      root.append(canvas);
    }
    const c2d = canvas.getContext('2d')!;
    canvas.style.opacity = String(1 - RAIN_NIGHT_SHARE * sky.darkness);
    c2d.clearRect(0, 0, canvas.width, canvas.height);
    view.drawRainOn(c2d, wallDt, rainNow, snowNow);
  };
}

/** Puts a strip in its place in the scenery (its index along the trip). */
function placeStrip({ size, way }: LayerPlan, index: number, canvas: HTMLCanvasElement): void {
  const middle = size.cssCentre + size.cssShift - way * index * size.stepM * size.cssPerM;
  Object.assign(canvas.style, { position: 'absolute', left: '0', width: size.cssWide + 'px',
    height: size.cssHigh + 'px', top: middle - size.cssHigh / 2 + 'px' });
}

/** The screen has another shape: the layer is scaled to cover it. */
function coverScreen(root: HTMLElement, size: StripSize): void {
  const cssHigh = size.highM * size.cssPerM;
  const scale = Math.max(1, innerWidth / size.cssWide, innerHeight / cssHigh);
  Object.assign(root.style, { width: size.cssWide + 'px', right: 'auto', bottom: 'auto',
    height: cssHigh + 'px', transformOrigin: '0 0', transform: `scale(${scale})` });
}

/**
 * Gives the canvases' memory back.
 * @param all the canvases
 * @param isSpread one a frame, not all in this one
 */
function releaseAll(all: HTMLCanvasElement[], isSpread: boolean): void {
  const canvas = all.pop();
  if (!canvas) return;
  canvas.width = canvas.height = 0;
  if (isSpread) requestAnimationFrame(() => releaseAll(all, true));
  else releaseAll(all, false);
}

/** Takes the strips an index test picks off the page; their canvases wait to be used again. */
function takeOff(strips: Map<number, HTMLCanvasElement>, spare: HTMLCanvasElement[],
  isPicked: (index: number) => boolean): void {
  for (const [index, canvas] of strips) {
    if (!isPicked(index)) continue;
    canvas.remove();
    strips.delete(index);
    spare.push(canvas);
  }
}

/**
 * The strips in the scenery: one look of the land, or two while the new one comes in.
 * @param scenery the moving box
 * @param plan the strips' size and way
 * @param view the renderer's fly calls (fresh canvases)
 * @returns its calls
 */
function createStrips(scenery: HTMLElement, plan: LayerPlan, view: FlyView) {
  const { size } = plan, spare: HTMLCanvasElement[] = [], looks: LookGroup[] = [];
  const count = () => {
    const strips = looks.reduce((sum, one) => sum + one.strips.size, spare.length);
    view.stats.mostStripMb = Math.max(strips * size.widthPx * size.heightPx * 4 / 1e6,
      view.stats.mostStripMb);
  };
  const retire = (place: number): void => {
    const behind = place - size.highM * (0.5 + SPARE_SCREENS);
    for (const { strips } of looks)
      takeOff(strips, spare, (index) => (index + 0.5) * size.stepM < behind);
  };
  return {
    /** The next strips are of another look, unseen as yet (the first one is seen). */
    beginLook(): void {
      const look = { box: makeBox({ opacity: looks.length ? '0' : '1' }),
        strips: new Map<number, HTMLCanvasElement>() };
      scenery.append(look.box);
      looks.push(look);
    },
    /** @returns true while two looks are on */
    isFading: () => looks.length > 1,
    /** @returns how far the place may go before the newest look's strips end, m along the trip */
    reach(): number {
      const { strips } = looks[looks.length - 1];
      let index = Math.min(...strips.keys());
      while (strips.has(index + 1)) index++;
      return (index + 0.5) * size.stepM - size.highM / 2;
    },
    /**
     * A canvas for the next strip: one that has left the screen, or a fresh one.
     * @param place the layer's place, m along the trip (-Infinity: it is not up yet)
     * @returns the canvas
     */
    canvas(place: number): HTMLCanvasElement {
      retire(place);
      return spare.pop() ?? view.newStrip(size);
    },
    /** Takes the strips that have left the screen off the page (they wait to be used again). */
    retire,
    /**
     * Takes the newest look's strips from an index on off the page: they are painted again.
     * @param from the first index
     */
    dropFrom: (from: number): void =>
      takeOff(looks[looks.length - 1].strips, spare, (index) => index >= from),
    /** Lays a painted strip on the newest look. */
    add(index: number, canvas: HTMLCanvasElement): void {
      const look = looks[looks.length - 1];
      placeStrip(plan, index, canvas);
      look.box.append(canvas);
      look.strips.set(index, canvas);
      count();
    },
    /**
     * The new look comes in over the old, the same land under both, then the old one goes.
     * @param fadeMs ms it takes
     * @param done called then
     */
    showLook(fadeMs: number, done: () => void): void {
      const [old, fresh] = looks;
      const fade = fresh.box.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: fadeMs, fill: 'forwards' });
      fade.onfinish = () => {
        fresh.box.style.opacity = '1';
        fade.cancel();
        old.box.remove();
        spare.push(...old.strips.values());
        looks.shift();
        done();
      };
    },
    /**
     * The memory is given back now, not when the canvases are collected.
     * @param isSpread one canvas a frame, not all in this one
     */
    free: (isSpread: boolean): void => releaseAll(
      [...spare, ...looks.flatMap((look) => [...look.strips.values()])], isSpread),
  };
}

/**
 * The layer.
 * @param plan the strips' size, the way and the speed
 * @param view the renderer's fly calls (fresh canvases, the rain)
 * @returns its calls
 */
export function createFieldLayer(plan: LayerPlan, view: FlyView) {
  const root = makeBox({ position: 'fixed', overflow: 'hidden', zIndex: LAYER_Z });
  const scenery = makeBox({ willChange: 'transform' });
  root.append(scenery);
  const motion = createMotion(scenery, plan, view.stats);
  const strips = createStrips(scenery, plan, view);
  strips.beginLook();
  const away = () => {
    motion.stop();
    root.remove();
    strips.free(!!plan.isSpread);
  };
  return {
    placeNow: motion.placeNow,
    setPlace: motion.setPlace,
    handOver: (place: number) => motion.handOver(place),
    setPaused: motion.setPaused,
    reach: strips.reach,
    beginLook: strips.beginLook,
    isFading: strips.isFading,
    drawRain: createFieldRain(root, view, plan.isSharp ? 0 : RAIN_EASE_S),
    cover: () => coverScreen(root, plan.size),
    /** ?flywarm: strips behind the screen are taken off the page one by one, as they pass */
    trim: (): void => {
      if (motion.isOn()) strips.retire(motion.placeNow());
    },
    /** Puts the layer up at a place, moving. */
    start(place: number): void {
      document.body.append(root);
      motion.run(place, strips.reach());
    },
    /** @returns a canvas to paint the next strip on */
    canvas: () => strips.canvas(motion.isOn() ? motion.placeNow() : -Infinity),
    /** ?flyworld: the strips from an index on, not on the screen yet, are to be painted again. */
    dropFrom(index: number): void {
      strips.dropFrom(index);
      motion.run(motion.placeNow(), strips.reach());
    },
    /** Lays a painted strip; the way goes on over it. */
    add(index: number, canvas: HTMLCanvasElement): void {
      strips.add(index, canvas);
      if (!strips.isFading()) motion.extend(strips.reach());
    },
    /** The new look comes in over the old in so many ms. */
    showLook: (fadeMs: number) => strips.showLook(fadeMs, () => motion.extend(strips.reach())),
    /**
     * Takes the layer away.
     * @param fadeMs ms it fades over (0: at once, the live game shows the same land under it)
     */
    end(fadeMs: number): void {
      if (!fadeMs || !root.isConnected) away();
      else {
        root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, fill: 'forwards' })
          .onfinish = away;
      }
    },
  };
}

export type FieldLayer = ReturnType<typeof createFieldLayer>;
