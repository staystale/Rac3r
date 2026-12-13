// render/tankpaint.ts - THE ROAD TANKERS' PAINT, one table for the standing sprite (cargolooks.ts)
// and the rolled barrel (cargoroll.ts): the shell's steel, the band round it by what it carries,
// the shade of its underside. Owner 12-13: the fuel tanker's band is a clear orange, not red; a
// new oil tanker has a purple band (the engine-oil cover's family: coverlooks.ts OIL_LOOK, its
// sheen 69,26,102).

/** A tanker's liquid as the paint reads it. */
export type TankLiquid = 'fuel' | 'milk' | 'oil';

/** One tanker's paint: CSS colours. */
export interface TankPaint { steel: string; shade: string; band: string }

// fuel: white shell, a '#f08c1a' band (hue 33 deg, a clear orange; the old red-orange '#d4561c'
// read red on the phone). Milk: polished steel, blue band. Oil: a
// pale warm-grey shell with a purple '#7a35b0' band (hue 276 deg, bright enough to read on steel).
const ORANGE_BAND = '#f08c1a';
const PAINT: Record<TankLiquid, TankPaint> = {
  fuel: { steel: '#e4e5e1', shade: '#b9bbb6', band: ORANGE_BAND },
  milk: { steel: '#c9ccd4', shade: '#9fa3ae', band: '#2f5fa8' },
  oil: { steel: '#dcdbe0', shade: '#b0aeb8', band: '#7a35b0' },
};

/**
 * A tanker's paint.
 * @param liquid what it carries
 * @returns its steel, underside shade and band
 */
export function tankPaint(liquid: TankLiquid): TankPaint {
  return PAINT[liquid];
}

/**
 * A CSS '#rrggbb' as the number the rolled side's painter takes.
 * @param css the colour
 * @returns 0xrrggbb
 */
export const colourNumber = (css: string): number => parseInt(css.slice(1), 16);
