// game/handover.ts - THE LIVE FLY'S HAND-OVER (?flylive; game/hubscene.ts): the Story fly runs over
// the live game the whole way - the menu race, your home - and where it passes from one level to
// the other it shows the REAL last frame of the level it leaves (the GPU ground and the 2D canvas
// copied into one picture) gliding on as the camera was moving, on the compositor, so the motion
// never stops while the page is busy changing level and drawing the new one's first frames; then
// that picture fades into the live new level under it. Nothing is painted that the game did not
// draw: the same light, weather and time of day.

// ms the picture glides on (easing to a stop: the camera's landing starts there), and fades over
export const GLIDE_MS = 900, FADE_MS = 380;
// the layer's place among the page's (over the game's canvases, under the menu)
const LAYER_Z = '15';

let picture: HTMLCanvasElement | null = null;

/**
 * Copies what is on the screen now (the GPU ground under the 2D canvas) into a picture over it,
 * and sets it gliding on the way the camera was going, slowing to a stop, scaled up just enough
 * that its edges never come into view.
 * @param screen the game's 2D canvas (the GPU ground, #glground, is found under it)
 * @param move way (+1 the picture moves down the screen, -1 up), speed css px / s now
 * @param slow the fly's slow-down
 */
export function startHandOver(screen: HTMLCanvasElement, move: { way: number; speed: number },
  slow: number): void {
  endHandOver();
  const copy = document.createElement('canvas');
  copy.width = screen.width;
  copy.height = screen.height;
  const c2d = copy.getContext('2d');
  const ground = document.getElementById('glground') as HTMLCanvasElement | null;
  if (c2d && ground) c2d.drawImage(ground, 0, 0, copy.width, copy.height);
  if (c2d) c2d.drawImage(screen, 0, 0);
  Object.assign(copy.style, { position: 'fixed', inset: '0', width: '100%', height: '100%',
    zIndex: LAYER_Z, pointerEvents: 'none', willChange: 'transform, opacity' });
  document.body.append(copy);
  picture = copy;
  // (easing to a stop over the glide: it covers half of what the speed would at a constant pace;
  // the scale keeps the far edge off the screen: half the extra height on each side)
  const height = innerHeight, travel = move.speed * (GLIDE_MS / 1000) / 2;
  const scale = 1 + (2 * travel) / height + 0.02;
  copy.animate([{ transform: 'translateY(0) scale(1)' },
    { transform: `translateY(${Math.round(move.way * travel)}px) scale(${scale.toFixed(3)})` }],
  { duration: GLIDE_MS * slow, easing: 'cubic-bezier(0.25, 0.6, 0.4, 1)', fill: 'forwards' });
}

/**
 * The new level is drawing: the picture fades away over it, then goes.
 * @param slow the fly's slow-down
 */
export function fadeHandOver(slow: number): void {
  const fading = picture;
  if (!fading) return;
  fading.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS * slow, fill: 'forwards' })
    .onfinish = () => {
      if (picture === fading) endHandOver();
    };
}

/** Takes the picture away at once (a new hand-over, or the fly is over). */
export function endHandOver(): void {
  picture?.getAnimations().forEach((one) => one.cancel());
  picture?.remove();
  picture = null;
}
