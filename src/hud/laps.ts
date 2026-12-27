// hud/laps.ts — the lap/stage/joker/race timer panel for each game mode.
// Pure moves out of hud.ts.

import { LEVEL } from '../world/state.ts';
import { HUDCOL } from './hudpalette.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import { driftHud } from '../game/driftqual.ts';
import { FIX } from '../core/fixes.ts';
import { progressNow } from '../missions/progressnow.ts';
import type { Progress } from '../missions/testprogress.ts';
import { fmtTime, drawHudPanel, drawHudLabel, drawHudRow, rowRoom, LAP_ROW_H } from './widgets.ts';
import type { DriftHud } from '../game/driftqual.ts';
import type { HudRace, HudStage, HudGame } from './hudtypes.ts';
import type { HudRects } from './layout.ts';
import type { HudRect, RowText } from './widgets.ts';

/**
 * How far a highway run has got, m: past the green line when a race flow is running (the one
 * start for every racer), else from the spawn.
 * @param game the game
 * @returns m
 */
function runDistance(game: HudGame): number {
  const flow = game.flow;
  return flow && flow.highway && flow.runM != null ? flow.runM : game.hwDist || 0;
}

// the first line's label, at the left
const HEAD_STYLE = { size: 11, weight: 700, col: HUDCOL.label };
// the gap line's font (as drawHudLabel sets it), for measuring
const GAP_FONT = '700 9px ui-sans-serif, system-ui, -apple-system, sans-serif';

/** The place (P12/13) at the right of the lap panel's second line (empty: none is drawn). */
function placeText(game: HudGame): RowText {
  const field = fieldSize(game);
  return { text: field > 1 && game.position ? `P${game.position}/${field}` : '',
    style: { size: 11, weight: 800, align: 'right',
      col: game.position === 1 ? HUDCOL.gold : HUDCOL.live } };
}

/** The width the lap panel's second line may take beside the place, px. */
const secondLineRoom = (ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect): number =>
  rowRoom(ctx, lapRect, placeText(game));

/**
 * The gap line of a VS AI highway race: the distance to the nearest car ahead, else the lead over
 * the one behind. The words give way to the number when the place beside it leaves no room.
 * @param ctx the HUD context
 * @param game the game
 * @param myS the player's distance along the road, m
 * @param room the width the line may take, px
 * @returns the text, and whether a car is ahead
 */
function gapText(ctx: CanvasRenderingContext2D, game: HudGame, myS: number,
  room: number): { txt: string; ahead: boolean } {
  const gaps = (game.ai ?? []).map((rival) => (rival.car._hwf ? rival.car._hwf.s - myS
    : -Infinity));
  const ahead = gaps.filter((gap) => gap > 0), behind = gaps.filter((gap) => gap <= 0
    && isFinite(gap));
  const metres = (value: number) => Math.round(value).toLocaleString('en-GB');
  if (!ahead.length && !behind.length) return { txt: '', ahead: false };
  const num = ahead.length ? metres(Math.min(...ahead)) : metres(-Math.max(...behind));
  const full = ahead.length ? 'AHEAD +' + num + ' M' : 'LEAD ' + num + ' M';
  ctx.font = GAP_FONT;
  const fits = ctx.measureText(full).width <= room;
  return { txt: fits ? full : ahead.length ? '+' + num + ' M' : num + ' M',
    ahead: ahead.length > 0 };
}

/**
 * HIGHWAY TO HULL lap panel: how far you have got, and your best.
 * @param ctx
 * @param game the game
 * @param lapRect the lap panel rectangle
 * @returns {void}
 */
