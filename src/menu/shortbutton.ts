// menu/shortbutton.ts - A BUTTON YOU CANNOT PAY FOR YET (?damagelook: REPAIR): it keeps its full
// glow; pressed, it plays the denied tone (menu/widgets.ts), flickers dark on the tyre screen's own
// flicker (menu/tyreflicker.ts) and says what is missing for a moment. It never acts.
import { flickerLengthMs, isLit } from './tyreflicker.ts';

// ms the missing sum stays on the button after the press
const SHORT_SHOWN_MS = 1500;

/** A short button: what it says when pressed, its own label, and the press being shown. */
interface Short { words: string; label: string; turn: number; isShown: boolean }
const SHORTS = new WeakMap<HTMLButtonElement, Short>();

/**
 * Says a button cannot be paid for yet, or that it can again.
 * @param button the button, its own label on it
 * @param words what a press says ("£240 SHORT"), or '' when it can be paid
 */
export function setShort(button: HTMLButtonElement, words: string): void {
  const kept = SHORTS.get(button);
  // (a press still being shown is over: whoever set this wrote the button's own label)
  if (kept) kept.turn++;
  button.classList.remove('is-dark');
  button.classList.toggle('is-short', !!words);
  if (words) SHORTS.set(button, { words, label: '', turn: 0, isShown: false });
  else SHORTS.delete(button);
}

/**
 * A press on a button: a short one shows its flicker and what is missing.
 * @param button the button
 * @returns true when it is short (the press does nothing else)
 */
export function pressShort(button: HTMLButtonElement): boolean {
  const short = SHORTS.get(button);
  if (!short) return false;
  if (!short.isShown) short.label = button.innerHTML;
  short.isShown = true;
  button.textContent = short.words;
  const mine = ++short.turn, began = performance.now();
  const frame = (now: number) => {
    if (mine !== short.turn) return;
    const gone = Math.max(0, now - began);
    button.classList.toggle('is-dark', isLit(gone));
    if (gone < flickerLengthMs()) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setTimeout(() => {
    if (mine !== short.turn) return;
    short.isShown = false;
    button.classList.remove('is-dark');
    button.innerHTML = short.label;
  }, SHORT_SHOWN_MS);
  return true;
}
