// render/chunkstore.ts - CHUNKS OF GROUND MADE AHEAD OF THE STORY FLY (?flyworld): the light and
// shade (render/glshade.ts) and the lying water (render/glfield.ts) of a level's own land cost some
// 4 ms a frame when the fly comes in over it (MEASURED, PC: every third frame there missed a
// refresh). Their bytes are made while the fields still cover the screen and kept here; the frame
// that needs a chunk only sends it to the GPU.
import { LEVEL } from '../world/state.ts';
import { wearEpoch } from '../world/wear.ts';
import { blockOf } from './farland.ts';
import type { ShadeRect } from './glshade.ts';

/** One kind of chunk: its side, what is read round it, and how its bytes are made. */
interface ChunkKind {
  chunkM: number;
  edgeM: number;
  keyOf: (chunkX: number, chunkY: number) => number;
  /** true when the GPU has the chunk */
  isThere: (chunkX: number, chunkY: number) => boolean;
  make: (chunkX: number, chunkY: number) => Uint8Array;
}

/** @returns a store of one kind of chunk */
export function createChunkStore() {
  const made = new Map<number, Uint8Array>();
  let level: unknown = null, epoch = -1;
  const isOld = () => level !== LEVEL || epoch !== wearEpoch;
  return {
    clear: (): void => made.clear(),
    /** @returns the bytes of a chunk made ahead (given once), or undefined */
    take(key: number): Uint8Array | undefined {
      if (!made.size || isOld()) return undefined;
      const bytes = made.get(key);
      made.delete(key);
      return bytes;
    },
    /**
     * Makes the missing chunks over a rectangle (far land's blocks are quick enough as they are).
     * @param rect the rectangle, m
     * @param until performance.now() to stop at
     * @param kind the chunks
     * @returns true when none is missing
     */
    fill(rect: ShadeRect, until: number, kind: ChunkKind): boolean {
      if (isOld()) made.clear();
      level = LEVEL;
      epoch = wearEpoch;
      const { chunkM, edgeM, keyOf } = kind, last = Math.floor(rect.x1 / chunkM);
      for (let chunkY = Math.floor(rect.y0 / chunkM); chunkY * chunkM <= rect.y1; chunkY++) {
        for (let chunkX = Math.floor(rect.x0 / chunkM); chunkX <= last; chunkX++) {
          const key = keyOf(chunkX, chunkY);
          if (made.has(key) || kind.isThere(chunkX, chunkY)
            || blockOf(chunkX, chunkY, chunkM, edgeM).count > 1) continue;
          if (performance.now() > until) return false;
          made.set(key, kind.make(chunkX, chunkY));
        }
      }
      return true;
    },
  };
}

export type ChunkStore = ReturnType<typeof createChunkStore>;
