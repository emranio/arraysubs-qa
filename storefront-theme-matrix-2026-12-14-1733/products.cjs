const { base, launch, capture, check, record } = require('./browser.cjs');

const theme = process.argv[2];
const profiles = [
  {key:'regular-simple', id:31442, slug:'balancing-toner', title:'Balancing Toner'},
  {key:'tiered-simple', id:36177, slug:'tier-demo-barista-classes', title:'Barista Classes', tiers:true},
  {key:'trial-simple', id:32818, slug:'herbal-tea-club', title:'Herbal Tea Club', terms:/trial/i},
  {key:'lifetime-simple', id:6718, slug:'demo-%c2%b7-lifetime-resource-library', title:'Lifetime Resource Library', terms:/lifetime/i},
  {key:'finite-simple', id:6719, slug:'demo-%c2%b7-three-payment-coaching-program', title:'Three-Payment Coaching Program'},
  {key:'tiered-variable', id:36179, slug:'tier-demo-studio-membership', title:'Studio Membership', variable:true, tiers:true},
  {key:'standard-variable', id:31430, slug:'weekly-meal-plan', title:'Weekly Meal Plan', variable:true},
  {key:'grouped', id:6709, slug:'demo-%c2%b7-coffee-gift-set', title:'Coffee Gift Set', grouped:true},
  {key:'external', id:6704, slug:'demo-%c2%b7-partner-coffee-equipment', title:'Partner Coffee Equipment', external:true},
  {key:'store-credit', id:6725, slug:'demo-%c2%b7-store-credit-25', title:'Store Credit', credit:true},
  {key:'tiered-box', id:36185, slug:'tier-demo-skincare-box', title:'Skincare Box', tiers:true, box:true},
  {key:'standard-box', id:31421, slug:'glow-routine-box', title:'Glow Routine Box', box:true},
  {key:'tiered-bundle', id:36188, slug:'tier-demo-dog-treat-bundle', title:'Dog Treat Bundle', tiers:true, bundle:true},
  {key:'standard-bundle', id:32209, slug:'morning-ritual-bundle', title:'Morning Ritual Bundle', bundle:true},
];

const viewports = [
  {name:'desktop', width:1440, height:1040},
  {name:'mobile', width:390, height:844},
];

function requireState(condition,message) {
  if (!condition) throw new Error(message);
}

async function setViewport(page,size) {
  await page.setViewportSize({width:size.width,height:size.height});
  await page.evaluate(() => window.scrollTo(0,0));
}

function visible(scope,selector) {
  return scope.locator(selector + ':visible').first();
}

async function firstOption(select) {
  return select.evaluate(element => [...element.options].find(option => option.value && !option.disabled)?.value || '');
}

async function selectTier(scope,index = 1) {
  const group = visible(scope, '.arraysubs-tiers--options fieldset:not([disabled])');
  await group.waitFor({state:'visible',timeout:3000});
  const choices=group.locator('label.arraysubs-tier__choice');
  requireState(await choices.count() > index,'Expected selectable billing tiers');
  const choice=choices.nth(index);
  await choice.click();
  requireState(await choice.locator('input[name="arraysubs_tier"]').isChecked(),'Billing choice stayed unselected');
}

async function chooseVariation(page,form,size) {
  const attribute = visible(form,'select[name^="attribute_"]');
  const options = await attribute.evaluate(select => [...select.options].filter(option => option.value && !option.disabled).map(option => option.value));
  requireState(options.length > 1,'Variation selector is missing usable choices');
  const option=size.name === 'desktop' ? options[0] : options[1];
  await attribute.selectOption(option);
  const handle=await form.elementHandle();
  await page.waitForFunction(element => Number(element.querySelector('input[name="variation_id"]')?.value) > 0,handle,{timeout:3800});
  const variation = await form.locator('input[name="variation_id"]').inputValue();
  requireState(await visible(form,'.single_add_to_cart_button').isEnabled(),'Selected variation cannot be purchased');
  return option+' ('+variation+')';
}

