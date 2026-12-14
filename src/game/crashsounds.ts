// game/crashsounds.ts - THE GAME'S SIDE OF THE CRASH SOUNDS: takes what damage.ts
// hit() noted this frame (crashqueue.ts) - impacts and sliding contacts - decides which are heard
// (yours, or another car's by its distance) and hands them to the sound (audiocrash.ts). An impact
// is heard once even when both cars of a collision noted it. Heard in the race behind the menu
// too (owner 12-06; quieter: audio.ts MENU_RACE_LEVEL), silent at pause, behind
// the loading screen and in a walkthrough. Read only: nothing here changes the sim.
import { takeCrashes, activeScrapes, takePartNotes, activePartSlides,
  takeLayerNotes } from '../crashqueue.ts';
import { SCRAPE_HARD_KINDS, CRASH_PARTS } from '../crashtable.ts';
import { followCrashes } from '../audiocrash.ts';
import type { CrashEvent, ScrapeEvent } from '../audiocrash.ts';
import { stopSfx } from '../audiosfx.ts';
import type { PartNote, PartSlide } from '../crashqueue.ts';
import { game, shared } from './state.ts';
import { aiTrailers } from './rigstep.ts';
import { rolling } from '../roll.ts';
import { rollHeft } from '../audiorollheft.ts';
import type { HeftBody } from '../audiorollheft.ts';
import { isSirenQuiet } from './sirens.ts';
import { noteReportSound } from '../reportsound.ts';

// ms and m within which two notes are one collision (both cars note it): the louder is heard
const SAME_HIT_MS = 120, SAME_HIT_M = 6;
// the recent impacts heard: [ms, x, y, size]
const RECENT: number[][] = [];
// the frame's lists (reused)
const EVENTS: CrashEvent[] = [];
const SCRAPES: ScrapeEvent[] = [];
// ms of the previous frame (the voices' idle time)
let lastMs = 0;
// The cars in the race this frame (reused), and how near a car is to a crash for the
// crash to be its too, m, and s the sounds of an old race fade over at a RESTART
const LIVE = new Set<object>();
const PARTNER_M = 6, FLUSH_FADE_S = 0.04;

/**
 * Fills LIVE with the cars in the race: yours, its trailer, the field, the traffic not parked
 * (a car taken away is parked or dropped from the lists).
 */
function fillLiveCars(): void {
  LIVE.clear();
  LIVE.add(game.car);
  const trailer = (game.car as HeftBody).trailer;
  if (trailer) LIVE.add(trailer);
  for (const entry of game.ai) LIVE.add(entry.car);
  for (const slot of game.traffic.list) if (!slot.parked) LIVE.add(slot.car);
  addRigTrailers();
}

/**
 * The trailers of the field's and the traffic's rigs are live cars too, so a crash
 * sound of one is cut when its rig goes (it was never cut: not a live car).
 */
function addRigTrailers(): void {
  for (const trailer of aiTrailers()) LIVE.add(trailer);
  for (const slot of game.traffic.list) {
    const trailer = slot.parked || !slot.rig ? null : (slot.car as HeftBody).trailer;
    if (trailer) LIVE.add(trailer);
  }
}

/**
 * The cars a crash at a point belongs to: the car it struck or that struck, and
 * the live car next to it (the other of a collision). None known: undefined (never cut).
 * @param owner the car that was struck or that struck
 * @param x the crash's x, m
 * @param y the crash's y, m
 * @returns the cars, or undefined
 */
function carsOf(owner: object | undefined, x: number, y: number): object[] | undefined {
  if (!owner || !LIVE.has(owner)) return undefined;
  const cars: object[] = [owner];
  for (const car of LIVE) {
    const spot = car as { x: number; y: number };
    if (car !== owner && Math.hypot(spot.x - x, spot.y - y) < PARTNER_M) cars.push(car);
  }
  return cars;
}

/**
 * A RESTART: every sound of the old race stops over a short fade - the sfx one-shots
 * (a menu click stays), the crash, bits, scrape, leak and liquid voices, the other cars' engines
 * and squeals, the sirens.
 */
export function flushRaceSounds(): void {
  stopSfx((event) => !event.startsWith('menu-'), FLUSH_FADE_S);
  shared.audio.flushRace(FLUSH_FADE_S);
}

/**
 * Whether a recent impact already covers this one (the other car's note of the same collision).
 * @param nowMs the time
 * @param x where
 * @param y where
 * @returns true when it is a repeat
 */
function isRepeat(nowMs: number, x: number, y: number): boolean {
  while (RECENT.length && nowMs - RECENT[0][0] > SAME_HIT_MS) RECENT.shift();
  for (const seen of RECENT) if (Math.hypot(seen[1] - x, seen[2] - y) < SAME_HIT_M) return true;
  RECENT.push([nowMs, x, y]);
  return false;
}

// the part sounds still to spend (a token bucket: CRASH_PARTS.perSecond refilled, burst deep)
let partBudget: number = CRASH_PARTS.burst;

/**
 * The loose parts' sounds this frame (crashtable.ts CRASH_PARTS): as many as the budget allows,
 * a part coming off or hitting something before one driven over, then the nearest; and the
 * sliding ones (the nearest slideVoices play).
 * @param you your car
 * @param partNotes the parts that came off, hit something or were driven over
 * @param slides the parts sliding along the ground
 * @param frameS the frame's length, s
 */
