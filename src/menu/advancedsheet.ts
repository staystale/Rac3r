// menu/advancedsheet.ts - THE ADVANCED LICENCE'S CHECKLIST (?advlicence): four rows, each with its
// tick and one line of what to do. A tap starts the lesson in its own lent car (nothing it does is
// kept). Key facts only: how many are ticked, and the rep when all four are.
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { markTried, storyStore } from '../story/store.ts';
import { ADVANCED_REP_BONUS, advancedPassed } from '../story/advanced.ts';
import { ADV_LAUNCH, ADV_LESSONS, ADV_MISSIONS, LENT_BUILD } from '../missions/advancedata.ts';
import { FIX } from '../core/fixes.ts';
import { addStrip } from './storystrip.ts';
import { rowButton } from './storyscreens.ts';
import type { Menu } from '../menu.ts';

/**
 * The checklist.
 * @param menu the menu context
 * @param back what BACK does (the LICENCES list)
 */
export function showAdvancedList(menu: Menu, back: () => void): void {
  const panel = addPane(menu, false);
  menu.root.classList.add('hub');
  addStrip(menu);
  const save = storyStore().save!;
  const isHeld = save.licences.includes('advanced');
  addElement(panel, 'h2', 'ADVANCED LICENCE' + (isHeld ? ' \u2713' : ''));
  addElement(panel, 'div', isHeld ? 'LICENCE HELD. ALL FOUR TICKED.'
    : 'ANY ORDER, FREE RETRIES', 'sub');
  for (const lesson of ADV_LESSONS) {
    const isTicked = save.done.includes(lesson.id);
    rowButton(menu, panel, lesson.title + (isTicked ? ' \u2713' : ''),
      (isTicked ? 'TICKED \u2713 · ' : '') + lesson.todo, () => startLesson(menu, lesson.id),
      isTicked ? 'cat passed' : 'cat');
  }
  addElement(panel, 'div', (isHeld ? 'DONE: ' : 'TICKED: ') + advancedPassed(save) + ' OF '
    + ADV_LESSONS.length + (isHeld ? '' : ' · ' + ADVANCED_REP_BONUS + ' REP WHEN ALL FOUR'),
  'sub');
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * Starts a lesson: a test drive of its lent car, at its hour and in its weather.
 * @param menu the menu context
 * @param lessonId the lesson
 */
function startLesson(menu: Menu, lessonId: string): void {
  const mission = ADV_MISSIONS.find((one) => one.id === lessonId)!;
  const launch = ADV_LAUNCH[mission.id as keyof typeof ADV_LAUNCH];
  markTried();
  hideMenu(menu);
  menu.api.launch(mission.levelId, mission.car, { mission: mission.id, testDrive: true,
    time: launch.time, weather: launch.weather, learners: 0,
    ...(FIX.advlessons2 ? LENT_BUILD[mission.id as keyof typeof LENT_BUILD] : {}) });
}
