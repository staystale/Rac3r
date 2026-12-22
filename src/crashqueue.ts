// crashqueue.ts - THE CRASHES THE SIM NOTED, for the sound (audiocrash.ts): damage.ts
// hit() adds one note for each impact it resolves (a car, yours or an AI's), the game's sound
// code (game/crashsounds.ts) takes them every frame. A note only reads what hit() already
// computed; nothing here changes the sim. Capped, oldest dropped, so a run that never takes them
// (headless tools) cannot grow it.

import { CRASH_TYRE, CRASH_PARTS, SOUND_LEVELS } from './crashtable.ts';
import { CRASH_MATERIAL, LAYER_FROM, SILENT_FIX } from './crashmaterials.ts';
import type { MaterialId } from './crashmaterials.ts';
import { noteReportSound } from './reportsound.ts';

/** One impact: where, how big (the speed change m/s hit() works from), what it hit. */
export interface CrashNote {
  // the car that was hit (its position is read when the note is taken)
  car: { x: number; y: number };
  // m/s, the speed change of the impact (damage.ts hit(): size)
  size: number;
  // what the car hit (physics/punctures.ts: 'car', 'tyre', 'tyrestack', 'wall' ...), or null
  kind: string | null;
  // an exposed open wheel was struck (physics/openwheel.ts)
  isWheelHit: boolean;
  // who struck it, when `car` is the thing struck (a tyre): its sound is that car's
  striker?: object;
  // a tyre knocked by another loose object, not by a car
  isKnock?: boolean;
  // dB added to this impact's level (a light thing's tyre thud)
  trimDb?: number;
  // the speed into the thing hit and along it before the hit, m/s (a rail's layer: a glance)
  glance?: { intoMs: number; alongMs: number };
}

// notes held at most
const MAX_NOTES = 16;
const NOTES: CrashNote[] = [];

/**
 * Notes an impact.
 * @param note the impact
 */
export function noteCrash(note: CrashNote): void {
  NOTES.push(note);
  if (NOTES.length > MAX_NOTES) NOTES.shift();
}

// sim time (s) each tyre object last sounded
const TYRE_LAST = new WeakMap<object, number>();

/**
 * A loose tyre or tyre stack struck (cones/coneCar.ts hitByCar, cones/coneGrid.ts respond): noted
 * by its closing speed, at most once per CRASH_TYRE.cooldownS of sim time for each object.
 * @param obj the tyre object
 * @param closing the closing speed at it, m/s
 * @param clockS the cones' sim clock, s
 * @param striker the car that hit it (null: another loose object knocked it)
 * @param soundKind the kind the sound is picked by (a light thing plays the tyre thud)
 * @param trimDb dB added to its level
 */
export function noteTyreHit(obj: { x: number; y: number; kind: string }, closing: number,
  clockS: number, striker: object | null, soundKind = obj.kind, trimDb = 0): void {
  if (closing < CRASH_TYRE.from) {
    noteReportSound('crash', soundKind, closing, 'floor');
    return;
  }
  const last = TYRE_LAST.get(obj);
  if (last !== undefined && clockS >= last && clockS - last < CRASH_TYRE.cooldownS) {
    noteReportSound('crash', soundKind, closing, 'cooldown');
    return;
  }
  TYRE_LAST.set(obj, clockS);
  noteCrash({ car: obj, size: closing, kind: soundKind, isWheelHit: false,
    striker: striker ?? undefined, isKnock: !striker, ...(trimDb ? { trimDb } : {}) });
}

/** One object's layer: where, by what material, how big (m/s, as a hit's size), who struck it. */
export interface LayerNote {
  at: { x: number; y: number };
  material: MaterialId;
  size: number;
  // who struck it (a loose object's hit): its sound is that car's
  striker?: object;
  // dB added to this layer's level (a light flag pole's pole layer)
  trimDb?: number;
  // which object (the phone report's sound line)
  tag?: string;
}

// layer notes held at most
const LAYER_NOTES: LayerNote[] = [];

/**
 * Notes a layer to play at a place: the glass of a window breaking, the roll's
 * crunch, a wooden fence broken, a marshal hut smashed, a loose object hit.
 * @param note the layer
 */
