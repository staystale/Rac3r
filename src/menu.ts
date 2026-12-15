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
import { showPitMenu } from './menu/pitmenu.ts';
import type { PitPick, PitView } from './menu/pitmenu.ts';
import type { PauseActions, ResultsActions, ResultsFlow } from './menu/menutypes.ts';
import type { Level, StageRecipe } from './world/types.ts';

/** What main.ts offers the menu. */
export interface MenuApi {
  thumbs: () => Record<string, HTMLCanvasElement>;   // the level thumbnails, painted once
  launch: (levelId: string, carId: string, opts?: Record<string, unknown>) => void;   // a session
  daytime: boolean;   // the clock runs (setup shows the time rows)
  dev: boolean;   // ?dev: developer mode (the setup shows AI DRIVERS)
  genStage: (options: Partial<StageRecipe>) => Level;   // a generated stage, installed
  // a car's pixel sprite: by id (with a livery) or from a spec (with its wheels or not)
  carSprite: (car: string | Spec, livery?: Livery | null,
    wheels?: boolean) => { c: HTMLCanvasElement };
  // the game-wide speed units (the HUD's: the speedo tap, the pause list) - the garage's chip
  units?: { mph: () => boolean; setMph: (mph: boolean) => void };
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
    // ?tcmissions: a mission's end sheet on the results screen (menu/missionsheet.ts)
    mission: (sheet: MissionSheet, act: MissionActions) => showMissionSheet(menu, sheet, act),
    // ?driftevent: the qualifying's board between runs and its sheet (menu/driftsheet.ts)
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
