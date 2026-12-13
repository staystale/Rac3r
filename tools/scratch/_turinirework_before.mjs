import { fitted } from './_turinirework_geo.mjs';
import { picture } from './turini/rework/pics.mjs';
import { bboxOf } from './turini/rework/draw.mjs';
const bb = bboxOf(fitted.road, 40); console.log(JSON.stringify(bb));
picture('tools/scratch/turini/rework/before-overview.png', [fitted.road], { w: 900, h: 1300, title: 'BEFORE: Turini road (m marks)', labelEvery: 500, limit: 22 });