export function drawHudLapEndless(ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect) {
  const top = finishLine(game) || { label: 'DISTANCE', short: 'DIST',
    value: (runDistance(game) / 1000).toFixed(2) + ' KM' };
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: top.label,
    style: { ...HEAD_STYLE, short: top.short } },
    { text: top.value, style: { size: 11, weight: 700, col: HUDCOL.value } });
  // in a VS AI race the second line is the gap to the car ahead (or your lead over the one
  // behind) instead of your best; a solo run with a finish its time (a distance) or
  // how far it has got (a time)
  const flow = game.flow, player = flow && flow.highway && game.car._hwf;
  if (soloFinishLine(ctx, game, lapRect)) return;
  if (player && game.ai && game.ai.length) {
    const room = secondLineRoom(ctx, game, lapRect);
    const { txt, ahead } = gapText(ctx, game, player.s, room);
    drawHudLabel(ctx, txt, lapRect.x + 8, lapRect.y + 26,
      { size: 9, weight: 700, col: ahead ? HUDCOL.dim : HUDCOL.live, maxW: room });
  } else drawHudLabel(ctx, 'BEST ' + ((game.hwBest || 0) / 1000).toFixed(2) + ' KM', lapRect.x + 8,
    lapRect.y + 26, { size: 9, weight: 600, col: HUDCOL.dim });
}

/**
 * The second line of a SOLO highway run with a finish: its time (a distance), how far
 * it has got (a time).
 * @param ctx
 * @param game the game
 * @param lapRect the lap panel rectangle
 * @returns true when drawn (a solo run with a finish)
 */
function soloFinishLine(ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect): boolean {
  const flow = game.flow;
  if (!flow || !flow.highway || !flow.finish || (game.ai && game.ai.length)) return false;
  drawHudLabel(ctx, flow.finish.m ? 'TIME ' + fmtTime(flow.t)
    : (runDistance(game) / 1000).toFixed(2) + ' KM', lapRect.x + 8, lapRect.y + 26,
  { size: 9, weight: 700, col: HUDCOL.live });
  return true;
}

/**
 * The top line of a highway run with a finish: TO GO (a distance) or TIME LEFT (a
 * time).
 * @param game the game
 * @returns the label and its value, or null (endless)
 */
function finishLine(game: HudGame): { label: string; short?: string; value: string } | null {
  const flow = game.flow, finish = flow && flow.highway ? flow.finish : null;
  if (!flow || !finish) return null;
  if (finish.m) return { label: 'TO GO', value: (Math.max(0, finish.m - runDistance(game))
    / 1000).toFixed(2) + ' KM' };
  const left = Math.max(0, Math.ceil((finish.t || 0) - flow.t));
  return { label: 'TIME LEFT', value: Math.floor(left / 60) + ':' + String(left % 60).padStart(2,
    '0') };
}

// ?soundtwins: how long a new best blinks gold and white, ms, and each step of it (the menu's
// pixel step)
const BEST_BLINK_MS = 1500, BEST_BLINK_STEP_MS = 160;

/**
 * The colour of a BEST time that has just been beaten: gold and white in steps, or null when it is
 * not blinking.
 * @param flashedAtMs when the new best was made (performance.now), if it was
 * @returns the colour, or null
 */
function bestBlink(flashedAtMs?: number): string | null {
  if (flashedAtMs === undefined) return null;
  const since = performance.now() - flashedAtMs;
  if (since < 0 || since > BEST_BLINK_MS) return null;
  return Math.floor(since / BEST_BLINK_STEP_MS) % 2 ? '#ffffff' : HUDCOL.gold;
}

/**
 * RALLY STAGE lap panel: READY -> STAGE (running clock) -> FINISH; BEST under.
 * @param ctx
 * @param stage the stage state
 * @param lapRect the lap panel rectangle
 * @returns {void}
 */
