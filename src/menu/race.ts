import { TEST_LIST } from '../testlist.ts';
import { addPane, addButton, addElement } from './widgets.ts';
import { showTrackSelect } from './tracks.ts';
import { showMenu, hideMenu } from '../menu.ts';
import { addPauseClock } from './pauseclock.ts';
import { showSettings } from './settings.ts';
import { showSound } from './settingssound.ts';
import { showCoDriver } from './settingscodriver.ts';
import { CODRIVER_STAGES } from '../core/codriver.ts';
import { FIX } from '../core/fixes.ts';
import { getSoundApi } from '../audiogroups.ts';
import type { Menu } from '../menu.ts';
import type { Series } from '../story/runcosts.ts';
import type { PauseActions, ResultsActions, ResultRow, ResultsFlow } from './menutypes.ts';
import { finishLabel } from '../highway/finish.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { LEVEL } from '../world/state.ts';
import { showDakarMap } from './dakarmap.ts';
import { pulseElements, stopResultsPulse } from './resultspulse.ts';
import { racerLabel } from './racername.ts';
import { addCostButtons, addCostLines } from './storyresults.ts';
import { clearPane, isClear, splitResults } from './clearcards.ts';
import { presentSeasonEnd } from './trophypresent.ts';
import { presentNewBest, trophyBefore } from './trophyhome.ts';
import { clockText } from '../story/hwbonus.ts';
import { askLeaveRace } from './leaverace.ts';
import { fmtTime } from '../hud/widgets.ts';
import { addSendReport } from './laprecmenu.ts';

// the most letters of a name on a narrow screen: with a BEST column, or without one
export const NAME_CAP = 7, NAME_CAP_WIDE = 10;

/**
 * IN-SESSION PAUSE (spec §4 step 3): the track and car stay loaded until you leave. Car swap
 * stays on the HUD chip.
 * @param menu the menu context
 * @param act the session actions (resume, restart, guide, exit ...)
 */
export function showPause(menu: Menu, act: PauseActions) {
  menu.root.className = '';
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'PAUSED');
  addButton(menu, panel, 'RESUME ▶', () => {
    hideMenu(menu);
  act.resume();
  }, 'go');
  // SOUND: the one sound screen (menu/settingssound.ts), the same as SETTINGS > SOUND in the main
  // menu: master volume and MUTE, CAR / WORLD / MENU. The alarm clock sits beside it.
  const soundRow = addElement(panel, 'div', '', 'row') as HTMLElement;
  soundRow.style.alignItems = 'center';
  if (getSoundApi()) {
    addButton(menu, soundRow, 'SOUND ›', () => showSound(menu, () => showPause(menu, act), () => {
      hideMenu(menu);
      act.resume();
    }));
  }
  // (a stage with pace notes: the co-driver's mute and call timing)
  if (CODRIVER_STAGES.has(LEVEL.id) || (FIX.dakarvoice && LEVEL.dakar)) {
    addButton(menu, soundRow, 'CO-DRIVER ›', () => showCoDriver(menu,
      () => showPause(menu, act), () => {
        hideMenu(menu);
        act.resume();
      }));
  }
  addPauseClock(soundRow);   // the alarm clock beside it (menu/pauseclock.ts)
  addHudButton(menu, panel, act);
  // a Dakar stage: its map (menu/dakarmap.ts)
  if (LEVEL.dakar) {
    addButton(menu, panel, 'MAP ›', () => showDakarMap(menu, () => showPause(menu, act), () => {
      hideMenu(menu);
      act.resume();
    }));
  }
  addButton(menu, panel, 'SETTINGS ›', () => showSettings(menu, () => showPause(menu, act), () => {
    hideMenu(menu);
    act.resume();
  }));
  addButton(menu, panel, 'RESTART SESSION', () => {
    hideMenu(menu);
  act.restart();
  });
  addButton(menu, panel, 'HOW TO PLAY', () => {
    hideMenu(menu);
  act.guide();
  });
  if (act.tests && TEST_LIST.length) addButton(menu, panel, 'TESTING · ' + TEST_LIST.length,
    () => showTesting(menu, act));   // the test queue (src/testlist.ts)
  addSendReport(menu, panel);   // ?laprec: posts the recorded laps (menu/laprecmenu.ts)
  if (act.rules) addButton(menu, panel, 'EVENT RULES', () => {
    hideMenu(menu);
  act.rules!();
  });   // the walkthrough for THIS event (guide.ts RULES)
  if (menu.homeBack) {
    addStoryWays(menu, panel, act);
    return;
  }
  addButton(menu, panel, 'TRACK SELECT', () => {
    act.exit();
  showMenu(menu);
  showTrackSelect(menu);
  });
  addButton(menu, panel, 'MAIN MENU', () => {
    act.exit();
  showMenu(menu);
  });
}

