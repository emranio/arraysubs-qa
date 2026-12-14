const {base,launch,check,capture,record}=require('./browser.cjs');
const assert=require('node:assert/strict');
const theme=process.argv[2]||'astra';
const casePage='/storefront-theme-qa-1733/';
const drawer='.astra-cart-drawer';
const handles='header .ast-site-header-cart a.cart-container, header .ast-header-woo-cart .cart-container, header .ast-site-header-cart a.cart-contents, header .ast-header-woo-cart a';
const products=/Barista Classes|Dog Treat Bundle|Balancing Toner/;
(async()=>{
 const {browser,page}=await launch();
 try{
  for(const q of [
    'add-to-cart=36177&quantity=2&arraysubs_tier=5bcd30c1-ec07-48d0-8bc3-161c8d4b13ae',
    'add-to-cart=36188',
    'add-to-cart=31442&quantity=3',
  ])await page.goto(base+casePage+'?'+q);
  for(const [width,key] of [[1440,'desktop'],[390,'mobile'],[320,'narrow']]){
    await page.setViewportSize({width,height:1050});
    await page.goto(base+casePage);
    const cart=page.locator('table.woocommerce-cart-form__contents');
    const rows=cart.locator('tr.cart_item');
    assert.equal(await rows.count(),3);
    const actual=await cart.evaluate(table=>{
      const cell=table.querySelector('tr.cart_item td.product-thumbnail');
      const css=getComputedStyle(cell);
      return {formWidth:table.closest('.woocommerce-cart-form').clientWidth,tableWidth:table.clientWidth,thumbnail:css.display, css:!!document.querySelector('link[href*="cart-line-layout"]'),counts:[...table.querySelectorAll('tr.cart_item')].map(r=>r.querySelector('.arraysubs-cart-count')?.textContent??null)};
    });
    const scenario='commerce-'+theme+'-configured-classic-cart-'+key;
    await check(page,theme,scenario);
    record(theme,{scenario,route:casePage,width,...actual,ok:key==='desktop'?actual.thumbnail!=='none':actual.thumbnail==='none'});
    await capture(page,theme,scenario,cart);
    if(key==='narrow'||theme!=='astra')continue;
    await page.goto(base+'/shop/');
    const name='commerce-'+theme+'-native-flyout-'+key;
    try{
      const visible=page.locator(handles).filter({visible:true}).first();
      await visible.click();
      const panel=page.locator(drawer).filter({hasText:'Barista Classes'}).first();
      await panel.waitFor({state:'visible',timeout:4200});
      await page.waitForTimeout(350);
      const measures=await panel.evaluate(el=>{
        const r=el.getBoundingClientRect();
        const items=[...el.querySelectorAll('.woocommerce-mini-cart-item')].map(item=>({label:item.querySelector('a:not(.remove)')?.innerText?.trim(),thumbnail:[...item.querySelectorAll('img')].some(img=>img.getBoundingClientRect().width>0),grid:getComputedStyle(item).display}));
        return {width: r.width, onscreen: r.left<innerWidth-10&&r.right>0, items};
      });
      record(theme,{scenario:name,route:'/shop/',...measures,ok:measures.onscreen&&measures.items.length===3});
      await check(page,theme,name);
      await capture(page,theme,name,panel);
    }catch(error){record(theme,{scenario:name,route:'/shop/',reason:error.message.slice(0,275),ok:false});}
  }
 } finally {
  try{
   await page.goto(base+casePage);
   const items=page.locator('table.woocommerce-cart-form__contents tr.cart_item');
   for(let i=0;i<3;i++) {
    const n=await items.count();
    if(!n)break;
    if(!products.test(await items.last().innerText()))throw Error('Unexpected cart contents');
    await items.last().locator('a.remove').click();
    await page.waitForFunction(n=>document.querySelectorAll('table.woocommerce-cart-form__contents tr.cart_item').length<n,n);
    await page.waitForTimeout(550);
   }
   record(theme,{scenario:'commerce-'+theme+'-contrast-cleanup',remaining:await items.count(),ok:await items.count()===0});
  } finally {await browser.close();}
 }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
