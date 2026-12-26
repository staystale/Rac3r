// game/hubtrophies.ts - YOUR TROPHIES OUTSIDE YOUR HOME (?trophyhome): the best trophy of every
// event stands on the lawn as a loose object of kind 'trophy' (render/trophyprop.ts), in the rows
// world/levels/storyhubmap.ts trophySpots lays out. As with the tyre stacks (game/hubrack.ts) they
// are added to and taken from the live loose objects whenever the save changes, so the level is
// never rebuilt and a win is in its place when you arrive.
import { FIX } from '../core/fixes.ts';
import { trophySpots } from '../world/levels/storyhubmap.ts';
import { LEVEL } from '../world/state.ts';
import { bestTrophies } from '../story/trophyplace.ts';
import { storyStore, watchStore } from '../story/store.ts';
import { game, shared } from './state.ts';
import type { LevelObj } from '../cones/coneTypes.ts';

/** @returns the trophies the save asks for now, one object each, with the place or "D" as `num` */
function wantedTrophies(): LevelObj[] {
  const list = bestTrophies(storyStore().save);
  const spots = trophySpots(list.length);
  return list.map((trophy, index): LevelObj => ({ kind: 'trophy', x: spots[index][0],
    y: spots[index][1], rot: 0, paint: trophy.eventId,
    num: trophy.isDiamond ? 'D' : String(trophy.place) }));
}

/**
 * Brings the trophies at home to the save as it is now (the loose objects are only touched when a
 * trophy's place or kind differs). Does nothing away from home or with the switch off.
 */
export function syncHomeTrophies(): void {
  if (!FIX.trophyhome || !FIX.trophyset || !shared.hub || LEVEL.id !== 'storyhub') return;
  const want = wantedTrophies();
  const have = game.cones.list.filter((obj) => obj.kind === 'trophy');
  const same = have.length === want.length && want.every((trophy, index) =>
    have[index].x === trophy.x && have[index].y === trophy.y && have[index].num === trophy.num);
  if (same) return;
  game.cones.cull((obj) => obj.kind !== 'trophy');
  game.cones.spawn(want);
}

/** Stands the trophies at home now and keeps them following the save (once is enough). */
export function watchHomeTrophies(): void {
  watchStore(syncHomeTrophies);
  syncHomeTrophies();
}
