// world/levels/homes/carstlebank.ts - THE MOAT'S STONE WALL AND ITS BED (?carstle): the ditch's
// two walls are painted as a stone wall going down, in courses the colours of the castle's own
// stone (render/props/estate.ts), lightest at the lip and darker in steps toward the water, a
// wall facing away from the game's light in shade (the light is the props' own: their shadows fall
// down and to the right, so it comes from the top left), a thin dark line where it meets the
// water; the bed under the water is dark asphalt, so what a tyre shows through the
// water reads as the bottom. The terrain's stepped slope shading lies on the paint as on all
// ground. Metres, y down.
import { arcPoints } from '../tcgeo.ts';
import { SURFACES } from '../../surfaces.ts';
import { DITCH, RING, middleY, highY, splitAround } from './carstlemoat.ts';
import type { Crossing } from './carstlemoat.ts';
import type { Paint, Point, Zone } from '../../types.ts';

// the castle's stones (render/props/estate.ts): light, stone, dark
// a course's colour by how the wall faces the light: lit, side on, in shade; lip first
const COURSES: Record<string, string[]> = {
  lit: ['#ddd8c4', '#c8c3b0', '#b0ad9f', '#96948a'],
  mid: ['#c4c0ae', '#b0ad9f', '#96948a', '#7f7d76'],
  shade: ['#aeaca1', '#96948a', '#7f7d76', '#63615b'],
};
// the upright joints between stones, in the wall's darker tone, and how far apart on a course
const JOINT_INK: Record<string, string> = { lit: '#8a877c', mid: '#76746b', shade: '#4f4d48' };
const JOINT_LW = 0.07, JOINT_EVERY_M = 4.5;
// the dark line where the stone meets the water
const WATERLINE_INK = '#2c2f31', WATERLINE_LW = 0.2;
// the direction TO the light (unit): the props' shadows fall (0.7, 1.0)
const TO_LIGHT: Point = [-0.57, -0.82];
// a wall faces the light when its facing is within this of it (dot)
const LIT_DOT = 0.3;
// the bed: dark asphalt under the water (a stone floor: no worn dirt or bright grass to show
// through a tyre's wake)
const BED = { surface: SURFACES.tarmac, wear: 0 };
// m: a wall's courses lie between the water's edge and the lip
const STEP_M = 0.25, CHUNK_PTS = 100;

/**
 * The way the wall at a place faces (a unit vector pointing to the water's middle line).
 * @param point the place
 * @returns the facing
 */
function facingAt(point: Point): Point {
  const [atX, atY] = point;
  const gaps = [atX + RING.halfX, RING.halfX - atX, atY - RING.north, RING.south - atY];
  const outside = Math.abs(atX) > RING.halfX || atY < RING.north || atY > RING.south;
  const nearX = Math.min(Math.max(atX, -RING.halfX), RING.halfX);
  const nearY = Math.min(Math.max(atY, RING.north), RING.south);
  let toward: Point;
  if (outside) toward = [nearX - atX, nearY - atY];
  else {
    const side = gaps.indexOf(Math.min(...gaps));
    toward = [[-RING.halfX - atX, 0], [RING.halfX - atX, 0], [0, RING.north - atY],
      [0, RING.south - atY]][side] as Point;
  }
  const length = Math.hypot(toward[0], toward[1]) || 1;
  return [toward[0] / length, toward[1] / length];
}

/** @returns the class of a wall's facing: 'lit', 'mid' or 'shade' */
const classOf = (facing: Point): string => {
  const dot = facing[0] * TO_LIGHT[0] + facing[1] * TO_LIGHT[1];
  return dot > LIT_DOT ? 'lit' : dot < -LIT_DOT ? 'shade' : 'mid';
};

/**
 * A closed outline round the ring at a distance, with a point every STEP_M or so: the outer one is
 * round at the corners, the inner one is square (the water's own shape).
 * @param offset the distance from the water's middle line, m (+ outside the ring)
 * @returns the points, ending where they began
 */
function loopAt(offset: number): Point[] {
  const pts: Point[] = [];
  if (offset > 0) {
    const corner = (centre: Point, from: number) => pts.push(...arcPoints(centre, offset, from,
      from + 90, Math.max(4, Math.round(offset * 3))));
    corner([RING.halfX, RING.north], 270);
    corner([RING.halfX, RING.south], 0);
    corner([-RING.halfX, RING.south], 90);
    corner([-RING.halfX, RING.north], 180);
  }
  const reach = -offset, square: Point[] = [[0, RING.north + reach],
    [RING.halfX - reach, RING.north + reach], [RING.halfX - reach, RING.south - reach],
    [-RING.halfX + reach, RING.south - reach], [-RING.halfX + reach, RING.north + reach]];
  const loop = offset > 0 ? pts : square;
  const out: Point[] = [];
  loop.forEach(([fromX, fromY], i) => {
    const [toX, toY] = loop[(i + 1) % loop.length];
    const steps = Math.max(1, Math.round(Math.hypot(toX - fromX, toY - fromY) / STEP_M));
    for (let step = 0; step < steps; step++) {
      out.push([fromX + (toX - fromX) * step / steps, fromY + (toY - fromY) * step / steps]);
    }
  });
  return [...out, out[0]];
}

