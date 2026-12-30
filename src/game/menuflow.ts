// menuflow.ts — Menu, launch, pause and the results screen flow.
import { needsRefuel } from './fuel.ts';
import { sfx, stopSfx } from '../audiosfx.ts';
import { finishJingleOf } from './moresounds.ts';
import { isFpsShown, setFpsShown } from '../hud/fpstoggle.ts';
import { applyLivery, applyTyre } from '../cars.ts';
import { openingCards } from '../missions/guidepause.ts';
import { lendTyre } from '../missions/lenttyre.ts';
import { pitsOn } from './pitstop.ts';
import { chooseTow, chooseTrailer, type Tractor } from '../physics/trailer.ts';
import { createCones } from '../cones.ts';
import { rulesSeen } from '../guide.ts';
import { dueSheet, missionById, missionKey, setMission, sheetShown } from '../missions/engine.ts';
import { setHighwayPreset, HW_ROADS, HW_SCENERY } from '../highway.ts';
import { catOf } from '../world/levels/category.ts';
import { createAIDriver } from '../ai/circuit.ts';
import { aiTraits } from '../ai/traits.ts';
import { setLevel } from "../world/load.ts";
import type { WeatherPlan } from "../world/weather.ts";
import { CLOCK, calendarAt, climateOf, startEventClock } from "../world/clock.ts";
import { LEVEL } from "../world/state.ts";
import { clearWear } from "../world/wear.ts";
import { LEVELS } from "../world/levels/index.ts";
import { eventCardOf } from '../story/eventrun.ts';
import { homeLevelId, isHomeLevel } from '../story/homes.ts';
import { acceptStoryRun, beginStoryRun, endStoryRun, endStoryRunAs, keepResults, noteLaunchArgs,
  settleStoryRun, storyRunNow, storySettlement } from '../story/storyrun.ts';
import { resultsOf } from '../story/pendingrun.ts';
import { isTrackDay } from '../story/trackday.ts';
import { saveRecords, doRestart, loadTyreWear, saveTyreWear } from './session.ts';
import { selectLevel, selectCar, enterLevel, settleLevel } from './controls.ts';
import { loadScreenOn, readyStages, runLoading } from './loading.ts';
import { shared, game } from './state.ts';
import { resultsInfo } from '../ui/reportrun.ts';
import { wornNumber } from './racenumber.ts';
import { endHub, standVehicle, holdGuess } from './hubscene.ts';
import { watchHomeRack } from './hubrack.ts';
import { FIX } from '../core/fixes.ts';
import { parkCar } from '../ai/standing.ts';
import { reset } from '../vehicle.ts';
import {
  minimapSetting, setMinimapSetting, progressSetting, setProgressSetting,
} from '../hud/minimap.ts';
import { setTrackTempSetting, trackTempSetting } from '../hud/tracktemp.ts';
import { loadShippedThumbs } from '../menu/thumbfiles.ts';
import { startArtLoad } from '../menu/artcache.ts';
import { categoryThumbIds } from '../menu/tracks.ts';
import { loadProfile, saveProfile } from '../menu/profile.ts';
import type { Level } from '../world/types.ts';
import type { HwLevel } from '../highway/hwtypes.ts';
import type { ResultsActions, ResultsFlow, StoryCosts } from '../menu/menutypes.ts';
import { driftQualOn, stepDriftQual } from './driftqual.ts';
import { tandemLive } from './tandem.ts';
import type { PlayedJingle } from '../menu/resultspulse.ts';
import type { LaunchOpts } from './state.ts';
import { MAX_AI } from '../core/settings.ts';
import { levelMods, levelsOf, faultMods } from '../carlevels.ts';
import { levelSpecOf } from '../levelspec.ts';
import { looksOf } from '../upgradelooks.ts';
import { hasLowRange } from '../physics/lowrange.ts';

/**
 * Works out whether the minimap, the progress bar and the track gauge show (the pause settings
 * of the current difficulty mode) into shared.minimapOn, progressOn and trackTempOn, which the
 * HUD reads every frame.
 */
export function refreshMinimap() {
  shared.minimapOn = minimapSetting(shared.aiDiff).on;
  shared.progressOn = progressSetting(shared.aiDiff);
  shared.trackTempOn = trackTempSetting(shared.aiDiff).on;
}

/**
 * The pause menu's HUD list: each piece's label, whether it shows and whether
 * this difficulty mode locks it; set() remembers a choice and applies it at once.
 * @returns { items, set }
 */
