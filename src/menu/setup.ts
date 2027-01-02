import { THEMES } from '../stagegen.ts';

// the stage themes by key (stagegen.ts is JavaScript)
const THEME_NAMES = THEMES as Record<string, { name: string }>;
import { saveProfile, type Profile } from './profile.ts';
import { pickOpts, pickedCls } from './buildpick.ts';
import { addPane, addButton, addElement } from './widgets.ts';
import { sfx } from '../audiosfx.ts';
import { DIFF } from '../ai/difficulty.ts';
import { kindOf, backToTracks, addGenRows } from './tracks.ts';
import { showGarage } from './garage.ts';
import { hideMenu } from '../menu.ts';
import { buildLevel } from '../world/load.ts';
import { SEASON_NAMES, seasonForecast } from '../world/weather.ts';
import { CLOCK, climateOf, clockLine } from '../world/clock.ts';
import type { Menu } from '../menu.ts';
import type { Level } from '../world/types.ts';
import type { SetupState, SetupUi } from './menutypes.ts';
import { MENU_COL } from './palette.ts';
import { MAX_AI } from '../core/settings.ts';
import { ROSTER } from '../cars.ts';
import { showAiDrivers, storedTune, storeTune, tuneLine } from './aidrivers.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import { addFinishRows } from './finishrow.ts';
import { addGhostRow, ghostOnOf } from './ghostrow.ts';
import { addTrafficStyleRows, trafficStyleOfSetup } from './trafficrow.ts';
import { addPitRow, pitsOnOf } from './pitrow.ts';
import { showMissionList } from './missionsheet.ts';
import { missionsOf } from '../missions/engine.ts';
import { TRAFFIC_SHARE_MID } from '../world/learners.ts';
import { FIX } from '../core/fixes.ts';
import { addWarmerRow } from './warmerrow.ts';
import { addRankRow, launchTune, rankAfterPanel, shownTune } from './rankrow.ts';
import { addLimitRows, launchLimits } from './limitrow.ts';
import { addBehaviourRow, launchBehaviour } from './behaviourrow.ts';

// WEATHER: follow the SEASON (its chances; it can change in the race) or a fixed sky
const WEATHER_MODES = [['season', 'SEASON'], ['dry', 'DRY'], ['hot', 'HOT'],
  ['superhot', 'VERY HOT'], ['rain', 'RAIN'], ['heavy', 'HEAVY RAIN'], ['snow', 'SNOW']];
// the season of a month (0 = January): winter Dec-Feb, spring Mar-May, summer Jun-Aug
const SEASON_OF_MONTH = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0];

/**
 * Adds one labelled range slider row to the setup panel.
 * @param menu the menu context
 * @param panel the setup pane
 * @param label slider name
 * @param min lowest value
 * @param max highest value
 * @param stepV step
 * @param val start value
 * @param fmt value -> label text
 * @param set called with the new value on every input
 */
export function addSetupSlider(menu: Menu, panel: HTMLElement, label: string, min: number,
  max: number, stepV: number, val: number, fmt: (value: number) => string,
  set: (value: number) => void) {
  const row = addElement(panel, 'div', '', 'row');
  row.style.alignItems = 'center';
  const labelEl = addElement(row, 'div', '');
  labelEl.style.cssText = 'width:120px;font-size:12px';
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(stepV);
  input.value = String(val);
  input.style.cssText = 'flex:1;min-height:34px;accent-color:' + MENU_COL.accent;
  const showLabel = () => {
    labelEl.textContent = label + ' ' + fmt(+input.value);
  };
  input.addEventListener('change', () => sfx('menu-tap'));
  input.addEventListener('input', () => {
    set(+input.value);
    showLabel();
    saveProfile(menu.profile);
  });
  row.appendChild(input);
  showLabel();
}

/**
 * Adds the setup title, the track description line and (generated stages) the generator rows.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 */
