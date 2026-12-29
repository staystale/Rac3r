// menu/laprecmenu.ts - THE LAP RECORDER'S SCREENS (?laprec=1, a DEV TOOL for a test link): in the
// TEST MODE list one LAP RECORDER row opening a list - a track and the car to drive on it, with
// "3 OF 5 LAPS" of clean laps recorded - each starting that track solo, dry, at midday, on the
// car's stock build and normal tyres, no AI, your best lap there as the ghost; and on the pause menu a SEND REPORT button that posts
// every kept lap (game/laprec.ts, game/lapstore.ts). Opening the list sends them too: the device
// holds about two tracks' laps.
import { LEVELS } from '../world/levels/index.ts';
import { ROSTER } from '../cars.ts';
import { buildNameOf } from '../carclass.ts';
import { rallyLevels } from '../carlevels.ts';
import { FIX } from '../core/fixes.ts';
import { game, shared } from '../game/state.ts';
import { lapCount, lapKey, sendKept } from '../game/lapstore.ts';
import { lapRecOn } from '../game/laprec.ts';
import { addButton, addElement, addPane } from './widgets.ts';
import { postLap } from '../ui/report.ts';
import { hideMenu } from '../menu.ts';
import type { Menu } from '../menu.ts';

// the clean laps the owner is asked for on each track
const LAPS_WANTED = 5;
// noon, the dry sky and the solo run every row starts with
const MIDDAY = 12;

/** One row: a level, the car on it, and the car's race version (its build key) if it is one. */
interface LapRow { level: string; car: string; build: string | null }

// THE ROWS: Croughed full (road, front-wheel drive), Snotterton short (road, rear-wheel drive),
// Brands Snatch Indy (road, four-wheel drive), Thruston (the touring car), Sillystone's Grand
// Prix layout (a 2008 F1 car); then quicker road cars, one of each kind: Dongington GP (rear-wheel
// drive), Croughed full (four-wheel drive), Snotterton 300 (front-wheel drive), Oulton Pork
// International (rear engine), Brands Snatch GP (a lightweight)
const ROWS: LapRow[] = [
  { level: 'croughed', car: 'coarsa-c', build: null },
  { level: 'snotterton-100', car: 'hatch-rwd', build: null },
  { level: 'brands-snatch-indy', car: 'wrz-awd', build: null },
  { level: 'thruston', car: 'hatch-rwd', build: 'hatch-rwd:btcc' },
  { level: 'sillystone', car: 'f1t-freeari', build: null },
  { level: 'dongington', car: 'em3-e46', build: null },
  { level: 'croughed', car: 'lanced-evo9', build: null },
  { level: 'snotterton', car: 'civvic-fk8', build: null },
  { level: 'oultonpork', car: 'porch-911-992', build: null },
  { level: 'brands-snatch', car: 'aerial-atomm', build: null },
];

/**
 * Whether the recorder's screens are offered: its switch, the report going.
 * @returns on
 */
export const lapRecMenuOn = (): boolean => FIX.laprec && !!shared.reporter;

/**
 * A row's label: the track and the car.
 * @param row the row
 * @returns the label
 */
function labelOf(row: LapRow): string {
  const track = LEVELS.find((level) => level.id === row.level)?.name ?? row.level;
  const car = (row.build ? buildNameOf(row.build) : null)
    ?? ROSTER.find((entry) => entry.id === row.car)?.name ?? row.car;
  return `${track} · ${car}`.toUpperCase();
}

/**
 * Starts a row's track: solo, dry, midday, the stock build of the car on its normal tyres.
 * @param menu the menu context
 * @param row the row
 */
function startRow(menu: Menu, row: LapRow): void {
  hideMenu(menu);
  menu.api.launch(row.level, row.car, { ai: 0, laps: 0, ghost: true, tyre: '',
    weather: { mode: 'dry', season: 2 }, time: MIDDAY, build: row.build,
    levels: (row.build ? rallyLevels(row.build) : null) ?? undefined });
}

/** Sends every kept lap (each is kept until the server has answered OK). */
const sendLaps = (): Promise<boolean> =>
  sendKept((lap) => postLap(shared.reporter!.next(), lap));

/**
 * The LAP RECORDER list; the laps kept so far are sent as it opens.
 * @param menu the menu context
 * @param back where BACK goes
 */
function showLapRecorder(menu: Menu, back: () => void): void {
  void sendLaps();
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'TEST MODE · LAP RECORDER');
  addElement(panel, 'div', 'drive clean laps: no reset, no wall, no car', 'sub');
  for (const row of ROWS) {
    const done = Math.min(LAPS_WANTED, lapCount(lapKey(row.level, row.car, row.build ?? '')));
    addButton(menu, panel, labelOf(row), () => startRow(menu, row), '', false,
      `${done} OF ${LAPS_WANTED} LAPS`);
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * Adds the LAP RECORDER row to the TEST MODE list (when the recorder is on).
 * @param menu the menu context
 * @param parent where the row goes
 * @param back where the list's BACK goes
 */
export function addLapRecorderRow(menu: Menu, parent: HTMLElement, back: () => void): void {
  if (!lapRecMenuOn()) return;
  addButton(menu, parent, 'LAP RECORDER ›', () => showLapRecorder(menu, back));
}

/**
 * Adds SEND REPORT to the pause menu while recording: it sends every kept lap and then reads
 * SENT, or NOT SENT, TRY AGAIN.
 * @param menu the menu context
 * @param panel the pause panel
 */
export function addSendReport(menu: Menu, panel: HTMLElement): void {
  if (!lapRecOn() || !game.testMode) return;
  const button = addButton(menu, panel, 'SEND REPORT', () => {
    button.textContent = 'SENDING';
    sendLaps().then((isSent) => {
      button.textContent = isSent ? 'SENT' : 'NOT SENT, TRY AGAIN';
    });
  });
}