function hudActions() {
  const hud = shared.hud, mode = shared.aiDiff;
  // the minimap and its bar; the track temperature gauge (the minimap's rule per mode); the units
  const mapItems = () => [
    { id: 'minimap', label: 'MINIMAP', ...minimapSetting(mode) },
    { id: 'progress', label: 'PROGRESS BAR', on: progressSetting(mode), locked: false },
  ];
  const unitItems = () => [
    { id: 'trackTemp', label: 'TRACK TEMP', ...trackTempSetting(mode) },
    { id: 'speedUnits', label: 'SPEED', on: true, locked: false, value: hud.mph ? 'MPH' : 'KM/H' },
    { id: 'tempUnits', label: 'TEMPERATURE', on: true, locked: false,
      value: hud.tempF ? '°F' : '°C' },
  ];
  return {
    items: () => [
      ...mapItems(),
      { id: 'lapTimer', label: 'LAP TIMER', on: hud.pieceShown('lapTimer'), locked: false },
      { id: 'speedo', label: 'SPEEDO', on: hud.pieceShown('speedo'), locked: false },
      { id: 'tyres', label: 'TYRE / DAMAGE', on: hud.tyreHud, locked: false },
      // (the FPS counter, in any mode - hud/fpstoggle.ts)
      { id: 'fps', label: 'FPS', on: isFpsShown(game.testMode), locked: false },
      ...unitItems(),
    ],
    set: (pieceId: string, shown: boolean) => {
      if (pieceId === 'minimap') setMinimapSetting(mode, shown);
      else if (pieceId === 'progress') setProgressSetting(mode, shown);
      else if (pieceId === 'tyres') hud.setTyreHud(shown);
      else if (pieceId === 'trackTemp') setTrackTempSetting(mode, shown);
      else if (pieceId === 'speedUnits') {
        hud.setMph(!hud.mph);
        // (the km/h to mph tap's click)
        sfx('speedo-tap');
      }
      else if (pieceId === 'tempUnits') hud.setTempF(!hud.tempF);
      else if (pieceId === 'fps') setFpsShown(shown);
      else hud.setPieceShown(pieceId, shown);
      refreshMinimap();
    },
  };
}

// the gestures a browser counts as the first tap (it lets no sound start before one)
const UNLOCK_EVENTS = ['pointerdown', 'click', 'touchend', 'keydown'];
let menuAudioArmed = false;
/**
 * The menu's first tap (or key) anywhere wakes the audio, so the race behind the menu has sound
 * from then on. Taps after the context runs do nothing here.
 */
function armMenuAudio(): void {
  if (menuAudioArmed || typeof window === 'undefined') return;
  menuAudioArmed = true;
  const unlock = () => {
    shared.audio.init();
    if (shared.audio.state === 'running') {
      for (const name of UNLOCK_EVENTS) window.removeEventListener(name, unlock, true);
    }
  };
  // (capture: a menu button stops its click, which must not leave the first tap unheard)
  for (const name of UNLOCK_EVENTS) {
    window.addEventListener(name, unlock, { passive: true, capture: true });
  }
}

export function start() {
  if (shared.started || shared.MENU) return;
  shared.started = true;
  shared.boot.classList.add('gone');
  shared.audio.setMenuRace(false);
  shared.audio.init();
  doRestart();
  const guideSetting = shared.settings.guide;
  shared.guidePending = guideSetting === '1'
    || (guideSetting !== '0' && !shared.guide.seen && !navigator.webdriver);
}

// THE MENU RACE (passed 11-07): the kinds of track it picks from (lapped racing - not the rally
// stages or the test grounds), and the chance it is the highway
const MENU_CATS = new Set(['circuits', 'ovals', 'rx']), HW_CHANCE = 0.2;
// the field behind the menu, cars with the camera car, fewest .. most (owner 11-07:
// "vary the ai amount 5-20 randomly")
const FIELD_MIN = 5, FIELD_MAX = 20;

/**
 * The menu race's track: a random circuit, oval or rallycross track, never the one
 * just raced nor a Story home's; the highway (any road) one time in HW_CHANCE. Else Thruston.
 * @returns the level id
 */
function menuLevel(): string {
  const highway = LEVELS.find((level) => level.endless);
  if (highway && Math.random() < HW_CHANCE) {
    const roads = Object.keys(HW_ROADS), sceneries = Object.keys(HW_SCENERY);
    setHighwayPreset(highway as unknown as HwLevel,
      roads[Math.floor(Math.random() * roads.length)],
      sceneries[Math.floor(Math.random() * sceneries.length)]);
    return highway.id;
  }
  const pool = LEVELS.filter((level) => MENU_CATS.has(catOf(level)) && !isHomeLevel(level.id)
    && level.id !== LEVEL.id);
  return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : shared.DEMO_LEVEL;
}

// the menu race's track the last time it ran (?flylive: the fly back from your home lands there)
let lastMenuId: string | null = null;

