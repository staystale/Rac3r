// audioretry.ts - A SOUND LOAD THAT TRIES AGAIN. A phone on a tunnel loses a file now and then, and
// one lost file must not silence a sound until the page is reloaded. What has already come in is
// kept by the byte cache (audiosamples.ts), so a new try only asks for what is missing.
import { onAudioReset } from './audioreset.ts';

// how many times a load is tried in all, and the wait between, s
const LOAD_TRIES = 4, LOAD_RETRY_S = 5;
// counts the audio's resets: a load from before one is dropped (its module starts afresh)
let loadEra = 0;

/**
 * Runs a load, again a little later each time it fails.
 * @param load the load
 * @returns what it loaded; rejects once every try has failed; never settles when the audio was
 *   reset meanwhile
 */
export function loadWithRetry<Loaded>(load: () => Promise<Loaded>): Promise<Loaded> {
  const era = loadEra;
  return new Promise((resolve, reject) => {
    const attempt = (pass: number): void => {
      load().then((loaded) => { if (era === loadEra) resolve(loaded); }, (err) => {
        if (era !== loadEra) return;
        if (pass >= LOAD_TRIES) reject(err);
        else setTimeout(() => { if (era === loadEra) attempt(pass + 1); }, LOAD_RETRY_S * 1000);
      });
    };
    attempt(1);
  });
}

onAudioReset(() => { loadEra++; });
