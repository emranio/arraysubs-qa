#!/usr/bin/env node
// Render the Black Friday ad stills to PNG.
//   node render.mjs [--set=sales] [--out=<dir>]
//   default set -> ~/Desktop/ArraySubs Black Friday stills
//   --set=sales -> ~/Desktop/ArraySubs Sales ad stills (subscriptions + memberships, Purchase campaign)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGINS = path.resolve(HERE, '../../../..');
const { chromium } = require(path.join(PLUGINS, 'arraysubs/node_modules/playwright'));

const SALES = process.argv.includes('--set=sales');
const outArg = process.argv.find((a) => a.startsWith('--out='));
const OUT = outArg ? path.resolve(outArg.slice(6)) : path.join(os.homedir(), 'Desktop', SALES ? 'ArraySubs Sales ad stills' : 'ArraySubs Black Friday stills');
fs.mkdirSync(OUT, { recursive: true });

const JOBS = SALES ? [
  ['subs-offer', 1080, 1080], ['subs-offer', 1080, 1350], ['subs-offer', 1080, 1920],
  ['subs-value', 1080, 1080], ['subs-value', 1080, 1350], ['subs-value', 1080, 1920],
] : [
  ['offer', 1080, 1080], ['offer', 1080, 1350], ['offer', 1080, 1920],
  ['value', 1080, 1080], ['value', 1080, 1350],
];

const browser = await chromium.launch({
  executablePath: process.env.FV_CHROME || `${os.homedir()}/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`,
  args: ['--allow-file-access-from-files', '--font-render-hinting=none', '--disable-lcd-text'],
});
for (const [v, w, h] of JOBS) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(`${pathToFileURL(path.join(HERE, 'index.html')).href}?v=${v}&w=${w}&h=${h}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.__ready === true);
  // flag any line that overflows the canvas
  const overflow = await page.evaluate(() => [...document.querySelectorAll('#safe *')].filter((el) => {
    const r = el.getBoundingClientRect(); return r.right > innerWidth - 40 || r.left < 40 || r.top < 0 || r.bottom > innerHeight;
  }).map((el) => el.className || el.tagName));
  if (overflow.length) console.log(`[overflow] ${v} ${w}x${h}:`, overflow.join(', '));
  const file = path.join(OUT, `bf-${v}-${w}x${h}.png`);
  await page.screenshot({ path: file, type: 'png' });
  console.log(file);
  await page.close();
}
await browser.close();
