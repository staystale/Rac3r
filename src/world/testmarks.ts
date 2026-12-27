// world/testmarks.ts - THE TEST CENTRE'S TESTS MADE CLEAR (?cleartests): the painted marks of the
// other tests, hidden while one test runs (the road painter skips them), and the arrows that point
// the way at a turn. Both are empty unless a test is running (missions/cleartests.ts fills them).
import type { Paint } from './types.ts';

/** The painted marks not drawn now (the level's own list is not changed). */
export const hiddenPaint = new Set<Paint>();

/**
 * One arrow on the ground: where, which way it points (rad), its length (m), and with `bend` that
 * it turns this far (rad, negative to the left) before the head: a turn-left arrow.
 */
export interface TestArrow { x: number; y: number; rot: number; len: number; bend?: number }

/** The arrows drawn now, as the joker lane's are (render/road.ts). */
export const testArrows: TestArrow[] = [];