/**
 * ?storyhub: an event's ways out are HOME (the Story hub) and MAIN MENU (the menu race); TRACK
 * SELECT is Test mode's only.
 * @param menu the menu context
 * @param panel the pause panel
 * @param act the session actions (close)
 */
function addStoryWays(menu: Menu, panel: HTMLElement, act: PauseActions) {
  addButton(menu, panel, 'HOME', () => askLeaveRace(menu, () => {
    if (act.leaveRun?.('home')) return;
    act.close();
    menu.homeBack!('home');
  }));
  addButton(menu, panel, 'MAIN MENU', () => askLeaveRace(menu, () => {
    if (act.leaveRun?.('menu')) return;
    act.close();
    menu.storyOut!();
  }));
}

/**
 * Adds the HUD > button (the HUD list: each display piece on / off for this difficulty mode).
 * @param menu the menu context
 * @param panel the pause panel
 * @param act the session actions (hud)
 */
function addHudButton(menu: Menu, panel: HTMLElement, act: PauseActions) {
  if (act.hud) addButton(menu, panel, 'HUD ›', () => showHudMenu(menu, act));
}

/**
 * HUD (owner, approved): one ON / OFF button per display piece, so the player keeps only what they
 * want; each choice is remembered (act.hud). Controls are never in the list.
 * @param menu the menu context
 * @param act the session actions (hud, resume)
 */
function showHudMenu(menu: Menu, act: PauseActions) {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'HUD');
  for (const item of act.hud!.items()) {
    // a units row shows its value (KM/H, °F); an on / off row its state
    const label = item.label + ' · '
      + (item.value || (item.locked ? 'OFF IN REAL' : item.on ? 'ON' : 'OFF'));
    const button = addButton(menu, panel, label, () => {
      act.hud!.set(item.id, !item.on);
      showHudMenu(menu, act);
    }, item.on ? 'on' : '', item.locked);
    button.setAttribute('aria-pressed', String(item.on));
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'RESUME ▶', () => {
    hideMenu(menu);
    act.resume();
  }, 'go');
  addButton(menu, row, 'BACK', () => showPause(menu, act));
}

/**
 * TESTING: the to-test feature list from src/testlist.ts, newest first. Test
 * mode only.
 * @param menu the menu context
 * @param act the session actions
 */
function showTesting(menu: Menu, act: PauseActions) {
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'TESTING · ' + TEST_LIST.length + ' TO CHECK');
  addElement(panel, 'div', 'waiting for your verdict: tell Claude "ok" or what is wrong', 'sub');
  for (const test of [...TEST_LIST].reverse()) {
    const card = addElement(panel, 'div', '', 'test');
    addElement(card, 'div', test.name + ' <span>' + test.added + '</span>', 'nm');
    addElement(card, 'div', '<b>WHERE</b> ' + test.where, 'ln');
    addElement(card, 'div', '<b>TRY</b> ' + test.try, 'ln');
    addElement(card, 'div', '<b>WRONG IF</b> ' + test.wrong, 'ln bad');
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'RESUME ▶', () => {
    hideMenu(menu);
  act.resume();
  }, 'go');
  addButton(menu, row, 'BACK', () => showPause(menu, act));
}

/**
 * The HIGHWAY race distance (highwayrace.js): how far up the road a car got.
 * @param metres distance in metres
 * @returns the distance in km
 */
function formatKm(metres: number) {
  return (metres / 1000).toFixed(2) + ' KM';
}

/**
 * Adds the RESTART / TRACK SELECT / MAIN MENU buttons under a results table.
 * @param menu the menu context
 * @param panel the results pane
 * @param act the results actions ({ restart, tracks, menu })
 */