export function drawHudLapStage(ctx: CanvasRenderingContext2D, stage: HudStage, lapRect: HudRect,
  game: HudGame) {
  const bestFlashAt = game.bestFlashAt;
  const run = stage.state === 'running', done = stage.state === 'done';
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: done ? 'FINISH' : 'STAGE', style: HEAD_STYLE },
    { text: fmtTime(done ? stage.last : run ? stage.t : 0),
      style: { size: 11, weight: done ? 700 : 600, col: HUDCOL.value } });
  const newBest = done && stage.best === stage.last;
  drawHudLabel(ctx, newBest ? 'NEW BEST' : stage.best != null ? `BEST ${fmtTime(stage.best)}`
    : stage.state === 'ready' ? 'CROSS THE LINE' : 'BEST --:--.--', lapRect.x + 8, lapRect.y
    + 26, { size: 9, weight: newBest ? 700 : 600, maxW: secondLineRoom(ctx, game, lapRect),
    col: bestBlink(bestFlashAt) ?? (newBest ? HUDCOL.live : HUDCOL.dim) });
}

/**
 * RX RACE lap panel: the same panel, no new HUD lane (CLAUDE.md §4).
 * @param ctx
 * @param game the game
 * @param race the race state
 * @param lapRect the lap panel rectangle
 * @param lapNum the lap number
 * @returns {void}
 */
export function drawHudLapJoker(ctx: CanvasRenderingContext2D, game: HudGame, race: HudRace,
  lapRect: HudRect, lapNum: number) {
  if (race.done) drawHudLapJokerDone(ctx, game, race, lapRect);
  else drawHudLapJokerLive(ctx, game, race, lapRect, lapNum);
}

/**
 * Whether the lap panel gives the joker line its own third row (since 11-15): a rallycross race
 * with rivals, where the second row's right holds the position (P2/4) and a long joker line
 * (JOKER TAKEN) ran into it. Solo, the joker line is alone on the second row.
 * @param game the game
 * @returns true when the panel has the third row
 */
export function lapJokerRowShown(game: HudGame): boolean {
  // (?pitstops: the compulsory pit stop's line takes the joker's row - never both in one race)
  if (game.pitCue) return true;
  return !!LEVEL.subtrack && !!LEVEL.joker && !LEVEL.endless && !LEVEL.stage
    && !!game.race && game.race.on && !!game.ai && game.ai.length > 0;
}

/**
 * The joker line's place in the lap panel: the second row, or the third in a race with rivals.
 * @param game the game
 * @param lapRect the lap panel rectangle
 * @returns the line's y (its middle) and the most width it may take, css px
 */
function jokerLineAt(game: HudGame, lapRect: HudRect) {
  const ownRow = lapJokerRowShown(game);
  return { y: lapRect.y + 26 + (ownRow ? LAP_ROW_H : 0), maxW: lapRect.w - 16 };
}

/**
 * Joker race lap panel once finished: FINISH, total time and the joker verdict.
 * @param ctx
 * @param game the game
 * @param race the race state
 * @param lapRect the lap panel rectangle
 * @returns {void}
 */
function drawHudLapJokerDone(ctx: CanvasRenderingContext2D, game: HudGame, race: HudRace,
  lapRect: HudRect) {
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: 'FINISH', style: HEAD_STYLE },
    { text: fmtTime(race.total), style: { size: 11, weight: 700, col: HUDCOL.value } });
  const line = jokerLineAt(game, lapRect);
  drawHudLabel(ctx, !race.penalty ? 'JOKER DONE' : race.jokers === 0
    ? `+${race.penalty} s NO JOKER` : `+${race.penalty} s EXTRA JOKER`, lapRect.x + 8, line.y,
  { size: 9, weight: 700, col: race.penalty ? HUDCOL.danger : HUDCOL.live, maxW: line.maxW });
}

/** The joker line's states (truthy / falsy, as the lap panel works them out). */
interface JokerFlags {
  near: unknown; flash: unknown; inLane: unknown; fresh: unknown; blink: boolean;
}

/**
 * Whether the car is approaching the joker turn-off without it done (arrow within 140).
 * @param game the game
 * @param race the race state
 * @returns truthy when the joker turn-off is near
 */
function jokerIsNear(game: HudGame, race: HudRace) {
  const trackDist = game.trackD;
  const turnDist = jokerTurnDist(), total = LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0;
  return race.started && !race.joker && turnDist != null && trackDist != null && total > 0
    && (((turnDist - trackDist) % total) + total) % total < 140;
}

