// _wavlevel.mjs - length, peak and RMS (dBFS) of PCM wav files: node _wavlevel.mjs a.wav b.wav
import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  const buf = readFileSync(file);
  let offset = 12, fmt = null, data = null;
  while (offset < buf.length - 8) {
    const id = buf.toString('ascii', offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(offset + 10),
      rate: buf.readUInt32LE(offset + 12), bits: buf.readUInt16LE(offset + 22),
      format: buf.readUInt16LE(offset + 8) };
    if (id === 'data') data = buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  const bytes = fmt.bits / 8, count = data.length / bytes;
  let peak = 0, sum = 0, loudWindow = 0;
  const windowSize = Math.round(fmt.rate * fmt.channels * 0.4);
  let windowSum = 0;
  for (let i = 0; i < count; i++) {
    const value = fmt.format === 3 ? data.readFloatLE(i * 4)
      : fmt.bits === 16 ? data.readInt16LE(i * 2) / 32768 : data.readInt32LE(i * 4) / 2147483648;
    peak = Math.max(peak, Math.abs(value)); sum += value * value; windowSum += value * value;
    if (i >= windowSize) {
      const old = fmt.format === 3 ? data.readFloatLE((i - windowSize) * 4)
        : data.readInt16LE((i - windowSize) * 2) / 32768;
      windowSum -= old * old;
    }
    loudWindow = Math.max(loudWindow, windowSum / Math.min(i + 1, windowSize));
  }
  const db = (value) => (20 * Math.log10(value)).toFixed(1);
  console.log(file.split('/').pop().padEnd(18), 'seconds', (count / fmt.channels / fmt.rate).toFixed(2),
    'peak', db(peak), 'rms', db(Math.sqrt(sum / count)), 'loudest 0.4 s', db(Math.sqrt(loudWindow)));
}
