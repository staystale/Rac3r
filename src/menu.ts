// menu.ts — MAIN MENU, TEST MODE (track select -> match setup) and the GARAGE (user spec,
// SPECS-.md "UI / UX"). DOM, not canvas: lists, scrolling and taps are what the DOM is
// for, and the game canvas keeps running the DEMO LAP behind it (user's choice). Pixel-art UI
// style: hard 2 px outlines, square corners, hard drop shadows, the HUD's colour table (green = go
// / interactive, amber = highlight, red = locked / danger). Everything a screen shows is READ LIVE:
// car numbers come from src/carstats.ts (measured by tools/carstats.mjs, rule 10), track pictures
// from the real level painter.
//
// main.ts owns the game; this file only asks it to do things through `api`: api.thumbs -> {
// levelId: canvas } (painted once, cached) api.launch(level, car) start a Test Mode session
// api.carSprite(id) -> canvas of the generated pixel car
import type { HomeCar } from './game/hubcars.ts';
import type { HurtLook } from './story/hurtlook.ts';
import { CSS } from './menu/style.ts';
import { MENU_PIXEL_CSS } from './menu/pixelstyle.ts';
import { loadProfile } from './menu/profile.ts';
import { addTapButton } from './menu/tapbutton.ts';
import { showMainMenu } from './menu/tracks.ts';
import { showPause, showResults } from './menu/race.ts';
import { showMissionSheet } from './menu/missionsheet.ts';
import { showQualify, showQualifySheet } from './menu/driftsheet.ts';
import type { QualActions, QualView } from './menu/driftsheet.ts';
import type { MissionActions } from './menu/missionsheet.ts';
import type { MissionSheet } from './missions/types.ts';
import type { Profile, Livery } from './menu/profile.ts';
import type { Spec } from './cars.ts';
import type { CarLevels } from './carlevels.ts';
import { showPitMenu } from './menu/pitmenu.ts';
import type { PitPick, PitView } from './menu/pitmenu.ts';
import type { PauseActions, ResultsActions, ResultsFlow, StoryCosts } from './menu/menutypes.ts';
import { showTrackDayCosts } from './menu/trackday.ts';
import { showLeftCosts } from './menu/keptresults.ts';
import type { Level, StageRecipe } from './world/types.ts';

/** What main.ts offers the menu. */
export interface MenuApi {
  thumbs: () => Record<string, HTMLCanvasElement>;   // the level thumbnails, painted once
  launch: (levelId: string, carId: string, opts?: Record<string, unknown>) => void;   // a session
  daytime: boolean;   // the clock runs (setup shows the time rows)
  dev: boolean;   // ?dev: developer mode (the setup shows AI DRIVERS)
  genStage: (options: Partial<StageRecipe>) => Level;   // a generated stage, installed
  // a car's pixel sprite: by id (with a livery, and the damage it shows) or from a spec (with its
  // wheels or not)
  carSprite: (car: string | Spec, livery?: Livery | null,
    wheels?: boolean, hurt?: HurtLook | null) => { c: HTMLCanvasElement };
  // a car's side picture, the left or the right flank (the garage preview's side views)
  carSide: (carId: string, livery: Livery | null, flank: 'left' | 'right',
    hurt?: HurtLook | null) => { c: HTMLCanvasElement };
  // the game-wide speed units (the HUD's: the speedo tap, the pause list) - the garage's chip
  units?: { mph: () => boolean; setMph: (mph: boolean) => void };
  // ?storyhub: the hub scene the Story home screens drive (game/hubscene.ts, menuflow.ts)
  hub?: HubApi;
  // ?trophyhome: a calm screen for a moment (the trophy card): the HUD and the touch controls are
  // not drawn while it is on (game/loop.ts renderFrame); every new session turns it off
  calm?: (on: boolean) => void;
}

/** What the Story home screens ask of the game: the scene up, its view held, the garage zoom. */
export interface HubApi {
  /** after a change of scene: the picture is veiled until the ground in view is painted */
  ready?: (done: () => void) => void;
  /** ?houseplate: puts the house number (0: none) on the plate of the scene on show */
  plate?: (number: number) => void;
  enter: (carId: string | null, livery: Livery | null,
    levels: Partial<CarLevels> | undefined, done: () => void) => void;
  hold: (area: { x: number; y: number; w: number; h: number }) => void;
  zoomIn: (done: () => void) => void;
  zoomOut: () => void;
  // the camera lifts off its view and flies away blurring (way +1 to the home, -1 back), the
  // countryside covering the screen, then calls arrived; flyIn, with the new level ready, uncovers
  // it and lands the camera (rock is called with the ms from then the pieces rock in at):
  // game/hubscene.ts
  flyOut: (way: number, arrived: () => void) => void;
  flyIn: (way: number, rock: (delayMs: number) => void) => void;
  flySlow: number;   // the fly's slow-down for the photo tool (1: real speed)
  up: () => boolean;   // the hub scene is up now
  leave: () => void;   // the hub ends and the main menu's race comes back
  vehicleAt: () => { x: number; y: number };   // where your vehicle is on screen
  vehicleLengthPx: () => number;   // how long it is on screen
  // TYRE RACK: the view frames the whole rack in the free rectangle (focusCar: back on the
  // vehicle), and the stack looked at is marked in the scene
  frameRack: (sets: number, area: { x: number; y: number; w: number; h: number }) => void;
  focusCar: () => void;
  pickStack: (index: number | null) => void;
  // ?homegarage: the sets stand out (true, at the garage tap) or go back in
  stacksOut: (isOut: boolean) => void;
  snapClose: () => boolean;   // the view jumps close in on it (zoomOut eases it back)
  screenAt: (worldX: number, worldY: number) => { x: number; y: number };
  // ?homecars: stands your cars outside the home (the one at home, by its index, in its place)
  // and tells where each is on the screen (game/hubcars.ts)
  park: (cars: HomeCar[], current: number) => void;
  carsOnScreen: () => ({ x: number; y: number; w: number; h: number } | null)[];
  size: () => { w: number; h: number };   // the screen, css px
}

