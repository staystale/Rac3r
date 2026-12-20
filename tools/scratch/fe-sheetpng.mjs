// fe-sheetpng.mjs - stitches a contact sheet's HTML into one PNG. node tools/scratch/fe-sheetpng.mjs <dir> <WxH>
import { launchBrowser } from '../lib/browser.mjs';
const [dir, size] = process.argv.slice(2);
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: size === '844x390' ? 1720 : 820, height: 800 } });
await page.goto(`file:///${dir}/contact-${size}.html`);
await page.waitForTimeout(800);
await page.screenshot({ path: `${dir}/contact-${size}.png`, fullPage: true });
await browser.close();
process.exit(0);
