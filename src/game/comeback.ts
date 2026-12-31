// game/comeback.ts - LEAVING THE GAME AND COMING BACK. As the page is hidden the pictures are kept
// (core/comeback.ts); as it is seen again, before its first frame, the screen is sized and its
// contexts set afresh, and whatever the browser wiped is put back or painted again: the owner's
// iPhone came back with the HUD at two thirds, a ground tile blank and the road sliding under
// the kerbs. A browser may also drop the canvases a moment AFTER the return, or give the size of
// the screen late: it is looked at again LOOK_AGAIN_MS later.
// ?awaypause: a drive under way is paused as the page is hidden, by the || button's own pause.
import { FIX } from '../core/fixes.ts';
import {
  areSentinelsLost, COMEBACK_STATS, dropLostPictures, forgetPictures, keepPictures, restorePictures,
} from '../core/comeback.ts';
import { dropCachedPictures } from '../core/memorybudget.ts';
import { missionKey, missionRunning } from '../missions/engine.ts';
import { loadingNow } from './loading.ts';
import { openPause } from './menuflow.ts';
import { flushRunningRace } from '../story/storyrun.ts';
import { game, shared } from './state.ts';

// ms after the return that the canvases and the size are looked at again; the kept pixels are let
// go after the last
const LOOK_AGAIN_MS = [300, 1500];
let timers: ReturnType<typeof setTimeout>[] = [];
let isKeeping = false;
// the surface textures painted again after a loss: one a slice, never in a drive (a texture
// painted in a ground tile held a frame up 28-111 ms on the owner's phone), blades first
const WARM_SLICE_MS = 60, WARM_WAIT_MS = 500;
let isWarming = false, areBladesLeft = false;

/**
 * Paints the surface textures a loss dropped (main.ts paints them once at boot): the long-grass
 * ones first, then one a slice, only while no drive is under way (a menu, the loading screen, a
 * pause); the loading screen finishes what is left (game/loading.ts), and a texture still missing
 * is painted at first use as before.
 */
function warmAgain(): void {
  areBladesLeft = true;
  if (isWarming) return;
  isWarming = true;
  const slice = (): void => {
    if (isDriving()) {
      setTimeout(slice, WARM_WAIT_MS);
      return;
    }
    const began = performance.now();
    let isMore = true;
    if (areBladesLeft) areBladesLeft = (shared.renderer.warmBladeTextures(), false);
    else isMore = shared.renderer.warmNextTexture();
    shared.warmMs += performance.now() - began;
    if (isMore) setTimeout(slice, WARM_SLICE_MS);
    else isWarming = false;
  };
  setTimeout(slice, WARM_SLICE_MS);
}

/** What was lost is painted again: the ground's tiles and textures, the fly-in's pictures. */
function repaint(isLate: boolean): void {
  COMEBACK_STATS.repaints++;
  dropLostPictures();
  // (a picture made while the page was hidden was not kept: the caches are emptied too)
  if (!isKeeping || loadingNow()) dropCachedPictures();
  shared.renderer.repaintGround(isLate);
  warmAgain();
}

/** The canvases may have been dropped since the return: they are looked at again. */
function lookAgain(): void {
  if (document.hidden) return;
  if (areSentinelsLost()) {
    COMEBACK_STATS.late++;
    restorePictures();
    shared.renderer.refit();
    repaint(true);
  } else if (shared.renderer.hasNewSize()) shared.renderer.refit();
}

/** The page is seen again. */
function comeBack(): void {
  const began = performance.now(), isLost = restorePictures();
  shared.renderer.refit();
  if (isLost) repaint(false);
  COMEBACK_STATS.returns++;
  COMEBACK_STATS.backMs = performance.now() - began;
  timers = LOOK_AGAIN_MS.map((delayMs, index) => setTimeout(() => {
    lookAgain();
    if (index < LOOK_AGAIN_MS.length - 1) return;
    forgetPictures();
    isKeeping = false;
  }, delayMs));
}

/**
 * Whether a drive is under way that the || button could pause: not in a menu, on the loading
 * screen, in the fly to the home, behind a card (the game stands still there), or once the race,
 * run or test is over.
 * @returns true to pause it
 */
function isDriving(): boolean {
  if (!shared.menu || shared.mode !== 'session' || !shared.started || shared.paused) return false;
  if (loadingNow() || shared.flyHold || shared.flyStep || shared.guide.active) return false;
  const flow = game.flow as { state?: string } | null;
  if ((flow && flow.state === 'done') || (shared.race.on && shared.race.done)) return false;
  return !missionKey() || missionRunning();
}

/** The page is hidden. */
function leave(): void {
  timers.forEach(clearTimeout);
  timers = [];
  if (FIX.awaypause && isDriving()) openPause(false);
  flushRunningRace();   // (?midrace: a game closed from here is billed for the race so far)
  keepPictures();
  isKeeping = true;
}

/** Listens for the page being left and seen again, and for a context given back. */
export function armComeback(): void {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
    else comeBack();
  });
  // (a page closed outright: iOS may send this and no hidden)
  window.addEventListener('pagehide', flushRunningRace);
  const { canvas } = shared.renderer.ctx;
  // (browsers that tell: the 2D canvas's context, and the GPU ground's - its own resources are
  // built again first, render/glground.ts)
  canvas.addEventListener('contextrestored', () => {
    shared.renderer.refit();
    lookAgain();
  });
  document.getElementById('glground')?.addEventListener('webglcontextrestored', lookAgain);
}