// JOKER HINT (passed 11-03): the hint read each arrow's track distance d, which
// nothing ever set, so it never showed. The turn-off's distance round the track is now worked out
// once per level from the earliest arrow (the approach arrow at the split: world/levels
// jokerApproach; Slidden Hill 73 m, its branch 69 m).
const turnDists = new WeakMap<object, number | null>();
/**
 * The joker turn-off's distance round the track, m (null: no joker / no track).
 * @returns m from the start line
 */
function jokerTurnDist(): number | null {
  if (turnDists.has(LEVEL)) return turnDists.get(LEVEL)!;
  const sub = LEVEL.subtrack, arrows = LEVEL.joker && LEVEL.joker.arrows || [];
  const dists = sub ? arrows.flatMap((arrow) => (arrow ? [querySubtrack(sub, arrow.x, arrow.y)
    .trackDist] : [])) : [];
  const dist = dists.length ? Math.min(...dists) : null;
  turnDists.set(LEVEL, dist);
  return dist;
}

/** A lane the race asks you to take: the joker, or (?pitstops) the pit lane - never both. */
interface LaneCue { name: string; done: boolean; times: number; extraS: number }

/**
 * The lane line's text and colour for the lap panel (the joker's; the pit stop's the same, PIT).
 * @param cue the lane: its name, taken, how often, the s too many cost
 * @param flags flags: near, flash, inLane, fresh, blink
 * @returns the text and the colour
 */
function cueLine(cue: LaneCue, flags: JokerFlags) {
  const { near, flash, inLane, fresh, blink } = flags, name = cue.name;
  const jTxt = cue.extraS > 0 ? `${name} x${cue.times}: +${cue.extraS} s`
    : fresh ? `${name} TAKEN ✓` : cue.done ? `${name} DONE ✓` : inLane ? `IN ${name} ›`
    : near ? `${name}  ›››` : `${name} TO DO`;
  const jCol = cue.extraS > 0 ? HUDCOL.danger : fresh ? (blink ? '#ffffff' : HUDCOL.live)
    : cue.done || inLane ? HUDCOL.live : flash ? '#ffffff' : HUDCOL.warn;
  return [jTxt, jCol];
}

/** The lane line's lane and its state: on it, when taken (performance.now), its turn-off near. */
interface LaneNow { cue: LaneCue; inLane: unknown; at: number; near: unknown }

/**
 * Draws the lane line (the joker's; the pit stop's) in the lap panel: it switches as it happens -
 * TO DO -> ››› (approaching) -> IN (on the lane) -> TAKEN ✓ (flashing 2 s) -> DONE.
 * @param ctx the HUD canvas
 * @param game the game
 * @param lapRect the lap panel
 * @param lane the lane and its state
 * @returns {void}
 */
function drawCueLine(ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect,
  lane: LaneNow) {
  const { cue, inLane, at, near } = lane;
  const flash = near && Math.floor(performance.now() / 250) % 2 === 0;
  const fresh = cue.done && cue.times === 1 && performance.now() - (at || 0) < 2000;
  const blink = Math.floor(performance.now() / 200) % 2 === 0;
  const [jTxt, jCol] = cueLine(cue, { near, flash, inLane, fresh, blink });
  const line = jokerLineAt(game, lapRect);
  drawHudLabel(ctx, jTxt, lapRect.x + 8, line.y,
    { size: near || fresh || inLane ? 10.5 : 9, weight: 800, col: jCol, maxW: line.maxW });
}

/**
 * Joker race lap panel while racing: LAP n/N, the timer and the joker line.
 * @param ctx
 * @param game the game
 * @param race the race state
 * @param lapRect the lap panel rectangle
 * @param lapNum the lap number
 * @returns {void}
 */
