const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(path.join(process.cwd(),'arraysubs/node_modules/playwright'));

const labels = {
  'regular-simple':'One-time simple',
  'tiered-simple':'Tiered simple',
  'trial-simple':'Trial',
  'lifetime-simple':'Lifetime',
  'finite-simple':'Fixed three payments',
  'tiered-variable':'Tiered variable',
  'standard-variable':'Standard variable',
  'grouped':'Grouped',
  'external':'External',
  'store-credit':'Store credit',
  'tiered-box':'Tiered box product',
  'standard-box':'Standard box product',
  'tiered-bundle':'Tiered bundle product',
  'standard-bundle':'Standard bundle product',
  'tiered-box-modal-desktop-step-1':'Tiered box selection',
  'tiered-box-modal-mobile-review':'Tiered review',
  'standard-box-modal-mobile-step-2':'Standard box extras',
  'standard-box-modal-mobile-step-3':'Standard box fields',
  'standard-box-modal-mobile-review':'Standard review',
  'tiered-bundle-contents-mobile':'Tiered bundle contents',
  'standard-bundle-contents-mobile':'Standard bundle contents',
};

function figure(name,url) {
  return '<figure><figcaption>'+name+'</figcaption><img src="'+url+'"></figure>';
}

const sheets = [
  {
    key:'desktop-products-1',
    names:['regular-simple','tiered-simple','trial-simple','lifetime-simple','finite-simple','tiered-variable','standard-variable','grouped'],
    width:310,maxHeight:560,suffix:'-desktop'
  },
  {
    key:'desktop-products-2',
    names:['external','store-credit','tiered-box','standard-box','tiered-bundle','standard-bundle'],
    width:310,maxHeight:560,suffix:'-desktop'
  },
  {
    key:'mobile-products-1',
    names:['regular-simple','tiered-simple','trial-simple','lifetime-simple','finite-simple','tiered-variable','standard-variable','grouped'],
    width:240,maxHeight:685,suffix:'-mobile'
  },
  {
    key:'mobile-products-2',
    names:['external','store-credit','tiered-box','standard-box','tiered-bundle','standard-bundle'],
    width:240,maxHeight:685,suffix:'-mobile'
  },
  {
    key:'product-dialogs',
    names:['tiered-box-modal-mobile-review','standard-box-modal-mobile-step-2','standard-box-modal-mobile-step-3','standard-box-modal-mobile-review','tiered-bundle-contents-mobile','standard-bundle-contents-mobile'],
    width:254,maxHeight:585,suffix:''
  },
];

(async()=>{
 const browser=await chromium.launch();
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'arraysubs-product-review-'));
 try{
  const page=await browser.newPage({ viewport:{width:1024,height:960} });
  for(const theme of process.argv.slice(2)){
    const folder=path.join(__dirname,'results',theme);
    const output=path.join(folder,'product-contact');
    fs.mkdirSync(output,{recursive:true});
    for(const sheet of sheets){
      const html = '<!doctype html><meta charset="utf-8"><title>'+theme+'</title><style>'+
        'body{margin:12px;font:16px Arial,sans-serif;background:#eef0f2;color:#182231}h1{font-size:22px}main{display:grid;grid-template-columns:repeat(3,'+sheet.width+'px);gap:8px;align-items:start}figure{margin:0;background:#fff;border:1px solid #d1d8df;max-height:'+sheet.maxHeight+'px;overflow:hidden}figcaption{padding:7px 8px;font-weight:bold}img{display:block;width:100%;height:auto;border-top:1px solid #d1d8df}</style>'+
        '<h1>'+theme+' · '+sheet.key.replaceAll('-',' ')+'</h1><main>'+sheet.names.map(name=>{
          let file=path.join(folder,'product-'+name+sheet.suffix+'.jpg');
          if(!fs.existsSync(file))file=path.join(folder,'product-'+name+sheet.suffix+'-error.jpg');
          return figure(labels[name],pathToFileURL(file));
        }).join('')+'</main>';
      const htmlPath=path.join(temp,'index.html');
      fs.writeFileSync(htmlPath,html);
      await page.goto(pathToFileURL(htmlPath).href,{waitUntil:'load'});
      await page.screenshot({path:path.join(output,sheet.key+'.jpg'),fullPage:true,quality:80});
    }
  }
 }finally {
  await browser.close();
  fs.unlinkSync(path.join(temp,'index.html'));
  fs.rmdirSync(temp);
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
