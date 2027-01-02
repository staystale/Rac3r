// world/levelpost.ts - A BUILT LEVEL SENT FROM THE WORKER (world/trackworker.ts) TO THE GAME: a
// message copies the level's data, all but what both sides have as one object of their own - the
// surfaces, told apart by being the same object - and its one function. The message names them, and
// the game puts its own in their places.
import { noteLevelBuilt } from '../core/memorybudget.ts';
import { hutOf, noteMarshalSolid } from './marshalbox.ts';
import { sectorFinder } from './subtrack.ts';
import { SURFACES, SURFACE_TRAP } from './surfaces.ts';
import type { Level, Prop, Solid, Surface } from './types.ts';

/** A level in a message. */
export interface PostedLevel {
  level: Partial<Level>;
  /** every place of a surface: what holds it, under which key, and the surface's name */
  holders: Record<string, unknown>[];
  keys: string[];
  names: string[];
  /** the wooden marshal posts by their solid box (world/marshalbox.ts) */
  huts: [Solid, Prop][];
}

/** @returns the game's surfaces by a name that is the same on both sides */
const namedSurfaces = (): [string, Surface][] => [
  ...Object.entries(SURFACES).map(([name, surface]): [string, Surface] => [name, surface]),
  ...SURFACE_TRAP.map((surface, index): [string, Surface] => ['trap ' + index, surface])];

/**
 * A level ready to be sent. It is taken apart: nothing may use it after this.
 * @param level the level, made current once (world/load.ts setLevel)
 * @returns the message
 */
export function packLevel(level: Level): PostedLevel {
  const nameOf = new Map(namedSurfaces().map(([name, surface]) => [surface as object, name]));
  const posted: PostedLevel = { level, holders: [], keys: [], names: [], huts: [] };
  for (const solid of level.solids ?? []) {
    const prop = hutOf(solid);
    if (prop) posted.huts.push([solid, prop]);
  }
  // (the game's own stub keeps its lap; the patches are listed again when it is made current)
  delete level._lap;
  delete level.allPatches;
  if (level.subtrack) (level.subtrack as { sectorAt?: unknown }).sectorAt = undefined;
  const seen = new Set<object>([level]), waiting: object[] = [level];
  while (waiting.length) {
    const holder = waiting.pop() as Record<string, unknown>;
    if (ArrayBuffer.isView(holder) || holder instanceof Map) continue;
    for (const key of Object.keys(holder)) {
      const value = holder[key];
      if (!value || typeof value !== 'object') continue;
      const name = nameOf.get(value);
      if (name !== undefined) {
        posted.holders.push(holder);
        posted.keys.push(key);
        posted.names.push(name);
      } else if (!seen.has(value)) {
        seen.add(value);
        waiting.push(value);
      }
    }
  }
  return posted;
}

/**
 * Makes a level that waits for its first use out of a message, as if it had been built here
 * (world/load.ts buildLevel).
 * @param level the game's level, not built
 * @param posted the message
 */
export function unpackLevel(level: Level, posted: PostedLevel): void {
  const own = new Map(namedSurfaces());
  posted.holders.forEach((holder, index) => {
    holder[posted.keys[index]] = own.get(posted.names[index]);
  });
  const { subtrack } = posted.level;
  if (subtrack) subtrack.sectorAt = sectorFinder(subtrack.sectors);
  for (const [solid, prop] of posted.huts) noteMarshalSolid(solid, prop);
  noteLevelBuilt(level);
  delete level._build;
  Object.assign(level, posted.level);
}
