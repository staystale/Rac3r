// levelliquids.ts - THE LEVEL'S OWN LIQUIDS: oil, fuel and milk a level lies on its ground at every
// start (LiquidLevel.liquids), as wear cells of the game's own spills (oil.ts spillOil: the
// liquid's grip, look and splash, thinning where driven through), not a painted stand-in. A test
// ground's liquid lanes use it; a level with none does nothing.
import { LEVEL } from "./state.ts";
import { spillOil } from "./oil.ts";
import { WEAR_CELL } from "./wear.ts";
import type { Level } from "./types.ts";

/** An area of one liquid: its centre, size (m) and the liquid. */
export interface LiquidArea {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'oil' | 'fuel' | 'milk';
}
/** A level that lays liquids. */
export interface LiquidLevel extends Level {
  liquids?: LiquidArea[];
}

// the spill's spread budget: 1 = this cell only (it never runs out of its area)
const LAID_GEN = 1;

/** Lays every liquid area of the level on the wear map (after the wear was cleared). */
export function layLevelLiquids(): void {
  for (const area of (LEVEL as LiquidLevel).liquids || []) {
    const west = area.x - area.w / 2, north = area.y - area.h / 2;
    for (let y = north + WEAR_CELL / 2; y < north + area.h; y += WEAR_CELL)
      for (let x = west + WEAR_CELL / 2; x < west + area.w; x += WEAR_CELL)
        spillOil(x, y, LAID_GEN, area.kind);
  }
}