export function addResultsButtons(menu: Menu, panel: HTMLElement, act: ResultsActions) {
  // (?storyhub: two ways out - RETRY and HOME)
  const inStory = !!menu.homeBack;
  if (!act.noRestart) addButton(menu, panel, inStory ? 'RETRY ▶' : 'RESTART ▶', () => {
    stopResultsPulse();
    hideMenu(menu);
    act.restart();
  }, 'go');
  if (menu.homeBack) {
    addButton(menu, panel, 'HOME', () => {
      stopResultsPulse();
      menu.homeBack!('home');
    });
    return;
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'TRACK SELECT', () => {
    stopResultsPulse();
    act.tracks();
    showMenu(menu);
    showTrackSelect(menu);
  });
  addButton(menu, row, 'MAIN MENU', () => {
    stopResultsPulse();
    act.menu();
    showMenu(menu);
  });
}

/**
 * A Story highway run's pay under the results: what it paid and the rep it gave.
 * @param panel the results pane
 * @param story the run's name and pay
 * @param story.name the version's name
 * @param story.pay what was paid
 */
function addPayLines(panel: HTMLElement, story: NonNullable<ResultsActions['story']>) {
  const pay = story.pay, money = (amount: number) => '£' + amount.toLocaleString('en-GB');
  addElement(panel, 'div', 'HIGHWAY RUN · ' + story.name + ' · PAID ' + money(pay.paid), 'sub');
  if (pay.targetS) addElement(panel, 'div', 'TIME ' + fmtTime(pay.timeS ?? 0) + ' · TARGET '
    + clockText(pay.targetS) + (pay.bonus ? ' · TIME BONUS +' + money(pay.bonus) : ''), 'sub');
  if (pay.loanShare) addElement(panel, 'div', 'THE LOAN TOOK ' + money(pay.loanShare), 'sub');
  if (pay.mortgageShare) addElement(panel, 'div', 'THE MORTGAGE TOOK '
    + money(pay.mortgageShare), 'sub');
  addElement(panel, 'div', 'REP +' + pay.rep, 'sub');
}

/**
 * Adds the player's repair bill line (shown in Test but never charged) when there is a player.
 * @param panel the results pane
 * @param racers the flow results
 */
function addRepairsLine(panel: HTMLElement, racers: ResultRow[]) {
  const player = racers.find((racer) => racer.player);
  if (player) addElement(panel, 'div', 'YOUR REPAIRS £'
    + (player.bill || 0).toLocaleString('en-GB') + ' — TEST MODE: SHOWN, NOT CHARGED', 'sub');
}

/**
 * Adds a racer's POS and CAR cells (colour swatch + name) to a results grid.
 * @param grid the results grid
 * @param racer a flow result row
 * @param cls the row class
 * @param label the racer's name (racername.ts)
 */
export function addRacerCells(grid: HTMLElement, racer: ResultRow, cls: string, label: string) {
  // (no place: a run the police ended, ai/hwFlow.ts endRace)
  addElement(grid, 'div', racer.pos ? 'P' + racer.pos : '-', cls);
  const cell = addElement(grid, 'div', '', cls);
  const swatch = addElement(cell, 'span', '', 'sw');
  swatch.style.background = racer.paint || '#e8e8ee';
  cell.appendChild(document.createTextNode(label));
}

/**
 * One racer's row of the highway results table.
 * @param menu the menu context
 * @param grid the results grid
 * @param racer a flow result row
 * @param withRepair the old bill's column is shown
 */
function addHighwayRow(menu: Menu, grid: HTMLElement, racer: ResultRow, withRepair: boolean) {
  const cls = racer.player ? 'me' : '', over = racer.done != null;
  addRacerCells(grid, racer, cls, racerLabel(racer, menu.profile, NAME_CAP));
  addElement(grid, 'div', over ? fmtTime(racer.done!) : formatKm(racer.dist!), cls);
  addElement(grid, 'div', racer.pos <= 1 ? '' : over ? '+' + racer.gap!.toFixed(2)
    : '-' + Math.round(racer.gapM!) + ' m', cls);
  if (withRepair) addElement(grid, 'div', racer.bill ? '£' + racer.bill.toLocaleString('en-GB')
    : '-', cls);
}

/**
 * The HIGHWAY race results table (highwayrace.js): no laps or times — how far up the road each
 * car got, and the gap in metres to the leader.
 * @param menu the menu context
 * @param flow the race flow (raceflow.ts)
 * @param act the results actions
 */
