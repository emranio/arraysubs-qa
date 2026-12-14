const fs = require('node:fs');
const path = require('node:path');
const {base,launch,capture,record}=require('./browser.cjs');
const at = fs.readFileSync(path.join(__dirname, 'account-private-path.tmp'),'utf8').trim();
const auth=JSON.parse(fs.readFileSync(path.join(at,'state.json'),'utf8'));
const theme=process.argv[2];

async function sized(width) {
  const {browser,page}=await launch({width,height:844,storageState:{cookies:[auth.login.fixture.cookie],origins:[]}});
  try {
    for(const kind of ['billing','shipping']){
      await page.goto(base+'/my-account/edit-address/'+kind+'/');
      await page.locator('.woocommerce-address-fields .select2-container').first().waitFor({state:'visible',timeout:5000}).catch(()=>{});
      await page.evaluate(()=>document.fonts?.ready);
      for (const condition of ['settled','country-open','country-selected']) {
        if(condition==='country-open') {
          const trigger=page.locator('.woocommerce-address-fields .select2-selection').first();
          if(!await trigger.isVisible())continue;
          await trigger.click();
          await page.locator('.select2-dropdown:visible').waitFor({state:'visible'});
        } else if(condition==='country-selected') {
          const dropdown=page.locator('.select2-dropdown:visible').first();
          if(!await dropdown.isVisible())continue;
          await dropdown.locator('input').fill('United States (US)');
          await dropdown.locator('.select2-results__option--highlighted').click();
        }
        const measurements=await page.evaluate(()=>{
          const dc=document.documentElement, b=document.body, content=document.querySelector('.woocommerce-MyAccount-content');
          const dimensions = {document:dc.scrollWidth,body:b.scrollWidth,actualTheme:b.className.match(/wp-theme-([^ ]+)/)?.[1],content:Math.round(content.getBoundingClientRect().width)};
          const suspects=[...document.body.querySelectorAll('*')].flatMap(el=>{
            const {right,width,height}=el.getBoundingClientRect();
            const s=getComputedStyle(el);
            if(right < innerWidth+3||width===0||!height||s.display==='none'||s.visibility==='hidden')return [];
            return [{name:el.tagName+':'+String(el.className).slice(0,90),right:Math.round(right),width:Math.round(width),position:s.position,ariaHidden:el.getAttribute('aria-hidden')}];
          }).sort((a,b)=>b.right-a.right).slice(0,15);
          return {dimensions,suspects};
        });
        const point={scenario:'account-address-' + kind + '-diagnostic', condition, width, ...measurements};
        record(theme,point);
        console.log(JSON.stringify(point));
        const privateFields=await page.addStyleTag({content:'.woocommerce-address-fields input:not([type="submit"]), #wpadminbar {filter:blur(7px)!important;}'});
        await capture(page,theme,point.scenario+'-'+condition+'-'+width);
        await privateFields.evaluate(el=>el.remove());
      }
    }
  } finally {await browser.close();}
}
Promise.all([1440,390].map(sized)).catch(e=>{console.error(String(e));process.exitCode=1;});
