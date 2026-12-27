// missions/testarrows.ts - THE ARROWS OF THE TESTS (?cleartests): the joker lane's arrow (render/road.ts),
// laid on the road before a turn or junction where the way is not plain, off the line a car drives.
import type { TestArrow } from '../world/testmarks.ts';

// each test's arrows (none yet)
const ARROWS: Record<string, TestArrow[]> = {};

/** @returns the arrows of a test */
export const arrowsOf = (missionId: string): TestArrow[] => ARROWS[missionId] ?? [];