// ---- MENU WIRING (only with ?menu=1 for now)
/**
 * Back to the menu: the race behind it (a new one, on another level mostly). The
 * switch to another level goes behind the loading screen, titled MENU.
 * @param quiet no loading screen: the switch is hidden by something else (the Story fly)
 */
export function enterMenu(quiet = false) {
  // (the level is picked first, to know whether the switch builds one)
  const picked = !quiet && loadScreenOn() ? menuLevel() : null;
  if (picked !== null && picked !== LEVEL.id) {
    runLoading('MENU', [
      { key: 'leave', weight: 0.1, work: leaveRace },
      { key: 'build', weight: 0.7, work: () => enterLevel(picked) },
      { key: 'settle', weight: 0.2, work: () => {
        settleLevel();
        startMenuRace();
      } },
    ]);
    return;
  }
  leaveRace();
  // (?flylive: the fly back lands on the menu track it left - still built, so no build in the fly)
  const isBackToLast = FIX.flylive && quiet && !!lastMenuId && lastMenuId !== LEVEL.id;
  const menuId = picked ?? (isBackToLast ? lastMenuId! : menuLevel());
  if (LEVEL.id !== menuId) selectLevel(menuId); else doRestart();
  startMenuRace();
}

/** The race is over: records and wear saved, the menu's field, weather and clock set. */
function leaveRace() {
  endHub();   // (?storyhub: the hub scene ends)
  resetTried();   // (a test drive or race is over)
  saveRecords();
  saveTyreWear();   // the event is over: the set as worn as it is now
  endStoryRun();
  shared.testDrive = false;
  shared.mode = 'menu';
  // the race behind the menu has sound too, quieter (audio.ts MENU_RACE_LEVEL), from the first tap
  shared.audio.setMenuRace(true);
  // (a mission's end sheet silenced the race bus: the menu's race has its sound back)
  shared.audio.setPaused(false);
  armMenuAudio();
  shared.renderer.setMenuView(true);
  shared.paused = false;
  shared.started = true;
  // (a random field, FIELD_MIN .. FIELD_MAX cars; ?menuai=N still sets it)
  const menuAi = !new URLSearchParams(location.search).has('menuai')
    ? FIELD_MIN - 1 + Math.floor(Math.random() * (FIELD_MAX - FIELD_MIN + 1)) : shared.DEMO_AI;
  shared.aiCount = menuAi;
  shared.aiDiff = shared.DEMO_DIFF;
  game.ai = [];
  game.start = { on: false, green: true, t: 0, tGreen: 0 };
  shared.boot.classList.add('gone');
  shared.hud.close();
  shared.race.on = false;
  // the race behind the menu is dry it shows the global time
  // and its season's weather (owner)
  shared.weatherPlan = CLOCK.isOn ? { mode: 'season', season: calendarAt(CLOCK.globalS).season,
    seed: Math.floor(Math.random() * 2147483646) + 1 } : null;
  startEventClock(null);
}

/**
 * ?storyhub: YOUR HOME. The hub level behind the loading screen (a level is built on first use),
 * the weather and clock of the day, your vehicle standing on the pitch (engine off, held), no
 * driver and no field. Back from here to the main menu is enterMenu as ever.
 * @param carId the vehicle that stands at home (null: an empty pitch)
 * @param livery its paint (the garage's)
 * @param levels its own upgrade levels (Story's, not Test mode's)
 * @param done called when the scene is up
 */
export function enterHub(carId: string | null, livery: Parameters<typeof applyLivery>[1],
  levels: Parameters<typeof levelsOf>[1], done: () => void) {
  const homeId = homeLevelId();
  const place = () => {
    if (carId && game.car.spec.id !== carId) selectCar(carId);
    if (carId) {
      applyLivery(game.car.spec, livery);
      game.car.spec.looks = looksOf(carId, levelsOf(carId, levels));
    }
    // (Story owns no trailer: a Test mode launch's towed body does not follow the car home)
    chooseTow(game.car as Tractor, undefined);
    // (after the restart's own field set-up, queued before this)
    setTimeout(() => {
      standVehicle(!!carId, (x, y, heading) => {
        reset(game.car, x, y, heading);
        shared.renderer.snap?.(game.car);
      });
      parkCar(game.car, { request: true }, 'hub');
      shared.demo = null;
      shared.hub = true;
      watchHomeRack();
      holdGuess();
      done();
    }, 0);
  };
  const begin = () => {
    leaveRace();
    shared.aiCount = 0;
    shared.demo = null;
    shared.hub = true;
    // (?worldweather: the hub starts in the world's weather, as an event at home does)
    shared.weatherPlan = worldPlan(homeId, true) ?? shared.weatherPlan;
  };
  if (loadScreenOn() && LEVEL.id !== homeId) {
    runLoading('HOME', [
      { key: 'leave', weight: 0.1, work: begin },
      { key: 'build', weight: 0.7, work: () => enterLevel(homeId) },
      { key: 'settle', weight: 0.2, work: () => (settleLevel(), place()) },
    ]);
    return;
  }
  begin();
  if (LEVEL.id !== homeId) selectLevel(homeId); else doRestart();
  place();
}