/**
 * One course of the wall, all round: runs of the loop that face the same way, left out under a
 * deck.
 * @param offset the course's distance from the middle line (negative: the inner wall)
 * @param widthM the course's width
 * @param pick the course's colour for a class of facing
 * @param crossings the decks
 * @returns the painted lines
 */
function courseAt(offset: number, widthM: number, pick: (kind: string) => string,
  crossings: Crossing[], stagger = -1): Paint[] {
  const lines: Paint[] = [];
  // (a joint every JOINT_EVERY_M along the course, the course's own start shifted by stagger)
  let travelled = Math.max(0, stagger) * JOINT_EVERY_M;
  let run: Point[] = [], kind = '';
  // (a run is laid in pieces of CHUNK_PTS points: the renderer culls a painted line by its whole
  // box, so one long line was stroked whenever any of it was near)
  const flush = () => {
    for (let from = 0; from < run.length - 1; from += CHUNK_PTS) {
      lines.push({ kind: 'line', x: 0, y: 0, lw: widthM, ink: pick(kind),
        pts: run.slice(from, from + CHUNK_PTS + 1) });
    }
    run = [];
  };
  for (const point of loopAt(offset)) {
    // (cut a little inside the deck's edge: the stone runs up under its beams)
    const isCut = crossings.some((one) => Math.abs(point[0] - one.x) < one.halfX - 0.15
      && Math.abs(point[1] - one.y) < one.halfY - 0.15);
    const facing = facingAt(point), now = classOf(facing);
    if (isCut) { flush(); continue; }
    if (stagger >= 0 && run.length) {
      const [lastX, lastY] = run[run.length - 1];
      const before = travelled;
      travelled += Math.hypot(point[0] - lastX, point[1] - lastY);
      if (Math.floor(before / JOINT_EVERY_M) !== Math.floor(travelled / JOINT_EVERY_M)) {
        const half = widthM / 2 - 0.02;
        lines.push({ kind: 'line', x: 0, y: 0, lw: JOINT_LW, ink: JOINT_INK[now], pts: [
          [point[0] - facing[0] * half, point[1] - facing[1] * half],
          [point[0] + facing[0] * half, point[1] + facing[1] * half]] });
      }
    }
    if (now !== kind) { const keep = run[run.length - 1]; flush(); if (keep) run.push(keep); }
    kind = now;
    run.push(point);
  }
  flush();
  return lines;
}

/**
 * The stone walls of the ditch, in courses, both sides, left out where a deck lies.
 * @param crossings the decks
 * @returns the painted lines, the courses lip first then the water line
 */
export function bankPaint(crossings: Crossing[]): Paint[] {
  const courses = COURSES.lit.length, water = DITCH.waterHalfM, lip = DITCH.lipM;
  const course = (lip - water) / courses, lines: Paint[] = [];
  for (let row = courses - 1; row >= 0; row--) {
    const offset = lip - course * (row + 0.5);
    for (const sign of [1, -1]) {
      lines.push(...courseAt(sign * offset, course + 0.03, (kind) => COURSES[kind][row],
        crossings));
      lines.push(...courseAt(sign * offset, course + 0.03, (kind) => COURSES[kind][row],
        crossings, ((row * 0.37) % 1) + 0.01).filter((mark) => mark.lw === JOINT_LW));
    }
  }
  for (const sign of [1, -1]) {
    lines.push(...courseAt(sign * (water + WATERLINE_LW / 2), WATERLINE_LW, () => WATERLINE_INK,
      crossings));
  }
  return lines;
}

/**
 * The bed under the water: dark stone (the asphalt surface: nothing wears off it), as wide as the
 * water, left out under the decks.
 * @param crossings the decks
 * @returns the zones
 */
export function bedZones(crossings: Crossing[]): Zone[] {
  const wide = 2 * DITCH.waterHalfM + 0.4, long = 2 * RING.halfX;
  const sides = [
    { x: 0, y: RING.north, w: long, h: wide, along: true },
    { x: 0, y: RING.south, w: long, h: wide, along: true },
    { x: -RING.halfX, y: middleY, w: wide, h: highY, along: false },
    { x: RING.halfX, y: middleY, w: wide, h: highY, along: false },
  ];
  const zones: Zone[] = [];
  for (const side of sides) {
    for (const piece of splitAround(side, side.along, crossings)) {
      zones.push({ ...piece, ...BED });
    }
  }
  for (const x of [-RING.halfX, RING.halfX]) for (const y of [RING.north, RING.south]) {
    zones.push({ x, y, w: wide, h: wide, ...BED });
  }
  return zones;
}
