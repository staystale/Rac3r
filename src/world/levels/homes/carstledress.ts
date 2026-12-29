// carstledress.ts - THE DRESSING OF THE CARSTLE'S TRACKS (?carstle): what a small
// circuit has and the game already draws: curved kerbs on the inside of the bends, tyre stacks on
// the outside of the tight ones, distance boards before them, a FINISH board and a start gantry
// over the line. All of it is found from the road's own line, kept off the road and its run-off
// (the road's half width and a margin) and off the castle, the moat, the car yard, the bay, the
// cage and the lake. Nothing is invented: the kerb, cone, board and gantry kinds are the circuits'.
import { clearOfGrounds } from './carstle.ts';
import type { Board, Cone, CurvedKerb, Point, Prop } from '../../types.ts';

// m: the road's half width, and the run-off kept clear of anything beside it
const ROAD_HALF_M = 4.5, RUN_OFF_M = 3.5;
// a bend: tighter than this radius (m), turning at least this much (radians)
const BEND_RADIUS_M = 45, BEND_TURN_RAD = 0.35;
// a tight bend gets tyre stacks and boards before it: tighter than this radius, m
const TIGHT_RADIUS_M = 28;
// only a hairpin this tight gets boards before it, m
const HAIRPIN_RADIUS_M = 20;
// m: boards stand this far before a hairpin; a stack and a board this far off the road's centre
const BOARD_BEFORE_M = [100, 50], BOARD_OUT_M = 8.5;
// m: a stack stands this far off the road's middle, just behind the bend's gravel trap
// (carstlerunoff.ts ends the gravel a metre short of it)
export const STACK_OUT_M = 12;
// m: the FINISH board stands this far off the road's centre, clear of the gantry's feet
const FINISH_OUT_M = 13.5;
// m: a kerb runs this far either side of its bend; its width and height (m) as the Test Track's
const KERB_PAD_M = 8, KERB_WIDE_M = 2.4, KERB_HIGH_M = 0.11;
const KERB_DECK_GAP_M = 2;

/** The dressing of one track. */
export interface TrackDress {
  kerbs: CurvedKerb[];
  cones: Cone[];
  boards: Board[];
  gantry: Prop;
}

/** A stretch of the road as distances along it, m. */
export interface Stretch { startDist: number; endDist: number }

/** One bend of the line: where it starts and ends (indices), which way it turns, how tight. */
export interface Bend { start: number; end: number; apex: number; turn: number; radius: number }

/**
 * The line's bends: runs of tight curvature that turn a car enough to matter.
 * @param line the closed centre line, a point every `step` m
 * @param step m between points
 * @returns the bends, in order
 */
export function bendsOf(line: Point[], step: number): Bend[] {
  const count = line.length, span = 4, bends: Bend[] = [];
  const heading = (i: number): number => Math.atan2(line[(i + 1) % count][1] - line[i][1],
    line[(i + 1) % count][0] - line[i][0]);
  const turnAt = (i: number): number => {
    let delta = heading((i + span) % count) - heading((i - span + count) % count);
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    return delta;
  };
  let open: Bend | null = null;
  for (let i = 0; i <= count; i++) {
    const turn = turnAt(i % count), radius = 2 * span * step / Math.max(Math.abs(turn), 1e-6);
    if (radius < BEND_RADIUS_M) {
      if (!open) open = { start: i, end: i, apex: i, turn: 0, radius };
      open.end = i;
      open.turn += turn / (2 * span);
      if (radius < open.radius) [open.apex, open.radius] = [i, radius];
    } else if (open) {
      if (Math.abs(open.turn) >= BEND_TURN_RAD) bends.push(open);
      open = null;
    }
  }
  return bends;
}

/**
 * Whether a place is clear of every point of the line by a distance.
 * @param line the line
 * @param x the place's x, m
 * @param y its y, m
 * @param roomM the distance, m
 * @returns true when clear
 */
const isOff = (line: Point[], x: number, y: number, roomM: number): boolean => line.every(
  ([lineX, lineY]) => Math.hypot(lineX - x, lineY - y) > roomM);

/**
 * A stretch of road with the decks (and a margin of KERB_DECK_GAP_M each side) cut out.
 * @param span the stretch's start and end distance
 * @param decks the deck stretches
 * @returns what is left of it, in order (those under 3 m dropped)
 */