/** The menu race's camera car (your car from the garage, in its paint) and its driver. */
function startMenuRace() {
  lastMenuId = LEVEL.id;
  // the camera car: YOUR car from the garage, in its paint and number (owner 11-01)
  const profile = loadProfile(), demoCar = profile ? profile.active : shared.DEMO_CAR;
  if (game.car.spec.id !== demoCar) selectCar(demoCar);
  if (profile) applyLivery(game.car.spec, (profile.livery || {})[demoCar]);
  game.car.spec.num = wornNumber(profile, LEVEL);
  if (profile) {
    game.car.spec.looks = looksOf(demoCar, levelsOf(demoCar, (profile.levels || {})[demoCar]));
  }
  shared.demo = createAIDriver(LEVEL,
    aiTraits(shared.DEMO_DIFF, 2, shared.aiCount + 1, 1 + Math.floor(Math.random() * 1e6)));
}
/**
 * The ROAD TYPE of a launch (endless highway, Test Mode setup) - and its scenery (?hwpick=1) - set
 * before the restart builds the road.
 * @param levelId the level to launch
 * @param opts the launch options
 */
function applyRoadType(levelId: string, opts: LaunchOpts) {
  const level = LEVELS.find((item) => item.id === levelId);
  if (level && level.endless && opts.road)
    setHighwayPreset(level as unknown as HwLevel, opts.road, opts.scenery ?? undefined);
}

/**
 * The Test Centre's learner traffic a launch asks for (the setup's TRAFFIC slider).
 * @param value the slider, 0..1, or none
 * @returns the share, or undefined for the level's own
 */
const learnerShareOf = (value?: number): number | undefined => (value == null ? undefined
  : Math.max(0, Math.min(1, +value)));

/**
 * The highway traffic's presets a launch asks for: the setup's (?hwtraffic), else the Story
 * version's, else none (today's traffic).
 * @param opts the launch options
 * @returns the presets joined by '+'
 */
const trafficStyleOfLaunch = (opts: LaunchOpts): string =>
  opts.trafficStyle ?? (FIX.hwtraffic ? opts.story?.version.style : undefined) ?? '';

/**
 * ?worldweather: a Story place's weather plan at home (UK climate): the world's at the game clock,
 * which the event or the hub starts in and follows. Abroad, Test mode or no clock: none.
 * @param levelId the level
 * @param isStory true for a Story event or the Story hub
 * @returns the plan, or null
 */
function worldPlan(levelId: string, isStory: boolean): WeatherPlan | null {
  const level = LEVELS.find((item) => item.id === levelId);
  if (!FIX.worldweather || !isStory || !CLOCK.isOn || !level || climateOf(level) !== 'north')
    return null;
  return { mode: 'season', season: calendarAt(CLOCK.globalS).season, followWorld: true,
    seed: Math.floor(Math.random() * 2147483646) + 1 };
}

/**
 * A Story championship round's field: the cars it is dealt from and the seed.
 * @param opts the launch options
 */
function setFieldDeal(opts: LaunchOpts): void {
  shared.aiPool = opts.aiPool ?? null;
  shared.dealSeed = opts.dealSeed ?? null;
  shared.aiUp = opts.aiUp ?? null;
  shared.aiLimits = FIX.testlimits ? opts.aiLimits ?? null : null;
  shared.aiFront = opts.aiFront ?? null;
  shared.aiTypes = opts.aiTypes ?? null;
  shared.fixedSlot = opts.gridSlot ?? null;
  shared.aiLine = opts.aiLine ?? null;
  shared.warmRace = shared.warmArm;
  shared.openTrack = !!opts.openTrack && FIX.opentrack;
}

/**
 * Applies the setup options of a launch (road, AI, race, traffic, litter) before the restart.
 * @param levelId the level to launch
 * @param opts the launch options
 */
