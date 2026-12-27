// menu/challengecard.ts - THE CHALLENGE (?challenges; owner 12-27; docs/specs/challenges.md): its
// row in EVENTS and its card, the clear cards' own parts (the pane, the two columns, the facts
// box, the car's sprite, the go row). DISPLAY ONLY: nothing is saved and START RACE does not go
// yet. Every figure comes from story/challenge.ts.
import { addElement } from './widgets.ts';
import { addFact, carToDrive } from './storyhwrun.ts';
import { pane, rowButton } from './storyscreens.ts';
import { addClearButtons, addRoundRows, carCanvas, clearPane, twoColumns }
  from './clearcards.ts';
import { addSpecBlock } from './clearmore.ts';
import { isCompactMenu } from './panelrow.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyStore } from '../story/store.ts';
import { challengeOf } from '../story/challenge.ts';
import { carReasonOf } from '../story/runcosts.ts';
import { fitsEvent, EVENTS } from '../story/events.ts';
import { bandKeyOf } from '../story/eventladder.ts';
import { lookOfRank, rankWords } from '../story/ranks.ts';
import { racingClassOf } from '../carclass.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';
import type { Challenge } from '../story/challenge.ts';
import type { StoryEvent } from '../story/events.ts';

// the track of a challenge: where the first championship that suits your car starts
const FALLBACK_VENUE = 'highway';

/**
 * Where the race is: the first venue of the first event your car fits.
 * @param car your car
 * @returns the level's id
 */
const venueOf = (car: OwnedCar): string => EVENTS.find((each) => each.venues.length
  && fitsEvent(each, car.carId, car.levels))?.venues[0] ?? FALLBACK_VENUE;

/**
 * The challenge as an event of the table's own shape, so the card's pieces (the round row with its
 * weather, the class and limit block) take it as they take any event.
 * @param car your car
 * @param challenge the facts
 * @returns a one-round circuit event in your class against one rival of the rank
 */
function eventOf(car: OwnedCar, challenge: Challenge): StoryEvent {
  const own = racingClassOf(car.carId, car.levels);
  return { id: 'challenge-' + challenge.rival.toLowerCase(), name: 'CHALLENGE', mood: '',
    kind: 'circuit', venues: [venueOf(car)], bands: own ? [bandKeyOf(own)] : [], rivals: 1,
    mix: { base: lookOfRank(challenge.rival), extra: [] }, licence: 'driving', rep: 0 };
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
  if (car && !challenge) return;
  const reason = !save.licences.includes('driving') ? 'NEEDS LICENCE'
    : carReasonOf(car) || (!car ? 'NO CAR' : '');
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
 * The card, in the circuit card's order: the name and its line, the race row with its weather, the
 * grid and the rivals' rank, your car and the rival's, ENTRY and WIN in gold, then START, BACK
 * and MORE INFO (class, limits and the ENGINE and BODY bars below).
 * @param menu the menu context
 * @param car your car
 * @param challenge the facts
 * @param back EVENTS again
 * @param isMore MORE INFO is open
 */
function showChallenge(menu: Menu, car: OwnedCar, challenge: Challenge, back: () => void,
  isMore = false): void {
  const panel = pane(menu, true), event = eventOf(car, challenge);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', 'CHALLENGE');
  addElement(left, 'div', 'PROVE YOURSELF.', 'sub');
  addRoundRows(left, event, { season: 1, paid: false, dealt: 0, places: [], pts: [], best: [],
    bonus: false, rv: [] });
  const grid = addElement(left, 'div', '', 'picker');
  addFact(grid, 'GRID SIZE', '2 CARS');
  addFact(grid, 'RIVALS', rankWords([challenge.rival]));
  const cars = addElement(right, 'div', '', 'picker');
  if (isCompactMenu()) cars.style.cssText += ';gap:2px;padding:4px 8px;margin:0';
  addDriver(menu, cars, car, 'YOUR CAR');
  addDriver(menu, cars, { ...car, id: 'rival', carId: challenge.carId }, 'RIVAL');
  addFact(cars, 'ENTRY', 'FREE');
  addGold(cars, 'WIN', pounds(challenge.pay));
  addGold(cars, 'REP', '+' + challenge.rep);
  addClearButtons(menu, right, { text: 'SHOW THEM ▶', run: () => undefined, blocked: '' },
    { back, moreWords: isMore ? 'LESS INFO ▲' : 'MORE INFO ▼',
      more: () => showChallenge(menu, car, challenge, back, !isMore) });
  if (!isMore) return;
  const more = addElement(panel, 'div', '');
  more.style.cssText = 'display:flex;flex-direction:column;gap:14px;grid-column:1 / -1';
  addSpecBlock(more, event, car);
}
