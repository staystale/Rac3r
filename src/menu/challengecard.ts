// menu/challengecard.ts - THE CHALLENGE (?challenges; owner 12-27; docs/specs/challenges.md): its
// row in EVENTS and its card, the clear cards' own parts (the pane, the two columns, the facts
// box, the car's sprite, the go row). DISPLAY ONLY: nothing is saved and START RACE does not go
// yet. Every figure comes from story/challenge.ts.
import { addButton, addElement } from './widgets.ts';
import { carToDrive, addFact } from './storyhwrun.ts';
import { pane, rowButton } from './storyscreens.ts';
import { carCanvas, clearPane, twoColumns, venueTitle } from './clearcards.ts';
import { isCompactMenu } from './panelrow.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyStore } from '../story/store.ts';
import { challengeOf } from '../story/challenge.ts';
import { carReasonOf } from '../story/runcosts.ts';
import { fitsEvent, EVENTS } from '../story/events.ts';
import { classLabel, racingClassOf } from '../carclass.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';
import type { Challenge } from '../story/challenge.ts';

// the track of a challenge: where the first championship that suits your car starts
const FALLBACK_TRACK = 'HIGHWAY';

/** @param rank a rank's name @returns "AN AMATEUR", "A PRO" */
const aRank = (rank: string): string => (/^[AEIOU]/.test(rank) ? 'AN ' : 'A ') + rank;

/**
 * Where the race is: the first venue of the first event your car fits.
 * @param car your car
 * @returns the track's name in capitals
 */
function trackOf(car: OwnedCar): string {
  const event = EVENTS.find((each) => each.venues.length && fitsEvent(each, car.carId, car.levels));
  return event ? venueTitle(event.venues[0]) : FALLBACK_TRACK;
}

/**
 * The CHALLENGE row of EVENTS: the rank you meet and what it pays; greyed with its reason until
 * you hold the licence and a car that owes nothing. None at the top rank.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where BACK goes)
 */
export function addChallengeRow(menu: Menu, panel: HTMLElement, back: () => void): void {
  const save = storyStore().save, car = carToDrive();
  if (!save) return;
  const challenge = car ? challengeOf(save.rep, car.carId, car.levels) : null;
  const hasLicence = save.licences.includes('driving');
  if (car && !challenge) return;
  const reason = !hasLicence ? 'NEEDS LICENCE' : carReasonOf(car) || (!car ? 'NO CAR' : '');
  const note = challenge ? 'VS ' + challenge.rival + ' · 1 ON 1\nWIN ' + pounds(challenge.pay)
    : 'PROVE YOURSELF.';
  rowButton(menu, panel, 'CHALLENGE', note,
    () => car && challenge && showChallenge(menu, car, challenge, back), 'cat go', reason);
}

/**
 * A car in the card: its sprite, its name and whose it is.
 * @param menu the menu context
 * @param box the box
 * @param car the car
 * @param whose YOUR CAR or RIVAL
 */
function addDriver(menu: Menu, box: HTMLElement, car: OwnedCar, whose: string): void {
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:12px';
  row.appendChild(carCanvas(menu, car));
  const text = addElement(row, 'div', '');
  text.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', ROSTER.find((each) => each.id === car.carId)?.name ?? car.carId)
    .style.cssText = 'font-size:15px;line-height:1.3';
  addElement(text, 'div', whose, 'sub');
}

/**
 * One fact with its figure in gold on the right.
 * @param box the facts box
 * @param name the label
 * @param value the figure
 */
function addGold(box: HTMLElement, name: string, value: string): void {
  addFact(box, name, value).style.color = MENU_COL.gold;
}

/**
 * The card: the goal, your car and theirs, the track, the class and the win; START and BACK.
 * @param menu the menu context
 * @param car your car
 * @param challenge the facts
 * @param back EVENTS again
 */
function showChallenge(menu: Menu, car: OwnedCar, challenge: Challenge, back: () => void): void {
  const panel = pane(menu, true);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'div', 'CHALLENGE', 'sub');
  addElement(left, 'h2', 'BEAT ' + aRank(challenge.rival));
  addElement(left, 'div', 'PROVE YOURSELF.', 'sub');
  const cars = addElement(isCompactMenu() ? left : right, 'div', '', 'picker');
  addDriver(menu, cars, car, 'YOUR CAR');
  addDriver(menu, cars, { ...car, id: 'rival', carId: challenge.carId }, 'RIVAL');
  const facts = addElement(right, 'div', '', 'picker');
  const own = racingClassOf(car.carId, car.levels);
  addFact(facts, 'TRACK', trackOf(car));
  if (own) addFact(facts, 'CLASS', classLabel(own).toUpperCase());
  addGold(facts, 'WIN', pounds(challenge.pay));
  addGold(facts, 'REP', '+' + challenge.rep);
  const buttons = addElement(right, 'div', '');
  buttons.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  addButton(menu, buttons, 'SHOW THEM ▶', () => undefined, 'go');
  addButton(menu, buttons, '◀ BACK', back);
}
