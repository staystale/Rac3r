// hud/overlays.ts — tune panel, signal lights, notice card, speed camera card and race flag.
// Pure moves out of hud.ts.

import { drawHudPanel, drawHudLabel } from './widgets.ts';
import { HUDCOL } from './hudpalette.ts';
import { fineMark } from './heat.ts';
import type { HudState, HudFlow, HudStart, HudGame } from './hudtypes.ts';
import type { HudRect } from './widgets.ts';

// css px: the start lights' distance under the top-right column
const LIGHTS_GAP_PX = 8;

/**
 * Draw the TUNE panel: rows, +/- buttons, tyre HUD toggle and reset.
 * @param ctx
 * @param state the shared HUD state (tyreHud)
 * @param rects the layout rects
 * @param car the car read live
 * @returns {void}
 */
/**
 * Draw the three start-light squares (dark rim, glow when lit).
 * @param ctx
 * @param box the light box: x, y, gap, size
 * @param green true once the lights are green
 * @param litCount how many reds are lit
 * @returns {void}
 */
function drawHudLightSquares(ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; gap: number; size: number }, green: boolean, litCount: number) {
  const { x: boxX, y: boxY, gap, size: lightSize } = box;
  for (let i = 0; i < 3; i++) {
    const x = boxX + gap + i * (lightSize + gap), y = boxY + gap, lit = green || i < litCount;
    const col = green ? HUDCOL.goLight : lit ? '#ff3b2f' : '#3a1414';
    if (lit) {
      ctx.fillStyle = green ? HUDCOL.goGlow : 'rgba(255,59,47,0.35)';
      ctx.fillRect(x - 4, y - 4, lightSize + 8, lightSize + 8);
    }
    ctx.fillStyle = '#0b0c0f';
    ctx.fillRect(x - 2, y - 2, lightSize + 4, lightSize + 4);
    ctx.fillStyle = col;
    ctx.fillRect(x, y, lightSize, lightSize);
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x + lightSize * 0.15, y + lightSize * 0.15, lightSize * 0.3, lightSize * 0.18);
    }
  }
}

/**
 * The count-in text under the start lights.
 * @param start the start state
 * @param green true once the lights are green
 * @param litCount how many reds are lit
 * @returns the text, or an empty string
 */
function startLightsText(start: HudStart, green: boolean, litCount: number) {
  // (a rolling start counts 3-2-1 like a standing one, with ROLLING START under it until the reds)
  return green ? 'GO!' : litCount > 0
    ? String(4 - litCount) : start.rolling ? 'ROLLING START' : start.tGreen - start.t > 4
      ? 'START IN ' + Math.ceil(start.tGreen - start.t) : '';
}

/**
 * Draw the start lights and the count-in text.
 * @param ctx
 * @param game
 * @param width
 * @param height
 * @param column the lowest box of the top-right column: the lights go under it where they would
 * cover the column
 * @returns {void}
 */
// START LIGHTS: three big lights at the top-centre, reds one per second with 3-2-1, then all
// GREEN + GO! (held 1.2 s, then gone). Squares with a dark rim (pixel style), a glow when lit.
// Rolling start: "ROLLING START" under red until the green.
export function drawHudLights(ctx: CanvasRenderingContext2D, game: HudGame, width: number,
  height: number, column: HudRect) {
  const start = game.start;
  if (!start || !start.on) return;
  const sinceGreen = start.green ? start.t - start.tGreen : -1;
  if (start.green && sinceGreen > 1.2) return;
  // reds light in the LAST 3 s before the green (a rally stage's later start waits with "START IN
  // n" first)
  const litCount = Math.min(3, Math.max(0, Math.floor(start.t - (start.tGreen - 4)))),
    green = start.green
    || start.t >= start.tGreen - 0.12;
  const lightSize = Math.round(Math.min(width, height) * 0.11),
    gap = Math.round(lightSize * 0.35), boxWidth = 3 * lightSize + 2 * gap + 2 * gap,
    boxHeight = lightSize + 2 * gap;
  const boxX = Math.round(width / 2 - boxWidth / 2), place = Math.round(height * 0.2);
  const boxY = boxX + boxWidth > column.x
    ? Math.max(place, column.y + column.h + LIGHTS_GAP_PX) : place;
  drawHudPanel(ctx, { x: boxX, y: boxY, w: boxWidth, h: boxHeight },
    { fill: HUDCOL.cardFill, stroke: HUDCOL.cardEdge });
  drawHudLightSquares(ctx, { x: boxX, y: boxY, gap, size: lightSize }, green, litCount);
  const txt = startLightsText(start, green, litCount);
  if (txt) drawHudLabel(ctx, txt, width / 2, boxY + boxHeight + Math.round(lightSize * 0.55),
    { size: green || litCount > 0 ? Math.round(lightSize * 0.8)
    : Math.round(lightSize * 0.35), weight: 800, align: 'center', col: green ? HUDCOL.goLight
    : '#ffffff' });
}

  // CHEQUERED FLAG (AI stage 4; requirement: a chequered flag sweeping across the WHOLE screen for
  // the winner and when the event ends): each new entry in game.flow.flags sweeps a waving band of
  // black / white squares left to right over FLAG_S of WALL time (rule 5: watched), with WINNER
  // (the first) or FINISH (the end) in the middle. Squares, not curves (pixel rule).