function keptSpans(span: [number, number], decks: Stretch[]):
  [number, number][] {
  let parts: [number, number][] = [span];
  for (const deck of decks) {
    const from = deck.startDist - KERB_DECK_GAP_M, stop = deck.endDist + KERB_DECK_GAP_M;
    parts = parts.flatMap(([start, end]): [number, number][] => (end <= from || start >= stop
      ? [[start, end]] : [[start, Math.min(end, from)], [Math.max(start, stop), end]]));
  }
  return parts.filter(([start, end]) => end - start >= 3);
}

/**
 * Dresses a track.
 * @param line the road's closed centre line, a point every `step` m
 * @param step m between points
 * @param startIndex the point the start line is at
 * @param decks the road's stretches on a deck, as distances (no kerb runs over one)
 * @param railed the road's stretches with a rail on each side (left, right), as distances: a
 *   kerb on a side ends where a rail on that side begins, as at a deck
 * @returns the kerbs, cones, boards and the gantry
 */
export function dressTrack(line: Point[], step: number, startIndex: number,
  decks: Stretch[] = [], railed: [Stretch[], Stretch[]] = [[], []]): TrackDress {
  const count = line.length, bends = bendsOf(line, step);
  // the road's own distance is the sum of its chords (a little under `step` on a curve)
  const chord: number[] = [0];
  line.forEach(([x, y], i) => {
    const [nextX, nextY] = line[(i + 1) % count];
    chord.push(chord[i] + Math.hypot(nextX - x, nextY - y));
  });
  const normalAt = (i: number): Point => {
    const [fromX, fromY] = line[i], [toX, toY] = line[(i + 1) % count];
    const length = Math.hypot(toX - fromX, toY - fromY) || 1;
    return [-(toY - fromY) / length, (toX - fromX) / length];
  };
  const kerbs = bends.flatMap((bend): CurvedKerb[] => keptSpans(
    [Math.max(0, chord[bend.start] - KERB_PAD_M), chord[bend.end] + KERB_PAD_M],
    [...decks, ...railed[bend.turn > 0 ? 0 : 1]])
    .map(([startDist, endDist]) => ({ side: bend.turn > 0 ? 'left' : 'right', startDist, endDist,
      width: KERB_WIDE_M, h: KERB_HIGH_M })));
  const stacks: Cone[] = [], boards: Board[] = [];
  const offRoad = ROAD_HALF_M + RUN_OFF_M;
  for (const bend of bends.filter((each) => each.radius < TIGHT_RADIUS_M)) {
    const [nrmX, nrmY] = normalAt(bend.apex), outward = bend.turn > 0 ? -1 : 1;
    const [apexX, apexY] = line[bend.apex];
    for (const along of [-2.5, 2.5]) {
      stacks.push({ x: apexX + outward * nrmX * STACK_OUT_M - nrmY * along,
        y: apexY + outward * nrmY * STACK_OUT_M + nrmX * along,
        kind: along < 0 ? 'tyrestack' : 'tyre' });
    }
    for (const before of bend.radius < HAIRPIN_RADIUS_M ? BOARD_BEFORE_M : []) {
      const index = (bend.start - Math.round(before / step) + count) % count;
      const [boardX, boardY] = line[index], [boardNX, boardNY] = normalAt(index);
      boards.push({ x: boardX + outward * boardNX * BOARD_OUT_M,
        y: boardY + outward * boardNY * BOARD_OUT_M, label: before + 'm' });
    }
  }
  const [startX, startY] = line[startIndex], [sideX, sideY] = normalAt(startIndex);
  // (beyond the gantry's feet, which stand 8 m off the line's middle)
  boards.push({ x: startX + sideX * FINISH_OUT_M, y: startY + sideY * FINISH_OUT_M,
    label: 'FINISH' });
  const room = (list: { x: number; y: number }[]) => clearOfGrounds(list as Prop[], RUN_OFF_M)
    .filter((item) => isOff(line, item.x, item.y, offRoad));
  const [aheadX, aheadY] = line[(startIndex + 1) % count];
  const roadHeading = Math.atan2(aheadY - startY, aheadX - startX);
  return { kerbs, cones: room(stacks) as Cone[], boards: room(boards) as Board[],
    gantry: { kind: 'gantry', x: startX, y: startY, wid: 16, rot: roadHeading + Math.PI / 2 } };
}
