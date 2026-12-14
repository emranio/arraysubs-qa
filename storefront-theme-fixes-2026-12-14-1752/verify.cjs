const {base, launch, capture, check}=require('./browser.cjs');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const issue=process.argv[2], theme=process.argv[3];
const viewportSizes = ["191","193"].includes(issue) ? [1440,390,320] : [1440,390];
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixtures.private','utf8'));
const classic='/arraysubs-fix-cart-qa/';
const routes={
  credit:'/product/demo-%c2%b7-store-credit-25/',
  tiers:'/product/tier-demo-barista-classes/',
  box:'/product/glow-routine-box/',
  bundle:'/product/tier-demo-dog-treat-bundle/',
  order:'/my-account/view-order/36215/',
};
async function open(page,route,selector){
  const response=await page.goto(base+route,{waitUntil:'load'});
  assert(response.ok(),route+' HTTP '+response.status());
  if(selector)await page.locator(selector).first().waitFor({state:'visible',timeout:6500});
}
function authState(userId){
  return {origins:[], cookies:[{name:fixture.cookie_name,value:encodeURIComponent(fixture.auth[userId].cookie),domain:'localhost',path:'/',expires:-1,httpOnly:true,secure:false,sameSite:'Lax'}]};
}
function measured(page, elements){
  return page.evaluate(elements=>{
    const bounding=(el)=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
    const result={viewport:innerWidth,page:document.documentElement.scrollWidth};
    for(const sel of elements)result[sel]=[...document.querySelectorAll(sel)].map(el=>({bounds:bounding(el),totalWidth:el.scrollWidth}));
    return result;
  },elements);
}
async function state(page, key, data){
  const result=await check(page,theme,'fix-'+issue+'-'+key);
  assert.equal(result.actualTheme,theme);
  assert.equal(result.fatal,false);
  assert.deepEqual(result.errors,[]);
  console.log(theme,result.width,key,JSON.stringify(data));
}
async function addTestProducts(page){
  for(const query of ['add-to-cart=36177&quantity=2&arraysubs_tier=5bcd30c1-ec07-48d0-8bc3-161c8d4b13ae','add-to-cart=36188','add-to-cart=31442&quantity=3']) {
    await open(page,classic+'?'+query);
  }
}
async function clearTestProducts(page){
  await open(page, alreadyClassic ? classic : '/cart-2/');
  if(alreadyClassic){
    const items=page.locator('table.woocommerce-cart-form__contents tr.cart_item');
    for(let i=0;i<3&&await items.count();i++){
      const n=await items.count();
      await items.last().locator('a.remove:visible').first().click();
      await page.waitForFunction(n=>document.querySelectorAll('table.woocommerce-cart-form__contents tr.cart_item').length<n,n);
    }
    assert.equal(await items.count(),0);
  }else{
    const items=page.locator('tr.wc-block-cart-items__row[data-cart-item-key]');
    await items.first().waitFor();
    for(let i=0;i<3&&await items.count();i++){
      const n=await items.count();
      await items.last().locator('.wc-block-cart-item__remove-link').click();
      await page.waitForFunction(n=>document.querySelectorAll('tr.wc-block-cart-items__row[data-cart-item-key]').length<n,n);
      await page.waitForTimeout(700);
    }
    assert.equal(await items.count(),0);
  }
}
const alreadyClassic=process.argv.includes('classic');
async function priceContrast(locator){
  return locator.evaluateAll(elements=>elements.filter(el=>el.getBoundingClientRect().width).map(el=>{
    const css=getComputedStyle(el);
    const canvas=document.createElement('canvas');
    canvas.width=2;
    canvas.height=1;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const linear = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    const luminance = rgb => Array.from(rgb).slice(0,3).map(v=>linear(v/255)).reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0);
    const colors=[];
    for(let node=el;node;node=node.parentElement)colors.unshift(getComputedStyle(node).backgroundColor);
    for(const color of ['#fff',...colors]){
      ctx.fillStyle=color;
      ctx.fillRect(0,0,2,1);
    }
    ctx.fillStyle=css.color;
    ctx.fillRect(1,0,1,1);
    const l1=luminance(ctx.getImageData(1,0,1,1).data), l2=luminance(ctx.getImageData(0,0,1,1).data);
    return {color:css.color, contrast:Math.round(((Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05))*100)/100};
  }));
}
const checks={
  194: async (page,width)=>{
    await open(page,routes.tiers,'.trp-floating-switcher');
    const selector=page.locator('nav.trp-floating-switcher');
    const result=await selector.evaluate(el=>{
      const css=getComputedStyle(el);
      const bounds=el.getBoundingClientRect();
      return {position:css.position,top:bounds.top,pageHeight:document.documentElement.scrollHeight};
    });
    const prices=page.locator('.arraysubs-tiers--options .arraysubs-tier__price:visible');
    const sample=prices.last().locator('.amount').first();
    await sample.scrollIntoViewIfNeeded();
    if(result.position==='fixed') await sample.evaluate(el=>{
      const price=el.getBoundingClientRect();
      const menu=document.querySelector('.trp-floating-switcher').getBoundingClientRect();
      window.scrollBy({top:(price.y+price.height/2)-(menu.y+menu.height/2),behavior:'instant'});
    });
    const overlap=await sample.evaluate(el=>{
      const rect=el.getBoundingClientRect();
      const node=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return !!node?.closest('nav.trp-floating-switcher');
    });
    await capture(page,theme,'194-tier-selector-'+width,page.locator('.arraysubs-tiers--options:visible').first());
    await state(page,'language-switcher-'+width,{...result,overlap});
    if(!process.argv.includes('before')){
      assert(result.position==='static'&&!overlap,'Language control is still floating over storefront content');
      await selector.scrollIntoViewIfNeeded();
      const control=selector.getByRole('button');
      if(await control.count()){
        await selector.hover();
        await page.waitForFunction(()=>document.querySelector('nav.trp-floating-switcher [role="button"]')?.getAttribute('aria-expanded')==='true');
        await selector.locator('.trp-switcher-dropdown-list a:visible').first().waitFor();
        await page.mouse.move(0,0);
        await page.waitForFunction(()=>document.querySelector('nav.trp-floating-switcher [role="button"]')?.getAttribute('aria-expanded')==='false');
        await control.first().focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(()=>document.querySelector('nav.trp-floating-switcher [role="button"]')?.getAttribute('aria-expanded')==='true');
      }
      await capture(page,theme,'194-language-switcher-'+width,selector);
    }
  },
  195: async (page,width)=>{
    for(const address of ['billing','shipping']){
      await open(page,'/my-account/edit-address/'+address+'/','.woocommerce-address-fields');
      const native=page.locator('.woocommerce-address-fields select.country_select.select2-hidden-accessible').first();
      await native.waitFor({state:'attached'});
      const before=await page.evaluate(()=>document.documentElement.scrollWidth);
      const hiddenWidth=await native.evaluate(el=>el.getBoundingClientRect().width);
      await capture(page,theme,'195-'+address+'-'+width,page.locator('.woocommerce-address-fields').first());
      await native.locator('+ .select2 .select2-selection').click();
      await page.getByRole('option',{name:'United States (US)',exact:true}).first().click();
      assert.equal(await native.inputValue(),'US');
      const after=await page.evaluate(()=>document.documentElement.scrollWidth);
      await state(page,'address-'+address+'-'+width,{before,after,hiddenWidth});
      if(!process.argv.includes('before')){
        assert(before<=width+1&&after<=width+1,'Hidden address dropdown still widens '+address);
        assert(hiddenWidth<=2,'Native Select2 country element is larger than its accessibility box');
      }
    }
  },
  191: async (page,width)=>{
    const sel='.woocommerce-cart-form__contents';
    await open(page,classic,sel);
    const table=page.locator(sel);
    const rows=await table.locator('tr.cart_item').evaluateAll(rows=>rows.map(row=>{
      const cell=row.querySelector('.product-thumbnail');
      const name=row.querySelector('.product-name');
      return {thumbnail:getComputedStyle(cell).display,count:name.querySelector('.arraysubs-cart-count')?.textContent,formWidth:row.closest('form').clientWidth};
    }));
    await capture(page,theme,'191-thumbnails-'+width,table);
    await state(page,'classic-thumbnail-'+width,rows);
    if(!process.argv.includes('before')){
      assert.equal(rows.length,3);
      assert(rows.every(r=>r.formWidth>600 ? r.thumbnail!=='none' : r.thumbnail==='none'));
    }
  },
  192: async (page,width)=>{
    const sel='.woocommerce-cart-form__contents';
    await open(page,classic,sel);
    const rows=await page.locator(sel+' tr.cart_item').evaluateAll(rows=>rows.map(row=>{
      const price=row.querySelector('td.product-price');
      const name=row.querySelector('td.product-name');
      return {price:price.innerText.trim(),amounts:price.querySelectorAll('.woocommerce-Price-amount').length,renewals:name.innerText.trim().split('\n').filter(s=>s.includes('months')||s.includes('Renewals'))};
    }));
    await capture(page,theme,'192-unit-price-'+width,page.locator(sel));
    await state(page,'classic-unit-price-'+width,rows);
    if(!process.argv.includes('before')){
      assert.equal(rows.length,3);
      assert(rows.every(row=>row.amounts===1&&!/month|week|year|day|\//i.test(row.price)),'Pricing column contains billing terms or extra amounts');
      assert(rows[0].renewals.some(row=>row.includes('every 6 months')),'Tier renewal duration disappeared');
      assert(rows[0].price.includes('100.00'),'Tier unit price is incorrect');
    }
  },
  193: async (page,width)=>{
    const sel='.woocommerce-cart-form__contents';
    await open(page,classic,sel);
    const table=page.locator(sel);
    const rows=await table.locator('.cart_item .product-name').evaluateAll(names=>names.map(n=>{
      const span=n.querySelector('.arraysubs-cart-count');
      return {count:span?.textContent,visible:!!span?.getBoundingClientRect().width};
    }));
    await capture(page,theme,'193-sold-individually-'+width,table);
    await state(page,'classic-title-quantity-'+width,rows);
    if(!process.argv.includes('before')){
      assert.deepEqual(rows.map(r=>r.count),['2','1','3']);
      assert(rows.every(r=>r.visible===(width<=390)));
      if(width===390){
        const regular=table.locator('tr.cart_item').filter({hasText:'Balancing Toner'});
        const quantity=regular.locator('input[type=number]:visible').first();
        await quantity.fill('4');
        assert.equal(await regular.locator('.arraysubs-cart-count').innerText(),'4');
        await quantity.fill('3');
        assert.equal(await regular.locator('.arraysubs-cart-count').innerText(),'3');
      }
    }
  },
  190: async (page,width)=>{
    await open(page,'/shop/','button.header-cart-button:visible');
    await page.locator('button.header-cart-button:visible').first().click();
    const drawer=page.locator('#cart-drawer');
    const container=drawer.locator('ul.woocommerce-mini-cart');
    const rows=container.locator('li.woocommerce-mini-cart-item');
    await rows.filter({hasText:'Balancing Toner'}).waitFor();
    await page.waitForTimeout(420);
    const result=await rows.evaluateAll(items=>items.map(row=>{
      const amount=row.querySelector('.quantity .amount');
      const name=row.querySelector(':scope > a:not(.remove), :scope > .arraysubs-mini-cart-name');
      const directText=[...row.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim());
      const image=row.querySelector('img');
      const rect=el=>el?[el.getBoundingClientRect().x,el.getBoundingClientRect().y,el.getBoundingClientRect().width]:null;
      const qty=row.querySelector('.quantity');
      const text=qty&&[...qty.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
      const range=document.createRange();
      if(text)range.selectNodeContents(text);
      return {name:name?.textContent.trim(),directText,quantity:text?.textContent.trim(),line:rect(name),qtyY:text?range.getBoundingClientRect().y:null,amount:rect(amount),thumb:rect(image),display:getComputedStyle(row).display};
    }));
    await capture(page,theme,'190-native-drawer-'+width,drawer.locator('.kadence-mini-cart-refresh').first());
    await state(page,'native-drawer-'+width,result);
    if(!process.argv.includes('before')){
      assert.equal(result.length,3);
      for(const row of result){
        assert(row.name&&row.quantity&&row.line,'Expected linked or plain product title with a quantity');
        assert(row.thumb[2]===0,'Thumbnail should be hidden inside this narrow drawer');
        assert(Math.abs(row.line[1]-row.qtyY)<=8,'Quantity is still below the title');
      }
    }
  },
  189: async (page,width)=>{
    for(const [key,route,selector,action] of [
      ['orders','/my-account/orders/','table.woocommerce-orders-table','.woocommerce-orders-table__cell-order-actions a.view'],
      ['downloads','/my-account/downloads/','table.woocommerce-table--order-downloads','.download-file a'],
      ['related-orders','/my-account/as-view-subscription/36216/','.subscription-orders table','.subscription-order-actions a.view'],
    ]){
      await open(page,route,selector);
      const table=page.locator(selector).first();
      const button=table.locator(action).first();
      await button.waitFor();
      const bounds=await button.boundingBox();
      const dims=await measured(page,[selector]);
      await capture(page,theme,'189-'+key+'-'+width,table);
      await state(page,key+'-'+width,{page:dims.page,table:dims[selector][0],action:bounds});
      if(!process.argv.includes('before')){
        assert(dims.page<=width+1,'Account page still overflows for '+key);
        assert(bounds.x>=0&&bounds.x+bounds.width<=width+1,'Account action clipped for '+key);
      }
    }
  },
  188: async (page,width)=>{
    await open(page,routes.bundle,'.arraysubspro-bundle-included');
    const tier=page.locator('.summary .arraysubs-tiers--options,.wp-block-column .arraysubs-tiers--options').first();
    const bundle=page.locator('.arraysubspro-bundle-included').first();
    const bundlePrices=await priceContrast(bundle.locator('.arraysubspro-bundle-item__price .amount'));
    const tierPrices=await priceContrast(tier.locator('.arraysubs-tier__price .amount'));
    await capture(page,theme,'188-bundle-'+width,bundle);
    await capture(page,theme,'188-tiers-'+width,tier);
    await open(page,routes.box,'.arraysubs-box-launcher [data-arraysubs-box-open]');
    await page.locator('.arraysubs-box-launcher [data-arraysubs-box-open]:visible').first().click();
    const box=page.locator('.arraysubs-box-modal:visible');
    const boxPrices=await priceContrast(box.locator('.arraysubs-box-card__price .amount'));
    await capture(page,theme,'188-box-'+width,box);
    await state(page,'price-contrast-'+width,{tierPrices,bundlePrices,boxPrices});
    if(!process.argv.includes('before')){
      assert([bundlePrices,tierPrices,boxPrices].every(a=>a.length),'Missing product amounts in contrast check');
      assert([...bundlePrices,...tierPrices,...boxPrices].every(r=>r.contrast>=4.5),'One or more prices are still hard to read');
    }
  },

  187: async (page,width)=>{
    const selector='.arraysubs-order-subscriptions table.order_subscriptions';
    await open(page,routes.order,selector);
    const dims=await measured(page,[selector]);
    await capture(page,theme,'187-order-subscriptions-'+width,page.locator('.arraysubs-order-subscriptions'));
    await state(page,'order-subscriptions-'+width,dims);
    if(!process.argv.includes('before')){
      assert(dims.page<=width+1,'Related Subscriptions overflows document');
      const [left,,tableWidth]=dims[selector][0].bounds;
      assert(left+tableWidth<=width+1,'Rightmost total is outside the viewport');
    }
  },
  186: async (page,width)=>{
    const isBlockTheme = theme==='twentytwentyfive';
    const route=isBlockTheme?'/shop/page/6/':'/?s=Tier+Demo&post_type=product';
    await open(page,route,'.products .product, .wc-block-product-template .product');
    async function inspectPicker(key) {
      assert.equal(await page.locator('.arraysubs-tiers--catalogue:visible').count(),0,'Gallery shows expanded tier pricing');
      const trigger=page.locator('a[data-arraysubs-tier-picker]:visible').first();
      assert((await trigger.innerText()).trim(),'Missing normal button label');
      const controlled=await trigger.getAttribute('aria-controls');
      const dialog=page.locator('dialog[id="'+controlled+'"]');
      await trigger.click();
      await dialog.waitFor({state:'visible'});
      assert((await dialog.locator('.arraysubs-tier__choice:visible').count())>=2,'Tier choices missing');
      const box=await dialog.boundingBox();
      assert(box.x>=0 && box.x+box.width<=width && box.width<=480,'Picker exceeds the viewport or maximum width');
      await capture(page,theme,'186-'+key+'-picker-'+width,dialog);
      await page.keyboard.press('Escape');
      await dialog.waitFor({state:'hidden'});
      assert(await trigger.evaluate(el=>document.activeElement===el),'Focus did not return to the card button');
      await state(page,'186-'+key+'-'+width,{pickerWidth:box.width});
    }
    if(await page.locator('[data-arraysubs-tier-picker]:visible').count())await inspectPicker('archive');
    else {
      assert.equal(theme,'neve','Unexpected missing archive product action');
      assert.equal(await page.locator('.arraysubs-tiers--catalogue:visible').count(),0);
      console.log(theme,width,'Default theme omits its archive purchase action');
    }
    const boxBtn=page.locator('.post-36185 [data-arraysubs-box-open]:visible').first();
    if(await boxBtn.count()){
      await boxBtn.click();
      const box=page.locator('.arraysubs-box-overlay.is-open');
      assert.equal(await box.count(),1,'The catalogue box button did not open the builder directly');
      assert.equal(await page.locator('dialog[open]').count(),0,'Box should not open a separate tier picker');
      await page.keyboard.press('Escape');
      await box.waitFor({state:'hidden'});
    }
    await open(page,routes.tiers);
    if(await page.locator('[data-arraysubs-tier-picker]:visible').count())await inspectPicker('related');
    else {
      assert.equal(await page.locator('.related .arraysubs-tiers--catalogue:visible').count(),0);
      console.log(theme,width,'Theme hides or omits related-product actions in this layout');
    }
    await open(page,'/product/tier-demo-skincare-box/','.arraysubs-box-launcher [data-arraysubs-box-open]');
    const launcher=page.locator('.arraysubs-box-launcher [data-arraysubs-box-open]:visible');
    assert.equal(await launcher.count(),1,'Box product has more than one launcher');
    await launcher.click();
    const box=page.locator('.arraysubs-box-overlay.is-open');
    assert(await box.isVisible());
    await box.locator('.arraysubs-box-qty-plus:visible').first().click();
    await box.locator('.arraysubs-box-next').click();
    const review=box.locator('.arraysubs-box-step--review:visible');
    await review.waitFor();
    assert((await review.locator('input[name=arraysubs_tier]').count())>=2,'Tier selector missing from Review');
    await capture(page,theme,'186-box-review-'+width,box.locator('.arraysubs-box-modal'));
    await page.keyboard.press('Escape');
    await box.waitFor({state:'hidden'});
  },
  185: async (page,width)=>{
    await open(page,routes.credit,'button.single_add_to_cart_button');
    const btn=page.locator('button.single_add_to_cart_button').first();
    const style=await btn.evaluate(el=>({height:el.getBoundingClientRect().height,background:getComputedStyle(el).backgroundColor,button:el.classList.contains('wp-element-button')}));
    await capture(page,theme,'185-credit-'+width,page.locator('form.cart').first());
    await state(page,'credit-'+width,style);
    if(!process.argv.includes('before')) assert(style.button && style.height>=34,'Store credit button still appears unstyled');
  },
};
async function main(){
  const userId=issue==='195'?fixture.test_customer: ['187','189'].includes(issue)?1:0;
  const {page,browser}=await launch(userId?{storageState:authState(userId)}:{});
  const cartTest=['190','191','192','193'].includes(issue);
  try{
    if(cartTest)await addTestProducts(page);
    for(const width of viewportSizes){
      await page.setViewportSize({width,height:width<=390?844:1040});
      await checks[issue](page,width);
    }
  }finally{
    try{if(cartTest)await clearTestProducts(page);}finally{await browser.close();}
  }
}
main().catch(error=>{console.error(error.stack);process.exitCode=1});