function drawHudLapJokerLive(ctx: CanvasRenderingContext2D, game: HudGame, race: HudRace,
  lapRect: HudRect, lapNum: number) {
  drawHudRow(ctx, lapRect, lapRect.y + 13,
    { text: `LAP ${Math.min(lapNum, race.laps)}/${race.laps}`, style: HEAD_STYLE },
    { text: fmtTime(race.t), style: { size: 11, weight: 600, col: HUDCOL.value } });
  // approaching the joker turn-off without it done: the line FLASHES "JOKER >" (the
  // approach arrow's distance, lab.ts jokerApproach)
  const cue = { name: 'JOKER', done: !!race.joker, times: race.jokers,
    extraS: race.jokers > 1 ? (race.jokers - 1) * 30 : 0 };
  drawCueLine(ctx, game, lapRect, { cue, inLane: !race.joker && game.inJokerLane,
    at: game.jokerAt || 0, near: jokerIsNear(game, race) });
}

/**
 * A VS AI race lap panel (raceflow.ts): LAP n/N, FINISH once you are home.
 * @param ctx
 * @param game the game
 * @param lapRect the lap panel rectangle
 * @param lapNum the lap number
 * @returns {void}
 */
export function drawHudLapRace(ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect,
  lapNum: number) {
  const flow = game.flow, player = flow && flow.entries.find((entry) => entry.player);
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: player ? (player.finish != null ? 'FINISH'
    : `LAP ${Math.min(flow.laps, player.lapDone! + 1)}/${flow.laps}`) : `LAP ${lapNum}`,
  style: HEAD_STYLE },
  { text: fmtTime(player ? (player.finish != null ? player.finish : flow.t) : game.lap.lapTime),
    style: { size: 11, weight: 600, col: HUDCOL.value } });
  const bestTime = game.lap.bestTime ? fmtTime(game.lap.bestTime) : '--:--.--';
  const bestTxt = 'BEST ' + bestTime;
  drawHudLabel(ctx, bestTxt, lapRect.x + 8, lapRect.y + 26,
    { size: 9, weight: 600, col: bestBlink(game.bestFlashAt) ?? HUDCOL.dim,
      maxW: secondLineRoom(ctx, game, lapRect), short: bestTime });
  // (?pitstops: the compulsory stop's line - the joker's, PIT for JOKER)
  if (game.pitCue) drawPitCue(ctx, game, lapRect, !!player && player.finish != null);
}

/**
 * The compulsory pit stop's line in the lap panel - the joker's line, PIT for JOKER; once home the
 * verdict, as the joker's.
 * @param ctx the HUD canvas
 * @param game the game (pitCue)
 * @param lapRect the lap panel
 * @param home you have finished
 * @returns {void}
 */
function drawPitCue(ctx: CanvasRenderingContext2D, game: HudGame, lapRect: HudRect, home: boolean) {
  const pit = game.pitCue!;
  if (home) {
    const line = jokerLineAt(game, lapRect);
    drawHudLabel(ctx, pit.done ? 'PIT DONE' : '+30 s NO PIT', lapRect.x + 8, line.y,
      { size: 9, weight: 700, col: pit.done ? HUDCOL.live : HUDCOL.danger, maxW: line.maxW });
    return;
  }
  const total = LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0, here = game.trackD;
  const near = !pit.done && here != null && total > 0
    && (((pit.turnD - here) % total) + total) % total < 140;
  drawCueLine(ctx, game, lapRect, { cue: { name: 'PIT', done: pit.done, times: pit.done ? 1 : 0,
    extraS: 0 }, inLane: !pit.done && pit.inLane, at: pit.at, near });
}

/**
 * How many cars the place is out of: the AI on the road and you - on a stage the
 * whole field, those home included (game/stagepos.ts).
 * @param game the game
 * @returns the field's size
 */
function fieldSize(game: HudGame): number {
  if (game.openTrack) return 0;
  if (LEVEL.stage && game.flow && !game.flow.highway)
    return game.flow.entries.length;
  return game.ai && game.ai.length ? game.ai.length + 1 : 0;
}

