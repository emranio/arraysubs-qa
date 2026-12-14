const {base,launch,check,capture,record}=require('./browser.cjs');
const fs = require('node:fs');
const path = require('node:path');
const theme = process.argv[2];
const dir = path.join(__dirname,'results',theme);
const classicPage = '/storefront-theme-qa-1733/';
const drawerPage = '/storefront-mini-cart-qa-1733/';
const settle = page => page.waitForFunction(() => !document.querySelector('.blockUI.blockOverlay') && (!window.jQuery || !window.jQuery.active), {timeout:2500}).catch(() => {});
const cases = {
  empty: ['/cart-2/', '.wp-block-woocommerce-cart'],
  blockcart: ['/cart-2/', 'table.wc-block-cart-items'],
  classiccart: [classicPage, '.woocommerce-cart-form__contents'],
  blockcheckout: ['/checkout-2/', '.wc-block-components-order-summary'],
  classiccheckout: ['/checkout/', '.woocommerce-checkout-review-order-table'],
};
const widths = { desktop:1440, mobile:390, narrow:320 };
const coreItem = '.wp-block-woocommerce-cart tr.wc-block-cart-items__row[data-cart-item-key]';
const testProducts = /Barista Classes|Dog Treat Bundle|Balancing Toner/;
const controls = [
  '[data-toggle-target="#cart-drawer"]', '.ast-site-header-cart .cart-container a',
  '.ast-site-header-cart a.cart-contents', '.ast-header-woo-cart .cart-container',
  '.ct-header-cart .ct-cart-item', '.ct-header-cart .ct-cart-trigger', '.ct-header-cart a',
  '.oceanwp-mobile-menu-icon a.wcmenucart', '.oceanwp-mobile-menu-icon .wcmenucart a',
  '#site-navigation .wcmenucart a', '#site-header .wcmenucart a', '#site-header .wcmenucart',
  '.header .nv-nav-cart a', '.header .nv-nav-cart button', '.site-header-cart .cart-contents',
  'header .cart-contents', 'header button[aria-label*="cart" i]'
].join(', ');
const nativeTray = [
  '.widget_shopping_cart', '.kadence-mini-cart-refresh', '.owp-mini-cart', '.ct-cart-content',
  '.astra-cart-drawer-content', '.nv-nav-cart .widget_shopping_cart_content'
].join(', ');

async function openNativeCart(page){
  const itemList = page.locator(nativeTray).filter({hasText:testProducts});
  const opts=page.locator(controls + ', .wc-block-mini-cart__button');
  if(await itemList.filter({visible:true}).count())return {kind:'native', element:itemList.filter({visible:true}).first()};
  const before=page.url();
  const candidates=await opts.all();
  for (const opt of candidates.slice(0,12)) {
    if(!await opt.isVisible())continue;
    const isBlock=await opt.evaluate(el=>el.classList.contains('wc-block-mini-cart__button'));
    if(!isBlock){
      await opt.hover({timeout:1300}).catch(()=>{});
      await page.waitForTimeout(160);
      const visible = itemList.filter({visible:true}).first();
      if(await visible.isVisible())return {kind:'native',element:visible};
      // A header link to the cart can still be enhanced as a drawer trigger.
      await opt.click({timeout:1200}).catch(()=>{});
      const after=page.url();
      if(after!==before && new URL(after).pathname!==new URL(before).pathname){await page.goto(before); continue;}
      await page.waitForTimeout(240);
      if(await visible.isVisible())return {kind:'native',element:visible};
    }else{
      await opt.click({timeout:1200}).catch(()=>{});
      const dialog=page.locator('.wc-block-mini-cart__drawer').filter({visible:true}).last();
      if(await dialog.isVisible())return {kind:'header-block',element:dialog};
    }
  }
  return {kind:'unavailable', element:null, triggers: await opts.count()};
}

