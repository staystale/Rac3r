// guide.ts — HOW TO PLAY: a card overlay that POINTS AT the control it is talking about.
//
// CLAUDE.md §4: the first-run walkthrough is required, and it is UPDATED IN THE SAME TASK as any
// mechanic or control that changes it. The cards are data (CARDS below); add or edit a row,
// nothing else.
//
// Shape (approved): shown once per device after the level fly-in; the sim PAUSES while it is open
// (main.ts); the screen dims with a hole cut round the target, the hole's rim pulses, and a card
// sits clear of it with an arrow. NEXT / SKIP / progress dots. Replayed from the "?" chip on the
// button row (or H on a keyboard).
//
// TARGETS ARE READ FROM hud.layout AND input.pedalHits EVERY FRAME — the same geometry the HUD
// draws and hit-tests with — so a highlight can never sit somewhere the control is not, in any
// orientation.
//
// While open, the guide consumes EVERY tap (main.ts asks it first), so a tap on a card can never
// steer or press a pedal (CLAUDE.md §4: a tap on the HUD must never also reach the world).

import { LEVEL } from "./world/state.ts";
import { HW_LEVEL_NAMES } from './highway/presets.ts';
import type { HudRects } from './hud/layout.ts';
import { sfx } from './audiosfx.ts';
import { MISSION_RULES } from './missions/cards.ts';
import { TANDEM_RULES } from './guidetandem.ts';
import { drawExaminer } from './guideexaminer.ts';
import { layGoal } from './guidegoal.ts';
import type { GoalView } from './guidegoal.ts';
import { MENU_COL } from './menu/palette.ts';
import {
  STYLED_BODY_FONT, STYLED_LINE_PX, STYLED_TITLE_PX, bodyStyled, buttonsStyled, dimStyled,
  dotStyled,
} from './guidestyle.ts';

/** A screen rectangle, css px. */
export interface Rect { x: number; y: number; w: number; h: number }
/** A pedal's circle (input.ts findPedalHits). */
export interface Pedal { name: string; x: number; y: number; r: number }
/** What a card can point at this frame (buildGuideScene). */
export interface GuideScene {
  L: HudRects; W: number; H: number; touch: boolean; pedals: Pedal[];
  carRect: Rect; hint: Rect; aids: Rect | null; menu: boolean;
}
/** One card: its title, its words (touch / pc, or worked out from the scene) and its target. */
export interface GuideCard {
  title: string; touch?: string; pc?: string;
  text?: (scene: GuideScene) => string;
  target: ((scene: GuideScene) => Rect | null) | null;
  goal?: () => GoalView | null;   // (a goal card: laid out by guidegoal.ts)
}
/** The guide's state: the deck shown, the card, and the geometry drawn last frame. */
interface GuideState {
  seen: boolean; idx: number; pulse: number;
  last: { box: Rect; nextB: Rect; skipB: Rect | null; target: Rect | null } | null;
  deck: GuideCard[]; deckKind: string | null;
}
/** What the guide reads of the game. */
interface GuideGame {
  input: { isTouch: () => boolean; pedalHits: (width: number, height: number) => Pedal[] };
  car: { x: number; y: number; spec: { aids?: { abs: boolean; tcs: boolean } } };
  menuMode?: boolean;
}
/** What the guide reads of the renderer: the scale and world -> screen. */
interface GuideView {
  PPM: number; toScreenX: (x: number) => number; toScreenY: (y: number) => number;
}

const MARGIN = 12;
const KEY = 'carsim.guideSeen';

