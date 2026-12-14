const {base,launch,capture}=require('./browser.cjs');
const assert=require('node:assert/strict');
const theme='twentytwentyfive';
(async()=>{
const {page,browser}=await launch();
try {
  for(const [width,product,choice,group] of [
    [1440,36177,'Six months',0],
    [390,36179,'Twelve weeks',1],
  ]){
    await page.setViewportSize({width,height:960});
    await page.goto(base+'/shop/page/6/');
    await page.locator('.post-'+product+' [data-arraysubs-tier-picker]').click();
    const dialog=page.locator('.arraysubs-tier-picker[open]');
    const form=dialog.locator('.arraysubs-tiers__form').nth(group);
    const tier=form.locator('button.arraysubs-tier__choice').filter({hasText:choice}).first();
    await tier.click();
    await page.goto(base+'/cart-2/');
    const row=page.locator('tr.wc-block-cart-items__row').filter({hasText:choice}).first();
    await row.waitFor({state:'visible',timeout:6000});
    assert((await row.innerText()).includes(product===36177?'Barista Classes':'Studio Membership'));
    await capture(page,theme,'186-tier-handoff-'+width,row);
    await row.locator('.wc-block-cart-item__remove-link').click();
    await page.getByText(/your cart is currently empty/i).first().waitFor();
    console.log(width, choice, 'selection reached cart and test row removed');
  }
  await page.goto(base+'/product/tier-demo-skincare-box/');
  await page.locator('.arraysubs-box-launcher [data-arraysubs-box-open]').click();
  const box=page.locator('.arraysubs-box-overlay.is-open');
  const duo=await box.locator('.arraysubs-tier').filter({hasText:'Duo'}).locator('input[name=arraysubs_tier]').getAttribute('value');
  await page.goto(base+'/product/tier-demo-skincare-box/?arraysubs_direct=checkout&arraysubs_tier='+encodeURIComponent(duo));
  const direct=page.locator('.arraysubs-box-overlay.is-open');
  await direct.waitFor();
  assert.equal(await direct.locator('input[name=arraysubs_tier]:checked').getAttribute('value'),duo);
  await direct.locator('.arraysubs-box-qty-plus:visible').first().click();
  await direct.locator('.arraysubs-box-next').click();
  await direct.locator('.arraysubs-box-step--review:visible').waitFor();
  assert.equal(await direct.locator('input[name=arraysubs_tier]:checked').getAttribute('value'),duo);
  console.log('Box direct link opened the builder and kept Duo selected on Review');
}finally{await browser.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1});
