// menu/buycelebration.ts - THE PURCHASE MOMENT (?flogger): about three seconds from BUY to your
// pitch, and a tap skips to the end. SOLD stamp on the card; the car lifts out and grows to the
// middle with a small spin; confetti and the upgrade sound while MONEY counts down; the screen
// drops out to your home, the camera already close in on the pitch; the car shrinks and glides
// down onto the real parked one and hands over; the camera eases out and the home's pieces rock
// in. Every move reuses what the game has: the hub scene's view (game/hubscene.ts), the fly's
// rock-in (menu/fly.ts), the strip, the upgrade sound. ?flyslow=N slows it all down N times.
import { MENU_COL } from './palette.ts';
import { rockIn } from './fly.ts';
import { poundsShort, setStripValue, stripHeight } from './storystrip.ts';
import { sfx } from '../audiosfx.ts';
import type { Menu } from '../menu.ts';

/** What the sequence needs to know about the purchase. */
export interface Purchase {
  carId: string;
  card: HTMLElement;   // the advert's card the stamp goes on and the car lifts from
  oldMoney: number;   // pounds before, after: MONEY counts down between them
  newMoney: number;
  buyerName: string;   // the name on the SOLD stamp
  paint: string;   // the car's own colour (confetti)
  goHome: () => void;   // shows the home (menu.homeBack('home'))
}

const FLOG = MENU_COL.flogger;
// ms at real speed: the stamp, the lift, the confetti and the money, the screen dropping out,
// the landing
const STAMP_MS = 300, LIFT_MS = 600, POOF_MS = 800, DROP_MS = 350, LAND_MS = 650;
// the confetti: how many pieces (fixed: nothing is made per frame), how long they fly, ms
const PIECES = 70, CONFETTI_MS = 1500;
// how big the car is in the middle: the most of the screen's width and height it takes
const BIG_WIDTH = 0.7, BIG_HEIGHT = 0.3;

const CSS = `
.buyfx { position: fixed; inset: 0; z-index: 60; touch-action: none; }
.buyfx .back { position: absolute; left: 0; right: 0; bottom: 0; top: var(--strip, 63px); \
background: #17141b; opacity: 0; }
.buyfx canvas { position: absolute; left: 0; top: 0; image-rendering: pixelated; \
transform-origin: 50% 50%; }
.buyfx canvas.fx { image-rendering: auto; width: 100%; height: 100%; }
.buystamp { position: absolute; left: 50%; top: 40%; padding: 6px 16px; font-size: 22px; \
letter-spacing: .12em; border: 4px solid ${FLOG.pass}; color: ${FLOG.pass}; \
background: rgba(0,0,0,.6); white-space: nowrap; z-index: 3; pointer-events: none; }
#menu.buyhide .hmenu, #menu.buyhide .hcap, #menu.buyhide .hhint, #menu.buyhide .htap \
{ visibility: hidden; }
`;
let styled = false;
function ensureStyle(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
}

type Frames = Parameters<Element['animate']>[0];

/** One run of the sequence: its clock, its animations, and the tap that skips them. */
export class Run {
  skipped = false;
  private running: Animation[] = [];
  private waiting: (() => void)[] = [];
  readonly slow: number;
  constructor(slow: number) {
    this.slow = slow;
  }

  /** Plays an animation, resolved when it ends (at once when skipped). */
  play(element: HTMLElement, frames: Frames, durationMs: number, easing = 'ease'): Promise<void> {
    const timing = { duration: durationMs * this.slow, easing, fill: 'forwards' as const };
    const anim = element.animate(frames, timing);
    this.running.push(anim);
    if (this.skipped) anim.finish();
    return anim.finished.then(() => undefined, () => undefined);
  }

  /** Waits that many ms (at once when skipped). */
  wait(durationMs: number): Promise<void> {
    if (this.skipped) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, durationMs * this.slow);
      this.waiting.push(() => {
        clearTimeout(timer);
        resolve();
      });
    });
  }

  /** Jumps to the end: every move is finished, every wait over. */
  skip(): void {
    this.skipped = true;
    for (const anim of this.running) anim.finish();
    for (const release of this.waiting) release();
  }
}

