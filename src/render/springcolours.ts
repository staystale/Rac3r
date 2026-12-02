// render/springcolours.ts - THE SPRINGS' COLOURS BY LEVEL (?springcolours, owner 12-02: "springs
// emitted in a crash should be the same colour as they should be for the upgrade. Each pip of
// upgrade should have a different spring colour after the stock level has been passed"): a car's
// SUSPENSION level above its stock shows on its springs - each level its own colour, the same on
// every car - wherever a spring is drawn: the strut over an exposed or torn-off corner
// (carcorners.ts) and a strut thrown off in a crash (carparts.ts flatStrut). At stock the spring
// keeps its steel. The level travels in the car's looks (upgradelooks.ts: ',spring7,').
import { hasLook } from '../upgradelooks.ts';

// the spring's colour by SUSPENSION level (index 0 = level 1), from the menu's bright set: teal,
// sky blue, green, yellow, orange, red, purple, pink, gold - a step brighter and bolder each level
export const SPRING_BY_LEVEL = ['#d0d4da', '#5fd4c4', '#3fa7ff', '#43c463', '#ffd23a',
  '#ff8a1e', '#ff3a2a', '#b45cff', '#ff5fae', '#e0b030'];
// each level's look, comma-wrapped (no string built a frame)
const SPRING_LOOKS = SPRING_BY_LEVEL.map((colour, i) => `,spring${i + 1},`);

/**
 * A car's spring colour from its looks, or null at its stock (its own steel).
 * @param spec the car's spec
 * @param spec.looks its comma-wrapped looks
 * @returns the colour, or null
 */
export function springColourOf(spec: { looks?: string }): string | null {
  if (!spec.looks) return null;
  for (let i = 0; i < SPRING_LOOKS.length; i++) {
    if (hasLook(spec, SPRING_LOOKS[i])) return SPRING_BY_LEVEL[i];
  }
  return null;
}
