// menu/whfont.ts - THE HASH THE WAREHOUSE'S SCENERY USES IN PLACE OF A RANDOM NUMBER
// (?tyrewarehouse): the same place always paints the same, so a tile can be painted again alone.
// (The floor's lettering is the menu's own pixel face, painted in menu/whscene.ts.)

/**
 * A repeatable number from a place.
 * @param x a whole number
 * @param y a whole number
 * @returns 0 up to (not including) 1
 */
export function hashOf(x: number, y: number): number {
  let value = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}
