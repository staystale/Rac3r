// render/bentarrow.ts - THE OUTLINE OF A BENT ARROW (?clearlessons): the joker arrow, but its
// shaft goes straight and then turns by an angle before the head: a turn-left arrow (a negative
// bend), a turn-right one, or a U-turn (half a circle, its two legs a clear gap apart). Local
// metres, the tail at the back, the head's tip toward the way the car goes after the turn;
// render/jokerarrow.ts fills and outlines it. One outline, never crossing itself.

// a bend over this is a U-turn (rad)
const U_TURN_RAD = 2;
// the shaft's half width, the head's half width and length, and the shares of the length that
// are straight and that are the bend's arc: for a corner, and for a U-turn (whose circle is wide
// enough that its legs and the head clear each other)
const CORNER = { shaft: 0.1, wing: 0.26, head: 0.28, straight: 0.35, arc: 0.4 };
const U_SHAPE = { shaft: 0.075, wing: 0.17, head: 0.24, straight: 0.4, arc: 0.4 };
const U_RADIUS = 0.2, STEPS = 14;

/**
 * @param len the arrow's length, m
 * @param bend how far it turns, rad (negative: to the left)
 * @returns the outline's points, m: right side forward, the head, the left side back
 */
export function bentArrowOutline(len: number, bend: number): [number, number][] {
  const isU = Math.abs(bend) > U_TURN_RAD, shape = isU ? U_SHAPE : CORNER;
  const side = Math.sign(bend) || 1;
  const radius = isU ? len * U_RADIUS : len * shape.arc / Math.max(0.1, Math.abs(bend));
  const startX = -len / 2, bendX = startX + len * shape.straight;
  const centre: { x: number; y: number; dir: number }[] = [];
  for (let i = 0; i <= STEPS; i++) {
    centre.push({ x: startX + len * shape.straight * i / STEPS, y: 0, dir: 0 });
  }
  for (let i = 1; i <= STEPS; i++) {
    const turn = bend * i / STEPS;
    centre.push({ x: bendX + radius * Math.sin(Math.abs(turn)),
      y: side * radius * (1 - Math.cos(turn)), dir: turn });
  }
  const shift = (point: { x: number; y: number; dir: number }, gap: number): [number, number] =>
    [point.x - Math.sin(point.dir) * gap, point.y + Math.cos(point.dir) * gap];
  const end = centre[centre.length - 1], shaft = len * shape.shaft;
  const out: [number, number][] = centre.map((point) => shift(point, -shaft));
  out.push(shift(end, -len * shape.wing));
  out.push([end.x + Math.cos(end.dir) * len * shape.head,
    end.y + Math.sin(end.dir) * len * shape.head]);
  out.push(shift(end, len * shape.wing));
  for (let i = centre.length - 1; i >= 0; i--) out.push(shift(centre[i], shaft));
  return out;
}