export function applyLaunchOptions(levelId: string, opts: LaunchOpts) {
  applyRoadType(levelId, opts);
  setMission(opts.mission);   // a Test Centre mission, or none
  shared.aiCount = Math.max(0, Math.min(MAX_AI, (opts.ai ?? 0) | 0));
  shared.aiDiff = shared.settings.aiDifficulty;   // the menu race set its own
  if (opts.diff != null) shared.aiDiff = Math.max(0, Math.min(4, opts.diff | 0));
  refreshMinimap();   // the minimap's default follows the difficulty mode
  shared.race.on = !!opts.rx;
  shared.aiCarMode = opts.aiCars === 'class' ? 'class' : 'same';
  shared.aiTune = opts.aiTune || null;
  setFieldDeal(opts);
  shared.raceLaps = Math.max(0, Math.min(10, (opts.laps ?? 0) | 0));
  shared.hwFinish = opts.finish ?? null;
  shared.trafficStyle = trafficStyleOfLaunch(opts);
  shared.pitsOn = !!opts.pits;
  shared.ghostOn = !!opts.ghost;
  // WEATHER (setup): the plan and the seed its random stream starts from, so a restart
  // replays the same weather; none = the dry 18 C game
  // the setup's hour (TEST MODE's START HOUR), else the global clock: no level fixes its own
  // (a Dakar stage starts at its own hour - the dawn start - unless the setup picked one)
  startEventClock(opts.time ?? LEVELS.find((item) => item.id === levelId)?.hour ?? null);
  shared.weatherPlan = opts.weather ? { mode: opts.weather.mode, season: opts.weather.season,
    seed: Math.floor(Math.random() * 2147483646) + 1 } : worldPlan(levelId, !!opts.story);
  shared.learnerShare = learnerShareOf(opts.learners);
  if (opts.traffic != null) shared.trafficDensity = Math.max(0, Math.min(1.5, +opts.traffic));
  {
    const level = LEVELS.find((item) => item.id === levelId);
    if (level && level.endless && opts.litter != null) level.litter = Math.max(0,
      Math.min(3, +opts.litter));
  }
}
/**
 * Starts a session: mode, options, level, car, livery and tyres, then the first walkthroughs.
 * @param levelId the level to launch
 * @param carId the car to drive
 * @param opts the launch options (ai, diff, rx, laps, road, traffic, litter, ...)
 */
export function launch(levelId: string, carId: string, opts: LaunchOpts = {}) {
  endHub();   // (?storyhub: leaving home)
  noteLaunchArgs(levelId, carId, opts as Record<string, unknown>);
  beginStoryRun(opts.story ?? null);
  shared.mode = 'session';
  game.calm = false;   // (a trophy card's calm never carries into a race)
  shared.renderer.setMenuView(false);
  shared.demo = null;
  shared.paused = false;
  shared.audio.setPaused(false);
  applyLaunchOptions(levelId, opts);
  // (in the tap itself: a phone's audio starts only from one; a race plays at full level)
  shared.audio.setMenuRace(false);
  shared.audio.init();
  const isNewLevel = LEVEL.id !== levelId;
  // the level switch's own restart is left to launchSession's (the one that counts: the car, its
  // tyres and the field are set up for it), so it runs once
  const settle = () => settleLevel(false);
  if (loadScreenOn()) {
    // behind the loading screen: the level's build a stage of its own (game/loading.ts)
    const level = LEVELS.find((item) => item.id === levelId);
    runLoading(level ? level.name : levelId, [
      ...(isNewLevel ? [{ key: 'build', weight: 0.55, work: () => enterLevel(levelId) },
        { key: 'settle', weight: 0.05, work: settle }] : []),
      { key: 'launch', weight: 0.12, work: () => launchSession(carId, opts) },
      ...readyStages(),
    ]);
    return;
  }
  if (isNewLevel) {
    enterLevel(levelId);
    settle();
  }
  launchSession(carId, opts);
}

// this session is a test race or drive (its end resets the test garage's levels)
let isTestRun = false;
/**
 * The test race or drive has ended (the exit to the menu, from the pause or the
 * results), so every car in the test garage goes back to its stock levels, not just the one
 * raced. A restart keeps them.
 */
function resetTried() {
  const profile = shared.menu?.profile, wasTestRun = isTestRun;
  isTestRun = false;
  if (!wasTestRun || !profile || !profile.levels) return;
  profile.levels = {};
  // (the cars are all road cars again with their stock levels: ?buildlist's picks go with them)
  profile.build = {};
  saveProfile(profile);
}
/**
 * A launch's session: the car, its livery and tyres, the restart, then the first walkthroughs.
 * @param carId the car to drive
 * @param opts the launch options
 */