function addSetupHeader(menu: Menu, panel: HTMLElement, level: Level) {
  buildLevel(level);   // a set rally stage is generated on first use: its length is read below
  addElement(panel, 'h2', level.name);
  addElement(panel, 'div', level.endless ? 'ENDLESS ROAD · HOW FAR CAN YOU GET?' : level.fixed
    ? `RALLY STAGE · ${THEME_NAMES[level.gen!.theme].name} · `
      + `${level.gen!.km!.toFixed(2)} KM · POINT TO POINT`
    : level.gen ? 'GENERATED RALLY STAGE · POINT TO POINT' : kindOf(level.id), 'sub');
  if (level.gen && !level.fixed) addGenRows(menu, panel, level);
}

/**
 * The endless road's line in the setup: its scenery and road, picked in the level selector
 * (menu/roadpick.ts; owner 11-09: "be in the level selector not the pre race setup menu").
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (reads road, scenery)
 */
function addRoadTypeRow(panel: HTMLElement, level: Level, state: SetupState) {
  if (!level.endless) return;
  addElement(panel, 'div', [HW_SCENERY[state.scenery || 'countryside'],
    HW_ROADS[state.road || 'motorway']].map((entry) => entry?.name).join(' · '), 'selcar');
}

/**
 * Adds the TRAFFIC + LITTER sliders of an endless level (requirement: a slider in test mode for
 * traffic density, and one for the frequency / density of the roadside objects); remembered.
 * TRAFFIC 0-150 % (100 % = 6 cars a lane), LITTER 0-3 x.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (reads / writes traffic, litter)
 */
function addTrafficSliders(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  if (level.endless) {
    addSetupSlider(menu, panel, 'TRAFFIC', 0, 1.5, 0.05, state.traffic, (value: number) => value
      ? Math.round(value * 100) + '%' : 'OFF', (value: number) => {
      state.traffic = menu.profile.traffic = value;
    });
    addSetupSlider(menu, panel, 'LITTER', 0, 3, 0.1, state.litter, (value: number) => value
      ? value.toFixed(1) + 'x' : 'OFF', (value: number) => {
      state.litter = menu.profile.litter = value;
    });
  }
}

/**
 * Whether a level is the Test Centre's learner traffic site: it has a TRAFFIC slider
 * and no racing rows (owner 12-16: never an AI option there, only the quantity of traffic).
 * @param level the chosen level
 * @returns true for it
 */
const isLearnerSite = (level: Level): boolean => !!level.learners;

/** @returns the towed body the garage's TOWING row chose for the active car (none: undefined) */
const towChoiceOf = (profile: Profile): string | undefined =>
  (profile.towing || {})[profile.active];

/**
 * The launch options of the Test Centre's traffic slider (none on another level).
 * @param menu the menu context
 * @param level the chosen level
 * @param state the setup state
 * @returns the options
 */
const learnerOpts = (menu: Menu, level: Level, state: SetupState): { learners?: number } => (
  isLearnerSite(level) ? { learners: state.learners ?? menu.profile.tcTraffic
    ?? TRAFFIC_SHARE_MID } : {});

/**
 * Adds the Test Centre's TRAFFIC slider: how many learner cars roam, none (OFF) to a busy site.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes learners)
 */
function addLearnerSlider(menu: Menu, panel: HTMLElement, state: SetupState) {
  const start = state.learners ?? menu.profile.tcTraffic ?? TRAFFIC_SHARE_MID;
  addSetupSlider(menu, panel, 'TRAFFIC', 0, 1, 0.05, start,
    (value: number) => value ? Math.round(value * 100) + '%' : 'OFF', (value: number) => {
      state.learners = menu.profile.tcTraffic = value;
    });
}

/**
 * Adds the SOLO / VS AI buttons, how many rivals straight under them (a ticker), then how good
 * they are: DIFFICULTY, the RIVALS slider, their class and upgrade limits.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes opponents, aiN; fills ui)
 */