async function inspectProduct(page,product,size) {
  const title=visible(page,'h1');
  await title.waitFor({state:'visible',timeout:4000});
  const heading=(await title.innerText()).trim();
  requireState(heading.toLowerCase().includes(product.title.toLowerCase()),'Unexpected heading: '+heading);
  const productFormSelector = product.variable ? 'form.variations_form' : 'form.cart';
  const form=visible(page,productFormSelector);
  const scope=product.box ? visible(page,'.arraysubs-box-launcher') : form;
  await scope.waitFor({state:'visible',timeout:3000});

  let variation=null;
  if(product.variable) variation=await chooseVariation(page,form,size);
  if(product.tiers && !product.box) await selectTier(form);
  if(product.bundle){
    const list=visible(page,'.arraysubspro-bundle-included');
    requireState(await list.locator('li').count() > 0,'Bundle contents did not display');
    await capture(page,theme,'product-'+product.key+'-contents-'+size.name,list);
  }
  if(product.terms){
    const copy=await page.locator('main').first().innerText().catch(()=>page.locator('body').innerText());
    requireState(product.terms.test(copy),'Expected billing information is absent');
  }
  if(product.grouped) requireState(await form.locator('input[name^="quantity["]').count() > 1,'Grouped product has no child quantity controls');
  if(product.external){
    const target=await form.getAttribute('action');
    requireState(target && new URL(target,base).pathname==='/shop/','External purchase form differs from the configured demo shop destination');
  }
  if(product.credit) requireState(/Buy Credits/i.test(await visible(form,'.single_add_to_cart_button').innerText()),'Store-credit action unavailable');
  if(!product.box) requireState(await visible(form,'.single_add_to_cart_button').isVisible(),'Product action missing');
  const key='product-'+product.key+'-'+size.name;
  await check(page,theme,key,variation ? 'Variation '+variation+' selected' : 'Product page rendered');
  await capture(page,theme,key);
}

async function fillBoxStep(step){
  for(const element of await step.locator('.arraysubs-box-element--products').all()){
    const count=await element.locator('.arraysubs-box-qty-input').evaluateAll(inputs => inputs.reduce((total,input) => total + (parseInt(input.value,10)||0),0));
    const minimum=Number(await element.getAttribute('data-min')) || 0;
    const plus=visible(element,'.arraysubs-box-qty-plus:not([disabled])');
    if(await plus.isVisible() && count < Math.max(minimum,1)){
      const clicks=Math.max(minimum,1)-count;
      for(let i=0;i<clicks;i++)await plus.click();
    }
  }
  for(const select of await step.locator('select.arraysubs-box-field:visible').all()){
    const value=await firstOption(select);
    if(value) await select.selectOption(value);
  }
  for(const field of await step.locator('input.arraysubs-box-field[type="text"]:visible,textarea.arraysubs-box-field:visible').all()){
    if(!await field.inputValue())await field.fill('Storefront QA');
  }
  for(const checkbox of await step.locator('.arraysubs-box-choice input[type="checkbox"]:visible').all()){
    if(!await checkbox.isChecked())await checkbox.check();
  }
}

