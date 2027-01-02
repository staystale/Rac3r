// menu/fly.ts - THE MENU PIECES OF THE FLY between the main menu and your home (?storyhub): the
// pieces on the screen fall away (slide off the edge they are nearest, one after another, no
// fade) while the camera lifts off, and the next screen's pieces rock back in (a small overshoot)
// as the camera comes down. The CSS `translate` of the pieces the screens already have (it
// composes with their own transform: the hint is centred by one).
import { FIX } from '../core/fixes.ts';

// the pieces of the main menu and of the home: the logo, the buttons' box, the strip, the menu,
// the caption, the hint (a box goes whole: its own panel is drawn behind the buttons)
const PIECES = '.logobox, .btns, .hstrip, .hmenu, .hcap, .hhint';
// ms: a piece's slide off, its slide on, the gap between one piece's start and the next
const FALL_MS = 340, ROCK_MS = 520, STAGGER_MS = 45;
// ms a piece's slide off goes on for, lying still off the screen: a slide that ends has the browser
// lay its screen out anew in the middle of the climb (on the owner's phone a frame of 26-39 ms,
// 0.4-0.6 s after the tap, in 7 flights of 9); the pieces are gone before this, under the fields
const LIE_MS = 6000;
// ms of the landing before the first piece moves (game/hubscene.ts ROCK_AT of its LAND_MS)
const LAND_LEAD_MS = 400;
// px a piece goes past its place before it settles back
const OVERSHOOT_PX = 9;

type Way = { x: number; y: number };

/**
 * Which way a piece leaves the screen: up for the strip and the logo, down for the caption and
 * the hint, otherwise toward the nearest edge.
 * @param piece the element
 * @returns a unit step (one of four)
 */
function wayOf(piece: HTMLElement): Way {
  if (piece.matches('.hstrip, .logobox')) return { x: 0, y: -1 };
  if (piece.matches('.hcap, .hhint')) return { x: 0, y: 1 };
  const box = piece.getBoundingClientRect();
  const left = box.left + box.width / 2, top = box.top + box.height / 2;
  const toSide = Math.min(left, innerWidth - left), toEnd = Math.min(top, innerHeight - top);
  if (toSide < toEnd) return { x: left < innerWidth / 2 ? -1 : 1, y: 0 };
  return { x: 0, y: top < innerHeight / 2 ? -1 : 1 };
}

/** The offset that puts a piece a whole screen away along its way. */
const offscreen = (way: Way): string => way.x * innerWidth + 'px ' + way.y * innerHeight + 'px';

/**
 * The screen's pieces slide off, staggered, and the screen takes no taps meanwhile.
 * @param root the menu's root
 * @param slow the fly's slow-down (1: real speed)
 */
export function fallAway(root: HTMLElement, slow: number): void {
  root.style.pointerEvents = 'none';
  root.querySelectorAll<HTMLElement>(PIECES).forEach((piece, index) => {
    const away = offscreen(wayOf(piece));
    piece.animate([{ translate: 'none', easing: 'cubic-bezier(.5,0,.9,.4)' },
      { translate: away, offset: FALL_MS / LIE_MS }, { translate: away }],
    { duration: LIE_MS * slow, delay: index * STAGGER_MS * slow, fill: 'forwards' });
  });
}

/**
 * The new screen's pieces are not to be seen until they rock in (rockIn).
 * @param root the menu's root, with the new screen drawn
 */
export function holdAway(root: HTMLElement): void {
  root.style.visibility = 'hidden';
}

/**
 * The new screen's pieces wait off the screen, then slide in, staggered, past their place and
 * back; the screen takes taps again.
 * @param root the menu's root, with the new screen drawn
 * @param delayMs ms before the first piece starts
 * @param slow the fly's slow-down
 */
export function rockIn(root: HTMLElement, delayMs: number, slow: number): void {
  // (?flyworld: set up well ahead of the landing, so the screen takes its taps when it lands)
  const early = FIX.flyworld ? delayMs - LAND_LEAD_MS * slow : 0;
  if (early > 0) {
    setTimeout(() => {
      root.style.pointerEvents = '';
    }, early);
  } else root.style.pointerEvents = '';
  root.style.visibility = '';
  // (all read, then all set: a read after a set lays the whole screen out again)
  const pieces = [...root.querySelectorAll<HTMLElement>(PIECES)], ways = pieces.map(wayOf);
  pieces.forEach((piece, index) => {
    const way = ways[index];
    const past = way.x * -OVERSHOOT_PX + 'px ' + way.y * -OVERSHOOT_PX + 'px';
    piece.animate([
      { translate: offscreen(way), easing: 'cubic-bezier(.15,.6,.3,1)' },
      { translate: past, offset: 0.78, easing: 'ease-in-out' },
      { translate: 'none' }],
    { duration: ROCK_MS * slow, delay: delayMs + index * STAGGER_MS * slow, fill: 'backwards' });
  });
}