export const FLAG_S = 1.5;

/**
 * Draw the one-line NOTICE (track cuts etc).
 * @param ctx
 * @param game
 * @param width
 * @param height
 * @returns {void}
 */
// NOTICE (track cuts): one line, centre-top under the lights' place, 2.2 s of wall time
export function drawHudNotice(ctx: CanvasRenderingContext2D, game: HudGame, width: number,
  height: number) {
  const notice = game.notice;
  if (!notice || performance.now() - notice.at > 2200) return;
  const fontSize = Math.round(Math.min(width, height) * 0.06), y = Math.round(height * 0.3);
  ctx.font = '800 ' + fontSize + 'px ui-sans-serif, system-ui, sans-serif';
  const boxWidth = ctx.measureText(notice.text).width + fontSize * 1.4;
  // n.good = good news (green: the highway's PULLING AWAY countdown), else a warning (red)
  drawHudPanel(ctx,
    { x: Math.round(width / 2 - boxWidth / 2), y: y - fontSize, w: Math.round(boxWidth),
    h: Math.round(fontSize * 2) },
    { fill: HUDCOL.cardFill, stroke: notice.good ? HUDCOL.noticeGood : HUDCOL.noticeBadEdge });
  drawHudLabel(ctx, notice.text, width / 2, y,
    { size: fontSize, weight: 800, align: 'center',
    col: notice.good ? HUDCOL.noticeGood : HUDCOL.fine });
}

/**
 * Draw the speed camera card and its white flash.
 * @param ctx
 * @param game
 * @param width
 * @param height
 * @returns {void}
 */