function launchSession(carId: string, opts: LaunchOpts) {
  if (game.car.spec.id !== carId) selectCar(carId);
  applyLivery(game.car.spec, opts.livery ?? null);
  game.car.spec.num = wornNumber(shared.menu?.profile, LEVEL);
  // TYRES from the garage (none = Pre-Spun, the stock car), or a mission's lent set
  // PAINT + NUMBER from the garage (none = the car's own colours, no number)
  (opts.testDrive && opts.mission ? lendTyre : applyTyre)(game.car.spec, opts.tyre ?? '');
  // (a tractor's trailer, the garage's TRAILER row)
  chooseTrailer(game.car as Tractor, opts.trailer);
  // (any other car's towed body, the garage's TOWING row: ?towing)
  chooseTow(game.car as Tractor, opts.tow);
  // the garage's levels on the car's mods (carlevels.ts; none saved: its stock), through the race
  // version picked (none: the car's first)
  const version = opts.build ?? carId;
  Object.assign(game.car.mods, levelMods(version, levelsOf(carId, opts.levels)));
  // (BODY's weight is the fuel's base too: game/fuel.ts weighs the load over it)
  (game.car as { _massMod0?: number })._massMod0 = game.car.mods.mass;
  // QUALITY's random faults at the car's level (physics/faults.ts)
  Object.assign(game.car.mods, faultMods(levelsOf(carId, opts.levels)));
  // (the gearbox and drive its levels give - the rally box at the rally level;
  // the levels kept for its class, which the AI's grid deals from)
  Object.assign(game.car.spec, levelSpecOf(version, levelsOf(carId, opts.levels)));
  game.car.levels = levelsOf(carId, opts.levels);
  game.car.build = opts.build;
  // (the levels shown on the car)
  game.car.spec.looks = looksOf(carId, levelsOf(carId, opts.levels));
  // (a test run is on TRY's levels; they go back to stock when it ends)
  isTestRun = !!game.testMode && !opts.testDrive;
  loadTyreWear(game.car);   // this car's set, as worn as it was
  [shared.testDrive, shared.homeStands] = [!!opts.testDrive, opts.homeStands ?? null];
  if (opts.testDrive) {
    // (a test drive is on a fresh set that is never saved back: the car is not yours)
    game.car.tyreWear = [0, 0, 0, 0];
    game.car.tyreWearStart = [0, 0, 0, 0];
    game.car.tyreWearOwned = false;
  }
  doRestart();
  const guideSetting = shared.settings.guide;
  shared.guidePending = guideSetting === '1'
    || (guideSetting !== '0' && !shared.guide.seen && !navigator.webdriver);
  queueRules();
}
/**
 * EVENT RULES the first time you do this kind of event (guide.ts RULES); after HOW TO PLAY if that
 * is showing too: the event's cards, then those of what this race has (pit stops, fuel, a low
 * range). ?rules=1 forces them (photos), ?rules=0 / automation skips them, as the guide.
 */
function queueRules() {
  const rulesSetting = shared.settings.rules, kind = eventKind();
  const wants = (one: string) => rulesSetting === '1'
    || (rulesSetting !== '0' && !rulesSeen(one) && !navigator.webdriver);
  shared.rulesPending = openingCards(kind, !!kind && wants(kind));
  // (?pitstops: the pit stops' cards the first time a race has them - guide.ts RULES)
  if (pitsOn() && wants('pitstops'))
    shared.rulesPending = shared.rulesPending ? shared.rulesPending + '+pitstops' : 'pitstops';
  // (its card the first time a race needs refuelling - guide.ts RULES)
  if (needsRefuel(game.car) && wants('fuel'))
    shared.rulesPending = shared.rulesPending ? shared.rulesPending + '+fuel' : 'fuel';
  // (the low range's card the first time a car with one is driven, after the event's)
  if (hasLowRange(game.car) && wants('lowrange'))
    shared.rulesPending = shared.rulesPending ? shared.rulesPending + '+lowrange' : 'lowrange';
}
// which RULES walkthrough this session needs (guide.ts RULES keys), or null
export function eventKind() {
  // (a mission's own walkthrough, missions/cards.ts)
  const mission = missionKey();
  if (mission) return mission;
  // (the drift qualifying's own cards, guide.ts RULES.drift)
  if (driftQualOn()) return tandemLive() ? 'tandem' : 'drift';
  if (LEVEL.endless) return game.ai.length || shared.aiCount ? 'highway' : 'endless';
  if (LEVEL.stage && (shared.aiCount || game.ai.length)) return 'stage';
  if (shared.race.on) return 'rx';
  if (shared.aiCount) return 'race';
  return null;
}
/** The pause menu closes (resume, restart, a guide, leaving): the game runs and sounds again. */
function closePause() {
  shared.paused = false;
  shared.audio.setPaused(false);
}
/**
 * Leaving a Story track day from the pause menu: the run ends (its damage on the bill) and its
 * costs show, ACCEPT settling them.
 * @returns it was a track day under way (the costs are showing)
 */
