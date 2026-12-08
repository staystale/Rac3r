// game/tapstart.ts - THE LOADING PAGE ASKS FOR THE TAP (?tapstart2; owner 12-08: "can the tap to
// start button appear where the loading bar is on the same page - still showing the logo and only
// go thru to the menu / race once tapped", and the fade that hides the first frame's stall).
// The boot bar fills and flashes as ever; then, in the bar's own place on the same page, ONE button
// - the menu's own TAP TO START (menu/tapbutton.ts: its look, press blink and sound). Nothing goes
// on to the menu until the tap (the loop's tap gate holds the race, as it did). The tap lets the
// menu and its race go UNDER the page, which stays fully up as the cover until COVER_FRAMES frames
// of the race have been drawn and one more frame presented after them (a stall - the first frame
// is a long task - happens under the full cover); then the whole page fades out on the compositor
// over FADE_MS (CSS), and buttons under it answer once it is under half (before that the page takes
// the tap). Frames, not wall time: a slow phone waits as long as it takes.
import { PRESS_BLINK_MS } from '../menu/pixelstyle.ts';
import { tapButtonCss } from '../menu/tapbutton.ts';
import { FILL_LAST_MS } from './loading.ts';
import { shared } from './state.ts';
import type { LoadScreen } from '../menu/loadscreen.ts';

// frames of the race drawn under the full page before the fade starts
const COVER_FRAMES = 2;
// ms the page takes to fade out (an ease-out: it thins fast and settles slowly)
const FADE_MS = 450;
// the opacity under which the page lets taps through
const OPEN_BELOW = 0.5;
// ms after which the fade starts anyway (the frames never came)
const GIVE_UP_MS = 4000;

/**
 * The bar full and flashed (as ever), then the bar is replaced by the TAP TO START button.
 * @param screen the boot screen's controls
 * @param root the boot screen's element
 */
export function askForTap(screen: LoadScreen, root: HTMLElement): void {
  screen.progress(1, FILL_LAST_MS);
  setTimeout(() => {
    screen.flash();
    setTimeout(() => placeButton(root), PRESS_BLINK_MS);
  }, FILL_LAST_MS);
}

/**
 * Takes the bar's place with the button.
 * @param root the boot screen's element
 */
function placeButton(root: HTMLElement): void {
  const style = document.createElement('style');
  style.textContent = tapButtonCss();
  document.head.appendChild(style);
  const well = root.querySelector('.well') as HTMLElement;
  const slot = document.createElement('div');
  slot.className = 'tapslot';
  well.replaceWith(slot);
  shared.menu!.tapButton(slot, () => tapped(root));
}

/**
 * The tap (after the button's press blink): the menu and its race are let go under the page, which
 * stays up until their first frames are drawn.
 * @param root the boot screen's element
 */
function tapped(root: HTMLElement): void {
  if (!shared.tapGate) return;
  shared.tapStartFrames = 0;
  shared.tapGate = false;
  shared.last = performance.now();
  shared.menu!.show();
  const askedAt = performance.now();
  const wait = (): void => {
    if (shared.tapStartFrames >= COVER_FRAMES || performance.now() - askedAt > GIVE_UP_MS) {
      fadeOut(root);
      return;
    }
    requestAnimationFrame(wait);
  };
  requestAnimationFrame(wait);
}

/**
 * Fades the page out on the compositor, opens it to taps under half, and takes it down at the end.
 * @param root the boot screen's element
 */
function fadeOut(root: HTMLElement): void {
  root.style.transition = `opacity ${FADE_MS}ms cubic-bezier(0, 0, 0.2, 1)`;
  root.style.opacity = '0';
  const watch = (): void => {
    if (root.className === 'gone') return;
    if (Number(getComputedStyle(root).opacity) < OPEN_BELOW) root.style.pointerEvents = 'none';
    else requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  let isDone = false;
  const finish = (): void => {
    if (isDone) return;
    isDone = true;
    root.className = 'gone';
    shared.tapStartFrames = -1;
  };
  root.addEventListener('transitionend', (event) => {
    if (event.target === root && event.propertyName === 'opacity') finish();
  });
  setTimeout(finish, FADE_MS + 300);
}
