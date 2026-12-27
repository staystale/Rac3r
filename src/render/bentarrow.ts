// render/bentarrow.ts - THE OUTLINE OF A BENT ARROW (?clearlessons): the joker arrow's look, but
// its shaft
// goes straight and then turns by an angle before the head: a turn-left arrow (a negative bend) or
// a
// turn-right one, or a U-turn (half a circle). Local metres, the tail at the back, the head's tip
// toward the way the car goes after the turn; render/jokerarrow.ts fills and outlines it.

// the shaft's half width and the head's half width and length, as shares of the arrow's length
const SHAFT = 0.1, WING = 0.26, HEAD = 0.28;
// the shares of the length that are straight and that are the bend's arc
const STRAIGHT = 0.35, ARC = 0.4;
const STEPS = 14;

/**
 * @param len the arrow's length, m
 * @param bend how far it turns, rad (negative: to the left)
 * @returns the outline's points, m: right side forward, the head, the left side back
 */
export function bentArrowOutline(len: number, bend: number): [number, number][] {
  const side = Math.sign(bend) || 1, radius = len * ARC / Math.max(0.1, Math.abs(bend));
  const startX = -len / 2, bendX = startX + len * STRAIGHT;
  const centre: { x: number; y: number; dir: number }[] = [];
  for (let i = 0; i <= STEPS; i++) {
    centre.push({ x: startX + len * STRAIGHT * i / STEPS, y: 0, dir: 0 });
  }
  for (let i = 1; i <= STEPS; i++) {
    const turn = bend * i / STEPS;
    centre.push({ x: bendX + radius * Math.sin(Math.abs(turn)),
      y: side * radius * (1 - Math.cos(turn)), dir: turn });
  }
  const shift = (point: { x: number; y: number; dir: number }, gap: number): [number, number] =>
    [point.x - Math.sin(point.dir) * gap, point.y + Math.cos(point.dir) * gap];
  const end = centre[centre.length - 1], shaft = len * SHAFT;
  const out: [number, number][] = centre.map((point) => shift(point, -shaft));
  out.push(shift(end, -len * WING));
  out.push([end.x + Math.cos(end.dir) * len * HEAD, end.y + Math.sin(end.dir) * len * HEAD]);
  out.push(shift(end, len * WING));
  for (let i = centre.length - 1; i >= 0; i--) out.push(shift(centre[i], shaft));
  return out;
}