function showHighwayTable(menu: Menu, flow: ResultsFlow, act: ResultsActions) {
  const racers = flow.results, toLine = !!flow.finish?.m;
  // (alone the race is over when you are: your own time, not the step it was noticed in)
  const solo = racers.length < 2 && flow.endWhy === 'finish' ? racers[0] : undefined;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'RESULTS');
  addElement(panel, 'div', act.name + ' · ROLLING START · ' + (flow.finish ? finishLabel(
    flow.finish) + ' · ' : '') + fmtTime(solo?.done ?? (flow.endT || flow.t)), 'sub');
  const grid = addElement(panel, 'div', '', 'res');
  // (?storycosts: the one REPAIRS total is under the table, so no column of the old bill)
  const heads = ['POS', 'CAR', toLine ? 'FINISH' : 'DISTANCE', 'GAP'];
  if (!act.costs) heads.push('REPAIR');
  grid.style.gridTemplateColumns = 'repeat(' + heads.length + ', auto)';
  // (a distance: the time over the line, else how far it got)
  for (const head of heads) addElement(grid, 'div', head, 'h');
  for (const racer of racers) addHighwayRow(menu, grid, racer, !act.costs);
  startJingleIfAsked(grid, act);
  addElement(panel, 'div', highwayVerdict(flow, racers), 'sub');
  if (act.costs) addCostsAndButtons(menu, panel, act, () => showHighwayTable(menu, flow, act));
  else {
    if (act.story) addPayLines(panel, act.story);
    else addRepairsLine(panel, racers);
    addResultsButtons(menu, panel, act);
  }
}

/**
 * ?storycosts: a Story run's costs and ACCEPT / RETRY under the results (no RETRY after a bust).
 * @param menu the menu context
 * @param panel the results pane
 * @param act the results actions (costs set)
 * @param again shows these results again
 */
function addCostsAndButtons(menu: Menu, panel: HTMLElement, act: ResultsActions,
  again: () => void) {
  const split = panel.children.length;
  addCostLines(panel, act.costs!.settlement());
  const eventId = act.costs!.eventId;
  // (?trophyhome: what was held before ACCEPT, to tell a new best from the same again)
  const before = trophyBefore(eventId);
  addCostButtons(menu, panel, act.costs!, { leave: () => {
    menu.eventCard = eventId ?? null;
    const next = () => menu.homeBack!(eventId ? 'event' : 'home');
    // (a series' last round: its trophy is presented first; ?trophyset)
    // (?onerun presents it itself, in front of its final card: menu/storyevents.ts afterRound)
    if (eventId && before) presentNewBest(menu, eventId, before, next);
    else if (eventId && !FIX.onerun) presentSeasonEnd(menu, eventId, next);
    else next();
  },
    retry: act.noRestart ? null : () => {
      hideMenu(menu);
      act.restart();
    },
    again });
  if (!isClear()) return;
  clearPane(panel);
  splitResults(panel, split);
}

/**
 * The highway's result in words: over the finish line, the clock out, or who got
 * away.
 * @param flow the race flow
 * @param racers the results
 * @returns the line
 */
function highwayVerdict(flow: ResultsFlow, racers: ResultRow[]): string {
  const you = racers.find((racer) => racer.player), solo = racers.length < 2;
  if (flow.endWhy === 'busted') return 'BUSTED · THE RUN ENDS UNPAID';
  if (flow.endWhy === 'finish' && you) return solo ? 'FINISHED IN ' + fmtTime(you.done
    ?? flow.t) : 'FINISHED P' + you.pos + ' OF ' + racers.length;
  if (flow.endWhy === 'time' && you) return solo ? 'TIME UP · ' + formatKm(you.dist!)
    : 'TIME UP · P' + you.pos + ' OF ' + racers.length;
  return (racers[0] && racers[0].player) ? 'YOU GOT AWAY' : 'THEY GOT AWAY';
}

/**
 * ?behaviour, MIXED: a line saying which driver type each rival was, in finishing order.
 * @param menu the menu context
 * @param panel the results panel
 * @param racers the results
 */
function addBehaviourNote(menu: Menu, panel: HTMLElement, racers: ResultRow[]) {
  const typed = racers.filter((racer) => racer.car.behaviour);
  if (new Set(typed.map((racer) => racer.car.behaviour)).size < 2) return;
  addElement(panel, 'div', 'DRIVER STYLES · ' + typed.map((racer) => racerLabel(racer, menu.profile,
    NAME_CAP_WIDE, true).toUpperCase() + ' ' + racer.car.behaviour).join(' · '), 'sub');
}

