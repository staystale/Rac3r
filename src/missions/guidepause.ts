// missions/guidepause.ts - THE MISSION'S INSTRUCTION PAUSE IS SILENT TOO (?tcmissions2). While a
// mission is running and a walkthrough card is up (the first-time cards, and the hint cards that
// come up on the way, such as the hill start's), the sim stands still (game/loop.ts); the game's
// sounds go quiet then, as for the pause menu (audio.ts setPaused), and return with the card.
// Called every frame by the sim loop; it changes the audio only when the wish changes, and never
// while the pause menu itself holds the sound (menuflow.ts sets that one).
import { FIX } from '../core/fixes.ts';
import { shared } from '../game/state.ts';
import { missionRunning } from './engine.ts';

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
