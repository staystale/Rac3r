// story/eventladder.ts - THE UNLOCK LADDER (?storyevents; owner 12-24, docs/specs/
// story-events-table.md section 6): the ONE table of the rep rungs, and the rep each car class
// opens at, so a street race never asks for a class you cannot yet reach (no F1 or GT3 at rep 0).
// Pure data and two lookups. No DOM, no save: node tests it (tools/storyeventscheck.mjs).
import { classLabel } from '../carclass.ts';
import { FIX } from '../core/fixes.ts';
import { repAtPoint } from './repscale.ts';
import { balanceRep } from './repfloor.ts';
import { FIRST_RUN_ID, FIRST_RUN_REP } from './highwayrun.ts';
import type { CarClass } from '../carclass.ts';
import type { StorySave } from './save.ts';

/** One rung: the rep it opens at and what opens (words for the cards and the notes). */
export interface Rung { rep: number; opens: string }

/**
 * The step of ?earlyevents: a plain rep, not a point of the career, so story/repscale.ts keeps
 * its line (careerPoint(50) is where it was) and nothing paid or dealt moves.
 */
export const RUNG_EARLY = 50;
const EARLY_RUNG: Rung = { rep: RUNG_EARLY,
  opens: 'MORE GRASS TRACK AND STOCK CAR EVENTS · UPGRADED SMALL CARS' };

/** The rep rungs, lowest first (owner 12-24), at the career's points (story/repscale.ts). */
export const RUNGS: Rung[] = [
  { rep: FIX.firstrun ? FIRST_RUN_REP : 0,
    opens: 'TRACK DAYS · GRASS TRACK · SMALL HILL CLIMBS · STREET RACES · ADVANCED LICENCE' },
  ...(FIX.earlyevents ? [EARLY_RUNG] : []),
  { rep: repAtPoint(20), opens: 'ARDS LICENCE TEST · ROAD CIRCUITS · CLUB RALLYCROSS' },
  { rep: repAtPoint(100), opens: 'BIGGER HILL CLIMBS · MORE CLUB TRACKS · DEARER CARS' },
  { rep: repAtPoint(150), opens: 'LOCAL RALLIES' },
  { rep: repAtPoint(300), opens: 'REGIONAL RALLIES · PROPER RALLYCROSS' },
  { rep: repAtPoint(400), opens: 'HIGHER RALLYCROSS · NATIONAL RALLIES · TOURING CARS' },
  { rep: repAtPoint(500), opens: 'GT · PIKES PEAK' },
  { rep: repAtPoint(600), opens: 'WRC · DAKAR' },
  { rep: repAtPoint(800), opens: 'F1 · PROTOTYPES · HIGH-END TRACK RACES' },
];

/** The ladder as shown: with ?firstrun the first rung (rep 0) is the first highway run alone. */
export const LADDER: Rung[] = FIX.firstrun
  ? [{ rep: 0, opens: 'THE FIRST HIGHWAY RUN' }, ...RUNGS] : RUNGS;

/**
 * The rungs that are steps of the career as the used places lean to it (story/careerlean.ts): all
 * but the ?earlyevents step, which changes no advert.
 */
export const CAREER_RUNGS: Rung[] = RUNGS.filter((rung) => rung !== EARLY_RUNG);

// the rungs the events and the class table name, so a number lives in the ladder only
const [RUNG_START, RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_REGIONAL, RUNG_NATIONAL, RUNG_GT,
  RUNG_WRC, RUNG_TOP] = CAREER_RUNGS.map((rung) => rung.rep);
export { RUNG_START, RUNG_ARDS, RUNG_BIG, RUNG_LOCAL, RUNG_REGIONAL, RUNG_NATIONAL, RUNG_GT,
  RUNG_WRC, RUNG_TOP };

// the rep a class opens at: first match by family, then type ('*' = any type). The owner's rungs
// are, as points of the career, GT 500, F1 800, WRC and Dakar 600+, rallycross club 20 / proper
// 300 / higher 400, touring 400, local rally 150, regional and national rally 300-400; the
// rest (supercars, trucks, ovals, one-make cups) are proposals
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
  ['drift', '*', RUNG_START],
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

/**
 * Whether the first rung is open to a save: always without ?firstrun; with it, once the first
 * highway run is done, any highway run, street race or event result is held, or the rep is
 * there. An old save never loses what it had open.
 * @param save the save
 * @returns true when what opens at the first rung is open
 */
export function isStartOpen(save: StorySave | null | undefined): boolean {
  if (!FIX.firstrun) return true;
  if (!save) return false;
  return save.rep >= RUNG_START || save.done.includes(FIRST_RUN_ID)
    || Object.keys(save.events ?? {}).length > 0 || (save.hw?.done.length ?? 0) > 0
    || (save.street?.done.length ?? 0) > 0;
}

/**
 * The rep the locks compare against: the save's rep, lifted to the first rung when an old save
 * has it open already (so a rep of 2 after the first run still opens everything).
 * @param save the save (none: rep 0)
 * @returns rep
 */
export function gateRepOf(save: StorySave | null | undefined): number {
  const rep = balanceRep(save?.rep ?? 0);
  return FIX.firstrun && isStartOpen(save) ? Math.max(rep, RUNG_START) : rep;
}