async function measure(page, selector, key){
  return page.locator(selector).first().evaluate((el,key)=>{
    const visible=n=>!!n?.getBoundingClientRect().width;
    let rowWidth, summary, assets;
    if(key==='classiccheckout'){
      const cells=[...el.querySelectorAll('thead th.product-total,tbody td.product-total,tfoot tr.cart-subtotal>td,tfoot tr.order-total>td')].filter(visible);
      summary=cells.map(cell=>{
        const range=document.createRange();
        range.selectNodeContents(cell.querySelector('.amount bdi')||cell.querySelector('.amount')||cell);
        return Math.round((el.getBoundingClientRect().right-range.getBoundingClientRect().right)*10)/10;
      });
    }
    const rows = [...el.querySelectorAll('tr[data-cart-item-key], .cart_item, .wc-block-components-order-summary-item')];
    rowWidth = el.clientWidth;
    const elementOverflow = el.scrollWidth-el.clientWidth;
    assets = Boolean(document.querySelector('link[href*="cart-line-layout"]'));
    const countRows=rows.map(row=>{
      const name=row.querySelector('.wc-block-components-product-name:not([hidden]),.product-name');
      const count=row.querySelector('.arraysubs-cart-count,.wc-block-components-order-summary-item__quantity,.product-name .product-quantity');
      return {
        count:count&&visible(count)?count.innerText.trim().split('\n')[0]:getComputedStyle(name||row,'::before').content,
        thumb:[...row.querySelectorAll('img')].some(visible),
      };
    });
    return {rowWidth,elementOverflow,countRows,summary,assets};
  },key);
}
async function survey(page, key, widthName) {
  const [route, selector] = cases[key];
  const scenario='commerce-'+key+'-'+widthName;
  try{
    await page.setViewportSize({width:widths[widthName],height:1000});
    await page.goto(base+route, {waitUntil:'domcontentloaded'});
    const zone=page.locator(selector).first();
    if(key==='blockcheckout'){
      const name = page.locator('.wc-block-components-order-summary-item .wc-block-components-product-name').first();
      await name.waitFor({state:'attached',timeout:6500});
      if(!await name.isVisible()){
        const button=page.locator('.wc-block-components-checkout-order-summary__title:visible, .wc-block-components-checkout-order-summary__title-button:visible, .wc-block-components-panel__button:visible').first();
        if(await button.isVisible()) await button.click();
      }
      await name.waitFor({state:'visible',timeout:5500});
    }
    if(key==='blockcart') await page.locator(coreItem+' .wc-block-components-product-name:visible').first().waitFor({timeout:6500});
    if(key==='empty') await page.getByText(/your cart is currently empty/i).first().waitFor({timeout:4500});
    await zone.waitFor({state:'visible'});
    await settle(page);
    await check(page,theme,scenario);
    const metrics=await measure(page,selector,key);
    const alignmentDelta=metrics.summary ? Math.max(...metrics.summary)-Math.min(...metrics.summary) : undefined;
    record(theme,{scenario, width: widths[widthName],route,...metrics,alignmentDelta,
       ok: (key==='empty' || metrics.elementOverflow<=2) && (!metrics.summary || (metrics.summary.length>=6 && alignmentDelta<=2))});
    let region=key==='blockcart' ? page.locator('.wp-block-woocommerce-cart') : zone;
    if(key==='classiccheckout') region=page.locator('.woocommerce-checkout-review-order-table').first();
    await capture(page,theme,scenario,region);
  } catch(error) {
    record(theme,{scenario,route,reason:error.message.slice(0,380),ok:false});
    await capture(page,theme,scenario+'-error').catch(()=>{});
  }
}