function addOpponentCountRows(menu: Menu, panel: HTMLElement, state: SetupState) {
  const modeRow = addElement(panel, 'div', '', 'row');
  state.ui.bSolo = addButton(menu, modeRow, 'SOLO', () => {
    state.opponents = 0;
    state.ghost = undefined;
    state.paint();
  }, 'on');
  state.ui.bAI = addButton(menu, modeRow, 'VS AI', () => {
    state.opponents = state.aiN;
    state.ghost = undefined;
    state.paint();
  });
  state.ui.nRow = addElement(panel, 'div', '', 'row');
  // the count is a ticker, 1 .. MAX_AI (owner 11-03; was a button per count)
  const nudge = (delta: number) => {
    state.aiN = Math.max(1, Math.min(MAX_AI, state.aiN + delta));
    state.opponents = state.aiN;
    state.paint();
  };
  addButton(menu, state.ui.nRow, '−', () => nudge(-1));
  state.ui.nLbl = addElement(state.ui.nRow, 'div', '', 'val');
  state.ui.nLbl.style.cssText = 'flex:1;text-align:center;align-self:center';
  addButton(menu, state.ui.nRow, '+', () => nudge(1));
  // (?rankslider: the big step first, then the slider's small ones within it)
  if (FIX.rankslider) addDifficultyRow(menu, panel, state);
  addRankRow(menu, panel, state, addSetupSlider);
  addLimitRows(menu, panel, state);
  addBehaviourRow(menu, panel, state);
}

/**
 * Adds the DIFFICULTY row, under its heading with ?rankslider, and its name line; remembered.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes diff; fills ui)
 */
function addDifficultyRow(menu: Menu, panel: HTMLElement, state: SetupState) {
  try {
    const stored = localStorage.getItem('carsim.aidiff');
    if (stored != null) state.diff = Math.max(0, Math.min(4, +stored));
  } catch { /* default */ }
  if (FIX.rankslider) state.ui.dHead = addElement(panel, 'div', 'DIFFICULTY', 'sub');
  state.ui.dRow = addElement(panel, 'div', '', 'row');
  state.ui.dBtns = DIFF.map(([name], i) => addButton(menu, state.ui.dRow!, name, () => {
    state.diff = i;
    try {
      localStorage.setItem('carsim.aidiff', String(i));
    } catch { /* fine */ }
    state.paint();
  }));
  state.ui.dName = addElement(panel, 'div', '', 'sub');
}

/**
 * Adds the AI CARS row: CLASS (each AI a car of your class) or YOUR CAR (all the same as you);
 * remembered.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes aiCars; fills ui)
 */
function addCarButtons(menu: Menu, panel: HTMLElement, state: SetupState) {
  state.aiCars = menu.profile.aiCars === 'same' ? 'same' : 'class';
  state.ui.aRow = addElement(panel, 'div', '', 'row');
  state.ui.bCls = addButton(menu, state.ui.aRow, 'AI: CLASS CARS', () => {
    state.aiCars = 'class';
    menu.profile.aiCars = state.aiCars;
    saveProfile(menu.profile);
    state.paint();
  });
  state.ui.bSame = addButton(menu, state.ui.aRow, 'AI: YOUR CAR', () => {
    state.aiCars = 'same';
    menu.profile.aiCars = state.aiCars;
    saveProfile(menu.profile);
    state.paint();
  });
}

/**
 * The two AI car buttons: gone with ?testlimits, whose CLASS row says what the rivals drive.
 * @param state the setup state
 */
function paintCarButtons(state: SetupState) {
  const { aRow, bCls, bSame } = state.ui;
  aRow!.style.display = state.opponents && !FIX.testlimits ? '' : 'none';
  bCls!.classList.toggle('on', state.aiCars === 'class');
  bSame!.classList.toggle('on', state.aiCars === 'same');
}

/**
 * Shows / hides and highlights the opponent, difficulty and AI-car rows from the setup state.
 * @param state the setup state
 */