/**
 * The footnotes under the results grid: estimated times and time penalties.
 * @param panel the results panel
 * @param flow the race flow
 * @param racers the results
 * @returns {void}
 */
function addResultsNotes(panel: HTMLElement, flow: ResultsFlow, racers: ResultRow[]) {
  if (racers.some((racer) => racer.est)) addElement(panel, 'div', flow.stage
    ? '~ estimated: still on the stage when you finished'
    : '~ estimated: still running when you finished', 'sub');
  if (racers.some((racer) => racer.penalty)) addElement(panel, 'div',
    'PEN = time penalties (joker rule, track cuts) · PLACE AND GAP = TIME + PEN', 'sub');
}

/**
 * The table opening starts the place jingle (the session's callback) and the
 * player's row pulses on its notes from the same moment.
 * @param grid the results grid
 * @param act the results actions (tableShown: starts the jingle, once)
 */
function startJingleIfAsked(grid: HTMLElement, act: ResultsActions) {
  const played = act.tableShown ? act.tableShown() : null;
  if (played) pulseElements(Array.from(grid.querySelectorAll<HTMLElement>('.me')), played);
}

/** One column of the results table: its head, the cell's text and its class. */
interface PenColumn { head: string; text: (racer: ResultRow) => string; pen?: boolean }

/**
 * The columns of the results table: TIME as driven (the estimate's ~ kept), PEN, TOTAL = TIME
 * + PEN (not on a narrow screen: it does not fit 390 px), GAP from the total, BEST only when
 * someone has a lap time and the screen is wide (not on a narrow one: REPAIR needs the room).
 * @param racers the results
 * @param narrow whether the screen is phone-portrait wide
 * @param withRepair the old bill's column is shown (not in Story: its REPAIRS is under the table)
 * @returns the columns after POS and CAR
 */
function penaltyColumns(racers: ResultRow[], narrow: boolean, withRepair: boolean): PenColumn[] {
  const fmt = fmtTime, cols: PenColumn[] = [
    { head: 'TIME', text: (racer) => racer.dnf ? 'DNF'
      : (racer.est ? '~' : '') + fmt(racer.time!) },
    { head: 'PEN', pen: true, text: (racer) => racer.penalty ? '+' + racer.penalty + ' s' : '-' },
  ];
  const hasBest = racers.some((racer) => racer.best != null);
  if (!narrow) cols.push({ head: 'TOTAL', text: (racer) => racer.dnf ? '' : fmt(racer.total) });
  cols.push({ head: 'GAP', text: (racer) => racer.pos === 1 || racer.dnf ? ''
    : '+' + racer.gap!.toFixed(2) });
  if (hasBest && !narrow) cols.push({ head: 'BEST',
    text: (racer) => racer.best != null ? fmt(racer.best) : '-' });
  if (withRepair) cols.push({ head: 'REPAIR', text: (racer) => racer.bill
    ? '£' + racer.bill.toLocaleString('en-GB') : '-' });
  return cols;
}

/**
 * A championship round's columns: the round's points and the season's so far, every driver's.
 * @param series the round's series figures (none: not a championship)
 * @returns the columns
 */
function pointsColumns(series: Series | undefined): PenColumn[] {
  if (!series) return [];
  return [
    { head: 'PTS', text: (racer) => racer.dnf ? '0' : String(series.roundPts[racer.pos] ?? 0) },
    { head: 'SEASON', text: (racer) => racer.dnf ? '-'
      : String(series.seasonPts[racer.pos] ?? 0) },
  ];
}

/**
 * The results table of a lap / stage race: TIME is the time as driven, PEN the penalty, the order
 * and GAP come from both; the narrow screen's font is smaller so nothing is cut off (REPAIR was).
 * @param menu the menu context
 * @param flow the race flow (raceflow.ts)
 * @param act the results actions
 */