async function testDrawers(page, widthName) {
  const scenario='commerce-drawer-'+widthName;
  await page.setViewportSize({width:widths[widthName],height:980});
  try{
    await page.goto(base+'/shop/',{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(350);
    const tray=await openNativeCart(page);
    record(theme,{scenario,route:'/shop/',...{kind:tray.kind,triggers:tray.triggers},ok:tray.element?true:null});
    if(tray.element){
      await check(page,theme,scenario,'theme header');
      await capture(page,theme,scenario+'-'+tray.kind,tray.element);
    }
  }catch(error){
    record(theme,{scenario,route:'/shop/',reason:error.message.slice(0,240),ok:false});
  }
  try{
    await page.goto(base+drawerPage,{waitUntil:'domcontentloaded'});
    await page.locator('.wc-block-mini-cart__button:visible').last().click();
    const drawer=page.locator('.wc-block-mini-cart__drawer:visible').last();
    await drawer.locator('.wc-block-components-product-name:visible').first().waitFor();
    await check(page,theme,scenario+'-wc','WooCommerce Mini-Cart block');
    const metrics=await drawer.evaluate(el=>{
      const tab=el.querySelector('table.wc-block-cart-items');
      const row=el.querySelector('.wc-block-cart-items__row');
      const name=row?.querySelector('.wc-block-components-product-name:where(:not([hidden]))');
      return {drawerWidth:el.clientWidth,tableWidth:tab?.clientWidth,titleCount:name?.dataset.arraysubsCount,
        prefix: name?getComputedStyle(name,'::before').content:undefined,
        thumb:[...(row?.querySelectorAll('img')||[])].some(i=>i.getBoundingClientRect().width>0),
        elementOverflow:Math.max(0,(tab?.scrollWidth||0)-(tab?.clientWidth||0))};
    });
    record(theme,{scenario:scenario+'-wc',...metrics,ok:metrics.elementOverflow<=2});
    await capture(page,theme,scenario+'-wc',drawer);
  }catch(error){
    record(theme,{scenario:scenario+'-wc',reason:error.message.slice(0,300),ok:false});
    await capture(page,theme,scenario+'-wc-error').catch(()=>{});
  }
}

async function testQuantity(page){
  const scenario='commerce-mixed-quantity-mobile';
  try{
    await page.setViewportSize({width:390,height:1000});
    await page.goto(base+'/cart-2/');
    await page.locator(coreItem+' .wc-block-components-product-name:visible').first().waitFor({timeout:6500});
    const row=page.locator(coreItem).filter({hasText:'Barista Classes'});
    const input=row.locator('input.wc-block-components-quantity-selector__input');
    const before=+(await input.inputValue());
    await row.locator('.wc-block-components-quantity-selector__button--plus').click();
    await page.waitForFunction(qty=>{
      return [...document.querySelectorAll('tr[data-cart-item-key]')].some(row=>
        row.textContent.includes('Barista Classes') &&
        +row.querySelector('.wc-block-components-quantity-selector__input')?.value===qty &&
        row.querySelector('.wc-block-components-product-name[data-arraysubs-count="'+qty+'"]'));
    },before+1,{timeout:3500});
    await page.waitForTimeout(750);
    await capture(page,theme,scenario,row);
    await check(page,theme,scenario,'increase quantity');
  }catch(error){
    record(theme,{scenario,reason:error.message.slice(0,220),ok:false});
  }
}

async function cleanup(page){
  try{
    await page.goto(base+'/cart-2/');
    const items=page.locator(coreItem);
    await items.first().waitFor();
    for(let i=0;i<3;i++){
      const n=await items.count();
      if(!n)break;
      const row=items.last();
      if(!testProducts.test(await row.innerText()))throw Error('Unexpected item');
      await row.locator('.wc-block-cart-item__remove-link').click();
      await page.waitForFunction(n=>document.querySelectorAll('.wp-block-woocommerce-cart tr.wc-block-cart-items__row[data-cart-item-key]').length<n,n);
      await page.waitForTimeout(800);
    }
    record(theme,{scenario:'commerce-cleanup',remaining:await items.count(),ok:await items.count()===0});
  }catch(e){record(theme,{scenario:'commerce-cleanup',reason:e.message.slice(0,220),ok:false});}
}

async function main(){
  const {browser,page,context}=await launch();
  fs.mkdirSync(dir,{recursive:true});
  try{
    if(!process.argv.includes('blocks-only')&&!process.argv.includes('drawers-only')) for(const viewport of ['desktop','mobile'])await survey(page,'empty',viewport);
    for(const query of [
      'add-to-cart=36177&quantity=2&arraysubs_tier=5bcd30c1-ec07-48d0-8bc3-161c8d4b13ae',
      'add-to-cart=36188',
      'add-to-cart=31442&quantity=3',
    ]){
      const response = await page.goto(base+'/cart-2/?'+query,{waitUntil:'domcontentloaded'});
      if(!response.ok())throw Error('Cart seeding returned '+response.status());
    }
    await page.goto(base+'/cart-2/');
    await page.locator(coreItem).nth(2).waitFor({timeout:6500});
    for(const viewport of ['desktop','mobile']){
      if(!process.argv.includes('drawers-only')){
        const keys=process.argv.includes('blocks-only')?['blockcart','blockcheckout']:['blockcart','classiccart','blockcheckout','classiccheckout'];
        for(const key of keys)await survey(page,key,viewport);
      }
      if(!process.argv.includes('blocks-only'))await testDrawers(page,viewport);
    }
    if(!process.argv.includes('blocks-only')&&!process.argv.includes('drawers-only')) await survey(page,'classiccheckout','narrow');
    if(!process.argv.includes('drawers-only'))await testQuantity(page);
    await cleanup(page);
  } finally {await context.close();await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