function addPartSounds(you: { x: number; y: number }, partNotes: PartNote[],
  slides: PartSlide[], frameS: number): void {
  partBudget = Math.min(CRASH_PARTS.burst, partBudget + frameS * CRASH_PARTS.perSecond);
  const heard = partNotes.map((note) => ({ note, distanceM: Math.hypot(note.part.x - you.x,
    note.part.y - you.y) })).sort((one, two) => Number(one.note.why === 'over')
    - Number(two.note.why === 'over') || one.distanceM - two.distanceM);
  const count = Math.min(heard.length, Math.floor(partBudget));
  partBudget -= count;
  for (const { note } of heard.slice(count)) {
    noteReportSound('part', note.part.kind + ' ' + note.why, note.closing, 'budget');
  }
  for (const { note, distanceM } of heard.slice(0, count)) {
    EVENTS.push({ size: note.closing, kind: note.part.kind, isWheelHit: false, isOwn: false,
      distanceM, part: { kind: note.part.kind, why: note.why, closing: note.closing } });
  }
  for (const slide of slides) {
    SCRAPES.push({ key: slide.part, speed: slide.speed, isOwn: false, isPart: true,
      distanceM: Math.hypot(slide.part.x - you.x, slide.part.y - you.y) });
  }
}

/**
 * The notes dropped at a pause, behind the loading screen or in a walkthrough (the phone report).
 * @param notes the impacts
 * @param layerNotes the layers
 * @param partNotes the parts
 */
function reportQuiet(notes: { size: number; kind: string | null }[],
  layerNotes: { material: string; size: number }[], partNotes: PartNote[]): void {
  for (const note of notes) noteReportSound('crash', note.kind ?? 'crash', note.size, 'quiet');
  for (const note of layerNotes) noteReportSound('layer', note.material, note.size, 'quiet');
  for (const note of partNotes) {
    noteReportSound('part', note.part.kind + ' ' + note.why, note.closing, 'quiet');
  }
}

/**
 * One frame: this frame's impacts and the cars sliding on a hard thing, to the sound.
 */
export function stepCrashSounds(): void {
  const notes = takeCrashes(), scrapes = activeScrapes();
  const partNotes = takePartNotes(), slides = activePartSlides();
  // (the object's own sounds: glass, the roll's crunch, a loose object's hit, a fence
  // broken, a hut smashed)
  const layerNotes = takeLayerNotes();
  // (a crash that threw parts has no bits falling: the parts' sounds carry it)
  const threwParts = partNotes.some((note) => note.why === 'off');
  const nowMs = performance.now(), frameS = Math.min(0.1, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  EVENTS.length = 0;
  SCRAPES.length = 0;
  if (isSirenQuiet()) reportQuiet(notes, layerNotes, partNotes);
  else {
    const you = game.car;
    fillLiveCars();
    followCrashes(you.x, you.y, LIVE);
    // (your own trailer is yours too; a rolling body sounds as heavy as it is)
    const mine = (you as HeftBody).trailer ?? null;
    const isMine = (who: object) => who === you || (!!mine && who === mine);
    const heft = (who: object, size: number) => !rolling(who as never) ? size
      : size * rollHeft(who as HeftBody, who === you && mine && rolling(mine as never) ? mine
        : null);
    // (a fence broken or a hut smashed this frame: that car crash plays no knock layer too)
    const smashes = layerNotes.filter((note) => note.material === 'hut');
    for (const note of notes) {
      if (isRepeat(nowMs, note.car.x, note.car.y)) {
        noteReportSound('crash', note.kind ?? 'crash', note.size, 'repeat');
        continue;
      }
      EVENTS.push({ size: heft(note.car, note.size), kind: note.kind, isWheelHit: note.isWheelHit,
        isKnock: !!note.isKnock, noBits: threwParts, trimDb: note.trimDb,
        isOwn: isMine(note.striker ?? note.car),
        distanceM: Math.hypot(note.car.x - you.x, note.car.y - you.y),
        x: note.car.x, y: note.car.y,
        cars: carsOf(note.striker ?? note.car, note.car.x, note.car.y),
        noLayer: smashes.some((smash) => Math.hypot(smash.at.x - note.car.x,
          smash.at.y - note.car.y) < SAME_HIT_M) });
    }
    for (const note of layerNotes) {
      EVENTS.push({ size: note.material === 'roll' ? heft(note.at, note.size) : note.size,
        kind: null, isWheelHit: false, layer: note.material, trimDb: note.trimDb,
        isOwn: isMine(note.striker ?? note.at), tag: note.tag,
        distanceM: Math.hypot(note.at.x - you.x, note.at.y - you.y),
        x: note.at.x, y: note.at.y, cars: carsOf(note.striker ?? note.at, note.at.x, note.at.y) });
    }
    for (const note of scrapes) {
      if (!note.kind || !SCRAPE_HARD_KINDS.includes(note.kind)) continue;
      SCRAPES.push({ key: note.car, speed: note.speed, isOwn: note.car === you,
        distanceM: Math.hypot(note.car.x - you.x, note.car.y - you.y) });
    }
    SCRAPES.sort((one, two) => one.distanceM - two.distanceM);
    addPartSounds(you, partNotes, slides, frameS);
  }
  shared.audio.crashes(EVENTS, SCRAPES, frameS);
}
