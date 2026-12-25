// world/placespaced.ts - PUTS THE SPACED-OUT DRESSING WHERE IT BELONGS. Which pieces stood in
// others and where they go is worked out once, by tools/spaceoutbake.mjs (its rules:
// world/spaceout.ts), and kept in world/spacedout.ts; building a level only reads it.
import { SPACED } from './spacedout.ts';
import type { Cone, Level } from './types.ts';

/** A place's name in the table: its x and y in whole centimetres. */
export const placeKey = (x: number, y: number): string =>
  Math.round(x * 100) + ',' + Math.round(y * 100);

/**
 * Moves a level's dressing to its spaced-out places; a piece the table does not know stays.
 * @param level the level (its cones change)
 */
export function placeSpaced(level: Level): void {
  const rows = SPACED[level.id];
  if (!rows || !level.cones) return;
  // (each entry: x,y and how far it moves, all in cm)
  const moves = new Map<string, [number, number]>();
  for (const entry of rows.join('').split(';')) {
    const [x, y, moveX, moveY] = entry.split(',');
    moves.set(x + ',' + y, [Number(moveX) / 100, Number(moveY) / 100]);
  }
  // (copies: a level's own lists are shared with its source file)
  level.cones = level.cones.map((cone: Cone) => {
    const move = moves.get(placeKey(cone.x, cone.y));
    return move ? { ...cone, x: cone.x + move[0], y: cone.y + move[1] } : cone;
  });
}
