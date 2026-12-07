// world/groundfieldtypes.ts - the ground field's one field on Level (types.ts is at its line
// limit).
import type { GroundField } from './groundfield.ts';

declare module './types.ts' {
  interface Level {
    /** the base ground's material by seeded noise (world/groundfield.ts) */
    groundField?: GroundField;
  }
}
