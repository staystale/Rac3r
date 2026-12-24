// story/eventladder.ts - THE UNLOCK LADDER (?storyevents; owner 12-24, docs/specs/
// story-events-table.md section 6): the ONE table of the rep rungs, and the rep each car class
// opens at, so a street race never asks for a class you cannot yet reach (no F1 or GT3 at rep 0).
// Pure data and two lookups. No DOM, no save: node tests it (tools/storyeventscheck.mjs).
import { classLabel } from '../carclass.ts';
import type { CarClass } from '../carclass.ts';

/** One rung: the rep it opens at and what opens (words for the cards and the notes). */
export interface Rung { rep: number; opens: string }

/** The rep rungs, lowest first (owner 12-24). */
export const LADDER: Rung[] = [
  { rep: 0, opens: 'TRACK DAYS · GRASS TRACK · SMALL HILL CLIMBS · ADVANCED LICENCE' },
  { rep: 20, opens: 'ARDS LICENCE TEST · ROAD CIRCUITS · CLUB RALLYCROSS' },
  { rep: 100, opens: 'BIGGER HILL CLIMBS · MORE CLUB TRACKS · DEARER CARS' },
  { rep: 150, opens: 'LOCAL RALLIES' },
  { rep: 300, opens: 'REGIONAL RALLIES · PROPER RALLYCROSS' },
  { rep: 400, opens: 'HIGHER RALLYCROSS · NATIONAL RALLIES · TOURING CARS' },
  { rep: 500, opens: 'GT · PIKES PEAK' },
  { rep: 600, opens: 'WRC · DAKAR' },
  { rep: 800, opens: 'F1 · PROTOTYPES · HIGH-END TRACK RACES' },
];

// the rungs the events and the class table name, so a number lives in the ladder only
const [RUNG_START, RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_REGIONAL, RUNG_NATIONAL, RUNG_GT,
  RUNG_WRC, RUNG_TOP] = LADDER.map((rung) => rung.rep);
export { RUNG_START, RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_REGIONAL, RUNG_NATIONAL, RUNG_GT,
  RUNG_WRC, RUNG_TOP };

// OPEN (owner asked 12-24): the ladder is silent on drift cars and on parking and drift events.
// Placeholder: open from the start, like the advanced licence's skill events.
export const DRIFT_REP_PLACEHOLDER = RUNG_START;

// the rep a class opens at: first match by family, then type ('*' = any type). The owner's rungs
// are GT 500, F1 800, WRC and Dakar 600+, rallycross club 20 / proper 300 / higher 400, touring
// 400, local rally 150, regional and national rally 300-400; the rest (supercars, trucks, ovals,
// one-make cups) are proposals
export const CLASS_RUNGS: [string, string, number][] = [
  ['road', 'Supercar', RUNG_BIG],
  ['road', '*', RUNG_START],
  ['rally', 'WRC', RUNG_WRC],
  ['rally', 'Group B', RUNG_NATIONAL],
  ['rally', '4WD turbo', RUNG_REGIONAL],
  ['rally', '*', RUNG_LOCAL],
  ['rx', 'Folkrace', RUNG_ARDS],
  ['rx', 'Super 1600', RUNG_REGIONAL],
  ['rx', '*', RUNG_NATIONAL],
  ['oval', '*', RUNG_NATIONAL],
  ['touring', 'One-make', RUNG_LOCAL],
  ['touring', '*', RUNG_NATIONAL],
  ['gt', '*', RUNG_GT],
  ['hillclimb', '*', RUNG_GT],
  ['offroad', 'Tractor', RUNG_START],
  ['offroad', '4x4', RUNG_START],
  ['offroad', '*', RUNG_REGIONAL],
  ['proto', '*', RUNG_TOP],
  ['single', '*', RUNG_TOP],
  ['drift', '*', DRIFT_REP_PLACEHOLDER],
];

/**
 * The rep a car class opens at on the ladder.
 * @param carClass the class
 * @returns rep (0 for a class no rule names, so a new class is never hidden)
 */
export function classRepOf(carClass: CarClass): number {
  const rule = CLASS_RUNGS.find(([family, type]) => family === carClass.family
    && (type === '*' || type === carClass.type));
  return rule ? rule[2] : RUNG_START;
}

/**
 * Whether a rep has opened a class.
 * @param carClass the class
 * @param rep the player's rep
 * @returns true when its rung is reached
 */
export const isClassOpen = (carClass: CarClass, rep: number): boolean =>
  rep >= classRepOf(carClass);

/**
 * A class's key as the events name it: its family and its label.
 * @param carClass the class
 * @returns e.g. "road/Hatch 1.3-1.4 L"
 */
export const bandKeyOf = (carClass: CarClass): string => carClass.family + '/'
  + classLabel(carClass);
