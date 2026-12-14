const { base, launch, capture, check, record } = require('./browser.cjs');

const theme='twentytwentyfive';
const products=[
  {slug:'tier-demo-skincare-box', label:'Skincare Box', tier:'Duo', id:36185},
  {slug:'tier-demo-dog-treat-bundle', label:'Dog Treat Bundle', tier:'Treat Club', id:36188},
];

async function verifyTheme(page){
  const actual=await page.evaluate(()=>document.body.className.match(/wp-theme-([^ ]+)/)?.[1]);
  if(actual!==theme)throw new Error('Expected a stable Twenty Twenty-Five window, saw '+actual);
}

async function verifyExternal(page){
  for (const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:1040});
    await page.goto(base+'/product/demo-%c2%b7-partner-coffee-equipment/',{waitUntil:'domcontentloaded'});
    await verifyTheme(page);
    const form=page.locator('form.cart:visible').first();
    if(await form.getAttribute('action')!==base+'/shop/')
      throw new Error('External product form target differs from its local fixture');
    await form.locator('.single_add_to_cart_button').waitFor();
    const scenario='product-external-'+(width===390?'mobile':'desktop');
    await check(page,theme,scenario,'Configured local shop destination rendered');
    await capture(page,theme,scenario);
  }
}

async function boxToCart(page){
  await page.goto(base+'/product/'+products[0].slug+'/',{waitUntil:'domcontentloaded'});
  await verifyTheme(page);
  await page.locator('.arraysubs-box-launcher button.arraysubs-tier__choice').filter({hasText:'Duo'}).click();
  const modal=page.locator('.arraysubs-box-overlay.is-open .arraysubs-box-modal');
  const plus=modal.locator('.arraysubs-box-qty-plus:visible');
  await plus.nth(0).click();
  await plus.nth(1).click();
  await modal.locator('.arraysubs-box-next').click();
  const review=modal.locator('.arraysubs-box-step--review.is-active');
  await review.waitFor();
  const selection=review.locator('label.arraysubs-tier__choice').filter({hasText:'Duo'});
  if(!await selection.locator('input[name="arraysubs_tier"]').isChecked())await selection.click();
  await capture(page,theme,'product-tiered-box-handoff-review',modal);
  const ready=page.waitForURL(url=>/\/checkout(-2)?\/|\/cart(-2)?\//.test(url.pathname),{timeout:12000});
  await modal.locator('.arraysubs-box-submit:visible').click();
  await ready;
  console.log('Box review submitted to '+new URL(page.url()).pathname);
}

async function bundleToCart(page){
  await page.goto(base+'/product/'+products[1].slug+'/',{waitUntil:'domcontentloaded'});
  await verifyTheme(page);
  const form=page.locator('form.cart').first();
  const choice=form.locator('label.arraysubs-tier__choice').filter({hasText:'Treat Club'});
  await choice.click();
  const submit=form.locator('button.single_add_to_cart_button');
  await Promise.all([
    page.waitForNavigation({waitUntil:'domcontentloaded',timeout:10000}),
    submit.click()
  ]);
  console.log('Bundle product submitted to '+new URL(page.url()).pathname);
}

function cartRows(page){
  return page.locator('.wp-block-woocommerce-cart tr.wc-block-cart-items__row[data-cart-item-key]');
}

async function seeCart(page,product){
  await page.goto(base+'/cart-2/',{waitUntil:'domcontentloaded'});
  await verifyTheme(page);
  const row=cartRows(page).filter({hasText:product.label}).first();
  await row.waitFor({state:'visible',timeout:9700});
  const copy=await row.innerText();
  if(!copy.includes(product.tier))throw new Error('The cart line did not retain '+product.tier);
  await check(page,theme,'product-handoff-'+product.id,'Actual Cart row retained '+product.tier);
  await capture(page,theme,'product-handoff-'+product.id,row);
  console.log(product.label+' cart row retained '+product.tier);
}

async function clearGuestCart(page){
  await page.goto(base+'/cart-2/',{waitUntil:'domcontentloaded'});
  try{await cartRows(page).first().waitFor({state:'visible',timeout:5000});}catch{}
  for(const product of products){
    const row=cartRows(page).filter({hasText:product.label}).first();
    if(!await row.count())continue;
    await row.locator('.wc-block-cart-item__remove-link').click();
    await row.waitFor({state:'detached',timeout:9000});
  }
  const count=await cartRows(page).count();
  console.log('Guest cart cleanup: '+count+' remaining rows');
  if(count)throw new Error('Guest cart retained an unexpected row');
}

async function checkFloatingLanguageControl(page){
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/product/tier-demo-barista-classes/',{waitUntil:'domcontentloaded'});
  await verifyTheme(page);
  const overlap=await page.evaluate(()=>{
    const floating=document.querySelector('#trp-floater-ls, .trp-floating-switcher');
    const tier=[...document.querySelectorAll('.arraysubs-tiers--options .arraysubs-tier')].find(item=>item.innerText.includes('Six months'));
    const price=tier?.querySelector('.arraysubs-tier__price .amount');
    if(!floating||!price)return null;
    const floatingRect=floating.getBoundingClientRect();
    if(floatingRect.width===0||floatingRect.height===0)return null;
    const p=price.getBoundingClientRect();
    window.scrollBy({top:(p.y+p.height/2)-(floatingRect.y+floatingRect.height/2),behavior:'instant'});
    const rect=price.getBoundingClientRect();
    const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
    const top=document.elementFromPoint(x,y);
    return {picker:floating.id||String(floating.className),price:price.textContent,
      bounds:[rect.x,rect.y,rect.width,rect.height],topElement:top?.outerHTML.split('>').at(0)?.slice(0,200),
      covered:!!top&&floating.contains(top)};
  });
  console.log('Floating language control comparison '+JSON.stringify(overlap));
  record(theme,{scenario:'product-floating-language-control',width:390,route:new URL(page.url()).pathname,overlap});
  if(overlap?.covered)await capture(page,theme,'product-floating-language-control',page.locator('.arraysubs-tiers--options').first());
}

(async()=>{
  const {browser,page}=await launch();
  try{
    await verifyExternal(page);
    await page.setViewportSize({width:1440,height:1040});
    await boxToCart(page);
    await seeCart(page,products[0]);
    await bundleToCart(page);
    await seeCart(page,products[1]);
  }finally{
    try{await clearGuestCart(page);await checkFloatingLanguageControl(page);}finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
