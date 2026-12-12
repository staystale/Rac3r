// One fade-and-stop for a playing buffer voice, shared by the crash voices and the sfx one-shots.

/** Time past the fade's end that the source is stopped at, s (the gain is 0 by then). */
const STOP_TAIL_S = 0.02;

/**
 * Fades a voice's gain to 0 from where it is now and stops its source just after, without a click.
 * @param source the voice's source
 * @param gain the voice's gain node
 * @param now audio clock time, s
 * @param fadeS the fade's length, s
 */
export function fadeAndStop(source: AudioBufferSourceNode, gain: GainNode, now: number,
  fadeS: number): void {
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(0, now + fadeS);
  source.stop(now + fadeS + STOP_TAIL_S);
}