function paintSetupOpponents(state: SetupState) {
  const wid = state.ui as Required<SetupUi>;
  // (all but SOLO / VS AI show with rivals only)
  const display = state.opponents ? '' : 'none';
  wid.bSolo.classList.toggle('on', state.opponents === 0);
  wid.bAI.classList.toggle('on', state.opponents > 0);
  wid.nRow.style.display = display;
  if (wid.rRow) wid.rRow.style.display = display;
  wid.rPaint?.();
  wid.lPaint?.();
  wid.bhPaint?.();
  if (wid.nLbl) wid.nLbl.textContent = state.aiN + (state.aiN === 1 ? ' AI CAR' : ' AI CARS');
  if (wid.dHead) wid.dHead.style.display = display;
  wid.dRow.style.display = display;
  wid.dName.style.display = display;
  wid.dBtns.forEach((button, i) => button.classList.toggle('on', i === state.diff));
  wid.dName.textContent = 'AI: ' + DIFF[state.diff][1];
  paintCarButtons(state);
  if (wid.tRow) {
    wid.tRow.style.display = display;
    wid.tLine!.style.display = display;
    wid.tLine!.textContent = tuneLine(state.diff, state.aiTune || null);
  }
}

/**
 * Adds the PRACTICE / RX RACE choice of a JOKER level: the RX race (5 laps from the grid, joker
 * once, missed = +5 s) next to free practice.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (writes rxRace)
 */
function addRxRaceRow(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  if (level.splitStart) addHeadToHeadRow(menu, panel, state);
  if (level.joker) {
    const rxRow = addElement(panel, 'div', '', 'row');
    const practiceBtn = addButton(menu, rxRow, 'PRACTICE', () => {
      state.rxRace = false;
      practiceBtn.classList.add('on');
      rxBtn.classList.remove('on');
    }, state.rxRace ? '' : 'on');
    const rxBtn = addButton(menu, rxRow, `RX RACE · ${level.joker.laps} LAPS`, () => {
      state.rxRace = true;
      rxBtn.classList.add('on');
      practiceBtn.classList.remove('on');
    }, state.rxRace ? 'on' : '');
  }
}

/**
 * Adds the PRACTICE / HEAD-TO-HEADBUTT choice of a split-start level (the Race of Champions'
 * stadiums; owner 11-11: "a test menu option like other rally cross events ... a true event like
 * head to head race", "pressing this button should auto set" two cars): the event sets one rival
 * and one lap - both still adjustable on their rows - practice is solo.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (writes opponents, aiN, laps)
 */
function addHeadToHeadRow(menu: Menu, panel: HTMLElement, state: SetupState) {
  const row = addElement(panel, 'div', '', 'row');
  const practiceBtn = addButton(menu, row, 'PRACTICE', () => {
    state.opponents = 0;
    practiceBtn.classList.add('on');
    eventBtn.classList.remove('on');
    state.paint();
  }, state.opponents ? '' : 'on');
  const eventBtn = addButton(menu, row, 'HEAD-TO-HEADBUTT · 1 LAP', () => {
    state.aiN = 1;
    state.opponents = 1;
    state.laps = 1;
    eventBtn.classList.add('on');
    practiceBtn.classList.remove('on');
    state.paint();
  }, state.opponents ? 'on' : '');
}

/**
 * Adds the LAPS row (requirement: choose in setup): a race (VS AI or the RX race) is this many
 * laps; default 3, the RX race its joker laps. Wraps state.paint so the row follows the mode.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (reads / writes laps, paint)
 */
