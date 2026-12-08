// game/tapfade.ts - THE START TAP'S FADE (?tapfade=1; owner 12-08: "fade it and hide it"). The
// first frame of the menu race after TAP TO START is a long task (MEASURED, tools/starttap.mjs:
// 450 ms at x1 on 390x844) and the menu showed it as a stall. Now the tap puts ONE full-screen
// cover, the start screen's own black, over everything at once; the menu and its race start under
// it; the fade clock starts only when COVER_FRAMES frames of the race have been drawn and one more
// frame has been presented (rAF), so a stall happens under the full cover and is not part of the
// fade; then the cover's opacity eases out over FADE_MS on the compositor (CSS: no script work in
// the fade). A button answers once the cover is under HALF (before that the cover takes the tap, so
// a button not yet seen is never pressed). Nothing else changes: the menu race itself runs as it
// does with the gate alone.
import { shared } from './state.ts';

// frames of the race drawn under the full cover before the fade starts
const COVER_FRAMES = 2;
// ms the cover takes to fade out (an ease-out: it thins fast and settles slowly)
const FADE_MS = 450;
// the opacity under which the cover lets taps through
const OPEN_BELOW = 0.5;
// ms after which the fade starts anyway (the frames never came)
const GIVE_UP_MS = 4000;
// the start screen's backdrop, the cover's colour
const COVER_COLOUR = '#000';

/**
 * Puts the cover over the screen and starts waiting for the race's first frames.
 * Called in the START tap, just before the menu and its race are let go.
 */
export function startTapFade(): void {
  const cover = document.createElement('div');
  cover.id = 'tapcover';
  cover.style.cssText = `position:fixed;inset:0;z-index:40;background:${COVER_COLOUR};`
    + 'opacity:1;touch-action:none;';
  document.body.appendChild(cover);
  shared.tapCoverFrames = 0;
  const askedAt = performance.now();
  const waitForFrames = (): void => {
    const isReady = shared.tapCoverFrames >= COVER_FRAMES
      || performance.now() - askedAt > GIVE_UP_MS;
    if (!isReady) {
      requestAnimationFrame(waitForFrames);
      return;
    }
    fadeOut(cover);
  };
  requestAnimationFrame(waitForFrames);
}

/**
 * Fades the cover out on the compositor, opens it to taps under half, and removes it at the end.
 * @param cover the cover
 */
function fadeOut(cover: HTMLElement): void {
  cover.style.transition = `opacity ${FADE_MS}ms cubic-bezier(0, 0, 0.2, 1)`;
  cover.style.opacity = '0';
  const watch = (): void => {
    if (!cover.isConnected) return;
    if (Number(getComputedStyle(cover).opacity) < OPEN_BELOW) cover.style.pointerEvents = 'none';
    else requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  const finish = (): void => {
    cover.remove();
    shared.tapCoverFrames = -1;
  };
  cover.addEventListener('transitionend', finish, { once: true });
  setTimeout(finish, FADE_MS + 300);
}
