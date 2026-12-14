const fs = require('node:fs');
const path = require('node:path');
const {base,launch}=require('./browser.cjs');
const at = fs.readFileSync(path.join(__dirname, 'account-private-path.tmp'),'utf8').trim();
const auth=JSON.parse(fs.readFileSync(path.join(at,'state.json'),'utf8'));
(async()=>{
  const {browser,page}=await launch({storageState:{cookies:[auth.login.fixture.cookie],origins:[]}});
  try {
    page.on('request', r=>{ if (r.url().includes('/switch-')) console.log('request',r.method(),r.url().replace(/[?].*$/,'')); });
    page.on('requestfailed',r=>{if(r.url().includes('/switch-')) console.log('request failed',r.failure());});
    let finished=Promise.resolve();
    page.on('response',r=>{if(r.url().includes('/switch-')) finished=finished.then(async()=>{
      let p={}; try{p=await r.json();}catch{}
      console.log('response',r.status(),p.code,p.message);
    });});
    await page.goto(base+'/my-account/as-view-subscription/'+auth.fixtures.active+'/');
    console.log('theme',await page.evaluate(()=>document.body.className.match(/wp-theme-[^ ]+/)?.[0]));
    await page.locator('.arraysubs-switch-plan').click();
    await page.locator('.arraysubs-switch-option:visible button').first().click();
    try{await page.locator('#confirm-switch-btn:visible,.arraysubs-switch-error:visible').first().waitFor({state:'visible',timeout:10000});}catch{}
    await finished;
    console.log('preview',await page.locator('#arraysubs-switch-modal .arraysubs-switch-preview__details').innerText());
    console.log('confirm?',await page.locator('#confirm-switch-btn').isVisible());
    if (await page.locator('#confirm-switch-btn').isVisible()){
      await page.locator('#confirm-switch-btn').click({timeout:5000});
      console.log('final confirm',await page.locator('#arraysubs-portal-confirm-root [role=dialog]:visible h3').innerText());
      await page.locator('#arraysubs-portal-confirm-root .arraysubs-modal__cancel-btn:visible').click();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(String(e));process.exitCode=1});
