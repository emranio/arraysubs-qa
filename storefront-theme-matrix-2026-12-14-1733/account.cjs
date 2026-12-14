const fs = require('node:fs');
const path = require('node:path');
const { base, launch, check, capture, record } = require('./browser.cjs');

const theme = process.argv[2];
const profile = process.argv[3] || 'baseline';
const runDir = __dirname;
const privateDir = fs.readFileSync(path.join(runDir, 'account-private-path.tmp'), 'utf8').trim();
const auth = JSON.parse(fs.readFileSync(path.join(privateDir, 'state.json'), 'utf8'));
const detailPath = id => '/my-account/as-view-subscription/' + id + '/';
const accountContent = '.woocommerce-MyAccount-content';
const confirmModal = '#arraysubs-portal-confirm-root [role="dialog"]:visible';

const redactions = {
  all: '.woocommerce-customer-details address, .woocommerce-Address address, .woocommerce-customer-details--email, .woocommerce-customer-details--phone, .woocommerce-store-credit__code, .woocommerce-MyAccount-content input[name*="email"], #wpadminbar',
  dashboard: '.woocommerce-MyAccount-content > p:first-of-type',
  account: '.woocommerce-EditAccountForm input:not([type="submit"]):not([type="hidden"])',
  address: '.woocommerce-address-fields input:not([type="submit"]):not([type="hidden"])',
  shipping: '#arraysubs-shipping-form input',
};
const demoSubscriptions = { simple: 36192, variable: 36200, box: 36208, bundle: 36216 };
const demoOrder = 36215;

async function go(page, route, expected) {
  const response = await page.goto(base + route, {waitUntil: 'domcontentloaded'});
  if (!response?.ok()) throw new Error('HTTP ' + (response?.status() || 'unavailable'));
  if (/\/wp-login\.php|customer-logout/.test(new URL(page.url()).pathname)) throw new Error('Unexpected login page');
  await page.locator(expected).first().waitFor({state: 'visible',timeout: 5000});
  await page.evaluate(() => document.fonts?.ready);
}

async function take(page, scenario, selector, mask = '') {
  const redaction = [redactions.all, mask].filter(Boolean).join(', ');
  const blur = await page.addStyleTag({content: redaction + ' { filter: blur(7px) !important; }'});
  try {
    return await capture(page, theme, scenario, selector ? page.locator(selector).first() : undefined);
  } finally {
    await blur.evaluate(element => element.remove());
  }
}

async function reportPage(page, name, selector, mask = '') {
  let viewport = page.viewportSize();
  const step = profile === 'actions-enabled' ? 'Actions enabled' : profile === 'reactivate-contrast' ? 'Reactivation enabled on QA fixture' : 'Baseline';
  const result = await check(page, theme, name, step + ' • ' + viewport.width + 'px');
  if (result.overflow > 2) {
    const overflowingElements = await page.evaluate(() =>
      [...document.body.querySelectorAll('*')].flatMap(element => {
        const bounds = element.getBoundingClientRect();
        if (bounds.right <= innerWidth + 2 || !bounds.height || !bounds.width) return [];
        return [{selector: element.tagName + '.' + String(element.className).trim().replace(/\s+/g,'.'),
          width: Math.round(bounds.width), right: Math.round(bounds.right), position:getComputedStyle(element).position}];
      }).sort((a,b) => b.right-a.right).slice(0,12)
    );
    record(theme, {scenario:name, stage:'overflow-causes', width:viewport.width, overflowingElements});
  }
  const suffix = profile === 'actions-enabled' ? '-actions-enabled' : profile === 'reactivate-contrast' ? '-reactivate-contrast' : '';
  await take(page, name + suffix + '-' + viewport.width, selector, mask);
}

async function fail(page, name, error) {
  const message = String(error?.message || error).split('\n')[0];
  record(theme, {scenario: name, route: new URL(page.url()).pathname, width: page.viewportSize().width, ok: false, error: message});
  console.log(name, 'failed', message);
  try { await take(page, name + '-error-' + page.viewportSize().width, accountContent, redactions.account); } catch {}
}

async function collectPages(page, routes) {
  for (const {name, route, expect, selector, mask} of routes) {
    try {
      await go(page, route, expect || accountContent);
      await reportPage(page, name, selector || accountContent, mask);
    } catch (error) {
      await fail(page, name, error);
    }
  }
}

function visible(page, selector) {
  return page.locator(selector + ':visible').first();
}