async function boxFlow(page,product,size){
  const label='product-'+product.key+'-modal-'+size.name;
  const launchers=page.locator('.arraysubs-box-launcher [data-arraysubs-box-open]:visible');
  requireState(await launchers.count() >= (product.tiers ? 4 : 1),'Expected box launchers unavailable');
  const launcher=launchers.nth(product.tiers && size.name==='desktop' ? 1 : 0);
  const overlayId=await launcher.getAttribute('aria-controls');
  await launcher.click();
  const overlay=page.locator('[id="'+overlayId+'"]');
  const modal=visible(overlay,'.arraysubs-box-modal');
  await modal.waitFor({state:'visible',timeout:4000});
  const title=await modal.locator('.arraysubs-box-modal__title').innerText();
  requireState(title.includes(product.title),'Opened the wrong subscription box');
  const total=modal.locator('[data-box-total]');
  const emptyTotal=await total.innerText();
  const steps=modal.locator('.arraysubs-box-step');
  const count=await steps.count();
  for(let i=0;i<count-1;i++){
    const step=steps.nth(i);
    await step.waitFor({state:'visible'});
    const next=modal.locator('.arraysubs-box-next');
    if(i===0 && product.tiers && await next.isEnabled()){
      await next.click();
      if(!await step.isVisible()){
        await modal.locator('.arraysubs-box-prev').click();
        await step.waitFor({state:'visible'});
      }
      const alert=visible(modal,'.arraysubs-box-notice');
      if(await alert.isVisible()) await capture(page,theme,label+'-empty-validation',modal);
    }
    await fillBoxStep(step);
    const settledTotal=await total.innerText();
    requireState(settledTotal!==emptyTotal || i>0,'Adding products did not refresh the box price');
    await check(page,theme,label+'-step-'+(i+1),'Total '+settledTotal);
    await capture(page,theme,label+'-step-'+(i+1),modal);
    await next.click();
    await steps.nth(i+1).waitFor({state:'visible'});
  }
  const review=steps.last();
  requireState(await review.isVisible(),'Review did not open');
  const submit=modal.locator('.arraysubs-box-submit');
  requireState(await submit.isVisible(),'Review action is missing');
  if(product.tiers){
    const choice=visible(review,'label.arraysubs-tier__choice');
    if(await choice.isVisible()){
      const choices=review.locator('label.arraysubs-tier__choice:visible');
      if(await choices.count()>1)await choices.nth(size.name==='desktop' ? 0 : 1).click();
    }
  }
  const beforeBack=await total.innerText();
  await check(page,theme,label+'-review','Review total '+beforeBack);
  await capture(page,theme,label+'-review',modal);
  await modal.locator('.arraysubs-box-prev').click();
  await steps.nth(count-2).waitFor({state:'visible'});
  await modal.locator('.arraysubs-box-next').click();
  await review.waitFor({state:'visible'});
  requireState(await total.innerText()===beforeBack,'Total changed after navigating back to Review');
  if(size.name==='desktop'){
    const focusedInside = await modal.evaluate(el=>el.contains(document.activeElement));
    await page.keyboard.press('Escape');
    if(await modal.isVisible()){
      record(theme,{
        scenario:label+'-escape',
        step:'Choose items, reach Review, go Back, click Next, and press Escape',
        route:new URL(page.url()).pathname,productId:product.id,width:size.width,ok:false,
        error:'Escape keeps the box builder open after returning to Review. Focus inside dialog before Escape: '+focusedInside
      });
      await modal.locator('.arraysubs-box-modal__close').focus();
      await page.keyboard.press('Escape');
    }
  }else await modal.locator('.arraysubs-box-modal__close').click();
  await modal.waitFor({state:'hidden'});
  requireState(await launcher.evaluate(el=>document.activeElement===el),'Closing the dialog lost focus on the launcher');
}

async function run(){
  const {browser,page}=await launch();
  try{
    for(const product of profiles){
      if(process.argv[3] && !product.key.includes(process.argv[3]))continue;
      for(const size of viewports){
        const scenario='product-'+product.key+'-'+size.name;
        let phase='render';
        try{
          await setViewport(page,size);
          const response=await page.goto(base+'/product/'+product.slug+'/',{waitUntil:'domcontentloaded'});
          requireState(response && response.ok(),'HTTP '+response?.status());
          await inspectProduct(page,product,size);
          if(product.box){phase='box dialog interaction';await boxFlow(page,product,size);}
          console.log('OK',theme,product.key,size.name);
        }catch(error){
          console.log('FAIL',theme,product.key,size.name,error.message.split('\n')[0]);
          record(theme,{scenario,step:phase,route:new URL(page.url()).pathname,productId:product.id,width:size.width,ok:false,error:error.message.split('\n').slice(0,8).join(' ')});
          await capture(page,theme,scenario+'-error').catch(()=>{});
        }
      }
    }
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
