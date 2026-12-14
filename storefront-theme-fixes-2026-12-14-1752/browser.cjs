const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(path.join(process.cwd(), 'arraysubs/node_modules/playwright'));

const base = 'http://localhost:10013';
const problems = new WeakMap();

async function launch({storageState, width = 1440, height = 1040} = {}) {
  const browser = await chromium.launch();
  const context = await browser.newContext({storageState, viewport: {width, height}});
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.protocol === 'data:' || url.origin === base ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(3200);
  page.setDefaultNavigationTimeout(10500);
  problems.set(page, []);
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame()) problems.get(page).length = 0;
  });
  page.on('pageerror', error => problems.get(page).push(error.message.slice(0,160)));
  page.on('response', response => {
    if (response.status() >= 500){
      const requestUrl = new URL(response.url());
      problems.get(page).push(response.status() + ' ' + requestUrl.pathname);
    }
  });
  return {browser, context, page};
}

function outputDir(theme) {
  if (!/^[a-z0-9-]+$/.test(theme)) throw new Error('Invalid theme slug');
  const dir = path.resolve(__dirname, 'results', theme);
  fs.mkdirSync(dir, {recursive:true});
  return dir;
}
function record(theme, datum) {
  fs.appendFileSync(path.join(outputDir(theme), 'observations.jsonl'), JSON.stringify(datum) + '\n');
}
async function check(page, theme, scenario, step = '') {
  const result = await page.evaluate(() => {
    const text = document.body?.innerText || '';
    const actualTheme = document.body?.className.match(/wp-theme-([^ ]+)/)?.[1];
    const maxWidth = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0);
    const fatal = /There has been a critical error on this website|Fatal error:/.test(text);
    return {actualTheme, width: innerWidth, overflow: maxWidth - innerWidth, fatal, title: document.title};
  });
  const errors = [...new Set(problems.get(page) || [])];
  const ok = result.actualTheme === theme && !result.fatal && result.overflow <= 2 && !errors.length;
  const observation = {scenario, step, route: new URL(page.url()).pathname, ...result, errors, ok};
  record(theme, observation);
  return observation;
}
async function capture(page,theme,scenario,locator) {
  const name = scenario.replace(/[^a-z0-9_-]+/gi, '-');
  const file = path.join(outputDir(theme), name + '.jpg');
  const options = {path:file, type:'jpeg', quality:74, animations:'disabled',timeout:6500};
  if(locator) await locator.screenshot(options);
  else await page.screenshot({...options, fullPage: true});
  return file;
}
module.exports = {base, launch, check, capture, record};
