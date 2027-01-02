// world/trackworker.ts - THE WORLD'S LEVELS BUILT BESIDE THE GAME (a worker; game/nexttrack.ts): a
// message names a level, the answer is that level as the game would have built it and made it
// current (world/levelpost.ts). The game ends it once its next tracks are ready.
import { LEVELS } from './levels/index.ts';
import { packLevel } from './levelpost.ts';
import { initWorld, setLevel } from './load.ts';

const post = postMessage as (message: unknown) => void;
addEventListener('message', ({ data: levelId }: MessageEvent<string>) => {
  if (!LEVELS.some((level) => level.id === levelId)) {
    post(null);
    return;
  }
  post(packLevel(setLevel(levelId)));
});
initWorld();
