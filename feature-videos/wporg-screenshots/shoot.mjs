// Capture wp.org listing screenshots from the local store. See README.md.
//   node shoot.mjs <shots.json> <outDir> [names,comma,separated]
// Each shot: { name, url, as (user id | 0 guest), w, h, dpr, fold, scrollTo (css selector),
//   scrollY, click: [selectors], wait, hide: [css selectors], css, clip: {selector, pad} }
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PLUGINS = '/Users/emran/Local Sites/wp-test2/app/public/wp-content/plugins';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(PLUGINS, 'arraysubs/node_modules/playwright'));
const SITE = 'http://localhost:10013';

const [, , specFile, outDir, only] = process.argv;
const shots = JSON.parse(fs.readFileSync(specFile, 'utf8')).filter((s) => !only || only.split(',').includes(s.name));
fs.mkdirSync(outDir, { recursive: true });

function wpJson(php) {
  const cmd = `source "/Users/emran/Local Sites/wp-test2/app/.envrc" >/dev/null 2>&1; cd "/Users/emran/Local Sites/wp-test2/app/public" && wp eval '${php.replace(/'/g, `'\\''`)}' --allow-root 2>/dev/null`;
  return JSON.parse(execFileSync('/bin/bash', ['-c', cmd], { encoding: 'utf8' }).trim());
}
function cookiesFor(id) {
  const base = { domain: 'localhost', httpOnly: true, sameSite: 'Lax', expires: Math.floor(Date.now() / 1000) + 86400 };
  const out = [{ ...base, httpOnly: false, name: 'fv_clean', value: '1', path: '/' }, { ...base, httpOnly: false, name: 'fv_clip', value: 'wporg-shots', path: '/' }];
  if (!id) return out;
  const d = wpJson(`$u=(int)${Number(id)}; $e=time()+DAY_IN_SECONDS; echo json_encode(["hash"=>COOKIEHASH,"auth"=>wp_generate_auth_cookie($u,$e,"auth"),"li"=>wp_generate_auth_cookie($u,$e,"logged_in")]);`);
  out.push({ ...base, name: `wordpress_${d.hash}`, value: d.auth, path: '/wp-admin' });
  out.push({ ...base, name: `wordpress_${d.hash}`, value: d.auth, path: '/wp-content/plugins' });
  out.push({ ...base, name: `wordpress_logged_in_${d.hash}`, value: d.li, path: '/' });
  return out;
}

const browser = await chromium.launch({
  headless: true,
  executablePath: `${process.env.HOME}/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`,
});
try {
  for (const s of shots) {
    const ctx = await browser.newContext({
      viewport: { width: s.w || 1280, height: s.h || 800 },
      deviceScaleFactor: s.dpr || 2,
      reducedMotion: 'reduce',
    });
    await ctx.addCookies(cookiesFor(s.as ?? 1));
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(SITE + s.url, { waitUntil: 'networkidle', timeout: 90000 });
    for (const sel of s.click || []) {
      try { await page.locator(sel).first().click({ timeout: 20000 }); } catch (e) { console.log('click failed', sel); }
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
    }
    if (s.fold) await page.evaluate(() => document.body.classList.add('folded'));
    const css = `*{animation:none!important;transition:none!important;caret-color:transparent!important}
      #wpadminbar .ab-top-secondary,#wp-admin-bar-updates,#wp-admin-bar-comments,#wp-admin-bar-new-content,.notice:not(.arraysubs-notice),.update-nag,#wpfooter,.woocommerce-layout__header,#query-monitor-main,#wp-admin-bar-trp_edit_translation,#trp-floater-ls,.trp-language-switcher-container,.trp-floating-switcher{display:none!important}
      ${(s.hide || []).map((h) => `${h}{display:none!important}`).join('\n')}
      ${s.css || ''}`;
    await page.addStyleTag({ content: css });
    await page.waitForTimeout(s.wait ?? 1500);
    for (const t of s.hideText || []) console.log('hideText', t, await page.evaluate((t) => {
      const el = [...document.querySelectorAll('h1,h2,h3,h4,p,div,span,strong')].find((e) => e.childElementCount === 0 && e.textContent.trim().startsWith(t));
      if (!el) return 'not found';
      let n = el;
      for (let i = 0; i < 10 && n.parentElement; i++) { n = n.parentElement; if (n.getBoundingClientRect().width > 700) break; }
      n.style.display = 'none';
      return 'hidden ' + n.className;
    }, t));
    if (s.js) await page.evaluate(s.js);
    await page.waitForTimeout(300);
    if (s.scrollTo) await page.locator(s.scrollTo).first().evaluate((el, off) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off), s.scrollOffset ?? 80);
    if (s.scrollY) await page.evaluate((y) => window.scrollTo(0, y), s.scrollY);
    await page.waitForTimeout(500);
    const file = path.join(outDir, `${s.name}.${s.png ? 'png' : 'jpg'}`);
    const opts = s.png ? { path: file } : { path: file, type: 'jpeg', quality: 88 };
    if (s.clip) {
      const el = page.locator(s.clip.selector).first();
      const box = await el.boundingBox();
      const pad = s.clip.pad ?? 0;
      opts.clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: Math.min(box.height + pad * 2, s.clip.maxH || 99999) };
      opts.fullPage = true;
    } else if (s.full) opts.fullPage = true;
    if (s.dump) console.log(await page.evaluate(s.dump));
    await page.screenshot(opts);
    console.log(`${s.name}: ${file} ${errors.length ? 'ERRORS ' + errors.slice(0, 2).join(' | ') : ''} url=${page.url()}`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