/** Counts a number up or down on the wall clock, in ms, calling show with each value. */
function countTo(run: Run, from: number, target: number, durationMs: number,
  show: (value: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let began = 0;
    const tick = (now: number) => {
      began = began || now;
      const share = run.skipped ? 1 : Math.min(1, (now - began) / (durationMs * run.slow));
      show(Math.round(from + (target - from) * (1 - Math.pow(1 - share, 3))));
      if (share < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

/** How much confetti: the pieces, how long they fly and over how long they are thrown, ms. */
export interface ConfettiSize {
  pieces?: number; flyMs?: number; launchMs?: number;
  fromTop?: boolean;   // rain down from the top edge instead of being thrown up from the point
  grain?: number;   // how many times bigger the pieces are
}

/**
 * The confetti: a fixed set of pieces thrown up from a point and let fall; one canvas. A bigger
 * size is more pieces, and thrown over a longer time, so a long burst keeps falling.
 * @param run the sequence's clock (a tap that skips it stops the confetti)
 * @param layer the layer the canvas goes in
 * @param from where the pieces are thrown from, px
 * @param colours the pieces' colours, round and round
 * @param size how many pieces and how long (the purchase moment's own when none)
 */
export function burst(run: Run, layer: HTMLElement, from: { x: number; y: number },
  colours: string[], size: ConfettiSize = {}): void {
  const count = size.pieces ?? PIECES, flyMs = size.flyMs ?? CONFETTI_MS;
  const launchMs = size.launchMs ?? 0, grain = size.grain ?? 1;
  const canvas = document.createElement('canvas');
  canvas.className = 'fx';
  canvas.width = Math.ceil(innerWidth);
  canvas.height = Math.ceil(innerHeight);
  layer.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  const posX = new Float32Array(count), posY = new Float32Array(count);
  const vx = new Float32Array(count), vy = new Float32Array(count);
  const width = new Float32Array(count), start = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, speed = 180 + Math.random() * 420;
    posX[i] = size.fromTop ? Math.random() * innerWidth : from.x;
    posY[i] = size.fromTop ? -12 : from.y;
    vx[i] = size.fromTop ? (Math.random() - 0.5) * 120 : Math.cos(angle) * speed;
    vy[i] = size.fromTop ? 60 + Math.random() * 200 : Math.sin(angle) * speed;
    width[i] = (4 + Math.random() * 5) * grain;
    start[i] = launchMs * i / count;
  }
  let last = 0, age = 0;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    age += dt * 1000 / run.slow;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < count; i++) {
      if (age < start[i]) continue;
      vy[i] += 700 * dt / run.slow;
      posX[i] += vx[i] * dt / run.slow;
      posY[i] += vy[i] * dt / run.slow;
      ctx.fillStyle = colours[i % colours.length];
      ctx.fillRect(posX[i], posY[i], width[i], width[i] * 0.6);
    }
    if (age < flyMs + launchMs && !run.skipped) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}

/** Resolves when the home's menu is drawn (the pane's pieces are in the root). */
function homeDrawn(menu: Menu): Promise<void> {
  return new Promise((resolve) => {
    const watch = new MutationObserver(() => {
      if (!menu.root.querySelector('.hmenu')) return;
      watch.disconnect();
      resolve();
    });
    watch.observe(menu.root, { childList: true });
  });
}

/** The strip's MONEY value cell on the screen now. */
const moneyCell = (menu: Menu): HTMLElement | null =>
  menu.root.querySelector<HTMLElement>('.hstrip .hcell .hv');

/** The pieces of one run: its overlay layer, backdrop and car, and where the car is. */
interface Stage { layer: HTMLElement; back: HTMLElement; car: HTMLCanvasElement;
  mid: { x: number; y: number }; big: number }

/** The car's transform: its middle at a spot, a scale and a turn (degrees). */
const placeCar = (car: HTMLCanvasElement, spot: { x: number; y: number }, scale: number,
  turn: number): string => 'translate(' + (spot.x - car.width / 2) + 'px,'
  + (spot.y - car.height / 2) + 'px) rotate(' + turn + 'deg) scale(' + scale + ')';

/** SOLD TO <name> thumps onto the card. */
async function stampSold(run: Run, layer: HTMLElement, buy: Purchase): Promise<void> {
  const box = buy.card.getBoundingClientRect();
  const stamp = document.createElement('div');
  stamp.className = 'buystamp';
  stamp.textContent = 'SOLD TO ' + buy.buyerName;
  layer.appendChild(stamp);
  stamp.style.marginLeft = '-' + Math.round(stamp.offsetWidth / 2) + 'px';
  stamp.style.top = Math.round(box.top + box.height * 0.4) + 'px';
  await run.play(stamp, [{ transform: 'scale(2.4) rotate(-14deg)', opacity: 0 },
    { transform: 'scale(1) rotate(-8deg)', opacity: 1 }], STAMP_MS, 'cubic-bezier(.2,.9,.3,1.2)');
  stamp.remove();
}

/** The card fades and the car lifts out of it, growing to the middle with a spin that settles. */
async function liftCar(menu: Menu, run: Run, layer: HTMLElement, buy: Purchase): Promise<Stage> {
  const box = buy.card.getBoundingClientRect();
  const back = document.createElement('div');
  back.className = 'back';
  layer.appendChild(back);
  const sprite = menu.api.carSprite(buy.carId);
  const car = document.createElement('canvas');
  car.width = sprite.c.width;
  car.height = sprite.c.height;
  car.getContext('2d')!.drawImage(sprite.c, 0, 0);
  layer.appendChild(car);
  const from = { x: box.left + box.width / 2, y: box.top + Math.min(box.height / 3, 80) };
  const mid = { x: innerWidth / 2, y: innerHeight * 0.45 };
  const big = Math.min(innerWidth * BIG_WIDTH / car.width, innerHeight * BIG_HEIGHT / car.height);
  buy.card.style.transition = 'opacity ' + LIFT_MS * run.slow + 'ms';
  buy.card.style.opacity = '0';
  await Promise.all([run.play(back, [{ opacity: 0 }, { opacity: 1 }], LIFT_MS),
    run.play(car, [{ transform: placeCar(car, from, 1, -40) },
      { transform: placeCar(car, mid, big * 1.12, 12), offset: 0.75 },
      { transform: placeCar(car, mid, big, 0) }], LIFT_MS, 'cubic-bezier(.2,.8,.3,1)')]);
  return { layer, back, car, mid, big };
}

/** The car shrinks and glides onto the real one; the overlay then goes, the real car stays. */
async function landCar(menu: Menu, run: Run, stage: Stage): Promise<void> {
  const hub = menu.api.hub!;
  await run.play(stage.car, [{ transform: placeCar(stage.car, stage.mid, stage.big, 0) },
    { transform: placeCar(stage.car, hub.vehicleAt(), hub.vehicleLengthPx() / stage.car.width,
      0) }], LAND_MS, 'cubic-bezier(.4,0,.2,1)');
}

/**
 * Plays the purchase moment; the buy is already done (the money has moved, the car is yours).
 * @param menu the menu context
 * @param buy the purchase
 * @returns resolved when the home is shown and the camera is on its way back out
 */
export async function celebratePurchase(menu: Menu, buy: Purchase): Promise<void> {
  ensureStyle();
  const hub = menu.api.hub!, run = new Run(hub.flySlow);
  const layer = document.createElement('div');
  layer.className = 'buyfx';
  // (the home's strip, both rows, is kept clear of the backdrop: MONEY and the clock stay in view)
  layer.style.setProperty('--strip', stripHeight(innerWidth > innerHeight) + 'px');
  document.body.appendChild(layer);
  layer.addEventListener('pointerdown', () => run.skip());
  await stampSold(run, layer, buy);
  const stage = await liftCar(menu, run, layer, buy);
  // POOF: confetti, the upgrade sound, and the money counting down
  if (!run.skipped) {
    burst(run, layer, stage.mid, [FLOG.bar, buy.paint, '#f6eee6']);
    sfx('upgrade');
  }
  const cell = moneyCell(menu);
  const rolled = countTo(run, buy.oldMoney, buy.newMoney, POOF_MS, (money) => {
    if (cell && cell.isConnected) setStripValue(cell, poundsShort(money));
  });
  await run.wait(POOF_MS * 0.7);
  // HOME: under the backdrop the home is drawn, the camera close in on the pitch
  const drawn = homeDrawn(menu);
  buy.goHome();
  await drawn;
  const isClose = !run.skipped && hub.snapClose();
  if (isClose) {
    menu.root.classList.add('buyhide');
    menu.root.style.pointerEvents = 'none';
  }
  await rolled;
  await run.play(stage.back, [{ opacity: 1 }, { opacity: 0 }], DROP_MS);
  if (isClose) await landCar(menu, run, stage);
  layer.remove();
  // ZOOM OUT: the camera eases back out and the home's pieces rock in
  if (!isClose) return;
  hub.zoomOut();
  menu.root.classList.remove('buyhide');
  rockIn(menu.root, 0, hub.flySlow);
}
