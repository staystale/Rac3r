// audioreset.ts - THE AUDIO MODULES' RESET (owner 12-07, iPhone: the sound does not come back after
// leaving the page). When a context will not resume, audio.ts closes it and builds a fresh one
// inside the next tap; every module that holds voices, buffers or sessions made on the old
// context lists here what to let go of, and loads again (from the parsed samples:
// audiosamples.ts) on the new one.
const RESETS: (() => void)[] = [];

/**
 * Registers what a module lets go of when the context is replaced.
 * @param reset the function
 */
export function onAudioReset(reset: () => void): void {
  RESETS.push(reset);
}

/** Lets go of everything made on the old context (every module's voices, banks, sessions). */
export function resetAudioModules(): void {
  for (const reset of RESETS) reset();
}