function leaveTrackDay(): boolean {
  const run = storyRunNow();
  if (!FIX.storycosts || !run || run.ended || !isTrackDay(run.version)) return false;
  saveTyreWear();
  endStoryRunAs('finish', game.car);
  keepResults(LEVEL.name, null, true);
  shared.menu!.costs(storyCostsOf()!);
  return true;
}
export function openPause(isTapped = true) {
  // (the pause button's tap, not the pause of a page left: ?awaypause)
  if (isTapped) sfx('menu-tap');
  saveRecords();
  shared.paused = true;
  shared.audio.setPaused(true);   // every game sound goes quiet (the menu's own still play)
  const kind = eventKind();
  shared.menu!.pause({   // (the pause button is the menu's)
    resume: () => {
      closePause();
    },
    restart: () => {
      closePause();
      doRestart();
    },
    guide: () => {
      closePause();
      shared.guide.open();
    },
    rules: kind ? () => {
      closePause();
      shared.guide.openRules(kind);
    } : null,
    // the TESTING list (src/testlist.ts) in the pause menu: test mode on a test link (?report=1)
    // only, so a public build never lists the work still under test
    tests: game.testMode && shared.settings.report,
    hud: hudActions(),   // the HUD list (each piece on / off for this difficulty mode)
    exit: () => {
      closePause();
      enterMenu();
    },
    close: closePause,
    leaveRun: leaveTrackDay,
  });
}
// TRACK THUMBNAILS (the menu's track lists): SHIPPED as images (menu/thumbfiles.ts; owner 11-10),
// read in the background at load; only a level without one is painted, when a list asks.
// MEASURED (tools/scratch/_menuload.mjs, the laptop): painting every one on the first TEST MODE tap
// after an update froze the menu 37 s, 49 s with the 11-10 venues (each 2-6 s to build), and CI's
// menucheck timed out on it. A painted one is a light build (load.ts prepareLevel) with its level
// current, then the level before is put back.
const thumbs: Record<string, HTMLCanvasElement> = {};
// the levels with a shipped thumbnail, once its list has been read (till then none is painted)
let shipped: Set<string> | null = null;
/**
 * Paints one level's thumbnail (its level becomes current: put the old one back after).
 * @param level the level
 */
function paintThumb(level: Level) {
  setLevel(level.id, { light: true });
  thumbs[level.id] = shared.renderer.thumbnail(320);
}
/**
 * Paints levels' thumbnails now, the level current put back after.
 * @param levels the levels
 */
function paintAll(levels: Level[]) {
  if (!levels.length) return;
  const keep = LEVEL.id;
  for (const level of levels) paintThumb(level);
  setLevel(keep);
  game.cones = createCones();
  clearWear();
}
/**
 * Every level's thumbnail: the shipped ones, and painted now those of levels without one (once
 * the shipped list has been read).
 * @returns level id -> thumbnail
 */
export function paintThumbs() {
  if (shipped) paintAll(LEVELS.filter((level) => !thumbs[level.id] && !shipped!.has(level.id)));
  return thumbs;
}
/**
 * Levels' thumbnails painted now whether shipped or not (tools/thumbs.mjs makes the shipped
 * ones with it).
 * @param ids the level ids
 * @returns level id -> thumbnail for those
 */
export function paintThumbsNow(ids: string[]): Record<string, HTMLCanvasElement> {
  paintAll(LEVELS.filter((level) => ids.includes(level.id)));
  return Object.fromEntries(ids.map((levelId) => [levelId, thumbs[levelId]]));
}
/**
 * The thumbnails at load (main.ts): the shipped ones read in the background (a list opened before
 * they arrive shows what has; one that will not come is painted when a list asks).
 */
export function prepareThumbs() {
  // (the hand-made pictures, read now, before the bar ends)
  void startArtLoad(new URL('assets/thumbs/', document.baseURI));
  loadShippedThumbs(thumbs, categoryThumbIds()).then((ids) => { shipped = ids; })
    .catch(() => { shipped = new Set(); });
}
/** How long the cheer takes to fade out when the results come up, s. */
const CHEER_FADE_S = 0.4;
/** How much louder the place jingle plays on the results, dB. */
const JINGLE_BOOST_DB = 3;

/**
 * The table-opening callback: the first call plays the jingle, any later one does nothing.
 * @param jingle the jingle's sfx event
 * @returns the callback
 */
function onceOf(jingle: string): () => PlayedJingle | null {
  let isPlayed = false;
  return () => {
    if (isPlayed) return null;
    isPlayed = true;
    return playClearJingle(jingle);
  };
}

/**
 * The results hear the jingle alone: the cheer fades out, the race behind goes down
 * as behind the menu, and the jingle plays a little louder.
 * @param jingle the jingle's sfx event
 * @returns the jingle and when it started, for the player's row to pulse on
 */
function playClearJingle(jingle: string): PlayedJingle {
  stopSfx((event) => event === 'cheer', CHEER_FADE_S);
  shared.audio.setMenuRace(true);
  sfx(jingle, { gainDb: JINGLE_BOOST_DB });
  return { event: jingle, startedMs: performance.now() };
}