async function seeDialog(page, name, selector) {
  const dialog = visible(page, selector);
  await dialog.waitFor({state: 'visible',timeout: 5000});
  await page.waitForFunction(selector => [...document.querySelectorAll(selector)].some(
    element => getComputedStyle(element).display !== 'none' && Number(getComputedStyle(element).opacity) >= 0.99
  ), selector, {timeout: 2500});
  const container = dialog.locator('.arraysubs-modal__container, .as-cancel-flow__panel').first();
  if (!(await container.count())) throw new Error('Unrecognized dialog panel');
  await reportPage(page, name, selector + ':visible .arraysubs-modal__container', redactions.shipping);
  const bounds = await container.boundingBox();
  const footer = dialog.locator('.arraysubs-modal__footer').first();
  const footerBounds = (await footer.count()) ? await footer.boundingBox() : null;
  const viewport = page.viewportSize();
  const title = await dialog.locator('.arraysubs-modal__title, h2, h3').first().textContent().catch(() => '');
  const fitsWidth = !!bounds && bounds.x >= -1 && bounds.x + bounds.width <= viewport.width + 1;
  const footerReachable = !footerBounds || footerBounds.y + footerBounds.height <= viewport.height + 2;
  record(theme, {scenario: name, stage: 'dialog geometry', title: title?.trim(), route: new URL(page.url()).pathname, width: viewport.width, fitsWidth, footerReachable, ok: fitsWidth && footerReachable});
  return dialog;
}

async function closeDialog(page, selector) {
  const dialog = visible(page, selector);
  const safeButton = dialog.locator('.arraysubs-modal__cancel-btn:visible, .arraysubs-modal__close:visible, .arraysubs-retention__keep-btn:visible').first();
  if (await safeButton.isVisible()) {
    await safeButton.click();
  } else {
    await page.keyboard.press('Escape');
  }
  await dialog.waitFor({state: 'hidden',timeout: 4000});
}

async function openAction(page, name, trigger, selector = confirmModal) {
  const button = visible(page, trigger);
  if (!(await button.isVisible())) {
    record(theme, {scenario: name, route: new URL(page.url()).pathname, width: page.viewportSize().width, availability: 'trigger unavailable'});
    return false;
  }
  await button.click();
  await seeDialog(page, name, selector.replace(/:visible$/, ''));
  return true;
}

async function openSharedConfirmation(page, name, trigger) {
  if (await openAction(page, name, trigger)) await closeDialog(page, confirmModal.replace(/:visible$/, ''));
}

async function openPromptThenConfirmation(page, name, trigger) {
  const button = visible(page, trigger);
  if (!(await button.isVisible())) throw new Error('Eligible action button is missing');
  await button.click();
  const dialog = visible(page, confirmModal.replace(/:visible$/, ''));
  await dialog.waitFor({state: 'visible',timeout: 5000});
  const prompt = dialog.locator('.arraysubs-portal-prompt__input');
  if (await prompt.isVisible()) {
    await seeDialog(page, name + '-prompt', confirmModal.replace(/:visible$/, ''));
    if (page.viewportSize().width === 390) {
      const validValue = await prompt.inputValue();
      await prompt.fill('0');
      await dialog.locator('button.arraysubs-portal-confirm__confirm').click();
      await dialog.locator('.arraysubs-portal-confirm__error:visible').waitFor({state:'visible'});
      await seeDialog(page, name + '-validation', confirmModal.replace(/:visible$/, ''));
      await prompt.fill(validValue);
    }
    await dialog.locator('button.arraysubs-portal-confirm__confirm').click();
    await page.waitForFunction(() => !document.querySelector('#arraysubs-portal-confirm-root .arraysubs-portal-prompt__input'));
  }
  await seeDialog(page, name + '-confirm', confirmModal.replace(/:visible$/, ''));
  await closeDialog(page, confirmModal.replace(/:visible$/, ''));
}

async function openPlanSwitch(page) {
  const trigger = visible(page, '.arraysubs-switch-plan');
  await trigger.click();
  await page.locator('#arraysubs-switch-modal .arraysubs-switch-option:visible').first().waitFor({state: 'visible',timeout: 6000});
  await seeDialog(page, 'account-switch-plan-options', '#arraysubs-switch-modal');
  const previewRequests = page.waitForResponse(response => response.url().includes('/switch-preview'),{timeout:10000}).catch(() => null);
  await page.locator('#arraysubs-switch-modal .arraysubs-switch-option:visible').first().click();
  const response = await previewRequests;
  if (response) {
    const payload = await response.json().catch(() => ({}));
    record(theme, {scenario:'account-switch-plan-preview', stage:'API corroboration', width:page.viewportSize().width,
      status:response.status(), code:payload.code, message: String(payload?.message || '').slice(0,150)});
  }
  await page.locator('#arraysubs-switch-modal .arraysubs-switch-loading:visible').waitFor({state:'hidden',timeout:7500});
  await seeDialog(page, 'account-switch-plan-preview', '#arraysubs-switch-modal');
  const previewError = page.locator('#arraysubs-switch-modal .arraysubs-switch-error:visible');
  if (await previewError.count()) {
    const message = response ? String((await response.json().catch(() => ({})))?.message || '') : '';
    if (profile !== 'actions-enabled' && response?.status() === 400 && message.includes('current paid cycle could not be verified')) {
      record(theme,{scenario:'account-switch-plan-preview', width:page.viewportSize().width, ok:true, result:'Unpaid synthetic cycle correctly rejects immediate proration'});
      await closeDialog(page, '#arraysubs-switch-modal');
      return;
    }
    throw new Error(await previewError.first().innerText());
  }
  await page.locator('#confirm-switch-btn').click();
  await seeDialog(page, 'account-switch-plan-confirm', confirmModal.replace(/:visible$/, ''));
  await closeDialog(page, confirmModal.replace(/:visible$/, ''));
  await closeDialog(page, '#arraysubs-switch-modal');
}

