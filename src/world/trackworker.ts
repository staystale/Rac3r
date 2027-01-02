// world/trackworker.ts - THE WORLD'S LEVELS BUILT BESIDE THE GAME (a worker; game/nexttrack.ts): a
// message names a level, the answer is that level as the game would have built it and made it
// current (world/levelpost.ts). It builds one and is then ended by the game: it has no stub to go
// back to.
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
