// upgradelooks.ts - THE VISIBLE UPGRADES (docs/specs/upgrades.md "Visible
// upgrades"): most level-ups show on the car. Each step of the ladder is a look at a stat's level,
// shown only above the car's own stock level (a stronger stock shell is not drawn as a cage), and
// QUALITY's worn looks at its low levels. The car's looks travel on its spec as a comma-wrapped
// list (',cage,flares,') so a per-frame check is a plain includes, no allocation; the painters are
// render/upgradeparts.ts (the sprite) and the shadow, brake glow, wheel and exhaust layers.
import { engineKindOf, rallyLevels, stockLevels, type CarLevels, type StatName }
  from './carlevels.ts';
import { buildAt } from './carclass.ts';
import { seriesIdOf } from './raceversions.ts';

/** One step of the ladder: the look a stat shows from a level. */
interface LookStep { stat: StatName; level: number; look: string }

// the ladder (owner 12-01): BODY - side skirts, the cage, arch flares and a lip spoiler, the
// rally lamp pod, the splitter, the big wing (until AERO), the wide body, full aero; ENGINE - a
// bigger exhaust, bonnet pins, vents (a roof scoop on a turbo), twin pipes and the intercooler, a
// swap's bulge, a side pipe; SUSPENSION - lowered (a tighter, darker shadow), big brakes (a bigger
// glow), mud flaps, a wider track; DRIVETRAIN - tow straps front and rear, a sequential box's pop
// on each upshift, a bigger one with pops on a lift; QUALITY - a fresh shine
const LADDER: LookStep[] = [
  { stat: 'body', level: 3, look: 'skirts' },
  { stat: 'body', level: 4, look: 'cage' },
  { stat: 'body', level: 5, look: 'flares' },
  { stat: 'body', level: 5, look: 'lip' },
  { stat: 'body', level: 6, look: 'pod' },
  { stat: 'body', level: 7, look: 'splitter' },
  { stat: 'body', level: 8, look: 'wing' },
  { stat: 'body', level: 9, look: 'widebody' },
  { stat: 'body', level: 10, look: 'aero' },
  { stat: 'engine', level: 5, look: 'exhaust' },
  { stat: 'engine', level: 6, look: 'pins' },
  { stat: 'engine', level: 7, look: 'vents' },
  { stat: 'engine', level: 8, look: 'twin' },
  { stat: 'engine', level: 9, look: 'bulge' },
  { stat: 'engine', level: 10, look: 'sidepipe' },
  { stat: 'suspension', level: 4, look: 'lowered' },
  { stat: 'suspension', level: 5, look: 'brakes' },
  { stat: 'suspension', level: 6, look: 'flaps' },
  { stat: 'suspension', level: 7, look: 'track' },
  { stat: 'drivetrain', level: 4, look: 'strapfront' },
  { stat: 'drivetrain', level: 6, look: 'strapback' },
  { stat: 'drivetrain', level: 8, look: 'pops' },
  { stat: 'drivetrain', level: 9, look: 'bigpops' },
  { stat: 'quality', level: 9, look: 'shine' },
];
// QUALITY's worn looks (owner 12-01: shown below stock, "I like that"): at or under the level
// (owner 12-01: "when quality is low, like 1, the car is almost completely rusted ...
// only quality affects how the car looks"): The worn looks graded by QUALITY alone - 1 almost all
// rust (most panels, holes), 2 heavy patches over a big share, 3 rust spots and a dent, 4 faded
// paint (under the rust too)
const WORN_GRADED: { level: number; look: string }[] = [
  { level: 1, look: 'rustall' },
  { level: 2, look: 'rustheavy' },
  { level: 3, look: 'rust' },
  { level: 3, look: 'dent' },
  { level: 4, look: 'faded' },
];

/**
 * Whether a car is at its hill climb version: the version its levels pick is a ':climb' one and
 * they reach its own ENGINE and BODY levels.
 * @param carId the roster id
 * @param levels its levels
 * @returns true for the hill climb kit
 */
function isClimbBuild(carId: string, levels: CarLevels): boolean {
  const key = buildAt(carId, levels);
  if (!key || seriesIdOf(key) !== 'climb') return false;
  const race = rallyLevels(key);
  return !!race && levels.engine >= race.engine && levels.body >= race.body;
}

/**
 * A car's looks at its levels: each ladder step whose level is reached and above the car's
 * stock, and the worn looks at a low QUALITY.
 * @param carId the roster id
 * @param levels its levels (none: nothing shows)
 * @returns the comma-wrapped list (',cage,flares,'), '' for none
 */
export function looksOf(carId: string, levels: CarLevels | null): string {
  const stock = stockLevels(carId);
  if (!stock || !levels) return '';
  const looks: string[] = [];
  for (const step of LADDER) {
    if (step.level > stock[step.stat] && levels[step.stat] >= step.level) {
      const isScoop = step.look === 'vents' && engineKindOf(carId) === 'turbo';
      looks.push(isScoop ? 'scoop' : step.look);
    }
  }
  // (the hill climb kit: the car is at its Peak version's ENGINE and BODY levels, render/climbkit.ts)
  if (isClimbBuild(carId, levels)) looks.push('climbkit');
  // (the SUSPENSION level above stock, for the springs' colour)
  if (levels.suspension > stock.suspension) {
    looks.push('spring' + levels.suspension);
  }
  for (const worn of WORN_GRADED) {
    if (levels.quality <= worn.level) looks.push(worn.look);
  }
  return looks.length ? ',' + looks.join(',') + ',' : '';
}

/**
 * Whether a car shows a look (cheap enough per frame: no allocation).
 * @param spec the car's spec, its looks on it
 * @param spec.looks the comma-wrapped list
 * @param look the look's name wrapped in commas (',cage,')
 * @returns true when it shows
 */
export const hasLook = (spec: { looks?: string }, look: string): boolean =>
  !!spec.looks && spec.looks.includes(look);
