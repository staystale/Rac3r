// game/laptape.ts - THE LAP RECORDER'S TAPE (?laprec=1, a DEV TOOL for a test link, never part of
// the game): one lap as samples TAPE_HZ times a second of the lap's own clock, every channel kept
// as a whole number in its unit (so a tape packs and comes back unchanged), and the packed form
// that is stored on the device (game/lapstore.ts) and posted (ui/report.ts). Pure: nothing here
// reads or touches the game.
//
// Units: x, y cm; heading 1e-4 rad (-pi..pi); vx, vy cm/s; yaw rate 1e-3 rad/s; steer 1/127 of
// full lock (-127..127); throttle and brake 1/255 (0..255); flags: bit 0 handbrake, bits 1-4 a
// wheel off the track (front left, front right, rear left, rear right); gear as the car has it.

// samples a second of the lap's clock (the sim steps at 120: every 2nd)
export const TAPE_HZ = 60;
// the packed form's version, in every lap posted (tools/laprecread.mjs reads it)
export const TAPE_VERSION = 1;
// the channels, in the order a packed sample holds them, with the bytes each takes
export const TAPE_COLS = ['dx', 'dy', 'head', 'vx', 'vy', 'yaw', 'steer', 'throttle', 'brake',
  'flags', 'gear'];
// bytes of one packed sample: six int16, then steer int8, throttle and brake uint8, flags uint8,
// gear int8
export const SAMPLE_BYTES = 17;
// a lap longer than this (s) is not kept: someone parked on the line
export const TAPE_MAX_S = 400;

/** What one sample reads of the car and its input, in the game's own units. */
export interface TapeReading {
  x: number; y: number; heading: number; vx: number; vy: number; yawRate: number;
  steer: number; throttle: number; brake: number; handbrake: boolean; gear: number;
  // bits 1-4 of the flags: a wheel off the track
  wheelsOff: number;
}

/** One lap's samples, every channel whole numbers. x and y are absolute (cm). */
export interface LapTape {
  x: number[]; y: number[]; head: number[]; vx: number[]; vy: number[]; yaw: number[];
  steer: number[]; throttle: number[]; brake: number[]; flags: number[]; gear: number[];
  // a step between two samples was too big to pack: not a drive (a reset)
  bad: boolean;
}

/** A tape in its packed form: the sample count, where it starts and the samples in base64. */
export interface PackedTape { v: number; hz: number; n: number; x0: number; y0: number; d: string }

/**
 * A new, empty tape.
 * @returns the tape
 */
export const newLapTape = (): LapTape => ({ x: [], y: [], head: [], vx: [], vy: [], yaw: [],
  steer: [], throttle: [], brake: [], flags: [], gear: [], bad: false });

/**
 * A number held to a whole number inside a range.
 * @param value the number
 * @param low the least
 * @param high the most
 * @returns the whole number
 */
const whole = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, Math.round(Number.isFinite(value) ? value : 0)));

/**
 * Adds one sample (the car as it is now) to the tape.
 * @param tape the tape
 * @param read what the car and its input are
 */
export function pushSample(tape: LapTape, read: TapeReading): void {
  const heading = Math.atan2(Math.sin(read.heading), Math.cos(read.heading));
  const x = Math.round(read.x * 100), y = Math.round(read.y * 100), last = tape.x.length - 1;
  // (a step of 327 m between two samples is a teleport, not driving)
  if (last >= 0 && (Math.abs(x - tape.x[last]) > 32767 || Math.abs(y - tape.y[last]) > 32767))
    tape.bad = true;
  tape.x.push(x);
  tape.y.push(y);
  tape.head.push(whole(heading * 1e4, -32767, 32767));
  tape.vx.push(whole(read.vx * 100, -32767, 32767));
  tape.vy.push(whole(read.vy * 100, -32767, 32767));
  tape.yaw.push(whole(read.yawRate * 1e3, -32767, 32767));
  tape.steer.push(whole(read.steer * 127, -127, 127));
  tape.throttle.push(whole(read.throttle * 255, 0, 255));
  tape.brake.push(whole(read.brake * 255, 0, 255));
  tape.flags.push((read.handbrake ? 1 : 0) | ((read.wheelsOff & 15) << 1));
  tape.gear.push(whole(read.gear, -127, 127));
}

/**
 * A tape packed: each sample's step in x and y from the one before (cm, int16), then the rest.
 * @param tape the tape (not bad)
 * @returns the packed tape, or null when it cannot be packed
 */
export function packTape(tape: LapTape): PackedTape | null {
  const count = tape.x.length;
  if (!count || tape.bad) return null;
  const view = new DataView(new ArrayBuffer(count * SAMPLE_BYTES));
  for (let i = 0; i < count; i++) {
    const offset = i * SAMPLE_BYTES;
    view.setInt16(offset, i ? tape.x[i] - tape.x[i - 1] : 0, true);
    view.setInt16(offset + 2, i ? tape.y[i] - tape.y[i - 1] : 0, true);
    view.setInt16(offset + 4, tape.head[i], true);
    view.setInt16(offset + 6, tape.vx[i], true);
    view.setInt16(offset + 8, tape.vy[i], true);
    view.setInt16(offset + 10, tape.yaw[i], true);
    view.setInt8(offset + 12, tape.steer[i]);
    view.setUint8(offset + 13, tape.throttle[i]);
    view.setUint8(offset + 14, tape.brake[i]);
    view.setUint8(offset + 15, tape.flags[i]);
    view.setInt8(offset + 16, tape.gear[i]);
  }
  const bytes = new Uint8Array(view.buffer);
  let raw = '';
  for (let i = 0; i < bytes.length; i += 8192)
    raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { v: TAPE_VERSION, hz: TAPE_HZ, n: count, x0: tape.x[0], y0: tape.y[0], d: btoa(raw) };
}

/**
 * A tape from its packed form, or null when it is not one.
 * @param packed the packed tape
 * @returns the tape
 */
export function unpackTape(packed: PackedTape | null): LapTape | null {
  if (!packed || packed.v !== TAPE_VERSION || typeof packed.d !== 'string') return null;
  const raw = atob(packed.d);
  if (raw.length !== packed.n * SAMPLE_BYTES) return null;
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const view = new DataView(bytes.buffer), tape = newLapTape();
  let x = packed.x0, y = packed.y0;
  for (let i = 0; i < packed.n; i++) {
    const offset = i * SAMPLE_BYTES;
    x += i ? view.getInt16(offset, true) : 0;
    y += i ? view.getInt16(offset + 2, true) : 0;
    tape.x.push(x);
    tape.y.push(y);
    tape.head.push(view.getInt16(offset + 4, true));
    tape.vx.push(view.getInt16(offset + 6, true));
    tape.vy.push(view.getInt16(offset + 8, true));
    tape.yaw.push(view.getInt16(offset + 10, true));
    tape.steer.push(view.getInt8(offset + 12));
    tape.throttle.push(view.getUint8(offset + 13));
    tape.brake.push(view.getUint8(offset + 14));
    tape.flags.push(view.getUint8(offset + 15));
    tape.gear.push(view.getInt8(offset + 16));
  }
  return tape;
}