function addLapsRow(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  const lRow = addElement(panel, 'div', '', 'row'), lLbl = addElement(lRow, 'div', '');
  lLbl.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;\
font-size:14px';
  // (the highway has no laps: its FINISH rows and their line say how it ends - menu/finishrow.ts;
  // nor has a rally stage: one run, start to finish)
  const lPaint = () => {
    lLbl.textContent = state.laps + (state.laps === 1 ? ' LAP' : ' LAPS');
    // (a drift event is judged runs and battles, not laps: no lap count, in every mode)
    const isDrift = !!level.drift;
    lRow.style.display = (state.opponents || state.rxRace) && !level.endless && !isStage(level)
      && !isDrift ? '' : 'none';
  };
  addButton(menu, lRow, '−', () => {
    state.laps = Math.max(1, state.laps - 1);
    lPaint();
  });
  lRow.appendChild(lLbl);
  addButton(menu, lRow, '+', () => {
    state.laps = Math.min(10, state.laps + 1);
    lPaint();
  });
  const paint0 = state.paint;
  state.paint = () => {
    paint0();
    lPaint();
  };
  if (level.joker) for (const button of panel.querySelectorAll('button'))
    if (/PRACTICE|RX RACE/.test(button.textContent))
      button.addEventListener('click', () => lPaint());
}

/**
 * Adds the WEATHER rows: SEASON / DRY / HOT / VERY HOT / RAIN / HEAVY RAIN / SNOW,
 * the season slider and its forecast. Remembered in the profile; the first time, the season is
 * today's.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (writes weather)
 * @param level the level (a snowy one's theme biases the forecast)
 */
function addWeatherRows(menu: Menu, panel: HTMLElement, state: SetupState, level: Level) {
  const saved = (menu.profile.weather || {}) as { mode?: string; season?: number };
  const weather = { mode: saved.mode || 'season',
    season: saved.season ?? SEASON_OF_MONTH[new Date().getMonth()] };
  state.weather = weather;
  const remember = () => {
    menu.profile.weather = { ...state.weather };
    saveProfile(menu.profile);
  };
  addElement(panel, 'div', 'WEATHER', 'sub');
  const row = addElement(panel, 'div', '', 'row');
  const forecast = addElement(panel, 'div', '', 'sub');
  const paint = () => {
    buttons.forEach((button, i) => button.classList.toggle('on',
      WEATHER_MODES[i][0] === weather.mode));
    forecast.textContent = seasonForecast(weather.season, !!level.snowy, climateOf(level))
      + (weather.mode === 'season' ? ' · CAN CHANGE IN THE RACE' : '');
  };
  const buttons = WEATHER_MODES.map(([mode, label]) => addButton(menu, row, label, () => {
    weather.mode = mode;
    remember();
    paint();
  }));
  addSetupSlider(menu, panel, 'SEASON', 0, 3, 1, weather.season,
    (value) => SEASON_NAMES[value], (value) => {
      weather.season = value;
      remember();
      paint();
    });
  // the slider row sits above the forecast line
  panel.appendChild(forecast);
  paint();
}

/**
 * Adds the LAUNCH button (starts the session with the chosen options) and BACK.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state
 */
function addLaunchButtons(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  const profile = menu.profile;
  addButton(menu, panel, 'LAUNCH ▶', () => {
    hideMenu(menu);
    menu.api.launch(level.id, profile.active,
      { rx: state.rxRace, ai: state.opponents, diff: state.diff, road: state.road,
        scenery: state.scenery ?? null,
        aiCars: state.aiCars, aiTune: launchTune(state, aiPanel(menu)),
        ...launchLimits(state),
        ...launchBehaviour(state),
        ...(state.weather ? { weather: state.weather } : {}),
        ...(state.time !== undefined ? { time: state.time } : {}),
        ...learnerOpts(menu, level, state),
        ...(level.endless ? { traffic: state.traffic, litter: state.litter,
          trafficStyle: trafficStyleOfSetup(state), finish: state.finish ?? null } : {}),
        laps: state.opponents || state.rxRace ? (isStage(level) ? 1 : state.laps) : 0,
        livery: (profile.livery || {})[profile.active],
        tyre: (profile.tyres || {})[profile.active],
        trailer: (profile.trailers || {})[profile.active],
        tow: towChoiceOf(profile), ghost: ghostOnOf(state),
        levels: (profile.levels || {})[profile.active],
        ...pickOpts(profile, profile.active),
        pits: pitsOnOf(state, level, pickedCls(profile, profile.active)) });
  }, 'go');
  addButton(menu, panel, '◀ BACK', () => backToTracks(menu, level));
}