// target(scene) returns a screen rect {x,y,w,h} or null (a card with no target sits centred).
// scene = { L: hud layout, W, H, touch, pedals: input.pedalHits, car screen rect,
// hint: PC key-hint rect }
const CARDS: GuideCard[] = [
  {
    title: 'STEER',
    touch: 'Drag anywhere on the left half of the screen to steer. '
      + 'Small thumb moves make small corrections.',
    pc: 'A / D or the arrow keys steer.',
    target: (scene: GuideScene) => scene.touch
      ? {
        x: MARGIN, y: scene.H * 0.42, w: scene.W * 0.55 - MARGIN * 2, h: scene.H * 0.58 - MARGIN,
      }
      : scene.hint,
  },
  {
    title: 'GAS + BRAKE',
    touch: 'Hold to press harder: a tap feathers, a hold floors it. '
      + 'Lift off the gas to catch a slide.',
    pc: 'W / S, or up / down. Hold to press harder; a tap feathers. '
      + 'Lift off the gas to catch a slide.',
    target: (scene: GuideScene) => scene.touch ? circles(scene.pedals, ['throttle',
      'brake']) : scene.hint,
  },
  {
    title: 'HANDBRAKE + REVERSE',
    touch: 'HAND locks the rear wheels: flick it to start a slide. '
      + 'Hold R to reverse: it brakes first if you are still rolling.',
    pc: 'SPACE is the handbrake: flick it to start a slide. '
      + 'Hold Z to reverse: it brakes first if you are still rolling.',
    target: (scene: GuideScene) => scene.touch ? circles(scene.pedals, ['handbrake',
      'reverse']) : scene.hint,
  },
  {
    // DRIVER AIDS. Only some cars have them, so the card points at the chips when
    // this car does.
    title: 'ABS + TCS',
    text: (scene: GuideScene) => (scene.aids
      ? 'Driver aids. ABS stops the wheels locking when you brake. '
        + 'TCS stops wheelspin and catches slides. They flash when working. '
        + 'Tap to switch them off for the real challenge'
        + (scene.touch ? '.' : ' (or B / T).')
      : 'Some cars have driver aids: ABS stops the wheels locking, TCS stops wheelspin and '
        + 'catches slides. This one has none — it is all you.'),
    target: (scene: GuideScene) => scene.aids,
  },
  {
    title: 'SPEED + GEARS',
    text: () => 'Speed, gear and revs. The gearbox is automatic; '
      + 'the bar flashes red at the shift point.'
      + (LEVEL.subtrack ? ' Below it: your lap time and best lap.' : ''),
    target: (scene: GuideScene) => LEVEL.subtrack ? union(scene.L.speed,
      scene.L.lap) : scene.L.speed,
  },
  {
    title: 'RESTART / RESET',
    text: () => 'RESTART: back to the start, with cones, marks, worn ground, tyre heat and lap '
      + 'times reset. RESET: back '
      + (LEVEL.subtrack
        ? 'onto the track near where you left it.'
        : 'to where you were a couple of seconds ago.'),
    target: (scene: GuideScene) => union(scene.L.restart, scene.L.reset),
  },
  {
    title: 'TYRES + SURFACES',
    text: () => 'Tyres start COLD: on tarmac they need warming up for full grip (off-road it '
      + 'makes no difference). Every surface grips differently, and snow, ice and water change '
      + 'as you drive over them. PAUSE > HUD > TYRE / DAMAGE shows tyre temperatures.',
    target: (scene: GuideScene) => scene.carRect,
  },
  {
    title: 'DAMAGE + TRACK LIMITS',
    text: () => 'Big hits DAMAGE the car (pull, less grip and power, punctures); the little car '
      + 'by your speed shows where. RESET mends it; hits still go on the REPAIR bill. '
      + 'Cutting the track costs time or puts you back.',
    target: (scene: GuideScene) => scene.carRect,
  },
  {
    title: 'THAT\'S IT',
    text: (scene: GuideScene) => scene.menu
      ? 'Tap II to pause: restart, change track, or see this again under HOW TO PLAY.'
      : scene.touch
        ? 'Tap ? any time to see this again.'
        : 'Press H or click ? any time to see this again.',
    target: (scene: GuideScene) => scene.L.help,
  },
];