export function showResultsTable(menu: Menu, flow: ResultsFlow, act: ResultsActions) {
  if (flow.highway) return showHighwayTable(menu, flow, act);
  const racers = flow.results, cols = penaltyColumns(racers, window.innerWidth <= 480,
    !act.costs);
  cols.push(...pointsColumns(act.costs?.settlement().series));
  // (a BEST column, on a wide screen only, leaves less room for the name)
  const cap = cols.some((col) => col.head === 'BEST') ? NAME_CAP : NAME_CAP_WIDE;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'RESULTS');
  addElement(panel, 'div', act.name + ' · ' + (flow.stage ? 'STAGE · STAGGERED'
    : flow.laps + (flow.laps === 1 ? ' LAP' : ' LAPS')), 'sub');
  const grid = addElement(panel, 'div', '', 'res tight');
  grid.style.gridTemplateColumns = 'repeat(' + (cols.length + 2) + ', auto)';
  for (const head of ['POS', 'CAR', ...cols.map((col) => col.head)]) {
    addElement(grid, 'div', head, 'h');
  }
  for (const racer of racers) {
    const cls = racer.player ? 'me' : '';
    addRacerCells(grid, racer, cls, racerLabel(racer, menu.profile, cap));
    for (const col of cols) {
      addElement(grid, 'div', col.text(racer), col.pen && racer.penalty ? 'pen' : cls);
    }
  }
  startJingleIfAsked(grid, act);
  addResultsNotes(panel, flow, racers);
  addBehaviourNote(menu, panel, racers);
  if (act.costs) {
    addCostsAndButtons(menu, panel, act, () => showResultsTable(menu, flow, act));
    return;
  }
  addRepairsLine(panel, racers);
  addResultsButtons(menu, panel, act);
}

/**
 * Adds one podium step: the car top-down with its wheels, nose UP the step (requirement: podium
 * looks broken, just use normal top down cars), name, time / distance and the step.
 * @param menu the menu context
 * @param pod the podium element
 * @param flow the race flow
 * @param racer the racer on this step (may be undefined)
 * @param hgt the step height in px
 */
function addPodiumStep(menu: Menu, pod: HTMLElement, flow: ResultsFlow, racer: ResultRow,
  hgt: number) {
  const col = addElement(pod, 'div', '');
  if (!racer) return;
  // WAS: the body-only sprite (drawn nose-RIGHT, no wheels) squeezed into a 40 x 64 portrait box
  // -> squashed sideways.
  const spr = menu.api.carSprite(racer.car.spec, null, true),
    canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = spr.c.height;
  canvas.height = spr.c.width;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(spr.c, -spr.c.width / 2, -spr.c.height / 2);
  canvas.style.width = Math.round(canvas.width * 2) + 'px';
  canvas.style.height = Math.round(canvas.height * 2) + 'px';
  col.appendChild(canvas);
  addElement(col, 'div', racerLabel(racer, menu.profile, NAME_CAP_WIDE, true));
  addElement(col, 'div', flow.highway ? formatKm(racer.dist!) : racer.dnf ? 'DNF'
    : (racer.est ? '~' : '') + fmtTime(racer.total));
  const stepEl = addElement(col, 'div', String(racer.pos), 'step');
  stepEl.style.height = hgt + 'px';
}

/**
 * RESULTS (AI stage 4; requirement: podium first, then the table): the PODIUM, 2nd, 1st, 3rd on
 * steps, the car on top; tap or 2.5 s -> the table. flow = raceflow.ts (results sorted on time
 * incl. penalties; est = still running when the race was cut short).
 * @param menu the menu context
 * @param flow the race flow
 * @param act { name, restart, tracks, menu }
 */
export function showResults(menu: Menu, flow: ResultsFlow, act: ResultsActions) {
  menu.root.className = '';
  const racers = flow.results;
  // (a solo highway run with a finish: no podium for one; nor when nobody has a place)
  if (racers.length < 2 || !racers[0].pos) return showResultsTable(menu, flow, act);
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'RESULTS');
  addElement(panel, 'div', act.name, 'sub');
  const pod = addElement(panel, 'div', '', 'podium');
  for (const [i, hgt] of [[1, 46], [0, 62], [2, 34]]) {
    addPodiumStep(menu, pod, flow, racers[i], hgt);
  }
  const you = racers.find((racer) => racer.player);
  if (you) addElement(panel, 'div', 'YOU: P' + you.pos + ' of ' + racers.length, 'sub');
  let gone = false;
  const next = () => {
    if (gone) return;
    gone = true;
    showResultsTable(menu, flow, act);
  };
  addButton(menu, panel, 'RESULTS ▶', next, 'go');
  setTimeout(next, 2500);
}