/**
 * The TIME rows (TEST MODE only; owner: the story holds the global clock): LIVE
 * starts at the game clock's time, or a slider picks the hour the event starts at (the same
 * day); time runs on through the event either way. The line under them is the game clock now.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (writes time: null = live, or the hour)
 */
function addTimeRows(menu: Menu, panel: HTMLElement, state: SetupState) {
  state.time = state.time ?? null;
  addElement(panel, 'div', 'TIME OF DAY', 'sub');
  const row = addElement(panel, 'div', '', 'row');
  const line = addElement(panel, 'div', '', 'sub');
  const paint = () => {
    live.classList.toggle('on', state.time === null);
    line.textContent = 'GAME CLOCK: ' + clockLine(CLOCK.globalS, SEASON_NAMES)
      + (state.time === null ? '' : ' · THIS EVENT STARTS AT ' + String(state.time)
        .padStart(2, '0') + ':00');
  };
  const live = addButton(menu, row, 'LIVE', () => {
    state.time = null;
    paint();
  });
  addSetupSlider(menu, panel, 'START HOUR', 0, 23, 1, state.time ?? 12,
    (value) => String(value).padStart(2, '0') + ':00', (value) => {
      state.time = value;
      paint();
    });
  panel.appendChild(line);
  paint();
}

/**
 * Whether the setup shows AI DRIVERS (developer mode only, passed 11-04 - owner 11-04: "we don't
 * need normal players having this control"; the difficulty sets the field).
 * @param menu the menu context
 * @returns true to show it
 */
const aiPanel = (menu: Menu) => menu.api.dev;

/**
 * Whether a level is a single rally stage, set or generated (owner 11-22: "single rally stages
 * shouldn't have laps either"): one run, start to finish - no LAPS row.
 * @param level the level (a generated stage's recipe: gen; built: stage)
 * @returns it is
 */
const isStage = (level: Level): boolean => !!level.stage || !!level.gen;

/**
 * The setup's choices, kept across a visit to another screen (the garage, AI DRIVERS).
 * @param state the setup state
 * @returns the choices
 */
function setupChoices(state: SetupState): Partial<SetupState> {
  const { road, scenery, traffic, litter, mix, driving, behaviour, behaviourLevel, learners,
    opponents, aiN, diff, aiCars, rxRace, laps, time, aiTune, finish, ghost, pits, rank } = state;
  return { road, scenery, traffic, litter, mix, driving, behaviour, behaviourLevel, learners,
    opponents, aiN, diff, aiCars, rxRace, laps, time, aiTune, finish, ghost, pits, rank };
}

/**
 * The AI DRIVERS > button (menu/aidrivers.ts) and its line, under the AI rows; the
 * panel comes back here with every choice kept, its difficulty and dials picked (remembered).
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (reads / writes diff, aiTune; fills ui)
 */
function addAiDriversRow(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  if (state.aiTune === undefined) state.aiTune = storedTune();
  state.ui.tRow = addElement(panel, 'div', '', 'row');
  const button = addButton(menu, state.ui.tRow, 'AI DRIVERS ▸', () => {
    const choices = setupChoices(state);
    showAiDrivers(menu, { diff: state.diff, tune: shownTune(state), count: state.aiN },
      (diff, tune) => {
        try {
          localStorage.setItem('carsim.aidiff', String(diff));
        } catch { /* fine */ }
        storeTune(tune);
        showSetup(menu, level, { ...choices, diff, aiTune: tune,
          rank: rankAfterPanel(state, diff, tune) });
      });
  });
  button.style.flex = '1';
  state.ui.tLine = addElement(panel, 'div', '', 'sub');
}