// EVENT RULES (requirement: rules to events should be EXPLAINED the FIRST TIME you do them, and
// shown WALK-THROUGH style, if needed). The same card overlay, pointing at the HUD that matters;
// opened by main.ts when an event STARTS for the first time on this device (remembered per
// event in localStorage 'carsim.rulesSeen'), PAUSING the sim before the lights; replayed from the
// pause menu. key = main.ts eventKind: 'race' (VS AI, circuit), 'rx' (RX race), 'stage' (rally
// stage), 'highway' (VS AI on the endless road), 'endless' (the endless road, solo), 'drift'
// (the drift qualifying).
const NOTICE = (scene: GuideScene) => ({
  x: scene.W / 2 - Math.min(150, scene.W * 0.4), y: scene.H * 0.3 - 26,
  w: Math.min(300, scene.W * 0.8), h: 52,
});
const LIGHTS = (scene: GuideScene) => ({
  x: scene.W / 2 - Math.min(scene.W, scene.H) * 0.22, y: scene.H * 0.2,
  w: Math.min(scene.W, scene.H) * 0.44, h: Math.min(scene.W, scene.H) * 0.19,
});
// the police on the endless road: a waiting car gives a star for speeding past it and
// wakes as a driver with heat passes it (ai/policeWake.ts)
const POLICE_CARD: GuideCard[] = [{
  title: 'POLICE',
  text: () => 'Police cars wait at the roadside. Speed past one (over 70 mph) and you earn a '
    + 'STAR - shown here. With a star, a waiting car pulls out as you pass it and joins the '
    + 'chase. Stay out of their sight to lose them.',
  target: (scene: GuideScene) => scene.L.heat,
}];
// flashing the traffic (game/flashes.ts) - by hand with the LIGHTS button, and a
// damaged headlight's flicker, yours or a racer's
const FLASH_CARD: GuideCard[] = [{
  title: 'FLASH THEM',
  text: () => 'Flick your LIGHTS off and on quickly to flash the car ahead in your lane: it may '
    + 'move over. Flash the same car three times and it gets ANGRY and comes after you. A '
    + 'damaged headlight that flickers flashes on its own (a rival with one too), and a dead one '
    + 'cannot flash. Rivals held up by traffic flash it too.',
  target: (scene: GuideScene) => scene.L.lights,
}];
export const RULES: Record<string, GuideCard[]> = {
  // The Test Centre's missions (missions/cards.ts)
  ...MISSION_RULES,
  ...TANDEM_RULES,
  // ?pitstops: the first race with pit stops (game/pitstop.ts)
  pitstops: [
    {
      title: 'PIT STOPS',
      text: () => 'This race has PIT STOPS. Turn into the PIT LANE at its entrance: the PIT '
        + 'LIMITER light comes on and holds you to 60 km/h until you leave it.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'YOUR BOX',
      text: () => 'Your box is the one for your grid slot, on the garage side. Stop in it '
        + 'yourself - the PIT STOP menu opens. The race carries on while you choose.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'THE STOP',
      text: () => 'Pick TYRES (keep them, the same again, wets, slicks...) and REPAIR, then '
        + 'CONFIRM & GO. The work takes its time - worse damage takes longer - then the lights '
        + 'say GO. CANCEL leaves with nothing done.',
      target: LIGHTS,
    },
    {
      title: 'ONE STOP FOR TYRES',
      text: () => 'In a dry F1 race one stop for fresh tyres is COMPULSORY. Miss it and 30 s is '
        + 'added at the finish.',
      target: (scene: GuideScene) => scene.carRect,
    },
  ],
  // the first race that needs refuelling (game/fuel.ts)
  fuel: [{
    title: 'FUEL',
    text: () => 'This race is longer than a tank of fuel. Watch the FUEL gauge (amber: you need '
      + 'a stop; red: under a lap left). Pit and pick REFUEL - TO THE END or FULL. Run dry and '
      + 'a RESET gives you a splash, with 15 s added at the finish.',
    target: (scene: GuideScene) => scene.carRect,
  }],
  // the first time a car with a low range is driven (physics/lowrange.ts)
  lowrange: [{
    title: 'LOW RANGE',
    text: () => 'This car has a LOW RANGE. Nearly stopped (under 10 km/h), tap LO on the lever: '
      + 'about 2.7x the pull and a little more grip for mud and steep climbs, but a much lower '
      + 'top speed. Tap HI to go fast again.',
    target: (scene: GuideScene) => scene.L.lowLever,
  }],
  // Judged solo runs, not a race (docs/specs/drift.md sections 8-9)
  drift: [
    {
      title: 'DRIFT: THE GOAL',
      text: () => 'You are JUDGED, not raced. Score POINTS (of 100) by drifting well. Speed and '
        + 'position do not count. Your run, its score so far and your best are here.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'JUDGING: LINE + ANGLE',
      text: () => 'LINE (25): in each bend pass the OUTER zone first, then clip the INNER '
        + 'cone point, in that order. ANGLE (25): keep the car sideways through the zones.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'JUDGING: STYLE',
      text: () => 'STYLE (50): drift FAST, drift most of the lap, and keep the slide smooth. '
        + 'No jerky steering, no flailing.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'START A DRIFT',
      text: (scene: GuideScene) => 'Come into the bend fast, then flick '
        + (scene.touch ? 'HAND' : 'SPACE (handbrake)') + ' with the gas down to kick the rear '
        + 'out. Then steer into the slide (countersteer).',
      target: (scene: GuideScene) => scene.touch ? circles(scene.pedals, ['handbrake'])
        : scene.hint,
    },
    {
      title: 'HOLD IT',
      text: () => 'Keep the gas on to keep it sliding; lift off to catch it. Small steering '
        + 'moves hold the angle. Do not straighten up between the bends.',
      target: (scene: GuideScene) => scene.touch ? circles(scene.pedals, ['throttle'])
        : scene.hint,
    },
    {
      title: 'POINTS LOST',
      text: () => 'Points come OFF for straightening up in a bend, hitting a clip marker '
        + '(cones), and running off the road. A SPIN, a stop, or leaving the course ends the run '
        + 'with 0.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'THE SCORE SHEET',
      text: () => 'After each run the board lists everyone\'s POINTS. The small line under a '
        + 'score is its split: L line, A angle, S style, and - the points lost. The other '
        + 'drivers\' runs are worked out while you wait.',
      target: null,
    },
    {
      title: 'THE FORMAT',
      text: () => 'Qualifying: each driver does 2 SOLO RUNS, one car on the track. Your BEST run '
        + 'counts. The best then go to the TANDEM BATTLES: head to head, lead and chase.',
      target: (scene: GuideScene) => scene.L.lap,
    },
  ],
  highway: [
    {
      title: 'HIGHWAY RACE',
      text: () => 'A ROLLING START: the game drives everyone in formation behind the red lights. '
        + 'When they go GREEN it is yours — floor it.',
      target: LIGHTS,
    },
    {
      title: 'NO LAPS, NO FINISH LINE',
      text: () => 'The road never ends. You win by GETTING AWAY: weave through the traffic and '
        + 'leave every rival off the BOTTOM of the screen.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'THE COUNTDOWNS',
      text: () => 'All rivals 150 m behind: PULLING AWAY counts down — hold them off and you '
        + 'win. Race freely while anyone is still with you. Only when you are LAST and even the '
        + 'slowest rival is off the TOP: CATCH THEM counts down (15 s) — get it back on screen '
        + 'or the race is over. Closing in on it holds the clock (CLOSING IN).',
      target: NOTICE,
    },
    {
      title: 'YOUR POSITION',
      text: () => 'Here: your place, the distance, and the gap to the car ahead (AHEAD) or your '
        + 'lead over the one behind (LEAD).',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'TRAFFIC IS REAL',
      text: () => 'The traffic is not racing — it drives, changes lane (watch the indicators) '
        + 'and brakes. Hit it and you both take damage. A wreck stops with its hazards on.',
      target: (scene: GuideScene) => scene.carRect,
    },
    ...POLICE_CARD,
    ...FLASH_CARD,
  ],
  endless: [
    {
      // (the level is named by its scenery: HIGHWAY TO HULL, DEAF VALLEY, GETAWAY STOCKHOLM)
      get title() {
        return LEVEL.name.toUpperCase();
      },
      text: () => 'An endless motorway. Drive as far as you can — the DISTANCE and your BEST are '
        + 'here.' + (LEVEL.name === HW_LEVEL_NAMES.countryside ? ' Hull never gets closer.' : ''),
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'STAY ON IT',
      // (a right-hand road's nearside lane is its right one)
      text: () => 'Go the wrong way, drop back, or wander far off the road and you are put back '
        + `in the ${(LEVEL as { _cfg?: { rightHand?: boolean } })._cfg?.rightHand ? 'right'
          : 'left'} lane. Running wide starts a countdown: get back on the road before it `
        + 'ends.',
      target: NOTICE,
    },
    {
      title: 'TRAFFIC IS REAL',
      text: () => 'The traffic drives, changes lane (watch the indicators) and brakes. '
        + 'Hit it and you both take damage.',
      target: (scene: GuideScene) => scene.carRect,
    },
    {
      title: 'SPEED CAMERAS',
      text: () => 'Every gantry has a camera. Go under one over 70 mph and you are CAUGHT: your '
        + 'speed and a fine (the faster, the bigger). Your fastest catch is kept.',
      target: (scene: GuideScene) => scene.carRect,
    },
    ...POLICE_CARD,
    ...FLASH_CARD,
  ],
  race: [
    {
      title: 'RACE START',
      text: () => 'Wait for the lights: three reds, then GREEN — go. Everyone is held until then.',
      target: LIGHTS,
    },
    {
      title: 'POSITION + LAPS',
      text: () => 'Your place and lap are here. The race ends once the top three are home — '
        + 'it always waits for you to finish.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'TRACK LIMITS',
      text: () => 'Cutting the track gains you nothing: a big cut puts you back where you left '
        + 'the road.',
      target: NOTICE,
    },
  ],
  rx: [
    {
      title: 'RALLYCROSS',
      text: () => 'A race of laps on mixed surfaces from the lights. '
        + 'Your lap and the JOKER status are here. Not every rallycross has a joker.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'THE JOKER LAP',
      text: () => 'Once in the race you MUST take the JOKER — the longer branch with the arrows. '
        + 'Miss it, or take it twice, and it costs +30 s.',
      target: (scene: GuideScene) => scene.L.lap,
    },
  ],
  stage: [
    {
      title: 'RALLY STAGE',
      text: () => 'Point to point against the clock, cars starting 30 s apart. '
        + 'Your time runs from the START line to the FINISH.',
      target: (scene: GuideScene) => scene.L.lap,
    },
    {
      title: 'CUTS COST TIME',
      text: () => 'Cutting corners off the road adds a time penalty to your stage time.',
      target: NOTICE,
    },
  ],
};
const RULES_KEY = 'carsim.rulesSeen';
export function rulesSeen(kind: string) {
  try {
    return (JSON.parse(localStorage.getItem(RULES_KEY) || '{}'))[kind] === 1;
  } catch { return false; }
}
function markRules(kind: string) {
  try {
    const seenKinds = JSON.parse(localStorage.getItem(RULES_KEY) || '{}');
    for (const one of kind.split('+')) seenKinds[one] = 1;
    localStorage.setItem(RULES_KEY, JSON.stringify(seenKinds));
  } catch { /* fine */ }
}