export function noteLayer(note: LayerNote): void {
  if (note.size < LAYER_FROM) {
    noteReportSound('layer', note.material + (note.tag ?? ''), note.size, 'floor');
    return;
  }
  LAYER_NOTES.push(note);
  if (LAYER_NOTES.length > 16) LAYER_NOTES.shift();
}

/**
 * A loose object's number for the phone report's sound line.
 * @param obj the object
 * @returns '#' and its creation number, or ''
 */
function tagOf(obj: object): string {
  const num = (obj as { _n?: number })._n;
  return num === undefined ? '' : '#' + num;
}

// sim time (s) each loose object last sounded its layer
const LAYER_LAST = new WeakMap<object, number>();
// s: one loose object's layer sounds at most this often (a car pushing a pallet is not a drum roll)
const LAYER_COOLDOWN_S = 0.3;

/**
 * A loose object struck (cones/coneCar.ts hitByCar): its layer by its material and the closing
 * speed at it - not the car's speed change, so a car that barely slows still sounds a smashed
 * pallet.
 * @param obj the object
 * @param closing the closing speed at it, m/s
 * @param clockS the cones' sim clock, s
 * @param striker the car that hit it
 */
export function noteObjectHit(obj: { x: number; y: number; kind: string; mass?: number },
  closing: number, clockS: number, striker: object): void {
  if (SOUND_LEVELS.thudKinds.includes(obj.kind)) {
    noteSoftThud(obj, closing, clockS, striker);
    return;
  }
  const fix = SILENT_FIX[obj.kind];
  const material = fix ? fix.material : CRASH_MATERIAL[obj.kind];
  if (!material || material === 'none') {
    noteReportSound('layer', obj.kind + tagOf(obj), closing, 'nomaterial');
    return;
  }
  const last = LAYER_LAST.get(obj);
  if (last !== undefined && clockS >= last && clockS - last < LAYER_COOLDOWN_S) {
    noteReportSound('layer', material + tagOf(obj), closing, 'cooldown');
    return;
  }
  // (a pole board's hit from the tyre thud's floor up plays the layer's quietest;
  // the cooldown starts only for a hit that sounds)
  const isPoleFix = material === 'pole' && closing >= CRASH_TYRE.from;
  const size = isPoleFix ? Math.max(closing, LAYER_FROM) : closing;
  if (size >= LAYER_FROM) LAYER_LAST.set(obj, clockS);
  noteLayer({ at: obj, material, size, striker, tag: tagOf(obj),
    ...(fix && fix.db ? { trimDb: fix.db } : {}) });
}

/**
 * A light soft thing struck (a cone, a tape post, a bin, a sandbag, a box): the tyre
 * thud, trimmed by its mass against a tyre's, by the tyre's own floor, cooldown and
 * speed-scaled gain (noteTyreHit); silent for a car standing still beside it.
 * @param obj the object
 * @param closing the closing speed at it, m/s
 * @param clockS the cones' sim clock, s
 * @param striker the car that hit it
 */
function noteSoftThud(obj: { x: number; y: number; kind: string; mass?: number },
  closing: number, clockS: number, striker: object): void {
  const car = striker as { vx?: number; vy?: number };
  if (Math.hypot(car.vx ?? 0, car.vy ?? 0) < SOUND_LEVELS.thudMinCarMs) {
    noteReportSound('crash', obj.kind, closing, 'still');
    return;
  }
  const ratio = (obj.mass ?? SOUND_LEVELS.tyreKg) / SOUND_LEVELS.tyreKg;
  const trimDb = Math.max(SOUND_LEVELS.minDb, Math.min(0, SOUND_LEVELS.massDb * Math.log10(ratio)));
  noteTyreHit(obj, closing, clockS, striker, CRASH_TYRE.key, trimDb);
}

/**
 * Takes every layer noted since the last call.
 * @returns the notes, oldest first (a new array; empty when none)
 */
export function takeLayerNotes(): LayerNote[] {
  return LAYER_NOTES.length ? LAYER_NOTES.splice(0, LAYER_NOTES.length) : [];
}

/**
 * Takes every impact noted since the last call.
 * @returns the notes, oldest first (a new array; empty when none)
 */
export function takeCrashes(): CrashNote[] {
  return NOTES.length ? NOTES.splice(0, NOTES.length) : [];
}

