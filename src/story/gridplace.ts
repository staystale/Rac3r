// story/gridplace.ts - WHERE YOU START IN A STORY RACE (?repgrid; owner 12-25): rookies start at
// the front, pros at the back, in two climbs. The lower events: from the front at rep 0 to near the
// back when the ladder opens, and there for good. An event up the ladder: from the front when it
// opens. Street races: back as the lower events, a step up to stronger fields when the ladder
// opens (nearer the front again), then back once more. An event with qualifying sets the grid by
// that and does not ask here; nor does a hill climb or a stage, where the place is your turn on
// the road (eventrun.ts gridSlotOf). No DOM: node tests it (tools/storysavecheck.mjs).
import { RUNG_NATIONAL } from './eventladder.ts';
import { careerPoint } from './repscale.ts';
import { seededRandom } from './storyday.ts';

/** What kind of race asks. */
export type GridKind = 'lower' | 'ladder' | 'street';

// (agreed by the owner 12-25; points of the career, story/repscale.ts) from an up the ladder
// event's opening to near its back; the point a
// street race is near the back again at, and where on the grid its second climb begins (a share)
const LADDER_CLIMB = 200, STREET_BACK = 800, STREET_AGAIN = 0.3;
// how far a rival may stray from its rank's place, each way, as a share of the rivals' line (at
// least a place): the better ones tend to start further back, but not in a strict ladder, so a
// slow car is not always the one in front of them
const RIVAL_STRAY = 0.25;
// (the rivals' strays are drawn apart from yours)
const RIVAL_SALT = 7919;
// "near the back": this share down the grid; how far one race strays from the line, each way
// (none at pole)
const BACK_SHARE = 0.93, SPREAD = 0.07;

/**
 * How far down the grid you belong.
 * @param kind the kind of race
 * @param rep the player's rep
 * @param opens the rep an up the ladder event opens at
 * @returns 0 the front .. 1 near the back
 */
function climbOf(kind: GridKind, rep: number, opens: number): number {
  const point = careerPoint(rep), middle = careerPoint(RUNG_NATIONAL);
  if (kind === 'ladder') return (point - careerPoint(opens)) / LADDER_CLIMB;
  if (kind === 'lower' || point < middle) return point / middle;
  return STREET_AGAIN + (1 - STREET_AGAIN) * (point - middle) / (STREET_BACK - middle);
}

/**
 * Where the rivals line up among themselves (owner 12-28: "pros / better drivers start further
 * back"): the slowest driver to the front, the best to the back, each strayed from its own place
 * (RIVAL_STRAY). Your slot is not theirs to take: it stands between them (game/grid.ts).
 * @param points how good each rival is, by its place in the dealt field
 * @param seed the race's own number: a retry gives the same grid
 * @returns each rival's place in the line of rivals, 0 = the front one
 */
export function rivalLine(points: readonly number[], seed: number): number[] {
  const random = seededRandom(seed + RIVAL_SALT), rivals = points.map((unused, rival) => rival);
  const stray = Math.max(1, RIVAL_STRAY * points.length);
  const line = rivals.slice().sort((one, two) => points[one] - points[two])
    .map((rival, place) => ({ rival, at: place + (random() * 2 - 1) * stray }))
    .sort((one, two) => one.at - two.at);
  const places: number[] = [];
  line.forEach(({ rival }, place) => { places[rival] = place; });
  return places;
}

/**
 * Your start slot.
 * @param kind the kind of race
 * @param rep the player's rep
 * @param rivals the cars against you
 * @param seed the race's own number: the same race always gives the same slot
 * @param opens the rep an up the ladder event opens at
 * @returns the slot, 0 = pole, `rivals` = last
 */
export function startSlotByRep(kind: GridKind, rep: number, rivals: number, seed: number,
  opens = 0): number {
  const climb = Math.min(1, Math.max(0, climbOf(kind, rep, opens)));
  const stray = (seededRandom(seed)() * 2 - 1) * SPREAD * Math.min(1, climb * 4);
  return Math.max(0, Math.min(rivals, Math.round((climb * BACK_SHARE + stray) * rivals)));
}