function union(...rects: Rect[]): Rect {
  const left = Math.min(...rects.map((rect) => rect.x)),
    top = Math.min(...rects.map((rect) => rect.y));
  const right = Math.max(...rects.map((rect) => rect.x + rect.w)),
    bottom = Math.max(...rects.map((rect) => rect.y + rect.h));
  return { x: left, y: top, w: right - left, h: bottom - top };
}
function circles(pedals: Pedal[], names: string[]) {
  return union(...pedals.filter((pedal) => names.includes(pedal.name)).map((pedal) => ({
    x: pedal.x - pedal.r, y: pedal.y - pedal.r, w: pedal.r * 2, h: pedal.r * 2,
  })));
}
const inRect = (point: { x: number; y: number },
  rect: Rect | null) => rect && point.x >= rect.x && point.x <= rect.x + rect.w
  && point.y >= rect.y && point.y <= rect.y + rect.h;
const overlaps = (first: Rect,
  second: Rect) => first.x < second.x + second.w && second.x < first.x + first.w
  && first.y < second.y + second.h && second.y < first.y + first.h;

// where a ray from rect's centre towards point target leaves rect
function edgePoint(rect: Rect, target: { x: number; y: number }) {
  const midX = rect.x + rect.w / 2, midY = rect.y + rect.h / 2,
    dx = target.x - midX, dy = target.y - midY;
  const scale = Math.min(
    dx ? (rect.w / 2) / Math.abs(dx) : Infinity,
    dy ? (rect.h / 2) / Math.abs(dy) : Infinity,
  );
  return { x: midX + dx * scale, y: midY + dy * scale };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const out = [];
  // (a new line in the text starts a new line on the card)
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const trial = line ? line + ' ' + word : word;
      if (line && ctx.measureText(trial).width > maxW) {
        out.push(line);
        line = word;
      } else line = trial;
    }
    if (line) out.push(line);
  }
  return out;
}