/**
 * Adds the racing rows of a level: SOLO / VS AI, the AI count, difficulty and AI cars, the AI
 * DRIVERS panel, the RX race or head-to-head choice, laps, the highway's finish, ghost and pits.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state
 */
function addRacingRows(menu: Menu, panel: HTMLElement, level: Level, state: SetupState) {
  addOpponentCountRows(menu, panel, state);
  if (!FIX.rankslider) addDifficultyRow(menu, panel, state);
  addCarButtons(menu, panel, state);
  if (aiPanel(menu)) addAiDriversRow(menu, panel, level, state);
  state.paint = () => paintSetupOpponents(state);
  state.paint();
  addRxRaceRow(menu, panel, level, state);
  addLapsRow(menu, panel, level, state);
  addFinishRows(menu, panel, level, state);
  addGhostRow(menu, panel, level, state);
  addPitRow(menu, panel, level, state);
  state.paint();
}

/**
 * TEST MODE step 2 (spec §4): the match setup of a level - solo or VS AI, laps, difficulty, the
 * car picker and LAUNCH.
 * @param menu the menu context
 * @param level the chosen level
 * @param kept the choices to start from (as they were before a garage visit)
 */
export function showSetup(menu: Menu, level: Level, kept: Partial<SetupState> = {}) {
  const panel = addPane(menu, false);
  addSetupHeader(menu, panel, level);
  // (the level's missions - the Test Centre's driving lessons)
  if (missionsOf(level.id).length) addButton(menu, panel, 'MISSIONS ›', () => {
    showMissionList(menu, level.id, (mission) => menu.api.launch(mission.levelId, mission.car,
      { mission: mission.id }), () => showSetup(menu, level, kept));
  }, 'go');
  const state = {
    road: level.roadType || null,   // endless highway road type
    scenery: level.scenery || null,   // its scenery (?hwpick=1)
    traffic: menu.profile.traffic ?? 0.6,   // endless: traffic density
    litter: menu.profile.litter ?? 1,   // endless: roadside litter density
    opponents: 0,   // VS AI opponents (0 = solo)
    // how many opponents VS AI picks (a split start's: one rival, the Race of Champions' duel)
    aiN: level.splitStart ? 1 : 5,
    diff: 2,   // AI difficulty index into DIFF
    aiCars: 'class',   // AI cars: class or same
    rxRace: false,   // the RX race (joker level) rather than practice
    // laps of a race (a split start's: one timed lap)
    laps: level.joker ? level.joker.laps || 5 : level.splitStart || isStage(level) ? 1 : 3,
    ...kept,
    ui: {},   // the opponent / difficulty widgets paintSetupOpponents updates
    paint: () => {},   // repaints the setup rows (wrapped by the laps row)
  };
  addRoadTypeRow(panel, level, state);
  addTrafficSliders(menu, panel, level, state);
  addTrafficStyleRows(menu, panel, level, state);
  // (the Test Centre: the traffic slider only - no AI, difficulty, laps, ghost, pits)
  if (isLearnerSite(level)) addLearnerSlider(menu, panel, state);
  else addRacingRows(menu, panel, level, state);
  addWeatherRows(menu, panel, state, level);
  if (menu.api.daytime) addTimeRows(menu, panel, state);
  addWarmerRow(menu, panel);
  // (owner 11-03) no car picker here - the GARAGE picks it (your car named
  // above), and comes back to this setup with every choice as it was (AI, laps, RX, the hour)
  const car = ROSTER.find((row) => row.id === menu.profile.active)!;
  // the car you have, named above the button (owner: not inside it)
  addElement(panel, 'div', 'SELECTED CAR', 'sub');
  addElement(panel, 'div', car.name, 'selcar');
  addButton(menu, panel, 'GARAGE ›', () => {
    const choices = setupChoices(state);
    showGarage(menu, () => showSetup(menu, level, choices));
  });
  addLaunchButtons(menu, panel, level, state);
}
