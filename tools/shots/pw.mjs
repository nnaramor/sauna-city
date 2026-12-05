// Playwright, from a local install or a global one (NODE_PATH). ESM imports ignore NODE_PATH.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  throw new Error('Playwright not found: npm i -D playwright && npx playwright install chromium');
}
export const { chromium } = pw;
