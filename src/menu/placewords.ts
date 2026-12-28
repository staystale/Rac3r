// menu/placewords.ts - A FINISHING PLACE IN WORDS: 1ST, 2ND, 3RD, 4TH ... for the menus.

/**
 * A place as an ordinal.
 * @param place the place, 1 or more
 * @returns e.g. "1ST", "11TH", "22ND"
 */
export function placeWord(place: number): string {
  const tens = place % 100, last = place % 10;
  const isTeen = tens > 10 && tens < 14;
  return place + (isTeen || last === 0 || last > 3 ? 'TH' : ['ST', 'ND', 'RD'][last - 1]);
}
