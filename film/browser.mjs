// The Chromium the rest of Beatdeck uses
import { chromium } from 'playwright'; import { getBrowserExecutablePath } from '../scripts/lib/browser.mjs';
export const open = () => chromium.launch({ executablePath: getBrowserExecutablePath() });