/** A car in sliding contact: its speed along what it touches, m/s, what it touches, and when. */
export interface ScrapeNote {
  car: { x: number; y: number };
  speed: number;
  kind: string | null;
  // wall-clock ms of its latest contact step
  atMs: number;
}

// a contact step this recently (ms) still counts as sliding: the steps are 8 ms apart
export const SCRAPE_GRACE_MS = 100;
// cars held at most
const MAX_SCRAPES = 12;
const SCRAPES = new Map<object, ScrapeNote>();

/**
 * Notes a car in sliding contact this step (damage.ts hit(): a touch under the impact floor).
 * @param car the car
 * @param speed its speed along the contact, m/s
 * @param kind what it touches
 */
export function noteScrape(car: { x: number; y: number }, speed: number, kind: string | null):
    void {
  const nowMs = performance.now();
  const held = SCRAPES.get(car);
  if (held) {
    held.speed = speed;
    held.kind = kind;
    held.atMs = nowMs;
    return;
  }
  if (SCRAPES.size >= MAX_SCRAPES) {
    const first = SCRAPES.keys().next().value;
    if (first !== undefined) SCRAPES.delete(first);
  }
  SCRAPES.set(car, { car, speed, kind, atMs: nowMs });
}

/**
 * The cars still sliding (a contact step within SCRAPE_GRACE_MS); older ones are forgotten.
 * @returns the notes (the live objects: read them, do not keep them)
 */
export function activeScrapes(): ScrapeNote[] {
  const nowMs = performance.now(), out: ScrapeNote[] = [];
  for (const [key, note] of SCRAPES) {
    if (nowMs - note.atMs > SCRAPE_GRACE_MS) SCRAPES.delete(key);
    else out.push(note);
  }
  return out;
}

// CAR PARTS (crashtable.ts CRASH_PARTS): their own queues, so a pile-up's parts never push a car
// crash out of its queue.

/** A loose part's sound: it came off, hit something, or was driven over. */
export interface PartNote {
  part: { x: number; y: number; kind: string };
  why: 'off' | 'hit' | 'over';
  // m/s: the closing speed of a hit (0 for off and over)
  closing: number;
  // the car that hit or drove over it
  striker?: object;
}
const MAX_PART_NOTES = 24;
const PART_NOTES: PartNote[] = [];
// the cones' sim time, s (set each step: cones/coneStep.ts), for the cooldowns
let soundClockS = 0;
// sim time each part last sounded, and each (part, car) pair's for a drive-over
const PART_LAST = new WeakMap<object, number>();
const OVER_LAST = new WeakMap<object, WeakMap<object, number>>();

/**
 * The cones' sim clock, for the part cooldowns.
 * @param clockS sim time, s
 */
export function setSoundClock(clockS: number): void { soundClockS = clockS; }

/**
 * Whether a cooldown from `last` is still running.
 * @param last sim time it last sounded, or undefined
 * @returns true when too soon
 */
function isCooling(last: number | undefined): boolean {
  return last !== undefined && soundClockS >= last && soundClockS - last < CRASH_PARTS.cooldownS;
}

/**
 * A part sounds: it came off, hit a wall / a car / another object above the closing-speed floor,
 * or a car drove over it. At most once per cooldown for each part (a drive-over: for each
 * part and car).
 * @param part the part (a cones.ts object)
 * @param why off, hit or over
 * @param closing the closing speed of a hit, m/s
 * @param striker the car that hit it or drove over it
 */
export function notePart(part: { x: number; y: number; kind: string },
  why: 'off' | 'hit' | 'over', closing = 0, striker?: object): void {
  if (why === 'hit' && closing < CRASH_PARTS.hitFloor) {
    noteReportSound('part', part.kind + ' ' + why, closing, 'floor');
    return;
  }
  if (why === 'over' && striker) {
    let cars = OVER_LAST.get(part);
    if (!cars) OVER_LAST.set(part, cars = new WeakMap());
    if (isCooling(cars.get(striker))) {
      noteReportSound('part', part.kind + ' ' + why, closing, 'cooldown');
      return;
    }
    cars.set(striker, soundClockS);
  } else {
    if (isCooling(PART_LAST.get(part))) {
      noteReportSound('part', part.kind + ' ' + why, closing, 'cooldown');
      return;
    }
    PART_LAST.set(part, soundClockS);
  }
  PART_NOTES.push({ part, why, closing, striker });
  if (PART_NOTES.length > MAX_PART_NOTES) PART_NOTES.shift();
}

