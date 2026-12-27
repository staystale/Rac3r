// missions/guidepause.ts - THE MISSION'S INSTRUCTION PAUSE IS SILENT TOO (?tcmissions2). While a
// mission is running and a walkthrough card is up (the first-time cards, and the hint cards that
// come up on the way, such as the hill start's), the sim stands still (game/loop.ts); the game's
// sounds go quiet then, as for the pause menu (audio.ts setPaused), and return with the card.
// Called every frame by the sim loop; it changes the audio only when the wish changes, and never
// while the pause menu itself holds the sound (menuflow.ts sets that one).
import { FIX } from '../core/fixes.ts';
import { shared } from '../game/state.ts';
import { rulesSeen } from '../guide.ts';
import { hasProgressCard } from './progresscards.ts';
import { missionById, missionRunning } from './engine.ts';

// the silence this module asked for (so it never undoes the pause menu's own)
let isSilenced = false;

/** Silences the game's sounds while a mission's card is up, and brings them back after it. */
export function syncInstructionSilence(): void {
  if (!FIX.tcmissions2) return;
  // (the pause menu brings the sound back as it closes: a card still up is silenced again then)
  if (shared.paused) {
    isSilenced = false;
    return;
  }
  const wantSilence = missionRunning() && shared.guide.active;
  if (wantSilence === isSilenced) return;
  isSilenced = wantSilence;
  shared.audio.setPaused(wantSilence);
}

/**
 * Whether a mission (?advlessons2: the advanced lessons, the driving tests, the ARDS legs) waits
 * for its walkthrough cards: the cards open when the camera's fly-in lands, and until then the
 * mission's clock and the car stand still (game/loop.ts), so the player loses no time to the
 * cards. A restart has no cards, so it starts at once.
 * @returns true while the mission is held for the cards
 */
export const missionWaitsForCards = (): boolean => FIX.advlessons2 && missionRunning()
  && !!(shared.rulesPending || shared.guidePending) && !!shared.renderer?.flying;

/** @returns whether this player gets walkthrough cards at all (?rules, automation) */
const wantsCards = (): boolean => shared.settings.rules === '1'
  || (shared.settings.rules !== '0' && !navigator.webdriver);

/**
 * The cards a session opens with. ?advlessons2: a mission's whole deck the first time, its goal
 * card alone at every start and RETRY after that; any other event as asked.
 * @param kind the event's rules key, or null
 * @param isAsked the event's own cards are due (not seen yet, or forced)
 * @returns the rules key to queue, or null
 */
export function openingCards(kind: string | null, isAsked: boolean): string | null {
  if (!kind || !FIX.advlessons2 || !missionById(kind)) return isAsked ? kind : null;
  if (!wantsCards()) return null;
  const isSeen = rulesSeen(kind);
  // (?testprogress: once per mission, the card that rings the progress box: in the whole deck
  // after its goal card, else after the goal card alone)
  if (!FIX.testprogress || !hasProgressCard(kind) || rulesSeen(kind + 'prog')) {
    return isSeen ? kind + 'goal' : kind;
  }
  return isSeen ? kind + 'goal+' + kind + 'progcard+' + kind + 'prog' : kind + '+' + kind + 'prog';
}

/**
 * The cards a restarted mission brings up again: with ?advlessons2 its goal card alone; as before,
 * the driving tests' whole deck (?tcmissions2). None when the cards are off for this player.
 * @param mission the mission
 * @returns the rules key to queue, or null
 */
export function restartCards(mission: { id: string; lent?: boolean; advanced?: boolean }):
  string | null {
  if (!wantsCards()) return null;
  if (FIX.advlessons2) return mission.id + 'goal';
  return FIX.tcmissions2 && !mission.lent && !mission.advanced ? mission.id : null;
}