const guideFont = (size: number, weight = 600) =>
  `${weight} ${size}px ui-sans-serif, system-ui, -apple-system, sans-serif`;

/**
 * Leave the guide: remember it was seen (or mark the event's rules), back to the HOW TO PLAY deck.
 * @param state the guide state made by createGuide
 * @returns {void}
 */
function closeGuide(state: GuideState) {
  state.idx = -1;
  state.last = null;
  if (state.deckKind) markRules(state.deckKind);
  else {
    state.seen = true;
    try { localStorage.setItem(KEY, '1'); } catch { /* fine */ }
  }
  state.deck = CARDS; state.deckKind = null;
}

/**
 * Step to the next card, closing the guide after the last one.
 * @param state the guide state
 * @returns {void}
 */
function nextGuideCard(state: GuideState) {
  if (++state.idx >= state.deck.length) closeGuide(state);
}

/**
 * Measure what the cards can point at this frame (car, hint line, aid chips, layout).
 * @param ctx canvas context (its font is set for measuring)
 * @param game the game
 * @param layout the HUD layout
 * @param viewW view width
 * @param viewH view height
 * @param renderer the renderer
 * @returns the scene handed to each card's target / text
 */
function buildGuideScene(ctx: CanvasRenderingContext2D, game: GuideGame, layout: HudRects,
  viewW: number, viewH: number, renderer: GuideView) {
  const touch = game.input.isTouch();
  // the car on screen, for the tyres card; at least a thumb's width so the hole reads as a hole
  const half = Math.max(30, 3 * renderer.PPM);
  const ccx = renderer.toScreenX(game.car.x), ccy = renderer.toScreenY(game.car.y);
  ctx.font = guideFont(11);
  const hintW = ctx.measureText(
    'W/S drive   A/D steer   SPACE handbrake   B abs   T tcs   R reset   H help',
  ).width;
  const aids = game.car.spec.aids;
  const aidRect = aids
    ? [aids.abs && layout.absChip, aids.tcs && layout.tcsChip]
      .filter((rect): rect is HudRects['absChip'] => !!rect)
    : [];
  return {
    L: layout, W: viewW, H: viewH, touch, pedals: game.input.pedalHits(viewW, viewH),
    carRect: { x: ccx - half, y: ccy - half, w: half * 2, h: half * 2 },
    hint: { x: MARGIN, y: viewH - MARGIN - 18, w: hintW, h: 20 },
    aids: aidRect.length ? union(...aidRect) : null,
    menu: !!game.menuMode,
  };
}