/**
 * Takes every part note since the last call.
 * @returns the notes (a new array; empty when none)
 */
export function takePartNotes(): PartNote[] {
  return PART_NOTES.length ? PART_NOTES.splice(0, PART_NOTES.length) : [];
}

/** A part sliding (or pushed along): its speed, m/s, and when its latest step was. */
export interface PartSlide { part: { x: number; y: number }; speed: number; atMs: number }
const MAX_SLIDES = 12;
const SLIDES = new Map<object, PartSlide>();

/**
 * A part moving along the ground this step at slideFrom m/s or more (sliding, or pushed along by
 * a car): the quiet part scrape.
 * @param part the part
 * @param speed its speed, m/s
 */
export function notePartSlide(part: { x: number; y: number }, speed: number): void {
  if (speed < CRASH_PARTS.slideFrom) return;
  const nowMs = performance.now(), held = SLIDES.get(part);
  if (held) {
    held.speed = speed;
    held.atMs = nowMs;
    return;
  }
  if (SLIDES.size >= MAX_SLIDES) {
    const first = SLIDES.keys().next().value;
    if (first !== undefined) SLIDES.delete(first);
  }
  SLIDES.set(part, { part, speed, atMs: nowMs });
}

/**
 * The parts still sliding (a step within SCRAPE_GRACE_MS); older ones are forgotten.
 * @returns the slides (live objects: read, do not keep)
 */
export function activePartSlides(): PartSlide[] {
  const nowMs = performance.now(), out: PartSlide[] = [];
  for (const [key, slide] of SLIDES) {
    if (nowMs - slide.atMs > SCRAPE_GRACE_MS) SLIDES.delete(key);
    else out.push(slide);
  }
  return out;
}

// THE WORLD'S HITS : an animal or a hay bale struck (cones/coneCar.ts), noted for
// game/moresounds.ts, which plays its sounds by the distance. Each object at most once per
// WORLD_HIT_COOLDOWN_S of sim time (a car pushing a sheep along is one hit, not fifty), and not
// below WORLD_HIT_MIN_MS of closing speed (a brush).
const WORLD_HIT_COOLDOWN_S = 0.5, WORLD_HIT_MIN_MS = 1.0, MAX_WORLD_NOTES = 16;

/** An animal or bale hit: what struck what, where, how hard. */
export interface WorldNote {
  /** 'sheep' | 'sheep-pop' | 'cow' | 'bale' */
  what: string;
  x: number; y: number;
  /** a number fixed by the object (its home), to pick its own recording */
  seed: number;
  closing: number;
}
const WORLD_NOTES: WorldNote[] = [];
const WORLD_LAST = new WeakMap<object, number>();

/**
 * Notes an animal or bale hit.
 * @param what 'sheep', 'sheep-pop' (it burst), 'cow' or 'bale'
 * @param obj the object (its home hx, hy fix its recording)
 * @param closing the closing speed at it, m/s
 * @param clockS the cones' sim clock, s
 */
export function noteWorldHit(what: string, obj: { x: number; y: number; hx?: number; hy?: number },
  closing: number, clockS: number): void {
  if (closing < WORLD_HIT_MIN_MS) return;
  const last = WORLD_LAST.get(obj);
  if (last !== undefined && clockS >= last && clockS - last < WORLD_HIT_COOLDOWN_S
    && what !== 'sheep-pop') return;
  WORLD_LAST.set(obj, clockS);
  const seed = Math.abs(Math.floor(Math.sin((obj.hx ?? obj.x) * 12.9898
    + (obj.hy ?? obj.y) * 78.233) * 43758));
  WORLD_NOTES.push({ what, x: obj.x, y: obj.y, seed, closing });
  if (WORLD_NOTES.length > MAX_WORLD_NOTES) WORLD_NOTES.shift();
}

/**
 * Takes this frame's animal and bale hits.
 * @returns the hits (the queue is emptied)
 */
export function takeWorldHits(): WorldNote[] {
  return WORLD_NOTES.splice(0, WORLD_NOTES.length);
}