async function openCancellation(page) {
  const trigger = visible(page, '.arraysubs-cancel-subscription');
  if (!(await trigger.isVisible())) throw new Error('Enabled cancellation is unavailable for the active fixture');
  await trigger.click();
  const dialog = page.locator('#arraysubs-cancel-modal:visible, #arraysubs-retention-modal:visible, [role="dialog"][class*="cancellation"]:visible').first();
  await dialog.waitFor({state: 'visible',timeout: 5000});
  const selector = await dialog.evaluate(element => '#' + CSS.escape(element.id));
  await seeDialog(page, 'account-cancellation-start', selector);
  const select = dialog.locator('#cancel-reason:visible');
  if (await select.isVisible()) {
    const other = select.locator('option[value="other"]');
    if (await other.count()) {
      await select.selectOption('other');
      await dialog.locator('#cancel-other-reason-wrapper:visible textarea').fill('Theme visual QA example');
      await seeDialog(page, 'account-cancellation-other-reason', selector);
    }
    // Customer browser blocks mutating requests as a second guard.
    const supportsRetention = await page.locator('#arraysubs-retention-modal').count();
    if (supportsRetention) {
      await dialog.locator('.arraysubs-modal__confirm-btn:visible').click();
      await page.locator('#arraysubs-retention-modal:visible').waitFor({state: 'visible'});
      await page.locator('.arraysubs-retention-loading:visible').waitFor({state: 'hidden',timeout: 6500});
      await seeDialog(page, 'account-cancellation-retention', '#arraysubs-retention-modal');
      await closeDialog(page, '#arraysubs-retention-modal');
      return;
    }
  }
  await closeDialog(page, selector);
}

const fixturePages = [
  {name:'account-fixture-dashboard', route:'/my-account/', mask:redactions.dashboard},
  {name:'account-fixture-memberships', route:'/my-account/as-subscriptions/'},
  {name:'account-fixture-addresses', route:'/my-account/edit-address/'},
  {name:'account-fixture-edit-billing', route:'/my-account/edit-address/billing/', mask:redactions.address},
  {name:'account-fixture-edit-shipping', route:'/my-account/edit-address/shipping/', mask:redactions.address},
  {name:'account-fixture-edit-account', route:'/my-account/edit-account/', mask:redactions.account},
  {name:'account-fixture-payment-methods', route:'/my-account/payment-methods/'},
  {name:'account-fixture-orders-empty', route:'/my-account/orders/'},
];
const demoPages = [
  {name:'account-demo-memberships', route:'/my-account/as-subscriptions/'},
  {name:'account-demo-orders', route:'/my-account/orders/'},
  {name:'account-demo-order-detail', route:'/my-account/view-order/' + demoOrder + '/'},
  {name:'account-demo-downloads', route:'/my-account/downloads/'},
  {name:'account-demo-features', route:'/my-account/as-features/'},
  {name:'account-demo-store-credit', route:'/my-account/as-store-credit/'},
  ...Object.entries(demoSubscriptions).map(([type, id]) => ({
    name:'account-demo-detail-' + type, route:detailPath(id), expect:'.arraysubs-view-subscription',
    selector:'.arraysubs-view-subscription', mask:'.arraysubs-view-subscription address',
  })),
];

async function cancelableActions(page, routes) {
  for (const [name, id, task, expect] of routes) {
    try {
      await go(page, detailPath(id), '.arraysubs-view-subscription');
      if (expect) await reportPage(page, name + '-detail', '.arraysubs-view-subscription');
      await task(page);
    } catch (error) {
      await fail(page, name, error);
    }
  }
}