/**
 * Dim everything except the target (the hole), then ring the hole with the pulsing rim.
 * @param ctx canvas context (already saved by the caller)
 * @param target the rect to leave clear, or null
 * @param viewW view width
 * @param viewH view height
 * @param pulse wall-clock seconds driving the rim
 * @returns {void}
 */
function dimGuideScreen(ctx: CanvasRenderingContext2D, target: Rect | null, viewW: number,
  viewH: number, pulse: number) {
  dimStyled(ctx, target, viewW, viewH, pulse);
}

/**
 * Place the card clear of the target, or centre it when there is no clean spot.
 * @param target the highlighted rect, or null
 * @param cardW card width
 * @param cardH card height
 * @param viewW view width
 * @param viewH view height
 * @returns {{x:number,y:number,w:number,h:number}} the card box
 */
function placeGuideBox(target: Rect | null, cardW: number, cardH: number, viewW: number,
  viewH: number) {
  const clampX = (x: number) => Math.max(MARGIN, Math.min(viewW - MARGIN - cardW, x));
  const clampY = (y: number) => Math.max(MARGIN, Math.min(viewH - MARGIN - cardH, y));
  const gap = 22;   // room for the arrow
  let box = null;
  if (target) {
    const tcx = target.x + target.w / 2, tcy = target.y + target.h / 2;
    const cands = [
      { x: clampX(tcx - cardW / 2), y: target.y + target.h + gap },
      { x: clampX(tcx - cardW / 2), y: target.y - gap - cardH },
      { x: target.x + target.w + gap, y: clampY(tcy - cardH / 2) },
      { x: target.x - gap - cardW, y: clampY(tcy - cardH / 2) },
    ];
    box = cands.map((cand) => ({ ...cand, w: cardW, h: cardH }))
      .find((spot) => spot.x >= MARGIN && spot.y >= MARGIN
        && spot.x + spot.w <= viewW - MARGIN && spot.y + spot.h <= viewH - MARGIN
        && !overlaps(spot, target));
  }
  // no clean spot (a target that fills the screen) or no target: centre it
  if (!box) box = {
    x: Math.round(viewW / 2 - cardW / 2), y: Math.round(viewH / 2 - cardH / 2),
    w: cardW, h: cardH,
  };
  return box;
}

/**
 * Draw the arrow from the card to the target.
 * @param ctx canvas context
 * @param box the card box
 * @param target the highlighted rect, or null
 * @returns {void}
 */