/**
 * DRIFT QUALIFYING lap panel: RUN n/2 and the score so far, your BEST run under.
 * @param ctx the HUD canvas
 * @param drift your run's numbers (game/driftqual.ts driftHud)
 * @param lapRect the lap panel rectangle
 * @returns {void}
 */
function drawHudLapDrift(ctx: CanvasRenderingContext2D, drift: DriftHud, lapRect: HudRect) {
  // (a tandem battle: LEAD or CHASE, and the battle and its run under)
  const head = drift.battle ? drift.battle.role : `RUN ${drift.run}/${drift.runs}`;
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: head, style: HEAD_STYLE },
    { text: `${drift.score} PTS`, style: { size: 11, weight: 800, col: HUDCOL.value } });
  const under = drift.battle ? `BATTLE ${drift.battle.n} · RUN ${drift.run}/${drift.runs}`
    : drift.best === null ? 'BEST --' : `BEST ${drift.best} PTS`;
  drawHudLabel(ctx, under, lapRect.x + 8, lapRect.y + 26, { size: 9, weight: 600,
    col: HUDCOL.dim, maxW: lapRect.w - 16 });
}

/**
 * (?testprogress) The lap box in a lesson or a learner test: what part it is, how far it has got,
 * and the bar under it in the fuel gauge's style (lesson 1's in three pieces).
 * @param ctx the HUD canvas
 * @param progress what to show
 * @param lapRect the lap panel rectangle
 */
function drawHudLapProgress(ctx: CanvasRenderingContext2D, progress: Progress, lapRect: HudRect) {
  drawHudRow(ctx, lapRect, lapRect.y + 13, { text: progress.label, style: HEAD_STYLE },
    { text: progress.value, style: { size: 11, weight: 700, col: HUDCOL.value } });
  const barX = lapRect.x + 8, barW = lapRect.w - 16, barY = lapRect.y + 24, gap = 2;
  const colour = progress.isGood ? HUDCOL.live : HUDCOL.cold;
  const pieces = progress.parts ?? [progress.share], width = (barW - gap * (pieces.length - 1))
    / pieces.length;
  pieces.forEach((share, i) => {
    const left = barX + i * (width + gap);
    ctx.fillStyle = HUDCOL.gaugeWell;
    ctx.fillRect(left, barY, width, 4);
    ctx.fillStyle = share >= 1 ? HUDCOL.live : colour;
    if (share > 0) ctx.fillRect(left, barY, Math.max(2, width * Math.min(1, share)), 4);
  });
}

/**
 * Top-right, under speed: lap counter & timer (circuit levels only).
 * @param ctx
 * @param game the game
 * @param rects the layout rectangles
 * @returns {void}
 */
export function drawHudLapTimer(ctx: CanvasRenderingContext2D, game: HudGame, rects: HudRects) {
  if (LEVEL.subtrack && game.lap) {
    const lapRect = rects.lap;
    drawHudPanel(ctx, lapRect);
    // (?testprogress: a lesson or a learner test shows how far it has got instead)
    const progress = FIX.testprogress ? progressNow() : null;
    if (progress) {
      drawHudLapProgress(ctx, progress, lapRect);
      return;
    }
    // (the run's score in place of the lap's clock - drift judging ignores time)
    const drift = driftHud();
    if (drift) {
      drawHudLapDrift(ctx, drift, lapRect);
      return;
    }
    const place = placeText(game);
    if (place.text) drawHudLabel(ctx, place.text, lapRect.x + lapRect.w - 8, lapRect.y + 26,
      place.style);
    const lapNum = Math.max(1, game.lap.lap || 1);
    const race = game.race, stage = game.stage;
    if (LEVEL.endless) drawHudLapEndless(ctx, game, lapRect);
    else if (LEVEL.stage && stage) drawHudLapStage(ctx, stage, lapRect, game);
    else if (race && race.on && LEVEL.joker) {
      drawHudLapJoker(ctx, game, race, lapRect, lapNum);
    } else drawHudLapRace(ctx, game, lapRect, lapNum);
  }
}
