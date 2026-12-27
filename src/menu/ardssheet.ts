// menu/ardssheet.ts - THE ARDS RACE LICENCE'S SCREENS (?ardstest): the list of its three circuits
// (ticked blue as they are passed, as the driving missions are) and the pre-drive sheet of one:
// the track, the lent car, the time to beat, what fails the lap, the fee. START takes the fee
// (once) and launches the part as a test drive of the lent car: nothing it does is kept.
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { autoSave, markTried, storyStore } from '../story/store.ts';
import { ARDS_LEGS, lapText } from '../missions/ardsdata.ts';
import { conesAllowed } from '../missions/ardscones.ts';
import { ardsFeeDue, ardsPassed, takeArdsFee } from '../story/ards.ts';
import { addStrip, pounds } from './storystrip.ts';
import { FIX } from '../core/fixes.ts';
import { LEVELS } from '../world/levels/index.ts';
import { isOpenTrackLevel, openTuneOf } from '../game/opentrack.ts';
import type { LaunchOpts } from '../game/state.ts';
import { rowButton } from './storyscreens.ts';
import type { ArdsLeg } from '../missions/ardsdata.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';

// the hour the lap is driven at: noon, so every player's lap is in the same light
const ARDS_HOUR = 12;

/** @returns the Story save (the screens are only reached with one) */
const saveOf = (): StorySave => storyStore().save!;

/**
 * The ARDS list: one row per circuit, then BACK.
 * @param menu the menu context
 * @param back what BACK does (the LICENCES list)
 */
export function showArdsList(menu: Menu, back: () => void): void {
  const panel = addPane(menu, false);
  menu.root.classList.add('hub');
  addStrip(menu);
  const save = saveOf();
  const isHeld = save.licences.includes('ards');
  addElement(panel, 'h2', 'ARDS RACE LICENCE');
  addElement(panel, 'div', isHeld ? 'LICENCE HELD. THE EVENTS IT OPENS ARE IN EVENTS.'
    : 'THREE CIRCUITS, A LENT CAR EACH. ONE CLEAN LAP UNDER TIME AT EACH, IN ANY ORDER. '
    + 'RETRIES ARE FREE.', 'sub');
  for (const leg of ARDS_LEGS) {
    const isPassed = isHeld || save.done.includes(leg.id);
    rowButton(menu, panel, leg.name + (isPassed ? ' \u2713' : ''),
      (isPassed ? 'PASSED \u2713 · ' : '') + leg.carName + ' · BEAT ' + lapText(leg.targetS),
      () => showArdsSheet(menu, leg, () => showArdsList(menu, back)),
      isPassed ? 'cat passed' : 'cat');
  }
  const due = ardsFeeDue(save);
  addElement(panel, 'div', isHeld ? 'DONE: ' + ardsPassed(save) + ' OF ' + ARDS_LEGS.length
    : (due ? 'LICENCE FEE ' + pounds(due) + ', TAKEN ONCE, AT YOUR FIRST LAP.'
      : 'FEE PAID.') + ' PASSED: ' + ardsPassed(save) + ' OF ' + ARDS_LEGS.length, 'sub');
  addButton(menu, panel, '◀ BACK', back);
}

// the difficulty the test's targets were measured at (ai/traits.ts: 'game')
const ARDS_DIFF = 1;

/**
 * ?opentrack: the lent car's class lapping round you from the pits (game/opentrack.ts), upgraded
 * in step with the lent car (game/aiupgrades.ts stepUp).
 * @param leg the circuit
 * @returns the launch options, none when the switch is off
 */
function openTrackOf(leg: ArdsLeg): LaunchOpts {
  const level = LEVELS.find((one) => one.id === leg.levelId);
  if (!FIX.opentrack || !level || !isOpenTrackLevel(level)) return {};
  return { openTrack: true, aiCars: 'class', diff: ARDS_DIFF,
    aiTune: openTuneOf(ARDS_DIFF),
    aiUp: { steps: leg.trafficSteps, ahead: 0, inClass: true } };
}

/**
 * Takes the fee and drives the part.
 * @param menu the menu context
 * @param leg the circuit
 */
function startLeg(menu: Menu, leg: ArdsLeg): void {
  if (!takeArdsFee(saveOf())) return;
  autoSave();
  markTried();
  hideMenu(menu);
  // (a lent car: a test drive on the leg's own levels and tyre, nothing it does is kept or billed)
  menu.api.launch(leg.levelId, leg.car, { mission: leg.id, testDrive: true, time: ARDS_HOUR,
    levels: leg.levels, tyre: leg.tyre,
    ...openTrackOf(leg) });
}

/**
 * The pre-drive sheet of one circuit.
 * @param menu the menu context
 * @param leg the circuit
 * @param again shows the ARDS list again (BACK)
 */
export function showArdsSheet(menu: Menu, leg: ArdsLeg, again: () => void): void {
  const panel = addPane(menu, false);
  menu.root.classList.add('hub');
  addStrip(menu);
  const save = saveOf();
  addElement(panel, 'h2', leg.name);
  addElement(panel, 'div', 'ARDS TEST ' + (ARDS_LEGS.indexOf(leg) + 1) + ' OF '
    + ARDS_LEGS.length, 'sub');
  const grid = addElement(panel, 'div', '', 'res');
  grid.style.gridTemplateColumns = 'repeat(2, auto)';
  const row = (label: string, value: string, cls = 'me') => {
    addElement(grid, 'div', label, cls);
    addElement(grid, 'div', value, cls);
  };
  row('LENT CAR', leg.carName);
  row('TIME TO BEAT', lapText(leg.targetS));
  const due = ardsFeeDue(save);
  row('LICENCE FEE', due ? pounds(due) + ' (ONCE)' : 'PAID');
  const isOpen = !!LEVELS.find((one) => one.id === leg.levelId && isOpenTrackLevel(one))
    && FIX.opentrack;
  const fails = addElement(panel, 'div', (isOpen ? 'LEAVE THE PITS INTO TRAFFIC, THEN A LAP FROM '
    + 'THE LINE. ' : 'ONE LAP FROM THE GRID. ') + 'ANY CONTACT, '
    + (FIX.rolledit ? 'ROLLING IT, ' : '') + '2 SECONDS OFF THE '
    + 'TRACK, A CUT, RESET OR OVER ' + conesAllowed() + ' CONES IN A LAP FAILS IT. RETRIES ARE '
    + 'FREE.', 'sub');
  fails.style.cssText = 'white-space:normal;line-height:1.2';
  const canPay = save.money >= due;
  // (held sideways the two buttons share a row, so both stay on a phone's short screen)
  const buttons = innerWidth > innerHeight ? addElement(panel, 'div', '', 'row') : panel;
  addButton(menu, buttons, canPay ? 'START ▶' : 'NEED ' + pounds(due) + ' FOR THE FEE',
    () => startLeg(menu, leg), 'go', !canPay);
  addButton(menu, buttons, '◀ BACK', again);
}