/**
 * A finished mission's END SHEET, once the world has shown the end for a moment (the
 * results screen's own pane: menu/missionsheet.ts). The world stands still behind it; RETRY and
 * NEXT start the event again (free), MISSIONS and MAIN MENU leave it.
 */
function stepMissionSheet() {
  const sheet = dueSheet();
  if (!sheet || !shared.menu || shared.mode !== 'session') return;
  sheetShown();
  shared.paused = true;
  // the race loops fall silent under the sheet; its own jingle plays in the menu group
  shared.audio.setPaused(true);
  const again = () => {
    shared.paused = false;
    shared.audio.setPaused(false);
    doRestart();
    queueRules();
  };
  const launchOne = (mission: { id: string; car: string; levelId: string }) =>
    launch(mission.levelId, mission.car, { mission: mission.id });
  shared.menu.mission(sheet, {
    retry: again,
    next: (missionId) => {
      setMission(missionId);
      again();
    },
    missions: () => enterMenu(),
    menu: () => enterMenu(),
    launch: launchOne,
    levelId: missionById(sheet.id)?.levelId ?? LEVEL.id,
  });
}

/**
 * The qualifying's board and sheet (game/driftqual.ts); RESTART is the event again.
 */
function stepDriftBoard() {
  stepDriftQual({ restart: () => doRestart(), tracks: () => enterMenu(),
    menu: () => enterMenu(),
    // (the final sheet: the place jingle of the race results, once)
    tableShown: (place, count) => {
      const jingle = finishJingleOf(place, count);
      return jingle ? playClearJingle(jingle) : null;
    } });
}

/** @returns a highway run ended with you over its finish line */
const endedOnLine = (flow: object): boolean => (flow as { endWhy?: string }).endWhy === 'finish';

/**
 * A Story highway run's pay for the results screen.
 * @param flow the finished flow
 * @returns the results action's story part (nothing when no Story run was paid)
 */
function storyResultOf(flow: object): { story?: ResultsActions['story']; costs?: StoryCosts } {
  const costs = storyCostsOf();
  if (costs) return { costs };
  const run = storyRunNow(), pay = run && endedOnLine(flow) ? settleStoryRun() : null;
  return run && pay ? { story: { name: run.version.name, pay } } : {};
}

/**
 * ?storycosts: a Story run's costs for the results (the run has ended), or null.
 * @returns the costs, or null (not a Story run, or the switch is off)
 */
function storyCostsOf(): StoryCosts | null {
  const run = storyRunNow();
  if (!FIX.storycosts || !run?.ended) return null;
  return { name: run.version.name, settlement: () => storySettlement()!,
    eventId: eventCardOf(run.version),
    accept: () => {
      acceptStoryRun();
    } };
}

// RESULTS: 1.6 s after the race ends (the flag sweep), the podium then the table (menu.ts results)
export function stepResults() {
  stepMissionSheet();
  stepDriftBoard();
  const flow = game.flow;
  // (?report=1: the results table goes to the report once, when the race ends)
  if (flow && flow.state === 'done' && shared.reporter && !game.flowReported) {
    game.flowReported = true;
    shared.reporter.results(resultsInfo(flow as unknown as ResultsFlow));
  }
  if (!flow || flow.state !== 'done' || game.flowShown || !shared.menu
    || shared.mode !== 'session') return;
  if (performance.now() - (game.flowDoneAt || 0) < 1600) return;
  game.flowShown = true;
  // the race is over: its tyre wear is kept, and a restart from here starts on that set
  saveTyreWear();
  if (game.car.tyreWear) game.car.tyreWearStart = [...game.car.tyreWear];
  // (the jingle of the player's place, once, with the results)
  // (it plays when the results table opens, with the cheer stopped)
  const jingle = finishJingleOf(flow.myPlace, flow.entries ? flow.entries.length : 0);
  // (?resultskept: a Story run's results are kept in the save until ACCEPT)
  keepResults(LEVEL.name, resultsOf(flow as unknown as Parameters<typeof resultsOf>[0]),
    !!bustedAction(flow).noRestart);
  // (a Story highway run over the line: paid now, once, and the results say so)
  shared.menu.results(flow as unknown as ResultsFlow,   // (done: its results are in)
    { name: LEVEL.name, restart: () => doRestart(), tracks: () => enterMenu(),
      menu: () => enterMenu(),
      ...storyResultOf(flow), ...bustedAction(flow),
      tableShown: jingle ? onceOf(jingle) : undefined });
}

/**
 * ?storycosts: a bust ends the run with no RETRY.
 * @param flow the finished flow
 * @returns the results action's noRestart part
 */
function bustedAction(flow: object): { noRestart?: boolean } {
  return FIX.storycosts && (flow as { endWhy?: string }).endWhy === 'busted'
    ? { noRestart: true } : {};
}