function drawGuideArrow(ctx: CanvasRenderingContext2D, box: Rect, target: Rect | null) {
  if (target && !overlaps(box, target)) {
    const from = edgePoint(box, { x: target.x + target.w / 2, y: target.y + target.h / 2 });
    const tip = edgePoint(target, { x: box.x + box.w / 2, y: box.y + box.h / 2 });
    const len = Math.hypot(tip.x - from.x, tip.y - from.y);
    if (len > 8) {
      const dirX = (tip.x - from.x) / len, dirY = (tip.y - from.y) / len;
      const arrowColour = MENU_COL.accent;
      ctx.strokeStyle = arrowColour;
      ctx.fillStyle = arrowColour;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(tip.x - dirX * 8, tip.y - dirY * 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.lineTo(tip.x - dirX * 10 - dirY * 6, tip.y - dirY * 10 + dirX * 6);
      ctx.lineTo(tip.x - dirX * 10 + dirY * 6, tip.y - dirY * 10 - dirX * 6);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/**
 * Draw the card panel, its title and its wrapped text.
 * @param ctx canvas context
 * @param card the card (title)
 * @param box the card box
 * @param lines the wrapped text lines
 * @param pad card padding
 * @returns {void}
 */
function drawGuideCardBody(ctx: CanvasRenderingContext2D, card: GuideCard, box: Rect,
  lines: string[], pad: number) {
  bodyStyled(ctx, card.goal ? '' : card.title, box, lines, pad);
}

/**
 * Draw the buttons: NEXT (or DONE) on the right, SKIP left of it.
 * @param ctx canvas context
 * @param state the guide state
 * @param box the card box
 * @param pad card padding
 * @param btnH button height
 * @returns {{nextB:object,skipB:object,lastCard:boolean,btnY:number}} the button rects
 */
function drawGuideButtons(ctx: CanvasRenderingContext2D, state: GuideState, box: Rect, pad: number,
  btnH: number) {
  const btnY = box.y + box.h - pad - btnH;
  const nextB = { x: box.x + box.w - pad - 84, y: btnY, w: 84, h: btnH };
  const skipB = { x: nextB.x - 8 - 66, y: btnY, w: 66, h: btnH };
  const lastCard = state.idx === state.deck.length - 1;
  buttonsStyled(ctx, nextB, skipB, lastCard);
  return { nextB, skipB, lastCard, btnY };
}

/**
 * Draw the progress dots on the left of the button row.
 * @param ctx canvas context
 * @param state the guide state
 * @param box the card box
 * @param skipB the SKIP button rect
 * @param pad card padding
 * @param btnY button row top
 * @param btnH button height
 * @returns {void}
 */
function drawGuideDots(ctx: CanvasRenderingContext2D, state: GuideState, box: Rect,
  skipB: Rect | null, pad: number, btnY: number, btnH: number) {
  const { deck, idx } = state;
  if (deck.length < 2) return;   // (one card: nothing to count)
  const dotsW = skipB!.x - box.x - pad - 6;
  const step = Math.min(11, dotsW / deck.length);
  for (let i = 0; i < deck.length; i++) {
    dotStyled(ctx, box.x + pad + 4 + i * step, btnY + btnH / 2, i === idx);
  }
}

/**
 * Draw the open guide card: dimmed screen, rim, card, arrow, buttons, dots; remember the geometry.
 * @param state the guide state
 * @param ctx canvas context
 * @param game the game
 * @param layout the HUD layout
 * @param viewW view width
 * @param viewH view height
 * @param wallDt wall-clock seconds since last frame
 * @param renderer the renderer
 * @returns {void}
 */
function drawGuide(state: GuideState, ctx: CanvasRenderingContext2D, game: GuideGame,
  layout: HudRects, viewW: number, viewH: number, wallDt: number, renderer: GuideView) {
  if (state.idx < 0) return;
  state.pulse += wallDt;
  const scene = buildGuideScene(ctx, game, layout, viewW, viewH, renderer);
  const card = state.deck[state.idx];
  const text = card.text ? card.text(scene) : scene.touch ? card.touch : card.pc;
  const raw = card.target ? card.target(scene) : null;
  const reach = 6;
  const target = raw && {
    x: raw.x - reach, y: raw.y - reach, w: raw.w + reach * 2, h: raw.h + reach * 2,
  };

  ctx.save();
  dimGuideScreen(ctx, target, viewW, viewH, state.pulse);

  // ---- the card: size it, then place it clear of the target
  const pad = 12, view = card.goal?.();
  const cardW = Math.min(300, viewW - MARGIN * 2);
  const goal = view && layGoal(ctx, view, cardW - pad * 2, wrap);
  const lineH = STYLED_LINE_PX;
  const titleH = goal ? -6 : STYLED_TITLE_PX;   // (a goal card's headline is its own)
  ctx.font = STYLED_BODY_FONT;
  const lines = goal ? [] : wrap(ctx, text || '', cardW - pad * 2);
  const btnH = 36;
  const cardH = pad + titleH + 6 + (goal?.bodyH ?? lines.length * lineH) + 10 + btnH + pad;
  const box = placeGuideBox(target, cardW, cardH, viewW, viewH);

  drawGuideArrow(ctx, box, target);
  drawGuideCardBody(ctx, card, box, lines, pad);
  goal?.paint(ctx, box.x + pad, box.y + pad + titleH + 6);
  // buttons: NEXT (or DONE) on the right, SKIP left of it, dots on the left
  const { nextB, skipB, lastCard, btnY } = drawGuideButtons(ctx, state, box, pad, btnH);
  drawGuideDots(ctx, state, box, skipB, pad, btnY, btnH);
  ctx.restore();
  state.last = { box, nextB, skipB: lastCard ? null : skipB, target };
}

/**
 * While open, EVERY tap is consumed. Only NEXT and SKIP do anything — a stray tap must not skip
 * a card.
 * @param state the guide state
 * @param {{x:number,y:number}} point the tap
 * @returns true when the guide is open (the tap is consumed)
 */
function hitGuide(state: GuideState, point: { x: number; y: number }) {
  if (state.idx < 0) return false;
  // (the buttons make the menu family's sounds: NEXT a tap, DONE a confirm, SKIP a back)
  if (state.last && inRect(point, state.last.nextB)) {
    sfx(state.idx >= state.deck.length - 1 ? 'menu-confirm' : 'menu-tap');
    nextGuideCard(state);
  } else if (state.last && inRect(point, state.last.skipB)) {
    sfx('menu-back');
    closeGuide(state);
  }
  return true;
}

/**
 * Keyboard: escape closes, enter / space / right-arrow advance.
 * @param state the guide state
 * @param name the key name
 * @returns {void}
 */
function keyGuide(state: GuideState, name: string) {
  if (name === 'escape') closeGuide(state);
  else if (name === 'enter' || name === ' ' || name === 'arrowright') nextGuideCard(state);
}

export function createGuide() {
  const state: GuideState = {
    seen: false,
    idx: -1,                 // -1 = closed
    pulse: 0,                // wall clock (rule 5)
    // the geometry drawn last frame — hit tests exactly what was drawn
    last: null,
    deck: CARDS, deckKind: null,   // HOW TO PLAY, or an event's RULES (openRules)
  };
  try {
    state.seen = localStorage.getItem(KEY) === '1';
  } catch { /* no storage: shows every load, which is harmless */ }

  return {
    draw: (ctx: CanvasRenderingContext2D, game: GuideGame, layout: HudRects, viewW: number,
      viewH: number, wallDt: number, renderer: GuideView) =>
      drawGuide(state, ctx, game, layout, viewW, viewH, wallDt, renderer),
    // the examiner's words in the same box (?tcexaminer): never while a card is open
    say: (ctx: CanvasRenderingContext2D, text: string | null, title: string, pieces: Rect[],
      viewW: number, viewH: number) =>
      drawExaminer(ctx, state.idx >= 0 ? null : text, title, pieces, viewW, viewH),
    hit: (point: { x: number; y: number }) => hitGuide(state, point),
    key: (name: string) => keyGuide(state, name),
    close: () => closeGuide(state),
    open() { state.deck = CARDS; state.deckKind = null; state.idx = 0; state.pulse = 0; },
    // an event's rules walkthrough (RULES[kind]); false if there is none
    openRules(kind: string) {
      // (two decks at once - an event's and the low range's - as "race+lowrange")
      const decks = kind.split('+').map((one) => RULES[one]).filter(Boolean);
      if (!decks.length) return false;
      state.deck = decks.flat();
      state.deckKind = kind;
      state.idx = 0;
      state.pulse = 0;
      return true;
    },
    get kind() { return state.deckKind; },
    get active() { return state.idx >= 0; },
    get seen() { return state.seen; },
    get card() { return state.idx; },
    get last() { return state.last; },
    get count() { return state.deck.length; },
  };
}