async function test(browserKind, width) {
  const state = {cookies: browserKind === 'guest' ? [] : [auth.login[browserKind].cookie], origins: []};
  const {browser, context, page} = await launch({storageState: state});
  try {
    let blockedMutations = 0;
    await context.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== base) return route.fallback();
      const rest = url.searchParams.get('rest_route') || url.pathname;
      const readOnlyPost = /\/(?:switch-options|switch-preview|retention-offers)\/?$/.test(rest);
      if (!['GET','HEAD','OPTIONS'].includes(request.method()) && !readOnlyPost) {
        // Woo fragments are presentational and safe to refresh.
        if (url.searchParams.get('wc-ajax') === 'get_refreshed_fragments') return route.fallback();
        blockedMutations++;
        return route.abort();
      }
      return route.fallback();
    });

    await page.setViewportSize({width, height:width === 390 ? 844 : 1000});
    if (browserKind === 'guest') {
      await collectPages(page, [
        {name:'account-guest-login', route:'/my-account/', expect:'form.woocommerce-form-login', selector:'#customer_login, .woocommerce-form-login'},
        {name:'account-guest-password-reset', route:'/my-account/lost-password/', expect:'form.woocommerce-ResetPassword', selector:'form.woocommerce-ResetPassword'},
      ]);
    } else if (browserKind === 'demo') {
      await collectPages(page, demoPages);
      await cancelableActions(page, [
        ['account-demo-shipping', demoSubscriptions.bundle, async page => {
          if (await openAction(page, 'account-demo-shipping', '.arraysubs-edit-shipping-address', '#arraysubs-shipping-modal')) {
            const fields = page.locator('#arraysubs-shipping-modal .arraysubs-modal__body');
            await fields.evaluate(element => { element.scrollTop = element.scrollHeight; });
            await seeDialog(page, 'account-demo-shipping-bottom', '#arraysubs-shipping-modal');
            await closeDialog(page, '#arraysubs-shipping-modal');
          }
        }],
      ]);
    } else if (profile === 'reactivate-contrast') {
      await cancelableActions(page, [
        ['account-reactivate', auth.fixtures.cancelled, async page => {
          if (!(await openAction(page, 'account-reactivate', '.arraysubs-reactivate-subscription'))) {
            throw new Error('Reactivation remains unavailable on the cancelled QA fixture');
          }
          await closeDialog(page, confirmModal.replace(/:visible$/, ''));
        }],
      ]);
    } else if (profile === 'actions-enabled') {
      await cancelableActions(page, [
        ['account-cancellation', auth.fixtures.active, openCancellation],
        ['account-switch-plan', auth.fixtures.active, openPlanSwitch],
        ['account-renew-early', auth.fixtures.active, async page => {
          if (!(await openAction(page, 'account-renew-early', '.arraysubs-early-renew'))) {
            throw new Error('Early renewal remains unavailable on the current fixture');
          }
          await closeDialog(page, confirmModal.replace(/:visible$/, ''));
        }],
      ]);
    } else {
      await collectPages(page, fixturePages);
      await cancelableActions(page, [
        ['account-skip-renewal', auth.fixtures.active, page => openPromptThenConfirmation(page, 'account-skip-renewal', '.arraysubs-skip-renewal'), true],
        ['account-pause', auth.fixtures.active, page => openPromptThenConfirmation(page, 'account-pause', '.arraysubs-pause-subscription')],
        ['account-switch-plan', auth.fixtures.active, openPlanSwitch],
        ['account-resume', auth.fixtures.paused, page => openSharedConfirmation(page, 'account-resume', '.arraysubs-resume-subscription'), true],
        ['account-undo-skip', auth.fixtures.skipped, page => openSharedConfirmation(page, 'account-undo-skip', '.arraysubs-undo-skip'), true],
        ['account-undo-cancellation', auth.fixtures['pending-cancellation'], page => openSharedConfirmation(page, 'account-undo-cancellation', '.arraysubs-undo-cancellation'), true],
        ['account-undo-switch', auth.fixtures['pending-switch'], page => openSharedConfirmation(page, 'account-undo-switch', '.arraysubs-cancel-pending-switch'), true],
        ['account-retry-payment', auth.fixtures.retry, page => openSharedConfirmation(page, 'account-retry-payment', '.arraysubs-retry-payment'), true],
        ['account-terminal-readonly', auth.fixtures.cancelled, async page => {
          const count = await page.locator('.arraysubs-reactivate-subscription:visible, .arraysubs-cancel-subscription:visible').count();
          record(theme, {scenario:'account-terminal-readonly', route: new URL(page.url()).pathname, width, ok: count === 0, actions:count});
        }, true],
      ]);
    }
    if (blockedMutations) record(theme,{scenario:'account-browser-mutation-guard',browserKind,count:blockedMutations,profile});
  } finally {
    await browser.close();
  }
}
const widths = profile === 'mobile-only' ? [390] : [1440,390];
const kinds = profile === 'actions-enabled' ? ['fixture','guest']
  : profile === 'reactivate-contrast' ? ['fixture'] : ['demo','fixture'];
Promise.all(widths.flatMap(width => kinds.map(kind => test(kind, width)))).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
