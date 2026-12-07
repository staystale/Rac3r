import { gainAt } from '../../src/audiodistance.ts';
import { AI_ENGINE_DB, AI_ENGINE_REACH_M } from '../../src/audioaiengines.ts';
for (const dist of [2, 5, 10, 13, 20, 30, 40, 65]) {
  const heard = gainAt(dist, AI_ENGINE_DB);
  console.log(String(dist).padStart(3) + ' m  gain ' + heard.gain.toFixed(3) + '  AI ' + (20 * Math.log10(0.5 * heard.gain)).toFixed(1) + ' dB  vs yours (0.8) ' + (20 * Math.log10(0.5 * heard.gain / 0.8)).toFixed(1) + ' dB  cutoff ' + Math.round(heard.cutoffHz));
}
console.log('reach', AI_ENGINE_REACH_M, 'db', AI_ENGINE_DB.toFixed(1));