// SPEED CAMERA CARD (highway.ts speedCamera): 'YOU GOT CAUGHT' + your speed + the fine, top right
// under the speedo, 3.2 s; a white screen FLASH for the first 0.12 s (the camera going off -
// squares, no glow)
export function drawHudCamera(ctx: CanvasRenderingContext2D, game: HudGame, width: number,
  height: number) {
  const caught = game.camCaught;
  if (!caught) return;
  const elapsed = performance.now() - caught.at;
  if (elapsed > 3200) return;
  if (elapsed < 120) {
    ctx.fillStyle = `rgba(255,255,255,${(0.55 * (1 - elapsed / 120)).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }
  // portrait: top right under the speedo; landscape: the empty left column under the top-left
  // buttons (PHOTOGRAPHED: top right in landscape covered the ABS / TCS buttons)
  const fontSize = Math.round(Math.min(width, height) * 0.035),
    boxWidth = Math.round(fontSize * 11), boxHeight = Math.round(fontSize * 3.6),
    land = width > height;
  const x = land ? 24 : width - boxWidth - 12, y = land ? 104
    : Math.round(Math.min(height * 0.32, 150));
  drawHudPanel(ctx, { x, y, w: boxWidth, h: boxHeight },
    { fill: HUDCOL.cardFillDeep, stroke: HUDCOL.cameraEdge });
  drawHudLabel(ctx, 'YOU GOT CAUGHT', x + boxWidth / 2, y + fontSize * 0.95,
    { size: fontSize, weight: 800, align: 'center', col: HUDCOL.cameraTitle });
  drawHudLabel(ctx, `${caught.kmh} km/h  (${caught.mph} mph)`, x + boxWidth / 2,
    y + fontSize * 2.05,
    { size: Math.round(fontSize * 0.85), weight: 700, align: 'center', col: '#ffffff' });
  const total = (game.camCount || 0) > 1
    ? `  \u00b7  ${game.camCount} CAUGHT, -${fineMark()}${game.camFines}` : '';
  drawHudLabel(ctx, `FINE -${fineMark()}${caught.fine}` + total, x
    + boxWidth / 2, y + fontSize * 3.0,
    { size: Math.round(fontSize * 0.75), weight: 700, align: 'center', col: HUDCOL.fine,
    maxW: boxWidth - 10 });
}

/**
 * Note a new chequered-flag entry: restart the sweep and pick its text.
 * @param state the shared HUD state (flagSeen, flagAt, flagTxt)
 * @param flow the race flow
 * @param now wall time in seconds
 * @returns {void}
 */
function noteNewFlag(state: HudState, flow: HudFlow, now: number) {
  state.flagSeen = flow.flags.length;
  state.flagAt = now;
  const place = flow.myPlace;
  state.flagTxt = flow.stage ? 'STAGE FINISHED' : flow.highway ? highwayFlag(flow, place)
    : place === 1 ? 'YOU WIN!' : place ? 'P' + place + ' — FINISH' : 'FINISH';
}

/**
 * The highway's flag words: over the finish line, the clock out, or the getaway.
 * @param flow the race flow
 * @param place your place
 * @returns the words
 */
function highwayFlag(flow: HudFlow, place?: number): string {
  const solo = flow.entries.length < 2;
  // (a run the police ended has no place: ai/hwFlow.ts endRace)
  if (flow.endWhy === 'busted' && !place) return 'BUSTED';
  if (flow.endWhy === 'finish') return solo ? 'FINISH' : place === 1 ? 'YOU WIN!' : 'P' + place
    + ' — FINISH';
  if (flow.endWhy === 'time') return solo ? 'TIME UP' : place === 1 ? 'TIME UP — YOU WIN!' : 'P'
    + place + ' — TIME UP';
  return place === 1 ? 'YOU GOT AWAY!' : 'P' + place + ' — THEY GOT AWAY';
}

/**
 * How many of this flow's flags have been shown. A new race (a restart, another track)
 * makes a new flow in one step, never a step without one, so the count is kept per flow - else the
 * next race's first flag is never new and never drawn.
 * @param state the shared HUD state (flagSeen, flagFlow)
 * @param flow the race flow
 * @returns the flags shown
 */
function flagsShown(state: HudState, flow: HudFlow): number {
  if (state.flagFlow !== flow) {
    state.flagFlow = flow;
    state.flagSeen = 0;
  }
  return state.flagSeen;
}

/**
 * Draw the waving chequered flag; tracks new flags in state.
 * @param state the shared HUD state (flagSeen, flagAt, flagTxt)
 * @param ctx
 * @param game
 * @param width
 * @param height
 * @returns {void}
 */
export function drawHudFlag(state: HudState, ctx: CanvasRenderingContext2D, game: HudGame,
  width: number, height: number) {
  // THE CHEQUERED FLAG (requirement: only when you finish a race; "look more like a real flag — an
  // overlay that WAVES in simulated 3D, shaded, detailed but still a quick pass"): a
  // cloth of NX x NY squares on a pole, every vertex lifted by a travelling wave (stronger toward
  // the free end), each square shaded by the wave's slope (light where it faces up, dark in the
  // folds), swept across the screen in FLAG_S of wall time with your place under it.
  const flow = game.flow;
  if (!flow) {
    state.flagSeen = 0;
    return;
  }
  const now = performance.now() / 1000;
  if (flow.flags.length > flagsShown(state, flow)) noteNewFlag(state, flow, now);
  const progress = (now - state.flagAt) / FLAG_S;
  if (!state.flagSeen || progress > 1) return;
  const FLAG_COLS = 18, FLAG_ROWS = 11, flagWidth = Math.min(width * 0.62, height * 1.15),
    flagHeight = flagWidth * 0.62, amp = flagHeight * 0.11, elapsed = now - state.flagAt;
  const ease = progress < 0.5 ? 2 * progress * progress : 1 - 2 * (1 - progress) * (1 - progress),
    poleX = -flagWidth * 1.05 + ease * (width + flagWidth * 1.25), top = height * 0.5
    - flagHeight * 0.62;
  const wave = (along: number,
    down: number) => amp * along * Math.sin(along * 7.5 - elapsed * 11 + down * 1.4)
    + amp * 0.35 * along * Math.sin(along * 13 - elapsed * 17);
  const vertex = (i: number, j: number): [number, number] => {
    const along = i / FLAG_COLS, down = j / FLAG_ROWS;
    return [poleX + along * flagWidth * (0.97 + 0.03 * Math.cos(elapsed * 9 + along * 6)), top
      + down * flagHeight + wave(along, down)];
  };
  // the cloth's shadow, 8 / 10 px off
  const shadowAt = (i: number, j: number): [number, number] => {
    const [clothX, clothY] = vertex(i, j);
    return [clothX + 8, clothY + 10];
  };
  // shadow of the cloth, then the cloth
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(...shadowAt(0, 0));
  for (let i = 1; i <= FLAG_COLS; i++) ctx.lineTo(...shadowAt(i, 0));
  for (let j = 1; j <= FLAG_ROWS; j++) ctx.lineTo(...shadowAt(FLAG_COLS, j));
  for (let i = FLAG_COLS - 1; i >= 0; i--) ctx.lineTo(...shadowAt(i, FLAG_ROWS));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < FLAG_COLS; i++) for (let j = 0; j < FLAG_ROWS; j++) {
    const topLeft = vertex(i, j), topRight = vertex(i + 1, j), bottomRight = vertex(i + 1, j + 1),
      bottomLeft = vertex(i, j + 1);
    const along = (i + 0.5) / FLAG_COLS, down = (j + 0.5) / FLAG_ROWS,
      slope = (wave(along + 0.02, down) - wave(along - 0.02, down)) / (0.04 * flagWidth);
    const shade = Math.max(0.45, Math.min(1.25, 1 - slope * 2.6)), white = (i + j) % 2 === 0,
      base = white ? 236 : 26,
      col = Math.round(Math.min(255, base * shade + (white ? 0 : 18 * (shade - 1))));
    ctx.fillStyle = 'rgb(' + col + ',' + col + ',' + Math.min(255, col + (white ? 4 : 6)) + ')';
    ctx.beginPath();
    ctx.moveTo(topLeft[0], topLeft[1]);
    ctx.lineTo(topRight[0], topRight[1]);
    ctx.lineTo(bottomRight[0], bottomRight[1]);
    ctx.lineTo(bottomLeft[0], bottomLeft[1]);
    ctx.closePath();
    ctx.fill();
  }
  // the pole: dark edge, light highlight, a ball on top
  const poleWidth = Math.max(4, flagWidth * 0.025);
  ctx.fillStyle = '#2a2d34';
  ctx.fillRect(poleX - poleWidth, top - flagHeight * 0.08, poleWidth, flagHeight * 1.55);
  ctx.fillStyle = '#9aa0aa';
  ctx.fillRect(poleX - poleWidth * 0.7, top - flagHeight * 0.08, poleWidth * 0.3,
    flagHeight * 1.55);
  ctx.fillStyle = HUDCOL.flagText;
  ctx.fillRect(poleX - poleWidth * 1.4, top - flagHeight * 0.16, poleWidth * 1.8,
    poleWidth * 1.8);
  drawHudLabel(ctx, state.flagTxt, poleX + flagWidth * 0.5, top + flagHeight
    + Math.min(width, height) * 0.09, { size: Math.round(Math.min(width, height) * 0.085),
    weight: 800, align: 'center', col: HUDCOL.flagText });
}

// ?pitstops: the pit limiter's light - an amber lamp and PIT LIMITER under the start lights' place
// while the car is on the pit lane (owner 11-22: "shown by the limiter light only"), in the colour
// table's warning amber
const limiterColour = () => HUDCOL.warn;

/**
 * Draws the pit limiter's light (game/pitstop.ts sets game.pitLimiter on the pit lane).
 * @param ctx the HUD canvas
 * @param width px
 * @param height px
 * @param underGo the stop's GO lights show in its place: the light goes under them and their GO
 * @param room the free span between the left and right HUD stacks, px - the light and its label
 *   kept inside it (the label smaller only if it must be)
 * @param room.left px
 * @param room.right px
 */
export function drawPitLimiter(ctx: CanvasRenderingContext2D, width: number, height: number,
  underGo: boolean, room: { left: number; right: number }) {
  // (the lights' box and their GO's line: drawHudLights - 3 lights' sizes below their top)
  const size = Math.round(Math.min(width, height) * 0.035);
  const y = Math.round(height * 0.2 + (underGo ? Math.min(width, height) * 0.11 * 3 : 0));
  const textPx = Math.round(size * 1.2), lampToText = size * 1.5;
  ctx.font = `800 ${textPx}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const maxW = Math.max(0, room.right - room.left - lampToText);
  const groupW = lampToText + Math.min(ctx.measureText('PIT LIMITER').width, maxW);
  const lampX = Math.round(Math.max(room.left, Math.min(width / 2 - groupW / 2,
    room.right - groupW)));
  ctx.fillStyle = limiterColour();
  ctx.fillRect(lampX, y - size / 2, size, size);
  drawHudLabel(ctx, 'PIT LIMITER', Math.round(lampX + lampToText), y + size / 2,
    { size: textPx, weight: 800, align: 'left', col: limiterColour(), maxW });
}