/** The menu context every screen shares. */
export interface Menu {
  api: MenuApi;
  root: HTMLElement;
  profile: Profile;
  thumbs: Record<string, HTMLCanvasElement> | null;   // the cached level thumbnails
  openedAt: number;   // when the current screen opened (ghost-click guard)
  // the car the garage is showing, and where its BACK / SELECT go
  garage?: { viewing: string; back: () => void } | null;
  // ?storyhub: the cars a Story save owns, the garage lists only these (unset: Test mode's)
  storyOwned?: string[] | null;
  // ?storyhub: the car at home and its pick (Story's own: Test mode's profile.active is never used)
  storyCar?: { get: () => string | null; set: (carId: string) => void } | null;
  // ?storyhub: the way back to the Story home (the mission sheet's buttons)
  homeBack?: ((to: 'home' | 'licences' | 'event' | 'driving' | 'advanced' | 'ards') => void)
    | null;
  eventCard?: string | null;   // ?storyevents: the series card the next 'event' homeBack opens
  // ?flogger: where HOME goes from a used car's test drive (back to its advert); one use
  testDriveBack?: (() => void) | null;
  // ?storyhub: leaves Story for the main menu (the menu race), from an event's pause menu too
  storyOut?: (() => void) | null;
}

/**
 * Closes the menu: hides the root and empties it.
 * @param menu the menu context
 */
export function hideMenu(menu: Menu): void {
  menu.root.className = 'gone';
  menu.root.innerHTML = '';
}

/**
 * Opens the menu on the main screen.
 * @param menu the menu context
 */
export function showMenu(menu: Menu): void {
  menu.root.className = '';
  showMainMenu(menu);
}

/**
 * Creates the menu: injects its style and root element, builds the context object shared by the
 * screens and returns the menu's public methods.
 * @param api what main.ts offers (thumbs, launch, carSprite, genStage)
 * @returns { show, hide, pause, results, profile, open }
 */
export function createMenu(api: MenuApi) {
  const profile = loadProfile();
  const styleEl = document.createElement('style');
  styleEl.textContent = CSS + MENU_PIXEL_CSS;   // the base sheet + the pixel style over it
  document.head.appendChild(styleEl);
  const root = document.createElement('div');
  root.id = 'menu';
  root.className = 'gone';
  document.body.appendChild(root);
  const menu: Menu = {
    api,
    root,
    profile,
    thumbs: null,   // the cached level thumbnails
    openedAt: 0,   // when the current screen opened (ghost-click guard)
  };
  return {
    show: () => showMenu(menu),
    // the TAP TO START button on the loading page itself (menu/tapbutton.ts)
    tapButton: (parent: HTMLElement, onTap: () => void) => addTapButton(menu, parent, onTap),
    hide: () => hideMenu(menu),
    pause: (act: PauseActions) => showPause(menu, act),
    results: (flow: ResultsFlow, act: ResultsActions) => showResults(menu, flow, act),
    // a track day's costs on leaving it (menu/trackday.ts)
    costs: (costs: StoryCosts) => (costs.isLeft ? showLeftCosts(menu, costs)
      : showTrackDayCosts(menu, costs)),
    // A mission's end sheet on the results screen (menu/missionsheet.ts)
    mission: (sheet: MissionSheet, act: MissionActions) => showMissionSheet(menu, sheet, act),
    // The qualifying's board between runs and its sheet (menu/driftsheet.ts)
    qualify: (view: QualView, act: QualActions) => showQualify(menu, view, act),
    qualifySheet: (view: QualView, act: QualActions) => showQualifySheet(menu, view, act),
    // ?pitstops: the PIT STOP menu over the race (menu/pitmenu.ts)
    pitStop: (view: PitView, done: (pick: PitPick | null) => void) => showPitMenu(menu, view, done),
    profile,
    get open() {
      return root.className !== 'gone';
    },
  };
}
